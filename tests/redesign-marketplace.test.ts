import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  DEMO_CATEGORIES,
  DEMO_PRODUCTS,
  getDemoProductBySlug,
} from "../src/lib/data/demo-catalog.ts";
import {
  PRIMARY_NAV_LINKS,
  SITE_NAME,
  SITE_TAGLINE,
  STOREFRONT_CATEGORIES,
} from "../src/lib/constants.ts";

const ROOT = process.cwd();

test("business identity and separated navigation routes match Serve Network specification", () => {
  assert.equal(SITE_NAME, "Serve Network");
  assert.equal(SITE_TAGLINE, "Your Digital World. One Marketplace.");
  assert.equal(STOREFRONT_CATEGORIES.length, 6);

  const slugs = new Set(STOREFRONT_CATEGORIES.map((c) => c.slug));
  assert.equal(slugs.size, 6);

  const expectedRoutes = ["/", "/marketplace", "/categories", "/about", "/contact", "/cart"];
  assert.deepEqual(
    PRIMARY_NAV_LINKS.map((l) => l.href),
    expectedRoutes
  );

  for (const route of ["categories", "cart", "marketplace", "about", "contact", "checkout"]) {
    assert.ok(
      fs.existsSync(path.join(ROOT, "src/app", route, "page.tsx")),
      `Missing expected route page: src/app/${route}/page.tsx`
    );
  }
});

test("demo catalog stays strictly isolated, badged, and non-purchasable", () => {
  assert.ok(DEMO_PRODUCTS.length >= 8);
  assert.equal(Object.keys(DEMO_CATEGORIES).length, 6);

  for (const product of DEMO_PRODUCTS) {
    assert.equal(product.isDemo, true, `${product.name} must set isDemo=true`);
    assert.equal(
      (product.plans ?? []).length,
      0,
      `${product.name} must have zero purchasable plans or invented prices`
    );
    assert.equal(
      product.offers?.length ?? 0,
      0,
      `${product.name} must not invent live promotional offers`
    );
    assert.ok(
      product.id.startsWith("demo-"),
      `${product.name} must use demo- prefixed id`
    );
    assert.equal(getDemoProductBySlug(product.slug)?.id, product.id);
  }

  const homepage = fs.readFileSync(path.join(ROOT, "src/app/page.tsx"), "utf8");
  assert.ok(homepage.includes('slug: "demo-netflix"'));
  assert.ok(homepage.includes('slug: "demo-microsoft-365"'));
});

test("globals.css enforces Colorful Clean Light Claymorphism palette and section panels", () => {
  const css = fs.readFileSync(path.join(ROOT, "src/app/globals.css"), "utf8");
  for (const token of [
    "#F7F6F2",
    "#FFFFFF",
    "#202124",
    "#747780",
    "#6D9FE8",
    "#A995E8",
    "#F28D83",
    "#F5B78D",
    "#A7CFC0",
    "#E8E8E5",
    ".clay-card",
    ".clay-inset",
    ".clay-panel-blue",
    ".clay-panel-lavender",
    ".clay-panel-peach",
    ".clay-panel-mint",
    ".clay-panel-coral",
  ]) {
    assert.ok(css.includes(token), `globals.css missing design token: ${token}`);
  }
});
