import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Bot,
  Briefcase,
  Code2,
  LayoutGrid,
  Layers,
  Palette,
  Sparkles,
  Tv,
} from "lucide-react";
import {
  STOREFRONT_CATEGORIES,
  type CategoryAccentKey,
  type CategoryBlueprint,
} from "@/lib/constants";
import {
  getActiveCategories,
  getPublishedProducts,
  getSiteSettings,
} from "@/lib/data/catalog";
import { MarketplaceShell } from "@/components/layout/marketplace-shell";
import { Button } from "@/components/ui/button";
import type { Category, Product } from "@/types/marketplace";

export const metadata: Metadata = {
  title: "Categories",
  description:
    "Explore Serve Network digital subscription categories: streaming, productivity, AI tools, developer APIs, design software, and digital services.",
};

const ACCENT_SURFACE_MAP: Record<
  CategoryAccentKey,
  {
    panel: string;
    iconBox: string;
    iconText: string;
    pill: string;
  }
> = {
  peach: {
    panel: "clay-panel-peach",
    iconBox: "border-[#F5B78D]/45 bg-white text-[#9D5020]",
    iconText: "text-[#8C4519]",
    pill: "border-[#F5B78D]/50 bg-white text-[#854A22]",
  },
  blue: {
    panel: "clay-panel-blue",
    iconBox: "border-[#6D9FE8]/35 bg-white text-[#29589E]",
    iconText: "text-[#29589E]",
    pill: "border-[#6D9FE8]/40 bg-white text-[#23549C]",
  },
  lavender: {
    panel: "clay-panel-lavender",
    iconBox: "border-[#A995E8]/40 bg-white text-[#4C3988]",
    iconText: "text-[#4C3988]",
    pill: "border-[#A995E8]/45 bg-white text-[#4C3988]",
  },
  mint: {
    panel: "clay-panel-mint",
    iconBox: "border-[#A7CFC0]/50 bg-white text-[#225949]",
    iconText: "text-[#225949]",
    pill: "border-[#A7CFC0]/55 bg-white text-[#225949]",
  },
  coral: {
    panel: "clay-panel-coral",
    iconBox: "border-[#F28D83]/45 bg-white text-[#9A3A32]",
    iconText: "text-[#9A3A32]",
    pill: "border-[#F28D83]/45 bg-white text-[#8F332B]",
  },
  slate: {
    panel: "clay-card",
    iconBox: "border-border bg-[#F0EFEA] text-[#202124]",
    iconText: "text-[#202124]",
    pill: "border-border bg-[#F7F6F2] text-foreground",
  },
};

function CategoryTileIcon({
  iconKey,
  className,
}: {
  iconKey: CategoryBlueprint["iconKey"];
  className?: string;
}) {
  switch (iconKey) {
    case "streaming":
      return <Tv className={className} aria-hidden="true" />;
    case "productivity":
      return <Briefcase className={className} aria-hidden="true" />;
    case "ai":
      return <Bot className={className} aria-hidden="true" />;
    case "developer":
      return <Code2 className={className} aria-hidden="true" />;
    case "design":
      return <Palette className={className} aria-hidden="true" />;
    case "services":
    default:
      return <Sparkles className={className} aria-hidden="true" />;
  }
}

