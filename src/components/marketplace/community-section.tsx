import { ArrowUpRight, MessageSquare, QrCode, Users } from "lucide-react";
import {
  DEFAULT_COMMUNITY_INVITE_URL,
  DEFAULT_COMMUNITY_QR_IMAGE,
  DEFAULT_WHATSAPP_SUPPORT_QR_IMAGE,
} from "@/lib/constants";
import { resolveSupportChatUrl } from "@/lib/whatsapp";
import type { SiteSettings } from "@/types/marketplace";
import { Button } from "@/components/ui/button";

interface CommunitySectionProps {
  settings: SiteSettings;
}

/**
 * Dedicated WhatsApp Support Section (separate from Community Invitation).
 * Displays the customer support QR and direct chat CTA.
 */
export function WhatsAppSupportSection({ settings }: CommunitySectionProps) {
  const supportUrl = resolveSupportChatUrl(
    settings.whatsapp_number,
    settings.whatsapp_chat_url,
    settings.whatsapp_default_message
  );
  const supportQrUrl =
    settings.whatsapp_support_qr_url?.trim() || DEFAULT_WHATSAPP_SUPPORT_QR_IMAGE;

  return (
    <section className="container-page">
      <div className="clay-card grid gap-6 border border-primary/15 bg-gradient-to-br from-white to-[#EFF5FD] p-5 sm:gap-8 sm:p-10 lg:grid-cols-12 lg:items-center">
        <div className="min-w-0 space-y-4 lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-[#EFF5FD] px-3.5 py-1 text-xs font-semibold text-primary">
            <MessageSquare className="size-3.5" aria-hidden="true" />
            <span>Direct WhatsApp Customer Support</span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Instant Purchase &amp; Order Support on WhatsApp
          </h2>
          <p className="max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
            Have questions about plan validity, activation steps, or order status?
            Message Serve Network&apos;s official support desk directly or scan the
            support QR code with your phone camera.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Button asChild size="lg" className="w-full sm:w-auto">
              <a href={supportUrl} target="_blank" rel="noopener noreferrer">
                <MessageSquare className="size-4" />
                <span>Chat With Support</span>
                <ArrowUpRight className="size-4" />
              </a>
            </Button>
          </div>
        </div>

        <div className="clay-card flex flex-col items-center justify-center p-5 text-center sm:p-6 lg:col-span-5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={supportQrUrl}
            alt="Serve Network WhatsApp Business Support QR Code"
            className="mx-auto size-44 rounded-2xl border border-border bg-white p-1.5 object-contain shadow-xs sm:size-48"
          />
          <p className="mt-3 text-sm font-bold text-foreground">
            Scan to Chat With Support
          </p>
          <p className="mt-1 max-w-xs text-xs text-muted-foreground">
            Direct Serve Network WhatsApp Business chat (separate from the
            community group).
          </p>
        </div>
      </div>
    </section>
  );
}

/**
 * Dedicated Join Our WhatsApp Community Section (distinct from Support QR).
 */
export function CommunitySection({ settings }: CommunitySectionProps) {
  const communityInviteUrl =
    settings.community_invite_url?.trim() || DEFAULT_COMMUNITY_INVITE_URL;
  const communityQrUrl =
    settings.community_qr_image_url?.trim() || DEFAULT_COMMUNITY_QR_IMAGE;

  return (
    <section className="container-page">
      <div className="clay-panel-blue grid gap-6 p-5 sm:gap-8 sm:p-10 lg:grid-cols-12 lg:items-center">
        <div className="min-w-0 space-y-4 lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-white px-3.5 py-1 text-xs font-semibold text-primary shadow-xs">
            <Users className="size-3.5" aria-hidden="true" />
            <span>WhatsApp Community Group</span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {settings.community_title?.trim() || "Join Our WhatsApp Community"}
          </h2>
          <p className="max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
            {settings.community_description?.trim() ||
              "Stay updated on new digital tools, restocks, price drops, and verified announcements."}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Button asChild size="lg" className="w-full sm:w-auto">
              <a
                href={communityInviteUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Users className="size-4" />
                <span>Join Community</span>
                <ArrowUpRight className="size-4" />
              </a>
            </Button>
          </div>
        </div>

        <div className="clay-card flex flex-col items-center justify-center p-5 text-center sm:p-6 lg:col-span-5">
          {communityQrUrl ? (
            <div className="space-y-2.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={communityQrUrl}
                alt="Serve Network WhatsApp Community QR Code"
                className="mx-auto size-44 rounded-2xl border border-border bg-white p-2 object-contain shadow-xs"
              />
              <p className="text-sm font-bold text-foreground">Scan to Join</p>
              <p className="text-xs text-muted-foreground">
                Join the Serve Network WhatsApp announcement community.
              </p>
            </div>
          ) : (
            <div className="space-y-3 py-3">
              <div className="mx-auto flex size-14 items-center justify-center rounded-2xl border border-dashed border-primary/40 bg-[#EFF5FD] text-primary">
                <QrCode className="size-6" aria-hidden="true" />
              </div>
              <p className="text-sm font-bold text-foreground">Scan to Join</p>
              <p className="max-w-xs text-xs leading-relaxed text-muted-foreground">
                Use the Join Community button or upload a dedicated group-invite
                QR image in Admin Settings (kept separate from Customer Support QR).
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
