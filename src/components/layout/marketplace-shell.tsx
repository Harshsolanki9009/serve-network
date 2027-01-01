import type { ReactNode } from "react";
import { getSiteSettings } from "@/lib/data/catalog";
import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { FloatingWhatsAppButton } from "@/components/layout/floating-whatsapp-button";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";

interface MarketplaceShellProps {
  children: ReactNode;
  announcement?: {
    enabled: boolean;
    text: string | null;
    href: string | null;
  };
}

export async function MarketplaceShell({
  children,
  announcement,
}: MarketplaceShellProps) {
  const settings = await getSiteSettings();
  const effectiveAnnouncement = announcement ?? {
    enabled: settings.announcement_enabled,
    text: settings.announcement_text,
    href: settings.announcement_link,
  };

  return (
    <div className="flex min-h-screen w-full min-w-0 flex-col bg-background text-foreground">
      <AnnouncementBar
        enabled={effectiveAnnouncement.enabled}
        text={effectiveAnnouncement.text}
        href={effectiveAnnouncement.href}
      />
      <SiteHeader communityInviteUrl={settings.community_invite_url} />
      <main className="min-w-0 flex-1 overflow-x-clip pb-16 sm:pb-0">
        {children}
      </main>
      <SiteFooter />
      <FloatingWhatsAppButton
        whatsappNumber={settings.whatsapp_number}
        whatsappChatUrl={settings.whatsapp_chat_url}
        defaultMessage={settings.whatsapp_default_message}
      />
    </div>
  );
}
