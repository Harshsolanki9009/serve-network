import Link from "next/link";
import {
  ArrowRight,
  Award,
  Bot,
  CheckCircle2,
  GraduationCap,
  Headphones,
  HelpCircle,
  KeyRound,
  Layers,
  Monitor,
  Palette,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Tv,
  WalletCards,
} from "lucide-react";
import {
  getActiveCategories,
  getBackendConnectionStatus,
  getBestSellerProducts,
  getFeaturedProducts,
  getSiteSettings,
} from "@/lib/data/catalog";
import { INITIAL_DRAFT_PRODUCTS } from "@/lib/data/initial-draft-catalog";
import {
  COMPLIANCE_DISCLOSURE,
  HERO_HEADING,
  HERO_SUPPORTING_TEXT,
  SITE_NAME,
  SITE_TAGLINE,
  STOREFRONT_CATEGORIES,
  type CategoryBlueprint,
} from "@/lib/constants";
import { MarketplaceShell } from "@/components/layout/marketplace-shell";
import {
  CommunitySection,
  WhatsAppSupportSection,
} from "@/components/marketplace/community-section";
import { HomeSearchBar } from "@/components/marketplace/home-search-bar";
import { ProductCard } from "@/components/marketplace/product-card";
import { ProductLogo } from "@/components/marketplace/product-logo";
import { Button } from "@/components/ui/button";
import { SectionHeader } from "@/components/ui/section-header";
import { ErrorState } from "@/components/ui/state-feedback";
import { OfferBadge } from "@/components/ui/status-badge";
import type { Category, Product, SiteSettings } from "@/types/marketplace";

const WHY_CHOOSE_ITEMS = [
  {
    title: "All-in-One Digital Store",
    description:
      "Entertainment subscriptions, creative tools, AI plans, online courses, and software utilities organized in one storefront.",
    icon: Layers,
    iconBox: "bg-[#EFF5FD] text-[#1D5FD6] border-[#1D5FD6]/25",
  },
  {
    title: "Transparent INR Pricing",
    description:
      "Every product displays exact INR pricing, validity duration, activation method, and warranty notes clearly upfront.",
    icon: ShieldCheck,
    iconBox: "bg-[#EEF2FF] text-[#3730A3] border-[#6366F1]/25",
  },
  {
    title: "WhatsApp & Manual UPI Flow",
    description:
      "Enquire quickly via WhatsApp with pre-filled product details or complete verified manual UPI checkout safely.",
    icon: WalletCards,
    iconBox: "bg-[#ECFEFF] text-[#0E7490] border-[#0891B2]/25",
  },
  {
    title: "Privacy-First Fulfillment",
    description:
      "Serve Network never asks customers for third-party passwords, banking PINs, or OTP verification codes.",
    icon: KeyRound,
    iconBox: "bg-[#F0F7FF] text-[#1D5FD6] border-[#1D5FD6]/25",
  },
] as const;

const PLACEHOLDER_REVIEW_SLOTS = [
  {
    label: "Placeholder Slot 01",
    heading: "Awaiting Verified Customer Feedback",
    note: "Real customer reviews and order feedback will appear here once submitted by verified buyers.",
  },
  {
    label: "Placeholder Slot 02",
    heading: "Zero Fabricated Testimonials",
    note: "Serve Network does not display invented star ratings or fake review quotes.",
  },
  {
    label: "Placeholder Slot 03",
    heading: "Verified Buyer Reviews Only",
    note: "Administrator-approved customer reviews from real purchases can be connected here.",
  },
] as const;

const HOME_FAQS = [
  {
    q: "How do I buy a product via WhatsApp?",
    a: "Click 'Buy via WhatsApp' on any product card or 'Buy Now' on the product page. Your message automatically pre-fills the Product Name, INR Price, and Validity so support can share exact instructions.",
  },
  {
    q: "Why are initial catalog entries marked as DRAFT?",
    a: "Client-provided draft items remain marked DRAFT until the store administrator confirms licensing, distribution rights, warranty terms, and activation steps before publishing them as active items.",
  },
  {
    q: "What is the difference between Support QR and Community Link?",
    a: "The Support QR starts a one-to-one WhatsApp Business chat with Serve Network customer support. The Community button opens our announcement WhatsApp group for updates and offers.",
  },
  {
    q: "How do I manage catalog items, links, and WhatsApp settings?",
    a: "Authorized administrators sign in at /admin to add/edit/publish products, manage custom external links, review enquiries, and update WhatsApp contact and QR settings.",
  },
] as const;

