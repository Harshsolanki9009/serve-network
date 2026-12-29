import Link from "next/link";
import {
  ArrowRight,
  Bot,
  Briefcase,
  CheckCircle2,
  Code2,
  Cpu,
  Headphones,
  Layers,
  Mail,
  MessageSquare,
  Palette,
  Percent,
  ReceiptText,
  Search,
  Server,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Tv,
  WalletCards,
} from "lucide-react";
import {
  getActiveCategories,
  getActiveDeals,
  getAiToolProducts,
  getBackendConnectionStatus,
  getFeaturedProducts,
  getPublishedProducts,
  getSiteSettings,
  type ActiveDealWithProduct,
} from "@/lib/data/catalog";
import { DEMO_PRODUCTS } from "@/lib/data/demo-catalog";
import {
  COMPLIANCE_DISCLOSURE,
  HERO_SUPPORTING_TEXT,
  SITE_NAME,
  SITE_SUPPORTING_TAGLINE,
  SITE_TAGLINE,
  STOREFRONT_CATEGORIES,
  type CategoryAccentKey,
  type CategoryBlueprint,
} from "@/lib/constants";
import { formatCurrency } from "@/lib/format";
import { buildWhatsAppEnquiryUrl } from "@/lib/whatsapp";
import { MarketplaceShell } from "@/components/layout/marketplace-shell";
import { CommunitySection } from "@/components/marketplace/community-section";
import { HomeSearchBar } from "@/components/marketplace/home-search-bar";
import { ProductCard } from "@/components/marketplace/product-card";
import { ProductLogo } from "@/components/marketplace/product-logo";
import { Button } from "@/components/ui/button";
import { SectionHeader } from "@/components/ui/section-header";
import { EmptyState, ErrorState } from "@/components/ui/state-feedback";
import { OfferBadge } from "@/components/ui/status-badge";
import type { Category, Product, SiteSettings } from "@/types/marketplace";

const HERO_VALUE_PILLS = [
  { label: "Digital Products", dot: "bg-[#6D9FE8]" },
  { label: "6 Curated Categories", dot: "bg-[#A995E8]" },
  { label: "Transparent Pricing", dot: "bg-[#A7CFC0]" },
  { label: "Customer Support", dot: "bg-[#F5B78D]" },
] as const;

const CATEGORY_TILE_STYLES: Record<
  CategoryAccentKey,
  { card: string; iconBox: string; iconColor: string; linkText: string }
> = {
  peach: {
    card: "clay-panel-peach",
    iconBox: "border-[#F5B78D]/45 bg-white",
    iconColor: "text-[#854A22]",
    linkText: "text-[#854A22]",
  },
  blue: {
    card: "clay-panel-blue",
    iconBox: "border-[#6D9FE8]/35 bg-white",
    iconColor: "text-[#29589E]",
    linkText: "text-[#29589E]",
  },
  lavender: {
    card: "clay-panel-lavender",
    iconBox: "border-[#A995E8]/40 bg-white",
    iconColor: "text-[#4C3988]",
    linkText: "text-[#4C3988]",
  },
  mint: {
    card: "clay-panel-mint",
    iconBox: "border-[#A7CFC0]/50 bg-white",
    iconColor: "text-[#225949]",
    linkText: "text-[#225949]",
  },
  coral: {
    card: "clay-panel-coral",
    iconBox: "border-[#F28D83]/45 bg-white",
    iconColor: "text-[#8F332B]",
    linkText: "text-[#8F332B]",
  },
  slate: {
    card: "clay-card",
    iconBox: "border-border bg-[#F0EFEA]",
    iconColor: "text-[#202124]",
    linkText: "text-[#29589E]",
  },
};

