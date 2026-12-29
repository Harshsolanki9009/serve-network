import { ArrowUpRight, QrCode, Users } from "lucide-react";
import type { SiteSettings } from "@/types/marketplace";
import { Button } from "@/components/ui/button";

interface CommunitySectionProps {
  settings: SiteSettings;
}

export function CommunitySection({ settings }: CommunitySectionProps) {
  const hasCommunityLink = Boolean(settings.community_invite_url?.trim());
  const hasQrImage = Boolean(settings.community_qr_image_url?.trim());

  return (
    <section className="container-page">
      <div className="clay-panel-mint grid gap-6 p-5 sm:gap-8 sm:p-10 lg:grid-cols-12 lg:items-center">
        <div className="min-w-0 space-y-4 lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#A7CFC0]/55 bg-white px-3.5 py-1 text-xs font-semibold text-[#225949] shadow-xs">
            <Users className="size-3.5" aria-hidden="true" />
            <span>WhatsApp Community</span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {settings.community_title?.trim() || "Stay Connected With Serve Network"}
          </h2>
          <p className="max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
            {settings.community_description?.trim() ||
              "Join our WhatsApp community for product announcements, updates and important information."}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            {hasCommunityLink ? (
              <Button asChild size="lg">
                <a
                  href={settings.community_invite_url!}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>Join WhatsApp Community</span>
                  <ArrowUpRight className="size-4" />
                </a>
              </Button>
            ) : (
              <p className="rounded-xl border border-[#A7CFC0]/45 bg-white/90 px-4 py-2.5 text-xs font-medium text-muted-foreground">
                Community invite link will appear once configured by the
                administrator in Website Settings.
              </p>
            )}
          </div>
        </div>

        <div className="clay-card flex flex-col items-center justify-center p-6 text-center lg:col-span-5">
          {hasQrImage ? (
            <div className="space-y-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={settings.community_qr_image_url!}
                alt="Serve Network community QR code"
                className="mx-auto size-40 rounded-2xl border border-border bg-white p-2.5 object-contain shadow-sm"
              />
              <p className="text-xs text-muted-foreground">
                Scan to join the Serve Network WhatsApp community.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5 py-4">
              <div className="mx-auto flex size-14 items-center justify-center rounded-2xl border border-dashed border-[#A7CFC0] bg-[#EFF7F4] text-[#225949]">
                <QrCode className="size-6" aria-hidden="true" />
              </div>
              <p className="text-sm font-semibold text-foreground">
                Optional Community QR
              </p>
              <p className="max-w-xs text-xs leading-relaxed text-muted-foreground">
                A scannable QR image displays here automatically when uploaded in
                Website Settings.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
