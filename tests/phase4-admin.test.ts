import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  calculateOfferAdjustedPrice,
  categoryMutationSchema,
  isOfferCurrentlyActive,
  offerMutationSchema,
  planMutationSchema,
  productMutationSchema,
  siteSettingsMutationSchema,
} from "../src/lib/validators/admin.ts";
import {
  getAllowedNextOrderStatuses,
  isValidOrderStatusTransition,
} from "../src/lib/validators/order-transitions.ts";
import { isAuthorizedAdminEmail } from "../src/lib/supabase/config.ts";

const ROOT = process.cwd();

test("productMutationSchema validates slugs, descriptions, and availability", () => {
  const valid = productMutationSchema.safeParse({
    category_id: "11111111-1111-4111-8111-111111111111",
    name: "Cloud IDE Suite",
    slug: "cloud-ide-suite",
    short_description: "Authorized annual cloud developer workspace.",
    description:
      "Full workspace licensing managed directly through Serve Network.",
    logo_url: "https://example.com/logo.png",
    availability_status: "available",
    is_featured: true,
    is_student_offer: false,
    offer_label: "Annual Plan",
    is_published: true,
    sort_order: 1,
  });
  assert.equal(valid.success, true);

  const badSlug = productMutationSchema.safeParse({
    name: "Cloud IDE Suite",
    slug: "Invalid Slug!",
    short_description: "Authorized annual cloud developer workspace.",
    description: "Valid description length.",
    availability_status: "available",
  });
  assert.equal(badSlug.success, false);
});

test("categoryMutationSchema validates slug and name rules", () => {
  const valid = categoryMutationSchema.safeParse({
    name: "Productivity",
    slug: "productivity",
    description: "Workspace and notes suites.",
    sort_order: 1,
    is_active: true,
  });
  assert.equal(valid.success, true);

  const invalid = categoryMutationSchema.safeParse({
    name: "A",
    slug: "A",
  });
  assert.equal(invalid.success, false);
});

test("planMutationSchema validates selling price and genuine comparison price", () => {
  const valid = planMutationSchema.safeParse({
    product_id: "11111111-1111-4111-8111-111111111111",
    name: "Pro Annual",
    duration_label: "12 Months",
    price: 999,
    compare_at_price: 1499,
    currency: "inr",
    availability_status: "available",
    is_student_eligible: false,
    is_active: true,
    sort_order: 0,
  });
  assert.equal(valid.success, true);
  if (valid.success) {
    assert.equal(valid.data.currency, "INR");
  }

  const negativePrice = planMutationSchema.safeParse({
    product_id: "11111111-1111-4111-8111-111111111111",
    name: "Pro",
    duration_label: "1 Month",
    price: -10,
    availability_status: "available",
  });
  assert.equal(negativePrice.success, false);

  const fakeComparePrice = planMutationSchema.safeParse({
    product_id: "11111111-1111-4111-8111-111111111111",
    name: "Pro",
    duration_label: "1 Month",
    price: 500,
    compare_at_price: 400,
    availability_status: "available",
  });
  assert.equal(fakeComparePrice.success, false);
});

test("offer validation blocks expired, scheduled, inactive, and >100% discounts", () => {
  const now = new Date("2026-12-26T12:00:00Z");

  assert.equal(
    isOfferCurrentlyActive(
      {
        is_active: true,
        starts_at: "2026-12-20T00:00:00Z",
        ends_at: "2026-12-30T00:00:00Z",
      },
      now
    ),
    true
  );

  // Expired offer cannot apply
  assert.equal(
    calculateOfferAdjustedPrice(
      1000,
      {
        is_active: true,
        discount_type: "percentage",
        discount_value: 20,
        starts_at: "2026-12-01T00:00:00Z",
        ends_at: "2026-12-25T00:00:00Z",
      },
      now
    ),
    1000
  );

  // Inactive offer cannot apply
  assert.equal(
    calculateOfferAdjustedPrice(
      1000,
      {
        is_active: false,
        discount_type: "fixed",
        discount_value: 200,
        starts_at: null,
        ends_at: null,
      },
      now
    ),
    1000
  );

  // Active valid offer applies cleanly
  assert.equal(
    calculateOfferAdjustedPrice(
      1000,
      {
        is_active: true,
        discount_type: "percentage",
        discount_value: 25,
        starts_at: null,
        ends_at: "2026-12-31T00:00:00Z",
      },
      now
    ),
    750
  );

  const over100 = offerMutationSchema.safeParse({
    label: "Invalid Discount",
    discount_type: "percentage",
    discount_value: 150,
    is_active: true,
  });
  assert.equal(over100.success, false);

  const badDates = offerMutationSchema.safeParse({
    label: "Backwards Window",
    starts_at: "2026-12-28T00:00:00Z",
    ends_at: "2026-12-27T00:00:00Z",
    is_active: true,
  });
  assert.equal(badDates.success, false);
});

