import Link from "next/link";
import { Mail, MessageSquare, Users } from "lucide-react";
import {
  ABOUT_DESCRIPTION,
  COMPLIANCE_DISCLOSURE,
  DEFAULT_COMMUNITY_INVITE_URL,
  DEFAULT_SUPPORT_EMAIL,
  LEGAL_NAV_LINKS,
  PRIMARY_NAV_LINKS,
  SITE_NAME,
  SITE_TAGLINE,
  STOREFRONT_CATEGORIES,
} from "@/lib/constants";
import { getSiteSettings } from "@/lib/data/catalog";
import { resolveSupportChatUrl } from "@/lib/whatsapp";
import { ServeLogo } from "@/components/brand/serve-logo";

async function getCopyrightYear() {
  "use cache";
  return new Date().getFullYear();
}

export async function SiteFooter() {
  const [year, settings] = await Promise.all([
    getCopyrightYear(),
    getSiteSettings(),
  ]);

  const displayName = settings.business_name?.trim() || SITE_NAME;
  const tagline = settings.tagline?.trim() || SITE_TAGLINE;
  const disclosure = settings.footer_text?.trim() || COMPLIANCE_DISCLOSURE;
  const supportEmail = settings.support_email?.trim() || DEFAULT_SUPPORT_EMAIL;
  const communityInviteUrl =
    settings.community_invite_url?.trim() || DEFAULT_COMMUNITY_INVITE_URL;
  const supportUrl = resolveSupportChatUrl(
    settings.whatsapp_number,
    settings.whatsapp_chat_url
  );

  return (
    <footer className="mt-auto border-t border-border bg-white">
      <div className="container-page py-12 sm:py-14">
        <div className="grid gap-8 sm:gap-10 md:grid-cols-12">
          <div className="min-w-0 space-y-3.5 md:col-span-4">
            <ServeLogo href="/" size="md" />
            <p className="text-sm font-bold text-primary">{tagline}</p>
            <p className="max-w-sm text-xs leading-relaxed text-muted-foreground">
              {ABOUT_DESCRIPTION}
            </p>
            <div className="space-y-1.5 pt-1 text-xs">
              <a
                href={`mailto:${supportEmail}`}
                className="inline-flex items-center gap-2 font-medium text-foreground transition-colors hover:text-primary"
              >
                <Mail className="size-3.5 text-primary" aria-hidden="true" />
                <span>{supportEmail}</span>
              </a>
              <div className="flex flex-wrap gap-3 pt-1">
                <a
                  href={supportUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline"
                >
                  <MessageSquare className="size-3.5" aria-hidden="true" />
                  <span>WhatsApp Support</span>
                </a>
                <a
                  href={communityInviteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-semibold text-foreground hover:text-primary hover:underline"
                >
                  <Users className="size-3.5" aria-hidden="true" />
                  <span>Join Community</span>
                </a>
              </div>
            </div>
            <p className="max-w-sm text-[11px] leading-relaxed text-subtle-foreground">
              {disclosure}
            </p>
          </div>

          <div className="min-w-0 space-y-3 md:col-span-2">
            <h2 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              Marketplace
            </h2>
            <ul className="space-y-2 text-sm">
              {PRIMARY_NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-muted-foreground transition-colors hover:text-primary"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="min-w-0 space-y-3 md:col-span-3">
            <h2 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              Categories
            </h2>
            <ul className="space-y-2 text-sm">
              {STOREFRONT_CATEGORIES.map((category) => (
                <li key={category.slug}>
                  <Link
                    href={`/marketplace?category=${encodeURIComponent(category.slug)}`}
                    className="text-muted-foreground transition-colors hover:text-primary"
                  >
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="min-w-0 space-y-3 md:col-span-3">
            <h2 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              Legal &amp; Portal
            </h2>
            <ul className="space-y-2 text-sm">
              {LEGAL_NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-muted-foreground transition-colors hover:text-primary"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/admin"
                  className="text-muted-foreground transition-colors hover:text-primary"
                >
                  Admin Portal
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-border pt-6 text-xs text-subtle-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {year} {displayName}. All rights reserved.
          </p>
          <p>
            Your One-Stop Digital Store &middot; Support:{" "}
            <a
              href={`mailto:${supportEmail}`}
              className="font-medium text-foreground hover:text-primary"
            >
              {supportEmail}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
