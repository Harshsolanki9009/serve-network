import type { Metadata } from "next";
import { SITE_NAME } from "@/lib/constants";
import { getSiteSettings } from "@/lib/data/catalog";
import { MarketplaceShell } from "@/components/layout/marketplace-shell";

export const metadata: Metadata = {
  title: "Refund Policy",
  description: `Refund and cancellation policy for manual UPI orders placed on ${SITE_NAME}.`,
};

export default async function RefundPolicyPage() {
  const settings = await getSiteSettings();

  return (
    <MarketplaceShell
      announcement={{
        enabled: settings.announcement_enabled,
        text: settings.announcement_text,
        href: settings.announcement_link,
      }}
    >
      <article className="container-page max-w-3xl py-12 sm:py-16">
        <div className="clay-card space-y-8 p-6 sm:p-10">
          <header className="space-y-2 border-b border-border pb-6">
            <p className="text-xs font-semibold tracking-wider text-primary uppercase">
              Legal
            </p>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">
              Refund Policy
            </h1>
            <p className="text-sm text-muted-foreground">
              Cancellation and refund rules for {SITE_NAME} subscription orders.
            </p>
          </header>

          <section className="space-y-2.5 text-sm leading-relaxed">
            <h2 className="text-base font-semibold text-foreground">
              1. Before Fulfillment
            </h2>
            <p className="text-muted-foreground">
              If an order cannot be fulfilled after manual UPI verification (for
              example, due to an unexpected plan allocation shortage),{" "}
              {SITE_NAME} issues a full refund of the verified amount to the
              originating UPI account.
            </p>
          </section>

          <section className="space-y-2.5 text-sm leading-relaxed">
            <h2 className="text-base font-semibold text-foreground">
              2. Digital Subscriptions After Activation
            </h2>
            <p className="text-muted-foreground">
              Once an authorized subscription or license seat has been
              provisioned to your email or customer account, orders are
              generally non-refundable unless the plan fails to activate as
              specified.
            </p>
          </section>

          <section className="space-y-2.5 text-sm leading-relaxed">
            <h2 className="text-base font-semibold text-foreground">
              3. Unverified or Mistaken Transfers
            </h2>
            <p className="text-muted-foreground">
              If you sent an incorrect UPI amount or submitted the wrong UTR
              reference, contact support with your unique order number so the
              administrator can reconcile the payment manually.
            </p>
          </section>
        </div>
      </article>
    </MarketplaceShell>
  );
}
