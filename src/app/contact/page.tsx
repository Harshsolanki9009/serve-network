import type { Metadata } from "next";
import Link from "next/link";
import { Mail, MessageSquare, ShieldAlert, ShieldCheck } from "lucide-react";
import { DEFAULT_SUPPORT_EMAIL, SITE_NAME } from "@/lib/constants";
import { getSiteSettings } from "@/lib/data/catalog";
import { resolveSupportChatUrl } from "@/lib/whatsapp";
import { ContactEnquiryForm } from "@/components/contact/contact-enquiry-form";
import { MarketplaceShell } from "@/components/layout/marketplace-shell";
import {
  CommunitySection,
  WhatsAppSupportSection,
} from "@/components/marketplace/community-section";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Contact",
  description: `Contact ${SITE_NAME} at ${DEFAULT_SUPPORT_EMAIL} or via WhatsApp Support for product availability and order help.`,
};

export default async function ContactPage() {
  const settings = await getSiteSettings();
  const supportEmail = settings.support_email?.trim() || DEFAULT_SUPPORT_EMAIL;
  const whatsappUrl = resolveSupportChatUrl(
    settings.whatsapp_number,
    settings.whatsapp_chat_url,
    settings.whatsapp_default_message
  );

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
          {/* Support Hero */}
          <section className="clay-panel-blue p-5 sm:p-10">
            <div className="min-w-0 max-w-2xl space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-white px-3.5 py-1 text-xs font-semibold text-primary">
                <ShieldCheck className="size-3.5" aria-hidden="true" />
                <span>Customer Support Desk</span>
              </div>
              <h1 className="page-title font-bold text-foreground break-words">
                Contact &amp; Support
              </h1>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                Reach Serve Network directly on WhatsApp or via support email for
                pricing clarifications, draft listing confirmation, and order help.
              </p>
            </div>
          </section>

          {/* Direct Channels + Enquiry Form */}
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-5">
              <div className="clay-card space-y-4 p-6">
                <div className="flex items-center gap-3">
                  <div className="flex size-11 items-center justify-center rounded-2xl border border-primary/25 bg-[#EFF5FD] text-primary">
                    <MessageSquare className="size-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-foreground">
                      WhatsApp Business Support
                    </h2>
                    <p className="text-xs font-medium text-primary">
                      Direct customer chat
                    </p>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">
                  Chat directly with Serve Network on WhatsApp for product
                  enquiries and slot availability.
                </p>
                <Button asChild size="lg" className="w-full sm:w-auto">
                  <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                    Open WhatsApp Support
                  </a>
                </Button>
              </div>

              <div className="clay-panel-blue space-y-4 p-6">
                <div className="flex items-center gap-3">
                  <div className="flex size-11 items-center justify-center rounded-2xl border border-primary/25 bg-white text-primary">
                    <Mail className="size-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-foreground">
                      Support Email
                    </h2>
                    <p className="text-xs font-medium text-primary">
                      Official email desk
                    </p>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">
                  Write to us directly for licensing, billing, or order follow-ups:
                </p>
                <a
                  href={`mailto:${supportEmail}`}
                  className="inline-block break-all rounded-xl border border-primary/25 bg-white px-4 py-2 font-mono text-sm font-semibold text-primary hover:border-primary"
                >
                  {supportEmail}
                </a>
              </div>
            </div>

            <div className="clay-card p-6 sm:p-8 lg:col-span-7">
              <div className="mb-5 space-y-1">
                <h2 className="text-xl font-bold text-foreground">
                  Send an Enquiry
                </h2>
                <p className="text-xs text-muted-foreground">
                  Submitted enquiries are stored securely and managed in the Serve
                  Network Admin Dashboard.
                </p>
              </div>
              <ContactEnquiryForm />
            </div>
          </section>

          <div className="clay-card flex items-start gap-3 p-5 text-xs leading-relaxed text-muted-foreground">
            <ShieldAlert className="mt-0.5 size-4 shrink-0 text-primary" />
            <p>
              To submit a manual UPI transaction reference for an active cart
              order, visit{" "}
              <Link
                href="/checkout"
                className="font-semibold text-primary underline underline-offset-4"
              >
                Checkout
              </Link>
              . Never share third-party passwords or OTPs.
            </p>
          </div>
        </div>

        <WhatsAppSupportSection settings={settings} />
        <CommunitySection settings={settings} />
      </div>
    </MarketplaceShell>
  );
}
