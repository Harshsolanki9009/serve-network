import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  DRAFT_CATEGORIES,
  INITIAL_DRAFT_PRODUCTS,
  getDraftProductBySlug,
} from "../src/lib/data/initial-draft-catalog.ts";
import {
  DEFAULT_COMMUNITY_INVITE_URL,
  DEFAULT_SUPPORT_EMAIL,
  DEFAULT_WHATSAPP_SUPPORT_CHAT_URL,
  HERO_HEADING,
  PRIMARY_NAV_LINKS,
  SITE_NAME,
  SITE_TAGLINE,
  STOREFRONT_CATEGORIES,
} from "../src/lib/constants.ts";
import {
  buildWhatsAppEnquiryUrl,
  buildWhatsAppPurchaseMessage,
} from "../src/lib/whatsapp.ts";
import {
  enquirySubmissionSchema,
  productMutationSchema,
} from "../src/lib/validators/admin.ts";

const ROOT = process.cwd();

test("business identity, support defaults, and navigation routes match client specification", () => {
  assert.equal(SITE_NAME, "SERVE NETWORK");
  assert.equal(SITE_TAGLINE, "Your One-Stop Digital Store");
  assert.equal(HERO_HEADING, "Everything Digital, All in One Place.");
  assert.equal(DEFAULT_SUPPORT_EMAIL, "lodhiboss99@gmail.com");
  assert.equal(
    DEFAULT_COMMUNITY_INVITE_URL,
    "https://chat.whatsapp.com/EDmcyXkPnOK26Oe62BN2Pu?s=cl&p=a&iam=2"
  );
  assert.equal(
    DEFAULT_WHATSAPP_SUPPORT_CHAT_URL,
    "https://wa.me/message/PWS4KUFR5FVXM1?src=qr"
  );
  assert.equal(STOREFRONT_CATEGORIES.length, 5);

  const expectedRoutes = [
    "/",
    "/marketplace",
    "/categories",
    "/about",
    "/contact",
    "/cart",
  ];
  assert.deepEqual(
    PRIMARY_NAV_LINKS.map((l) => l.href),
    expectedRoutes
  );

  for (const route of [
    "categories",
    "cart",
    "marketplace",
    "about",
    "contact",
    "checkout",
    "admin/enquiries",
  ]) {
    assert.ok(
      fs.existsSync(path.join(ROOT, "src/app", route, "page.tsx")),
      `Missing expected route page: src/app/${route}/page.tsx`
    );
  }
});

test("initial draft catalogue has all 35 client entries kept unpublished and separated", () => {
  assert.equal(Object.keys(DRAFT_CATEGORIES).length, 5);
  assert.equal(INITIAL_DRAFT_PRODUCTS.length, 35);

  for (const product of INITIAL_DRAFT_PRODUCTS) {
    assert.equal(product.is_published, false, `${product.name} must default to unpublished draft`);
    assert.equal(product.isDraftListing, true);
    assert.ok(product.draftPriceInr && product.draftPriceInr > 0);
    assert.equal(getDraftProductBySlug(product.slug)?.id, product.id);
  }
});

test("WhatsApp purchase helper generates exact required pre-filled message format", () => {
  const message = buildWhatsAppPurchaseMessage({
    productName: "Canva Pro",
    priceText: "199",
    durationLabel: "3 Years",
  });

  assert.equal(
    message,
    "Hello Serve Network! I want to purchase:\nProduct: Canva Pro\nPrice: ₹199\nValidity: 3 Years\nPlease share the details."
  );

  const url = buildWhatsAppEnquiryUrl({
    whatsappNumber: "+91 9876543210",
    productName: "Canva Pro",
    priceText: "₹199",
    durationLabel: "3 Years",
  });
  assert.ok(url?.startsWith("https://wa.me/919876543210?text="));

  const fallbackQrUrl = buildWhatsAppEnquiryUrl({
    whatsappNumber: null,
    whatsappChatUrl: DEFAULT_WHATSAPP_SUPPORT_CHAT_URL,
    productName: "Canva Pro",
    priceText: "₹199",
    durationLabel: "3 Years",
  });
  assert.ok(
    fallbackQrUrl?.startsWith("https://wa.me/message/PWS4KUFR5FVXM1")
  );
});

test("validators support external product links and enquiry submissions", () => {
  const prod = productMutationSchema.safeParse({
    name: "Canva Pro",
    slug: "canva-pro-3y",
    short_description: "Verified Canva design seat.",
    description: "- 3 Years access\n- Full brand kit tools",
    availability_status: "available",
    is_best_seller: true,
    popularity_score: 90,
    activation_method: "Email Invitation",
    warranty_info: "Full duration replacement support",
    external_links: [
      { title: "Official Help", url: "https://www.canva.com/help", kind: "reference" },
    ],
  });
  assert.equal(prod.success, true);

  const enq = enquirySubmissionSchema.safeParse({
    customer_name: "Aarav",
    customer_email: "aarav@example.com",
    product_name: "YouTube Premium",
    message: "Please confirm slot availability for 1 month.",
  });
  assert.equal(enq.success, true);
});