const HOW_IT_WORKS_STEPS = [
  {
    step: "01",
    title: "Explore Products",
    description:
      "Browse digital subscriptions, productivity software, creative suites, and developer APIs by category.",
    icon: Search,
    badgeClass: "bg-[#EBF2FD] text-[#23549C] border-[#6D9FE8]/35",
  },
  {
    step: "02",
    title: "Select Your Plan",
    description:
      "Pick a duration tier, check availability, and add verified plans to your cart.",
    icon: ReceiptText,
    badgeClass: "bg-[#F4F1FC] text-[#4C3988] border-[#A995E8]/40",
  },
  {
    step: "03",
    title: "Complete Checkout",
    description:
      "Receive a unique order number and transfer via configured UPI details with your UTR reference.",
    icon: WalletCards,
    badgeClass: "bg-[#FDF5EE] text-[#854A22] border-[#F5B78D]/50",
  },
  {
    step: "04",
    title: "Receive Digital Access",
    description:
      "After manual admin verification, fulfillment follows the product's configured delivery method.",
    icon: CheckCircle2,
    badgeClass: "bg-[#EFF7F4] text-[#225949] border-[#A7CFC0]/50",
  },
] as const;

const HERO_COMMERCE_CARDS = [
  {
    name: "Netflix",
    slug: "demo-netflix",
    categorySlug: "streaming-entertainment",
    tag: "Entertainment",
    panelClass: "clay-panel-coral",
    pillTone: "coral" as const,
  },
  {
    name: "Microsoft 365",
    slug: "demo-microsoft-365",
    categorySlug: "productivity-office-software",
    tag: "Productivity",
    panelClass: "clay-panel-blue",
    pillTone: "blue" as const,
  },
  {
    name: "Canva",
    slug: "demo-canva",
    categorySlug: "design-creative-software",
    tag: "Design Studio",
    panelClass: "clay-panel-lavender",
    pillTone: "lavender" as const,
  },
  {
    name: "GitHub",
    slug: "demo-github",
    categorySlug: "developer-tools-apis",
    tag: "Developer Tools",
    panelClass: "clay-panel-mint",
    pillTone: "mint" as const,
  },
] as const;

