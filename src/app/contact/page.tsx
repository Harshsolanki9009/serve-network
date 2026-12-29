import type { Metadata } from "next";
import Link from "next/link";
import {
  HelpCircle,
  Mail,
  MessageSquare,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { SITE_NAME } from "@/lib/constants";
import { getSiteSettings } from "@/lib/data/catalog";
import { buildWhatsAppEnquiryUrl } from "@/lib/whatsapp";
import { MarketplaceShell } from "@/components/layout/marketplace-shell";
import { CommunitySection } from "@/components/marketplace/community-section";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Contact",
  description: `Contact ${SITE_NAME} for subscription questions, API access clarifications, and manual UPI verification support.`,
};

const SUPPORT_FAQS = [
  {
    q: "How are manual UPI payments verified?",
    a: "After you create an order at checkout, transfer the exact amount to the configured UPI details and submit your transaction reference (UTR). Our administrator verifies the settlement manually before fulfillment starts.",
  },
  {
    q: "Will my order price ever change after checkout?",
    a: "No. Each order records an immutable product, plan, duration, and price snapshot in order_items at the moment the order is created.",
  },
  {
    q: "Does Serve Network need my third-party account password or OTP?",
    a: "Never. Serve Network never collects customer passwords, bank PINs, or one-time passcodes for any software service or payment app.",
  },
  {
    q: "How are developer API plans delivered?",
    a: "API products specify their access model, billing validity, usage limits, and server-side delivery approach directly on their product detail page without exposing private API credentials in browser code.",
  },
] as const;

export default async function ContactPage() {
  const settings = await getSiteSettings();
  const whatsappUrl = buildWhatsAppEnquiryUrl({
    whatsappNumber: settings.whatsapp_number,
    productName: "General Support",
    customIntro:
      settings.whatsapp_default_message ||
      "Hello Serve Network, I need assistance with an order or digital subscription plan.",
  });

  return (
    <MarketplaceShell
      announcement={{
        enabled: settings.announcement_enabled,
        text: settings.announcement_text,
        href: settings.announcement_link,
      }}
    >
      <div className="space-y-12 py-12 sm:py-16">
        <div className="container-page space-y-10">
          {/* Attractive Support Hero */}
          <section className="clay-panel-blue p-5 sm:p-10">
            <div className="min-w-0 max-w-2xl space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#6D9FE8]/35 bg-white px-3.5 py-1 text-xs font-semibold text-[#29589E]">
                <ShieldCheck className="size-3.5" aria-hidden="true" />
                <span>Customer Support Desk</span>
              </div>
              <h1 className="page-title font-bold text-foreground break-words">
                Contact &amp; Support
              </h1>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                Get help with plan availability, API quota specifications, or
                manual UPI transaction reference updates. All official channels
                load directly from Serve Network website settings.
              </p>
            </div>
          </section>

          {/* Distinct Accent Support Cards */}
          <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="clay-panel-mint min-w-0 space-y-4 p-5 sm:p-7">
              <div className="flex items-center gap-3">
                <div className="flex size-11 items-center justify-center rounded-2xl border border-[#A7CFC0]/50 bg-white text-[#225949] shadow-xs">
                  <MessageSquare className="size-5" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-foreground">
                    WhatsApp Support
                  </h2>
                  <p className="text-xs font-medium text-[#225949]">
                    Direct enquiry &amp; order assistance
                  </p>
                </div>
              </div>

              {whatsappUrl ? (
                <div className="space-y-3.5 pt-1">
                  <p className="text-sm text-muted-foreground">
                    Start a WhatsApp chat with your product enquiry or unique
                    order number prefilled.
                  </p>
                  <Button asChild size="lg">
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Open WhatsApp Support
                    </a>
                  </Button>
                </div>
              ) : (
                <p className="rounded-2xl border border-[#A7CFC0]/45 bg-white/85 p-4 text-xs leading-relaxed text-muted-foreground">
                  WhatsApp support number is not configured yet. It appears here
                  automatically once set by the administrator in Website
                  Settings.
                </p>
              )}
            </div>

            <div className="clay-panel-lavender min-w-0 space-y-4 p-5 sm:p-7">
              <div className="flex items-center gap-3">
                <div className="flex size-11 items-center justify-center rounded-2xl border border-[#A995E8]/40 bg-white text-[#4C3988] shadow-xs">
                  <Mail className="size-5" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-foreground">
                    Support Email
                  </h2>
                  <p className="text-xs font-medium text-[#4C3988]">
                    Order verification &amp; policy inquiries
                  </p>
                </div>
              </div>

              {settings.support_email ? (
                <div className="space-y-3 pt-1">
                  <p className="text-sm text-muted-foreground">
                    Include your Serve Network order number when writing about an
                    existing UPI payment submission:
                  </p>
                  <a
                    href={`mailto:${settings.support_email}`}
                    className="inline-block rounded-xl border border-[#A995E8]/35 bg-white px-4 py-2 font-mono text-sm font-semibold text-[#4C3988] transition-colors hover:border-[#A995E8]"
                  >
                    {settings.support_email}
                  </a>
                </div>
              ) : (
                <p className="rounded-2xl border border-[#A995E8]/35 bg-white/85 p-4 text-xs leading-relaxed text-muted-foreground">
                  Support email address is awaiting administrator configuration
                  in Website Settings.
                </p>
              )}
            </div>
          </section>

          <div className="clay-card flex items-start gap-3 p-5 text-xs leading-relaxed text-muted-foreground">
            <ShieldAlert className="mt-0.5 size-4 shrink-0 text-primary" />
            <p>
              To submit a UPI transaction reference for an active cart order,
              complete the{" "}
              <Link
                href="/checkout"
                className="font-semibold text-primary underline underline-offset-4"
              >
                Checkout
              </Link>{" "}
              workflow. Never share third-party passwords or OTPs with anyone.
            </p>
          </div>

          {/* Grounded FAQ Section */}
          <section className="space-y-6">
            <div className="flex items-center gap-2.5">
              <div className="flex size-9 items-center justify-center rounded-xl border border-[#F5B78D]/45 bg-[#FDF5EE] text-[#854A22]">
                <HelpCircle className="size-4" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-foreground">
                  Frequently Asked Questions
                </h2>
                <p className="text-xs text-muted-foreground">
                  Clear answers on checkout, manual UPI verification, and privacy.
                </p>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {SUPPORT_FAQS.map((faq) => (
                <div key={faq.q} className="clay-card space-y-2 p-5">
                  <h3 className="text-sm font-bold text-foreground">{faq.q}</h3>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {faq.a}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>

        <CommunitySection settings={settings} />
      </div>
    </MarketplaceShell>
  );
}
