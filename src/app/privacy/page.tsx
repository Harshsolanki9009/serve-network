import type { Metadata } from "next";
import { SITE_NAME } from "@/lib/constants";
import { getSiteSettings } from "@/lib/data/catalog";
import { MarketplaceShell } from "@/components/layout/marketplace-shell";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `Privacy policy for ${SITE_NAME} website checkout, manual UPI verification, and customer data handling.`,
};

export default async function PrivacyPage() {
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
              Privacy Policy
            </h1>
            <p className="text-sm text-muted-foreground">
              How {SITE_NAME} handles checkout information and manual payment
              records.
            </p>
          </header>

          <section className="space-y-2.5 text-sm leading-relaxed">
            <h2 className="text-base font-semibold text-foreground">
              1. Information We Collect
            </h2>
            <p className="text-muted-foreground">
              During website checkout, {SITE_NAME} collects only the information
              needed to process and verify your order: your name, email
              address, phone number, selected subscription plans, and the UPI
              transaction reference (plus optional payment proof) you submit.
            </p>
          </section>

          <section className="space-y-2.5 text-sm leading-relaxed">
            <h2 className="text-base font-semibold text-foreground">
              2. Credentials We Never Collect
            </h2>
            <p className="text-muted-foreground">
              {SITE_NAME} never requests or stores passwords, security PINs, or
              one-time passcodes (OTPs) for any third-party software service or
              bank/UPI application.
            </p>
          </section>

          <section className="space-y-2.5 text-sm leading-relaxed">
            <h2 className="text-base font-semibold text-foreground">
              3. Access &amp; Storage Security
            </h2>
            <p className="text-muted-foreground">
              Order details and payment verification records are restricted by
              database Row Level Security policies so that customers can view
              only their own records and only the authorized {SITE_NAME}{" "}
              administrator can inspect and verify payment submissions.
            </p>
          </section>
        </div>
      </article>
    </MarketplaceShell>
  );
}