export default async function CategoriesPage() {
  let settings = await getSiteSettings();
  let categories: Category[] = [];
  let products: Product[] = [];

  try {
    [settings, categories, products] = await Promise.all([
      getSiteSettings(),
      getActiveCategories(),
      getPublishedProducts(),
    ]);
  } catch {
    settings = await getSiteSettings();
  }

  const enrichedCategories = STOREFRONT_CATEGORIES.map((blueprint) => {
    const matched = categories.find(
      (cat) =>
        cat.slug === blueprint.slug ||
        cat.name.toLowerCase() === blueprint.name.toLowerCase()
    );
    const targetSlug = matched?.slug || blueprint.slug;
    const liveCount = products.filter(
      (product) =>
        product.category?.slug === targetSlug ||
        product.category?.id === matched?.id
    ).length;

    return {
      name: matched?.name || blueprint.name,
      slug: targetSlug,
      description: matched?.description || blueprint.description,
      highlights: blueprint.highlights,
      accent: blueprint.accent,
      iconKey: blueprint.iconKey,
      liveCount,
    };
  });

  return (
    <MarketplaceShell
      announcement={{
        enabled: settings.announcement_enabled,
        text: settings.announcement_text,
        href: settings.announcement_link,
      }}
    >
      <div className="container-page space-y-12 py-10 sm:py-14">
        {/* Editorial Category Hero */}
        <section className="clay-panel-lavender relative overflow-hidden p-5 sm:p-10">
          <div className="grid items-center gap-6 sm:gap-8 lg:grid-cols-12">
            <div className="min-w-0 space-y-4 lg:col-span-8">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#A995E8]/40 bg-white px-3.5 py-1 text-xs font-semibold text-[#4C3988] shadow-xs">
                <LayoutGrid className="size-3.5" aria-hidden="true" />
                <span>Curated Marketplace Directory</span>
              </div>
              <h1 className="page-title font-bold text-foreground break-words">
                Browse Digital Product Categories
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                Every category connects directly to filtered plans and
                subscriptions across streaming, office software, AI tools,
                developer APIs, creative platforms, and digital services.
              </p>
            </div>

            <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
              <Button size="lg" asChild>
                <Link href="/marketplace">
                  <span>Explore All Products</span>
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            </div>
          </div>
        </section>

        {/* Larger Colorful Claymorphism Category Grid */}
        <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {enrichedCategories.map((cat) => {
            const palette = ACCENT_SURFACE_MAP[cat.accent];
            return (
              <Link
                key={cat.slug}
                href={`/marketplace?category=${encodeURIComponent(cat.slug)}`}
                className={`${palette.panel} group flex flex-col justify-between gap-6 p-7 transition-all duration-200 hover:-translate-y-1 hover:shadow-[12px_16px_32px_rgba(30,35,45,0.09)]`}
              >
                <div className="space-y-5">
                  <div className="flex items-start justify-between gap-3">
                    <div
                      className={`flex size-14 items-center justify-center rounded-2xl border shadow-sm transition-transform duration-200 group-hover:scale-105 ${palette.iconBox}`}
                    >
                      <CategoryTileIcon iconKey={cat.iconKey} className="size-7" />
                    </div>

                    {cat.liveCount > 0 ? (
                      <span
                        className={`rounded-full border px-3 py-1 text-xs font-semibold ${palette.pill}`}
                      >
                        {cat.liveCount}{" "}
                        {cat.liveCount === 1 ? "Product" : "Products"}
                      </span>
                    ) : (
                      <span
                        className={`rounded-full border px-3 py-1 text-[11px] font-semibold ${palette.pill}`}
                      >
                        Directory
                      </span>
                    )}
                  </div>

                  <div className="space-y-2">
                    <h2 className="text-xl font-bold tracking-tight text-foreground">
                      {cat.name}
                    </h2>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {cat.description}
                    </p>
                  </div>

                  <ul className="space-y-1.5 pt-1">
                    {cat.highlights.map((point) => (
                      <li
                        key={point}
                        className="flex items-center gap-2 text-xs font-medium text-foreground/80"
                      >
                        <Layers className="size-3.5 shrink-0 text-primary" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex items-center justify-between border-t border-black/5 pt-4">
                  <span className={`text-sm font-semibold ${palette.iconText}`}>
                    Browse Category
                  </span>
                  <span className="flex size-8 items-center justify-center rounded-xl bg-white text-foreground shadow-xs transition-transform duration-200 group-hover:translate-x-0.5">
                    <ArrowRight className="size-4" />
                  </span>
                </div>
              </Link>
            );
          })}
        </section>
      </div>
    </MarketplaceShell>
  );
}
