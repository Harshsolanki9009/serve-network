import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Layers,
  ShieldCheck,
  Sparkles,
  Users,
  WalletCards,
} from "lucide-react";
import {
  ABOUT_DESCRIPTION,
  COMPLIANCE_DISCLOSURE,
  SITE_NAME,
  SITE_SUPPORTING_TAGLINE,
  SITE_TAGLINE,
  STOREFRONT_CATEGORIES,
} from "@/lib/constants";
import { getSiteSettings } from "@/lib/data/catalog";
import { MarketplaceShell } from "@/components/layout/marketplace-shell";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "About",
  description: ABOUT_DESCRIPTION,
};

const VALUE_CARDS = [
  {
    title: "Authorized Listings Only",
    description: COMPLIANCE_DISCLOSURE,
    icon: ShieldCheck,
    panelClass: "clay-panel-blue",
    iconClass: "border-[#6D9FE8]/35 bg-white text-[#29589E]",
  },
  {
    title: "Verified Manual UPI Checkout",
    description:
      "Orders are placed cleanly through website checkout and verified manually by our administrator using your UPI transaction reference before fulfillment.",
    icon: WalletCards,
    panelClass: "clay-panel-peach",
    iconClass: "border-[#F5B78D]/45 bg-white text-[#854A22]",
  },
  {
    title: "Zero Credential Harvesting",
    description:
      "Serve Network never asks customers for third-party account passwords, security PINs, or one-time passcodes at any step.",
    icon: Users,
    panelClass: "clay-panel-mint",
    iconClass: "border-[#A7CFC0]/50 bg-white text-[#225949]",
  },
] as const;

export default async function AboutPage() {
  const settings = await getSiteSettings();
  const displayName = settings.business_name?.trim() || SITE_NAME;
  const tagline = settings.tagline?.trim() || SITE_TAGLINE;

  return (
    <MarketplaceShell
      announcement={{
        enabled: settings.announcement_enabled,
        text: settings.announcement_text,
        href: settings.announcement_link,
      }}
    >
      <div className="container-page space-y-12 py-12 sm:py-16">
        {/* Editorial Introduction */}
        <section className="clay-panel-lavender p-5 sm:p-10">
          <div className="min-w-0 max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#A995E8]/40 bg-white px-3.5 py-1 text-xs font-semibold text-[#4C3988]">
              <Sparkles className="size-3.5" aria-hidden="true" />
              <span>About {displayName}</span>
            </div>
            <h1 className="page-title font-bold text-foreground break-words">
              {tagline}
            </h1>
            <p className="text-base font-semibold text-[#29589E] sm:text-lg">
              {SITE_SUPPORTING_TAGLINE}
            </p>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              {ABOUT_DESCRIPTION}
            </p>
            <div className="pt-2">
              <Button asChild size="lg" className="w-full sm:w-auto">
                <Link href="/marketplace">
                  <span>Explore Marketplace</span>
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            </div>
          </div>
        </section>

        {/* Core Service Categories */}
        <section className="space-y-6">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold tracking-wider text-primary uppercase">
              What We Offer
            </p>
            <h2 className="text-2xl font-bold tracking-tight text-foreground">
              Core Digital Product Categories
            </h2>
            <p className="max-w-2xl text-sm text-muted-foreground">
              Built for professionals, creators, developers, businesses,
              students, and everyday users across five clear categories.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {STOREFRONT_CATEGORIES.map((category) => (
              <Link
                key={category.slug}
                href={`/marketplace?category=${encodeURIComponent(category.slug)}`}
                className="clay-card-interactive flex items-start gap-3.5 p-5"
              >
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-[#6D9FE8]/30 bg-[#EFF5FD] text-[#29589E]">
                  <Layers className="size-4" aria-hidden="true" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-foreground">
                    {category.name}
                  </h3>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {category.description}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Value Propositions */}
        <section className="grid gap-6 md:grid-cols-3">
          {VALUE_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className={`${card.panelClass} space-y-3.5 p-6`}
              >
                <div
                  className={`flex size-11 items-center justify-center rounded-2xl border shadow-xs ${card.iconClass}`}
                >
                  <Icon className="size-5" aria-hidden="true" />
                </div>
                <h2 className="text-base font-bold text-foreground">
                  {card.title}
                </h2>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {card.description}
                </p>
              </div>
            );
          })}
        </section>
      </div>
    </MarketplaceShell>
  );
}
