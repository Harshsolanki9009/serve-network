import type { Metadata } from "next";
import { COMPLIANCE_DISCLOSURE, SITE_NAME } from "@/lib/constants";
import { getSiteSettings } from "@/lib/data/catalog";
import { MarketplaceShell } from "@/components/layout/marketplace-shell";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: `Terms and conditions governing orders and manual UPI verification on ${SITE_NAME}.`,
};

export default async function TermsPage() {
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
              Terms &amp; Conditions
            </h1>
            <p className="text-sm text-muted-foreground">
              Guidelines for placing orders and completing manual UPI payments
              on {SITE_NAME}.
            </p>
          </header>

          <section className="space-y-2.5 text-sm leading-relaxed">
            <h2 className="text-base font-semibold text-foreground">
              1. Authorized Catalog &amp; Pricing Snapshots
            </h2>
            <p className="text-muted-foreground">
              {COMPLIANCE_DISCLOSURE} When an order is created, the selected
              plan name, duration, and price are recorded as an immutable order
              item snapshot.
            </p>
          </section>

          <section className="space-y-2.5 text-sm leading-relaxed">
            <h2 className="text-base font-semibold text-foreground">
              2. Manual UPI Payment Verification
            </h2>
            <p className="text-muted-foreground">
              Submitting a transaction reference or payment screenshot places an
              order in{" "}
              <code className="rounded bg-surface-secondary px-1.5 py-0.5 font-mono text-xs text-foreground">
                payment_submitted
              </code>{" "}
              status. Fulfillment begins only after the single authorized{" "}
              {SITE_NAME} administrator manually confirms the transaction against
              received funds.
            </p>
          </section>

          <section className="space-y-2.5 text-sm leading-relaxed">
            <h2 className="text-base font-semibold text-foreground">
              3. Accurate Customer Details
            </h2>
            <p className="text-muted-foreground">
              Customers are responsible for providing an accurate email
              address, phone number, and genuine UPI reference ID. Duplicate or
              unverifiable transaction references may be rejected during manual
              review.
            </p>
          </section>
        </div>
      </article>
    </MarketplaceShell>
  );
}
