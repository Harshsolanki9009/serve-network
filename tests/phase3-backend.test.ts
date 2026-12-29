import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  checkoutSchema,
  paymentSubmissionSchema,
} from "../src/lib/validators/checkout.ts";
import {
  hasValidImageMagicBytes,
  MAX_PAYMENT_PROOF_BYTES,
  validateProofMetadata,
} from "../src/lib/validators/payment-proof.ts";
import {
  generateOrderAccessToken,
  verifyOrderAccessToken,
} from "../src/lib/security/token-utils.ts";
import { isAuthorizedAdminEmail } from "../src/lib/supabase/config.ts";
import { generateOrderNumber } from "../src/lib/format.ts";

const ROOT = process.cwd();

test("checkoutSchema validates customer details and rejects empty/invalid inputs", () => {
  const valid = checkoutSchema.safeParse({
    customerName: "Aarav Sharma",
    customerEmail: "aarav@university.edu",
    customerPhone: "+91 9876543210",
    customerNote: "Academic cohort",
    items: [
      {
        productId: "11111111-1111-4111-8111-111111111111",
        planId: "22222222-2222-4222-8222-222222222222",
        quantity: 2,
      },
    ],
  });
  assert.equal(valid.success, true);

  const emptyCart = checkoutSchema.safeParse({
    customerName: "Aarav Sharma",
    customerEmail: "aarav@university.edu",
    customerPhone: "+91 9876543210",
    items: [],
  });
  assert.equal(emptyCart.success, false);

  const badQty = checkoutSchema.safeParse({
    customerName: "Aarav Sharma",
    customerEmail: "aarav@university.edu",
    customerPhone: "+91 9876543210",
    items: [{ productId: "p1", planId: "pl1", quantity: 99 }],
  });
  assert.equal(badQty.success, false);
});

test("paymentSubmissionSchema validates UTR reference and optional payer UPI ID", () => {
  const valid = paymentSubmissionSchema.safeParse({
    orderNumber: "SN-20261226-ABCD",
    upiReference: "UTR432198765432",
    payerUpiId: "aarav@okaxis",
    notes: "Paid via UPI",
  });
  assert.equal(valid.success, true);

  const shortRef = paymentSubmissionSchema.safeParse({
    orderNumber: "SN-20261226-ABCD",
    upiReference: "123",
  });
  assert.equal(shortRef.success, false);

  const badUpi = paymentSubmissionSchema.safeParse({
    orderNumber: "SN-20261226-ABCD",
    upiReference: "UTR432198765432",
    payerUpiId: "not-a-upi-id",
  });
  assert.equal(badUpi.success, false);
});

test("payment proof validator enforces file type, 5MB cap, and magic bytes", () => {
  assert.equal(
    validateProofMetadata({ size: 1024, type: "image/png" }).ok,
    true
  );
  assert.equal(
    validateProofMetadata({
      size: MAX_PAYMENT_PROOF_BYTES + 1,
      type: "image/png",
    }).ok,
    false
  );
  assert.equal(
    validateProofMetadata({ size: 1024, type: "application/pdf" }).ok,
    false
  );

  // PNG magic bytes
  const pngBytes = new Uint8Array([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
  ]);
  assert.equal(hasValidImageMagicBytes(pngBytes, "image/png"), true);
  assert.equal(hasValidImageMagicBytes(pngBytes, "image/jpeg"), false);

  // Spoofed text bytes claiming PNG
  const textBytes = new TextEncoder().encode("not really a png file");
  assert.equal(hasValidImageMagicBytes(textBytes, "image/png"), false);
});

test("order access token hashing and timing-safe verification", () => {
  const { rawToken, tokenHash } = generateOrderAccessToken();
  assert.equal(rawToken.length, 64);
  assert.equal(tokenHash.length, 64);
  assert.equal(verifyOrderAccessToken(rawToken, tokenHash), true);
  assert.equal(verifyOrderAccessToken("tampered-token", tokenHash), false);
  assert.equal(verifyOrderAccessToken(null, tokenHash), false);
});

test("generateOrderNumber creates unique Serve Network order format", () => {
  const orderNum = generateOrderNumber(new Date("2026-12-26T00:00:00Z"));
  assert.match(orderNum, /^SN-20261226-[A-Z0-9]{4}$/);
});

test("isAuthorizedAdminEmail enforces ADMIN_EMAIL when set", () => {
  const prev = process.env.ADMIN_EMAIL;
  try {
    process.env.ADMIN_EMAIL = "owner@servenetwork.example";
    assert.equal(isAuthorizedAdminEmail("OWNER@servenetwork.example"), true);
    assert.equal(isAuthorizedAdminEmail("attacker@example.com"), false);
    assert.equal(isAuthorizedAdminEmail(null), false);
  } finally {
    if (prev === undefined) {
      delete process.env.ADMIN_EMAIL;
    } else {
      process.env.ADMIN_EMAIL = prev;
    }
  }
});

test("SQL migrations cover all 9 tables, RLS, atomic RPCs, and private proof bucket", () => {
  const m1 = fs.readFileSync(
    path.join(ROOT, "supabase/migrations/0001_initial_schema.sql"),
    "utf8"
  );
  const m2 = fs.readFileSync(
    path.join(ROOT, "supabase/migrations/0002_phase3_backend_and_storage.sql"),
    "utf8"
  );

  const requiredTables = [
    "profiles",
    "categories",
    "products",
    "plans",
    "offers",
    "orders",
    "order_items",
    "payment_submissions",
    "site_settings",
  ];

  for (const table of requiredTables) {
    assert.match(m1, new RegExp(`CREATE TABLE IF NOT EXISTS public\\.${table}\\b`));
    assert.match(
      m1,
      new RegExp(`ALTER TABLE public\\.${table} ENABLE ROW LEVEL SECURITY;`)
    );
  }

  assert.match(m1, /idx_profiles_single_admin/);
  assert.match(m2, /create_order_atomic/);
  assert.match(m2, /submit_manual_payment_atomic/);
  assert.match(m2, /admin_review_payment/);
  assert.match(m2, /'payment-proofs',\s*'payment-proofs',\s*FALSE/);
  assert.match(m2, /'payment_verified'/);
  assert.match(m2, /'processing'/);
  assert.match(m2, /'completed'/);
  assert.match(m2, /'submitted'/);
});

test("SUPABASE_SERVICE_ROLE_KEY is never referenced in client components", () => {
  function walk(dir: string): string[] {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    return entries.flatMap((entry) => {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) return walk(full);
      return full.endsWith(".ts") || full.endsWith(".tsx") ? [full] : [];
    });
  }

  const files = walk(path.join(ROOT, "src"));
  for (const file of files) {
    const content = fs.readFileSync(file, "utf8");
    assert.equal(
      content.includes("NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY"),
      false,
      `Forbidden NEXT_PUBLIC service role key in ${file}`
    );
    if (content.startsWith('"use client"') || content.startsWith("'use client'")) {
      assert.equal(
        content.includes("SUPABASE_SERVICE_ROLE_KEY"),
        false,
        `Service role key referenced in client file ${file}`
      );
      assert.equal(
        content.includes("supabase/admin"),
        false,
        `Admin client imported in client file ${file}`
      );
    }
  }
});