test("order status transition state machine blocks invalid transitions", () => {
  assert.equal(
    isValidOrderStatusTransition("pending_payment", "payment_submitted"),
    true
  );
  assert.equal(
    isValidOrderStatusTransition("payment_submitted", "payment_verified"),
    true
  );
  assert.equal(
    isValidOrderStatusTransition("payment_verified", "processing"),
    true
  );
  assert.equal(isValidOrderStatusTransition("processing", "completed"), true);

  // Forbidden shortcuts and terminal reversals
  assert.equal(
    isValidOrderStatusTransition("pending_payment", "completed"),
    false
  );
  assert.equal(
    isValidOrderStatusTransition("completed", "processing"),
    false
  );
  assert.equal(
    isValidOrderStatusTransition("cancelled", "payment_verified"),
    false
  );
  assert.deepEqual(getAllowedNextOrderStatuses("completed"), []);
});

test("siteSettingsMutationSchema validates UPI IDs, URLs, and emails", () => {
  const valid = siteSettingsMutationSchema.safeParse({
    business_name: "Serve Network",
    tagline: "Premium Digital Subscriptions & Services.",
    upi_id: "servenetwork@okaxis",
    upi_payee_name: "Serve Network",
    whatsapp_number: "+91 9000000000",
    community_invite_url: "https://chat.whatsapp.com/example",
    support_email: "support@example.com",
    announcement_enabled: true,
    announcement_text: "Verified catalog updates live.",
    announcement_link: "/marketplace",
  });
  assert.equal(valid.success, true);

  const invalidUpi = siteSettingsMutationSchema.safeParse({
    upi_id: "not-a-valid-upi",
  });
  assert.equal(invalidUpi.success, false);

  const invalidUrl = siteSettingsMutationSchema.safeParse({
    community_invite_url: "javascript:alert(1)",
  });
  assert.equal(invalidUrl.success, false);
});

test("every protected admin API route enforces requireAdminApi() server-side", () => {
  const adminApiDir = path.join(ROOT, "src/app/api/admin");

  function walkRoutes(dir: string): string[] {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    return entries.flatMap((entry) => {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) return walkRoutes(full);
      return entry.name === "route.ts" ? [full] : [];
    });
  }

  const routeFiles = walkRoutes(adminApiDir);
  assert.ok(routeFiles.length >= 10);

  for (const file of routeFiles) {
    const normalized = file.replace(/\\/g, "/");
    if (
      normalized.endsWith("/auth/login/route.ts") ||
      normalized.endsWith("/auth/logout/route.ts")
    ) {
      continue;
    }

    const content = fs.readFileSync(file, "utf8");
    assert.match(
      content,
      /requireAdminApi/,
      `Admin API route missing requireAdminApi(): ${file}`
    );
  }
});

test("Phase 4 SQL migration enforces duplicate payment lock and authorization", () => {
  const m3 = fs.readFileSync(
    path.join(ROOT, "supabase/migrations/0003_phase4_admin_enhancements.sql"),
    "utf8"
  );
  assert.match(m3, /compare_at_price/);
  assert.match(m3, /discount_type/);
  assert.match(m3, /business_name/);
  assert.match(m3, /Payment submission has already been reviewed/);
  assert.match(m3, /IF NOT public\.is_admin\(\)/);
  assert.match(m3, /is_offer_currently_valid/);
});

test("single-admin identity helper rejects non-configured emails", () => {
  const prev = process.env.ADMIN_EMAIL;
  try {
    process.env.ADMIN_EMAIL = "single-admin@servenetwork.example";
    assert.equal(
      isAuthorizedAdminEmail("single-admin@servenetwork.example"),
      true
    );
    assert.equal(
      isAuthorizedAdminEmail("imposter@servenetwork.example"),
      false
    );
  } finally {
    if (prev === undefined) delete process.env.ADMIN_EMAIL;
    else process.env.ADMIN_EMAIL = prev;
  }
});