const HERO_PREVIEW_TILES = [
  {
    name: "YouTube Premium",
    slug: "draft-youtube-premium-1m",
    categorySlug: "ott-music-streaming",
    price: "₹79",
    validity: "1 Month",
  },
  {
    name: "Canva Pro",
    slug: "draft-canva-pro-3y",
    categorySlug: "design-editing",
    price: "₹199",
    validity: "3 Years",
  },
  {
    name: "ChatGPT Plus",
    slug: "draft-chatgpt-plus-warranty-1m",
    categorySlug: "ai-tools",
    price: "₹899",
    validity: "1M · Warranty",
  },
  {
    name: "Microsoft 365 Plus",
    slug: "draft-microsoft-365-plus-1y",
    categorySlug: "other-software",
    price: "₹499",
    validity: "1 Year",
  },
] as const;

function CategoryTileIcon({
  iconKey,
  className,
}: {
  iconKey: CategoryBlueprint["iconKey"];
  className?: string;
}) {
  switch (iconKey) {
    case "ott":
      return <Tv className={className} aria-hidden="true" />;
    case "design":
      return <Palette className={className} aria-hidden="true" />;
    case "ai":
      return <Bot className={className} aria-hidden="true" />;
    case "courses":
      return <GraduationCap className={className} aria-hidden="true" />;
    case "software":
    default:
      return <Monitor className={className} aria-hidden="true" />;
  }
}