function CategoryIcon({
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

function isDevOrApiProduct(product: Product): boolean {
  const slug = product.category?.slug?.toLowerCase() ?? "";
  const name = `${product.name} ${product.short_description}`.toLowerCase();
  return slug.includes("dev") || slug.includes("api") || name.includes("api");
}

function isAiProduct(product: Product): boolean {
  const slug = product.category?.slug?.toLowerCase() ?? "";
  const name = `${product.name} ${product.short_description}`.toLowerCase();
  return (
    slug.includes("ai") ||
    name.includes("chatgpt") ||
    name.includes("claude") ||
    name.includes("ai ")
  );
}

export default async function HomePage() {
  const supabaseConfigured = getBackendConnectionStatus();

  let featuredProducts: Product[] = [];
  let publishedProducts: Product[] = [];
  let aiProducts: Product[] = [];
  let activeDeals: ActiveDealWithProduct[] = [];
  let categories: Category[] = [];
  let settings: SiteSettings = await getSiteSettings();
  let loadError: string | null = null;

  try {
    [
      featuredProducts,
      publishedProducts,
      aiProducts,
      activeDeals,
      categories,
      settings,
    ] = await Promise.all([
      getFeaturedProducts(),
      getPublishedProducts(),
      getAiToolProducts(),
      getActiveDeals(),
      getActiveCategories(),
      getSiteSettings(),
    ]);
  } catch (err) {
    loadError =
      err instanceof Error ? err.message : "Unable to load catalog from Supabase.";
  }

  const businessName = settings.business_name?.trim() || SITE_NAME;
  const primaryTagline = settings.tagline?.trim() || SITE_TAGLINE;

  const displayFeatured =
    featuredProducts.length > 0
      ? featuredProducts.slice(0, 4)
      : DEMO_PRODUCTS.filter((p) => p.is_featured).slice(0, 4);

  const popularDemoFallback = DEMO_PRODUCTS.filter((p) =>
    [
      "demo-netflix",
      "demo-microsoft-365",
      "demo-canva",
      "demo-amazon-prime-video",
    ].includes(p.slug)
  );
  const displayPopular =
    publishedProducts.length > 0
      ? publishedProducts.slice(0, 4)
      : popularDemoFallback;

  const displayAiTools =
    aiProducts.length > 0
      ? aiProducts.slice(0, 4)
      : DEMO_PRODUCTS.filter(isAiProduct).slice(0, 4);

  const liveDevProducts = publishedProducts.filter(isDevOrApiProduct);
  const displayDevProducts =
    liveDevProducts.length > 0
      ? liveDevProducts.slice(0, 2)
      : DEMO_PRODUCTS.filter(isDevOrApiProduct).slice(0, 2);

  const supportWhatsAppUrl = buildWhatsAppEnquiryUrl({
    whatsappNumber: settings.whatsapp_number,
    productName: "Customer Support",
    customIntro:
      settings.whatsapp_default_message ||
      "Hello Serve Network, I need help choosing a digital product or checking an order.",
  });

  const categoryCards = STOREFRONT_CATEGORIES.map((blueprint) => {
    const matched = categories.find(
      (cat) =>
        cat.slug === blueprint.slug ||
        cat.name.toLowerCase() === blueprint.name.toLowerCase()
    );
    return {
      name: matched?.name || blueprint.name,
      slug: matched?.slug || blueprint.slug,
      description: matched?.description || blueprint.description,
      accent: blueprint.accent,
      iconKey: blueprint.iconKey,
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
      <div className="space-y-14 pb-16 pt-6 sm:space-y-20 sm:pb-20 sm:pt-10 lg:space-y-24">
        {/* HERO SECTION — Digital Commerce Showcase + Layered 3D Clay Composition */}
        <section className="container-page animate-section-in">
          <div className="clay-card relative overflow-hidden p-5 sm:p-10 lg:p-14">
            {/* Soft layered decorative pastel clay shapes (commerce aesthetic, non-AI) */}
            <div
              className="pointer-events-none absolute -top-16 right-8 hidden size-48 rounded-full bg-[#A995E8]/18 blur-2xl sm:block"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -bottom-16 left-1/3 hidden size-56 rounded-full bg-[#F5B78D]/18 blur-2xl sm:block"
              aria-hidden="true"
            />

            <div className="relative grid items-center gap-8 sm:gap-10 lg:grid-cols-12">
              <div className="min-w-0 space-y-5 sm:space-y-6 lg:col-span-7">
                <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-[#6D9FE8]/30 bg-[#EFF5FD] px-3 py-1.5 text-xs font-semibold text-[#29589E]">
                  <ShoppingBag className="size-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">
                    {businessName} &middot; Digital Products Marketplace
                  </span>
                </div>

                <div className="space-y-3">
                  <h1 className="hero-title font-bold text-foreground break-words">
                    {primaryTagline}
                  </h1>
                  <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-lg">
                    {HERO_SUPPORTING_TEXT}
                  </p>
                  <p className="text-xs font-semibold text-[#29589E]">
                    {SITE_SUPPORTING_TAGLINE}
                  </p>
                </div>

                <HomeSearchBar />

                <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap sm:items-center">
                  <Button size="lg" asChild className="w-full sm:w-auto">
                    <Link href="/marketplace">
                      <span>Explore Marketplace</span>
                      <ArrowRight className="size-4" />
                    </Link>
                  </Button>
                  <Button
                    variant="outline"
                    size="lg"
                    asChild
                    className="w-full border-[#A995E8]/35 bg-[#F4F1FC] text-[#4C3988] hover:bg-[#EAE3FA] sm:w-auto"
                  >
                    <Link href="/categories">Browse Categories</Link>
                  </Button>
                </div>

                {/* Compact Value Pills */}
                <div className="flex flex-wrap gap-2 pt-1">
                  {HERO_VALUE_PILLS.map((pill) => (
                    <span
                      key={pill.label}
                      className="inline-flex items-center gap-2 rounded-full border border-border bg-[#F7F6F2] px-3 py-1 text-xs font-medium text-foreground"
                    >
                      <span
                        className={`size-2 shrink-0 rounded-full ${pill.dot}`}
                        aria-hidden="true"
                      />
                      {pill.label}
                    </span>
                  ))}
                </div>
              </div>

              {/* Right (Desktop) / Below CTAs (Mobile): Layered Storefront Cards */}
              <div className="relative min-w-0 lg:col-span-5">
                <div className="clay-panel-blue relative overflow-hidden p-4 sm:p-6">
                  {/* Soft 3D Clay Geometric Pills (desktop/tablet only to keep mobile crisp) */}
                  <div
                    className="pointer-events-none absolute top-3 right-3 hidden size-9 rounded-xl border border-[#F5B78D]/45 bg-[#FDF5EE]/90 shadow-xs sm:block"
                    aria-hidden="true"
                  />

                  <div className="mb-3.5 flex items-center justify-between gap-2 sm:mb-4">
                    <span className="text-xs font-bold tracking-wide text-[#29589E] uppercase">
                      Popular Storefront Tiles
                    </span>
                    <span className="shrink-0 rounded-full border border-[#6D9FE8]/30 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#29589E]">
                      6 Categories
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-3.5">
                    {HERO_COMMERCE_CARDS.map((tile, idx) => (
                      <Link
                        key={tile.slug}
                        href={`/products/${tile.slug}`}
                        className={`group/card clay-card-interactive flex min-w-0 flex-col justify-between gap-2.5 p-3.5 sm:p-4 ${
                          idx % 2 === 1 ? "lg:translate-y-1.5" : ""
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <ProductLogo
                            name={tile.name}
                            slug={tile.slug}
                            categorySlug={tile.categorySlug}
                            size="sm"
                          />
                          <OfferBadge label="DEMO" tone={tile.pillTone} />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-foreground">
                            {tile.name}
                          </p>
                          <p className="truncate text-[11px] font-medium text-muted-foreground">
                            {tile.tag}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#6D9FE8]/25 bg-white/95 px-3.5 py-2.5 text-xs sm:mt-5 sm:px-4 sm:py-3">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-[#EFF7F4] text-[#225949]">
                        <Layers className="size-3.5" aria-hidden="true" />
                      </span>
                      <span className="font-semibold text-foreground">
                        Manual UPI &amp; Clear Plans
                      </span>
                    </div>
                    <Link
                      href="/marketplace"
                      className="shrink-0 font-semibold text-primary hover:underline"
                    >
                      View all &rarr;
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {!supabaseConfigured ? (
              <div className="mt-8 rounded-2xl border border-[#A995E8]/35 bg-[#F4F1FC] px-4 py-3 text-xs text-[#4C3988]">
                Live Supabase credentials are not configured yet — sample cards
                are marked{" "}
                <span className="font-bold">DEMO</span> for preview presentation
                without fake prices or checkout.
              </div>
            ) : null}
          </div>
        </section>

        {/* SECTION: EXPLORE CATEGORIES (Colorful Pastel Tiles) */}
        <section id="categories" className="container-page scroll-mt-24 space-y-8">
          <SectionHeader
            eyebrow="Categories"
            title="Explore by Category"
            description="Jump directly into streaming, office suites, creative tools, developer APIs, or digital services."
            action={
              <Button variant="outline" size="sm" asChild>
                <Link href="/categories">
                  <span>All Categories Page</span>
                  <ArrowRight className="size-3.5" />
                </Link>
              </Button>
            }
          />

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {categoryCards.map((cat) => {
              const style = CATEGORY_TILE_STYLES[cat.accent];
              return (
                <Link
                  key={cat.slug}
                  href={`/marketplace?category=${encodeURIComponent(cat.slug)}`}
                  className={`${style.card} group flex flex-col justify-between gap-4 p-6 transition-all duration-200 hover:-translate-y-1 hover:shadow-[12px_16px_30px_rgba(30,35,45,0.085)]`}
                >
                  <div className="space-y-3.5">
                    <div
                      className={`flex size-12 items-center justify-center rounded-2xl border shadow-xs transition-transform duration-200 group-hover:scale-105 ${style.iconBox}`}
                    >
                      <CategoryIcon
                        iconKey={cat.iconKey}
                        className={`size-5 ${style.iconColor}`}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <h2 className="text-base font-bold text-foreground">
                        {cat.name}
                      </h2>
                      <p className="text-sm leading-relaxed text-muted-foreground">
                        {cat.description}
                      </p>
                    </div>
                  </div>
                  <div
                    className={`flex items-center gap-1.5 text-xs font-semibold ${style.linkText}`}
                  >
                    <span>Browse category</span>
                    <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* SECTION: FEATURED PRODUCTS */}
        <section className="container-page space-y-8">
          <SectionHeader
            eyebrow={featuredProducts.length > 0 ? "Featured" : "Demo Preview"}
            title="Featured Digital Products"
            description={
              featuredProducts.length > 0
                ? "Verified software, streaming plans, and productivity essentials."
                : "Storefront showcase cards with authentic brand panels. Publish live featured items in Admin to enable cart & checkout."
            }
            action={
              <Button size="sm" asChild>
                <Link href="/marketplace">
                  <span>Open Marketplace</span>
                  <ArrowRight className="size-3.5" />
                </Link>
              </Button>
            }
          />

          {loadError ? (
            <ErrorState
              title="Catalog temporarily unavailable"
              description={loadError}
            />
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {displayFeatured.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </section>

        {/* SECTION: VISUAL VARIATION BAND — Popular Subscriptions on Peach + Lavender */}
        <section className="container-page">
          <div className="clay-panel-peach space-y-7 p-6 sm:p-10">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div className="space-y-2">
                <OfferBadge label="Popular Subscriptions" tone="peach" />
                <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                  Streaming, Productivity &amp; Design Essentials
                </h2>
                <p className="max-w-2xl text-sm text-muted-foreground">
                  Everyday digital subscriptions side by side across entertainment,
                  office software, and creative workspaces.
                </p>
              </div>
              <Button variant="outline" size="sm" asChild className="shrink-0">
                <Link href="/marketplace">
                  <span>Explore Catalog</span>
                  <ArrowRight className="size-3.5" />
                </Link>
              </Button>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {displayPopular.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>

        {/* SECTION: AI TOOLS & WORKSPACE SUBSCRIPTIONS (Compact Lavender Panel) */}
        <section className="container-page">
          <div className="clay-panel-lavender space-y-7 p-6 sm:p-10">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div className="space-y-2">
                <OfferBadge label="AI Tools & Assistants" tone="lavender" />
                <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                  AI Tools &amp; Subscriptions
                </h2>
                <p className="max-w-2xl text-sm text-muted-foreground">
                  Writing, coding, and productivity AI tool subscriptions alongside
                  transparent duration options.
                </p>
              </div>
              <Button variant="outline" size="sm" asChild className="shrink-0">
                <Link href="/marketplace?category=ai-tools-subscriptions">
                  <span>Browse AI Tools</span>
                  <ArrowRight className="size-3.5" />
                </Link>
              </Button>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {displayAiTools.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>

        {/* SECTION: DEVELOPER TOOLS & APIs (Soft Mint Panel) */}
        <section className="container-page">
          <div className="clay-panel-mint space-y-7 p-6 sm:p-10">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div className="space-y-2">
                <OfferBadge label="Developer Tools & APIs" tone="mint" />
                <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                  Developer Tools &amp; Structured API Access
                </h2>
                <p className="max-w-2xl text-sm text-muted-foreground">
                  Version control plans and scoped API subscriptions with explicit
                  validity windows and rate limits.
                </p>
              </div>
              <Button variant="outline" size="sm" asChild className="shrink-0">
                <Link href="/marketplace?category=developer-tools-apis">
                  <span>Developer Catalog</span>
                  <ArrowRight className="size-3.5" />
                </Link>
              </Button>
            </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <div className="grid min-w-0 grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-8">
              {displayDevProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            <div className="clay-card flex min-w-0 flex-col justify-between gap-5 p-6 lg:col-span-4">
                <div className="space-y-3">
                  <div className="flex size-11 items-center justify-center rounded-2xl border border-[#A7CFC0]/50 bg-[#EFF7F4] text-[#225949]">
                    <Server className="size-5" aria-hidden="true" />
                  </div>
                  <h3 className="text-base font-bold text-foreground">
                    Clear API Fulfillment Spec
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    API products detail access method, validity duration, monthly
                    quotas, and server-side provisioning without exposing secret
                    keys in client code.
                  </p>
                </div>
                <ul className="space-y-2.5 border-t border-border pt-4 text-xs font-medium text-foreground">
                  <li className="flex items-center gap-2">
                    <Cpu className="size-3.5 shrink-0 text-[#225949]" />
                    <span>Scoped workspace tokens &amp; rate-limited endpoints</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <ShieldCheck className="size-3.5 shrink-0 text-[#225949]" />
                    <span>No client-exposed credentials or hidden quotas</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION: LATEST OFFERS (Coral Accent) */}
        <section className="container-page space-y-8">
          <SectionHeader
            eyebrow="Promotions"
            title="Latest Deals & Offers"
            description="Only active offers verified against start and expiry timestamps in Supabase appear here."
            action={
              <Button variant="ghost" size="sm" asChild>
                <Link href="/marketplace?deals=true">
                  <span>Filter Active Offers</span>
                  <ArrowRight className="size-3.5" />
                </Link>
              </Button>
            }
          />

          {activeDeals.length === 0 ? (
            <EmptyState
              icon={<Percent className="size-5 text-[#8F332B]" aria-hidden="true" />}
              title="No active promotional offers right now"
              description="Standard catalog plans remain available across categories. Configured promotions from the Admin Dashboard appear here while active."
              className="clay-panel-coral"
              action={
                <Button variant="outline" size="sm" asChild>
                  <Link href="/marketplace">Browse Marketplace Plans</Link>
                </Button>
              }
            />
          ) : (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {activeDeals.map((deal) => (
                <div
                  key={deal.id}
                  className="clay-panel-coral flex flex-col justify-between gap-4 p-6 transition-transform duration-200 hover:-translate-y-1"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <OfferBadge
                        label={deal.label}
                        tone="coral"
                        isStudent={deal.is_student_offer}
                      />
                      {deal.discount_type && deal.discount_value != null ? (
                        <span className="rounded-full bg-white px-2.5 py-0.5 font-mono text-xs font-bold text-[#8F332B]">
                          {deal.discount_type === "percentage"
                            ? `${deal.discount_value}% Off`
                            : `${formatCurrency(deal.discount_value)} Off`}
                        </span>
                      ) : null}
                    </div>
                    <h3 className="text-lg font-bold text-foreground">
                      {deal.product?.name ?? "Catalog Offer"}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {deal.description || deal.product?.short_description || ""}
                    </p>
                  </div>
                  <Button variant="outline" size="sm" asChild>
                    <Link
                      href={
                        deal.product?.slug
                          ? `/products/${deal.product.slug}`
                          : "/marketplace?deals=true"
                      }
                    >
                      <span>View Eligible Plans</span>
                      <ArrowRight className="size-3.5" />
                    </Link>
                  </Button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* SECTION: HOW ORDERING WORKS */}
        <section className="container-page space-y-8">
          <SectionHeader
            eyebrow="Ordering Workflow"
            title="How Serve Network Works"
            description="A transparent checkout and manual UPI verification flow."
          />

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.step} className="clay-card space-y-4 p-6">
                  <div className="flex items-center justify-between">
                    <span
                      className={`rounded-full border px-3 py-1 font-mono text-xs font-bold ${item.badgeClass}`}
                    >
                      Step {item.step}
                    </span>
                    <div className="flex size-10 items-center justify-center rounded-xl border border-border bg-[#F7F6F2]">
                      <Icon className="size-4 text-foreground" aria-hidden="true" />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="text-base font-bold text-foreground">
                      {item.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* SECTION: WHATSAPP COMMUNITY */}
        <CommunitySection settings={settings} />

        {/* SECTION: CUSTOMER SUPPORT */}
        <section className="container-page space-y-6">
          <div className="clay-panel-blue flex flex-col justify-between gap-6 p-6 sm:flex-row sm:items-center sm:p-10">
            <div className="max-w-2xl space-y-2.5">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#6D9FE8]/35 bg-white px-3 py-1 text-xs font-semibold text-[#29589E]">
                <Headphones className="size-3.5" aria-hidden="true" />
                <span>Customer Support</span>
              </div>
              <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Need Assistance?
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
                Questions about plan availability, UPI payment verification, or
                API quotas? Reach out through our configured support channels.
              </p>
              {settings.support_email ? (
                <p className="flex items-center gap-2 pt-1 text-xs font-semibold text-foreground">
                  <Mail className="size-3.5 text-[#29589E]" aria-hidden="true" />
                  <span>Support Email: {settings.support_email}</span>
                </p>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {supportWhatsAppUrl ? (
                <Button size="lg" asChild>
                  <a
                    href={supportWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <MessageSquare className="size-4" />
                    <span>WhatsApp Support</span>
                  </a>
                </Button>
              ) : null}
              <Button variant="outline" size="lg" asChild>
                <Link href="/contact">Contact Page</Link>
              </Button>
            </div>
          </div>

          <p className="text-center text-xs leading-relaxed text-subtle-foreground">
            {COMPLIANCE_DISCLOSURE}
          </p>
        </section>
      </div>
    </MarketplaceShell>
  );
}
