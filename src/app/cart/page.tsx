import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/data/catalog";
import { MarketplaceShell } from "@/components/layout/marketplace-shell";
import { CartPageClient } from "@/components/cart/cart-page-client";
import { SectionHeader } from "@/components/ui/section-header";

export const metadata: Metadata = {
  title: "Cart",
  description:
    "Review your selected digital products and subscription plans before proceeding to Serve Network checkout.",
};

export default async function CartPage() {
  const settings = await getSiteSettings();

  return (
    <MarketplaceShell
      announcement={{
        enabled: settings.announcement_enabled,
        text: settings.announcement_text,
        href: settings.announcement_link,
      }}
    >
      <div className="container-page space-y-8 py-10 sm:py-14">
        <SectionHeader
          eyebrow="Shopping Cart"
          title="Your Selected Plans"
          description="Adjust quantities, inspect durations, and proceed to website checkout when ready."
        />
        <CartPageClient />
      </div>
    </MarketplaceShell>
  );
}