export default async function HomePage() {
  const supabaseConfigured = getBackendConnectionStatus();

  let featuredProducts: Product[] = [];
  let bestSellers: Product[] = [];
  let categories: Category[] = [];
  let settings: SiteSettings = await getSiteSettings();
  let loadError: string | null = null;

  try {
    [featuredProducts, bestSellers, categories, settings] = await Promise.all([
      getFeaturedProducts(),
      getBestSellerProducts(),
      getActiveCategories(),
      getSiteSettings(),
    ]);
  } catch (err) {
    loadError =
      err instanceof Error ? err.message : "Unable to load catalog from Supabase.";
  }

  const businessName = settings.business_name?.trim() || SITE_NAME;
  const tagline = settings.tagline?.trim() || SITE_TAGLINE;
  const bannerTitle = settings.homepage_banner_title?.trim() || HERO_HEADING;
  const bannerSubtitle =
    settings.homepage_banner_subtitle?.trim() || HERO_SUPPORTING_TEXT;

  const displayFeatured =
    featuredProducts.length > 0
      ? featuredProducts.slice(0, 4)
      : INITIAL_DRAFT_PRODUCTS.filter((p) => p.is_featured).slice(0, 4);

  const displayBestSellers =
    bestSellers.length > 0
      ? bestSellers.slice(0, 4)
      : INITIAL_DRAFT_PRODUCTS.filter((p) => p.is_best_seller).slice(0, 4);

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
      <div className="space-y-16 pb-16 pt-6 sm:space-y-20 sm:pb-20 sm:pt-10 lg:space-y-24">
        {/* 1. HERO SECTION */}
        <section className="container-page animate-section-in">
          <div className="clay-card relative overflow-hidden border border-primary/15 bg-gradient-to-br from-white via-white to-[#EFF5FD] p-5 sm:p-10 lg:p-14">
            <div
              className="pointer-events-none absolute -top-20 right-10 hidden size-64 rounded-full bg-primary/8 blur-3xl sm:block"
              aria-hidden="true"
            />

            <div className="relative grid items-center gap-8 sm:gap-10 lg:grid-cols-12">
              <div className="min-w-0 space-y-5 sm:space-y-6 lg:col-span-6 xl:col-span-6">
                <div className="inline-flex max-w-full items-center gap-2 rounded-2xl border border-primary/25 bg-[#EFF5FD] px-3.5 py-1.5 text-xs font-bold text-primary sm:rounded-full">
                  <Sparkles className="size-3.5 shrink-0" aria-hidden="true" />
                  <span className="break-words">
                    {businessName} &middot; {tagline}
                  </span>
                </div>

                <div className="space-y-3">
                  <h1 className="hero-title font-extrabold text-foreground break-words">
                    {bannerTitle}
                  </h1>
                  <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-lg">
                    {bannerSubtitle}
                  </p>
                </div>

                <HomeSearchBar />

                <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap sm:items-center">
                  <Button size="lg" asChild className="w-full sm:w-auto">
                    <Link href="/marketplace">
                      <ShoppingBag className="size-4" />
                      <span>Shop Now</span>
                    </Link>
                  </Button>
                  <Button
                    variant="outline"
                    size="lg"
                    asChild
                    className="w-full border-primary/25 bg-white text-primary hover:bg-[#EFF5FD] sm:w-auto"
                  >
                    <Link href="/categories">
                      <span>Explore Marketplace</span>
                      <ArrowRight className="size-4" />
                    </Link>
                  </Button>
                </div>
              </div>

              {/* Right: Clean Digital Store Preview Showcase */}
              <div className="min-w-0 lg:col-span-6 xl:col-span-6">
                <div className="clay-panel-blue p-4 sm:p-6">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold tracking-wider text-primary uppercase">
                      Featured Draft Highlights
                    </span>
                    <span className="shrink-0 whitespace-nowrap rounded-full border border-primary/25 bg-white px-2.5 py-0.5 text-[11px] font-bold text-primary">
                      INR Pricing
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    {HERO_PREVIEW_TILES.map((tile) => (
                      <Link
                        key={tile.slug}
                        href={`/products/${tile.slug}`}
                        className="group/card clay-card-interactive flex h-full min-w-0 flex-col justify-between gap-3 p-4"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <ProductLogo
                            name={tile.name}
                            slug={tile.slug}
                            categorySlug={tile.categorySlug}
                            size="sm"
                          />
                          <OfferBadge label="DRAFT" tone="peach" />
                        </div>
                        <div className="min-w-0 space-y-1.5">
                          <p className="text-sm leading-snug font-bold text-foreground break-words">
                            {tile.name}
                          </p>
                          <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 pt-0.5">
                            <span className="font-mono text-sm font-extrabold text-foreground">
                              {tile.price}
                            </span>
                            <span className="font-mono text-[11px] font-semibold text-primary">
                              {tile.validity}
                            </span>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-primary/15 bg-white px-4 py-2.5 text-xs">
                    <span className="font-semibold text-foreground">
                      35 Initial Catalogue Drafts
                    </span>
                    <Link
                      href="/marketplace"
                      className="font-bold text-primary hover:underline"
                    >
                      View all &rarr;
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {!supabaseConfigured ? (
              <div className="mt-7 rounded-2xl border border-primary/20 bg-white/90 px-4 py-3 text-xs text-muted-foreground">
                Supabase credentials are not configured yet — showing initial
                client-provided entries badged{" "}
                <span className="font-bold text-foreground">DRAFT</span> until
                verified &amp; published in the Admin Dashboard.
              </div>
            ) : null}
          </div>
        </section>

        {/* 2. FEATURED PRODUCTS */}
        <section className="container-page space-y-7">
          <SectionHeader
            eyebrow={featuredProducts.length > 0 ? "Featured" : "Featured Drafts"}
            title="Featured Products"
            description={
              featuredProducts.length > 0
                ? "Verified featured digital tools and subscriptions."
                : "Client draft highlights ready for review and publishing inside Admin."
            }
            action={
              <Button variant="outline" size="sm" asChild>
                <Link href="/marketplace?spotlight=featured">
                  <span>View Featured</span>
                  <ArrowRight className="size-3.5" />
                </Link>
              </Button>
            }
          />

          {loadError ? (
            <ErrorState title="Catalog temporarily unavailable" description={loadError} />
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {displayFeatured.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  whatsappNumber={settings.whatsapp_number}
                  whatsappChatUrl={settings.whatsapp_chat_url}
                />
              ))}
            </div>
          )}
        </section>

        {/* 3. BEST SELLERS */}
        <section className="container-page">
          <div className="clay-panel-blue space-y-7 p-5 sm:p-10">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-white px-3 py-0.5 text-xs font-bold text-primary">
                  <Award className="size-3.5" aria-hidden="true" />
                  <span>Popular Picks</span>
                </div>
                <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                  Best Sellers
                </h2>
                <p className="max-w-2xl text-sm text-muted-foreground">
                  Top-requested streaming, design, AI, and productivity listings.
                </p>
              </div>
              <Button variant="outline" size="sm" asChild className="bg-white">
                <Link href="/marketplace?spotlight=bestsellers">
                  <span>See Best Sellers</span>
                  <ArrowRight className="size-3.5" />
                </Link>
              </Button>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {displayBestSellers.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  whatsappNumber={settings.whatsapp_number}
                  whatsappChatUrl={settings.whatsapp_chat_url}
                />
              ))}
            </div>
          </div>
        </section>

        {/* 4. ALL PRODUCT CATEGORIES */}
        <section id="categories" className="container-page scroll-mt-24 space-y-7">
          <SectionHeader
            eyebrow="Browse Storefront"
            title="All Product Categories"
            description="Explore all 5 digital product categories configured on Serve Network."
            action={
              <Button variant="outline" size="sm" asChild>
                <Link href="/categories">
                  <span>Categories Page</span>
                  <ArrowRight className="size-3.5" />
                </Link>
              </Button>
            }
          />

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {categoryCards.map((cat) => (
              <Link
                key={cat.slug}
                href={`/marketplace?category=${encodeURIComponent(cat.slug)}`}
                className="clay-card-interactive group flex flex-col justify-between gap-4 p-6"
              >
                <div className="space-y-3.5">
                  <div className="flex size-12 items-center justify-center rounded-2xl border border-primary/20 bg-[#EFF5FD] text-primary transition-transform duration-200 group-hover:scale-105">
                    <CategoryTileIcon iconKey={cat.iconKey} className="size-5" />
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="text-base font-bold text-foreground">
                      {cat.name}
                    </h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {cat.description}
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-primary">
                  <span>Browse Category</span>
                  <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* 5. WHY CHOOSE SERVE NETWORK? */}
        <section className="container-page space-y-7">
          <SectionHeader
            eyebrow="Store Standards"
            title="Why Choose Serve Network?"
            description="Clear plan listings, privacy-safe fulfillment, and responsive support."
          />

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {WHY_CHOOSE_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="clay-card space-y-3.5 p-6">
                  <div
                    className={`flex size-11 items-center justify-center rounded-2xl border ${item.iconBox}`}
                  >
                    <Icon className="size-5" aria-hidden="true" />
                  </div>
                  <h3 className="text-base font-bold text-foreground">
                    {item.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* 6. CUSTOMER REVIEWS (Clearly Labelled Placeholders — Zero Fake Reviews) */}
        <section className="container-page space-y-7">
          <SectionHeader
            eyebrow="Reviews Placeholder"
            title="Customer Reviews"
            description="Verified customer feedback will appear here once submitted by real buyers. No fake reviews or ratings are displayed."
          />

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {PLACEHOLDER_REVIEW_SLOTS.map((slot) => (
              <div
                key={slot.label}
                className="clay-card flex flex-col justify-between gap-3 border-dashed border-primary/25 p-6"
              >
                <div className="space-y-2">
                  <span className="inline-block rounded-full border border-border bg-[#EFF3FA] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-primary">
                    {slot.label}
                  </span>
                  <h3 className="text-base font-bold text-foreground">
                    {slot.heading}
                  </h3>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {slot.note}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 border-t border-border pt-3 text-xs font-medium text-subtle-foreground">
                  <CheckCircle2 className="size-3.5 text-primary" />
                  <span>Placeholder until verified review data is supplied</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 7. FREQUENTLY ASKED QUESTIONS */}
        <section className="container-page space-y-7">
          <SectionHeader
            eyebrow="FAQ"
            title="Frequently Asked Questions"
            description="Quick answers on WhatsApp enquiries, draft listings, activation, and admin controls."
          />

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {HOME_FAQS.map((faq) => (
              <div key={faq.q} className="clay-card space-y-2 p-6">
                <h3 className="flex items-start gap-2 text-sm font-bold text-foreground">
                  <HelpCircle
                    className="mt-0.5 size-4 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  <span>{faq.q}</span>
                </h3>
                <p className="pl-6 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                  {faq.a}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 8. WHATSAPP SUPPORT SECTION (Separate Support Business QR) */}
        <WhatsAppSupportSection settings={settings} />

        {/* 9. COMMUNITY JOINING SECTION (Separate Invite Link + QR) */}
        <CommunitySection settings={settings} />

        {/* Compliance Footer Notice */}
        <section className="container-page space-y-4 text-center">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-primary">
            <Headphones className="size-3.5" aria-hidden="true" />
            <span>Need more help? Visit our Contact &amp; Support page</span>
            <Link href="/contact" className="underline underline-offset-4">
              Contact Desk &rarr;
            </Link>
          </div>
          <p className="mx-auto max-w-4xl text-xs leading-relaxed text-subtle-foreground">
            {COMPLIANCE_DISCLOSURE}
          </p>
        </section>
      </div>
    </MarketplaceShell>
  );
}
