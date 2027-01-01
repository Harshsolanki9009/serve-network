import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Store } from "lucide-react";
import {
  getActiveCategories,
  getBackendConnectionStatus,
  getPublishedProducts,
  getSiteSettings,
} from "@/lib/data/catalog";
import {
  DRAFT_CATEGORIES,
  INITIAL_DRAFT_PRODUCTS,
} from "@/lib/data/initial-draft-catalog";
import { MarketplaceShell } from "@/components/layout/marketplace-shell";
import { MarketplaceBrowser } from "@/components/marketplace/marketplace-browser";
import { Button } from "@/components/ui/button";
import { CardGridSkeleton, ErrorState } from "@/components/ui/state-feedback";
import type { Category, Product, SiteSettings } from "@/types/marketplace";

export const metadata: Metadata = {
  title: "Marketplace",
  description:
    "Explore OTT & Music, Design & Editing, AI Tools, Courses & Education, and Software plans with price filters, sorting, and WhatsApp purchasing.",
};

interface MarketplaceSearchParams {
  category?: string;
  spotlight?: string;
  deals?: string;
  q?: string;
}

async function MarketplaceContent({
  searchParams,
  settings,
}: {
  searchParams: Promise<MarketplaceSearchParams>;
  settings: SiteSettings;
}) {
  const resolved = await searchParams;

  let products: Product[] = [];
  let categories: Category[] = [];

  try {
    [products, categories] = await Promise.all([
      getPublishedProducts(),
      getActiveCategories(),
    ]);
  } catch (err) {
    return (
      <ErrorState
        title="Unable to load marketplace"
        description={
          err instanceof Error
            ? err.message
            : "Database query failed while loading digital products."
        }
      />
    );
  }

  const resolvedSpotlight =
    resolved.spotlight || (resolved.deals === "true" ? "offers" : "all");

  return (
    <MarketplaceBrowser
      liveProducts={products}
      draftProducts={INITIAL_DRAFT_PRODUCTS}
      categories={
        categories.length > 0 ? categories : Object.values(DRAFT_CATEGORIES)
      }
      whatsappNumber={settings.whatsapp_number}
      whatsappChatUrl={settings.whatsapp_chat_url}
      initialCategory={resolved.category || "all"}
      initialSpotlight={resolvedSpotlight}
      initialQuery={resolved.q || ""}
    />
  );
}

export default async function MarketplacePage({
  searchParams,
}: {
  searchParams: Promise<MarketplaceSearchParams>;
}) {
  const supabaseConfigured = getBackendConnectionStatus();
  const settings = await getSiteSettings();

  return (
    <MarketplaceShell
      announcement={{
        enabled: settings.announcement_enabled,
        text: settings.announcement_text,
        href: settings.announcement_link,
      }}
    >
      <div className="container-page space-y-8 py-10 sm:py-14">
        <section className="clay-card p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="space-y-2.5">
              <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-[#EFF5FD] px-3 py-1 text-xs font-semibold text-primary">
                <Store className="size-3.5" aria-hidden="true" />
                <span>SERVE NETWORK Marketplace</span>
              </div>
              <h1 className="page-title font-bold text-foreground">
                Browse Digital Subscriptions &amp; Tools
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
                Filter by category, minimum &amp; maximum INR price, availability,
                featured status, or sort by popularity and price.
              </p>
            </div>

            <Button variant="outline" size="sm" asChild className="shrink-0">
              <Link href="/categories">
                <span>Browse by Category</span>
                <ArrowRight className="size-3.5" />
              </Link>
            </Button>
          </div>

          {!supabaseConfigured ? (
            <p className="mt-5 rounded-2xl border border-primary/20 bg-[#EFF5FD] px-4 py-2.5 text-xs text-primary">
              Supabase environment credentials are not configured yet. Connect
              Supabase in <code className="font-mono font-semibold">.env.local</code>{" "}
              and verify draft listings in the Admin Dashboard to publish live
              checkout plans.
            </p>
          ) : null}
        </section>

        <Suspense fallback={<CardGridSkeleton count={8} />}>
          <MarketplaceContent searchParams={searchParams} settings={settings} />
        </Suspense>
      </div>
    </MarketplaceShell>
  );
}
