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
import { DEMO_CATEGORIES, DEMO_PRODUCTS } from "@/lib/data/demo-catalog";
import { MarketplaceShell } from "@/components/layout/marketplace-shell";
import { MarketplaceBrowser } from "@/components/marketplace/marketplace-browser";
import { Button } from "@/components/ui/button";
import { CardGridSkeleton, ErrorState } from "@/components/ui/state-feedback";
import type { Category, Product } from "@/types/marketplace";

export const metadata: Metadata = {
  title: "Marketplace",
  description:
    "Browse streaming subscriptions, productivity software, AI tools, design platforms, and developer APIs with clear plans and transparent pricing.",
};

interface MarketplaceSearchParams {
  category?: string;
  deals?: string;
  q?: string;
}

async function MarketplaceContent({
  searchParams,
}: {
  searchParams: Promise<MarketplaceSearchParams>;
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

  return (
    <MarketplaceBrowser
      liveProducts={products}
      demoProducts={DEMO_PRODUCTS}
      categories={
        categories.length > 0 ? categories : Object.values(DEMO_CATEGORIES)
      }
      initialCategory={resolved.category || "all"}
      initialDealsOnly={resolved.deals === "true"}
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
              <div className="inline-flex items-center gap-2 rounded-full border border-[#6D9FE8]/35 bg-[#EFF5FD] px-3 py-1 text-xs font-semibold text-[#29589E]">
                <Store className="size-3.5" aria-hidden="true" />
                <span>Serve Network Storefront</span>
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-4xl">
                Digital Products &amp; Subscriptions
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
                Search available plans, filter by category or active deals, sort
                by price, and add live plans directly to your cart.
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
            <p className="mt-5 rounded-2xl border border-[#A995E8]/35 bg-[#F4F1FC] px-4 py-2.5 text-xs text-[#4C3988]">
              Supabase is not configured yet. Configure{" "}
              <code className="font-mono font-semibold">
                NEXT_PUBLIC_SUPABASE_URL
              </code>{" "}
              and{" "}
              <code className="font-mono font-semibold">
                NEXT_PUBLIC_SUPABASE_ANON_KEY
              </code>{" "}
              in <code className="font-mono font-semibold">.env.local</code> to
              load live purchasable catalog plans. Sample{" "}
              <span className="font-bold">DEMO</span> listings below stay
              read-only.
            </p>
          ) : null}
        </section>

        <Suspense fallback={<CardGridSkeleton count={8} />}>
          <MarketplaceContent searchParams={searchParams} />
        </Suspense>
      </div>
    </MarketplaceShell>
  );
}
