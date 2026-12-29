import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/data/catalog";
import { MarketplaceShell } from "@/components/layout/marketplace-shell";
import { CheckoutFlow } from "@/components/checkout/checkout-flow";
import { SectionHeader } from "@/components/ui/section-header";

export const metadata: Metadata = {
  title: "Checkout",
  description:
    "Review your cart, generate a unique order number, and submit your manual UPI payment reference for admin verification.",
};

export default async function CheckoutPage() {
  const settings = await getSiteSettings();

  return (
    <MarketplaceShell
      announcement={{
        enabled: settings.announcement_enabled,
        text: settings.announcement_text,
        href: settings.announcement_link,
      }}
    >
      <div className="container-page space-y-8 py-12 sm:py-16">
        <SectionHeader
          title="Website Checkout & Manual UPI Payment"
          description="Confirm your details and selected subscription plans. Orders are verified manually by the Serve Network administrator."
        />
        <CheckoutFlow settings={settings} />
      </div>
    </MarketplaceShell>
  );
}
