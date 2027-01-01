"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  Clock,
  KeyRound,
  MessageSquare,
  ShieldCheck,
  ShoppingBag,
} from "lucide-react";
import { cn } from "cn";
import { useCart } from "@/components/cart/cart-provider";
import {
  ProductLogo,
  getProductAccentTheme,
} from "@/components/marketplace/product-logo";
import { formatCurrency } from "@/lib/format";
import { buildWhatsAppEnquiryUrl } from "@/lib/whatsapp";
import type { Product } from "@/types/marketplace";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  AvailabilityBadge,
  DraftStatusBadge,
  OfferBadge,
} from "@/components/ui/status-badge";

interface ProductCardProps {
  product: Product;
  whatsappNumber?: string | null;
  whatsappChatUrl?: string | null;
  className?: string;
}

export function ProductCard({
  product,
  whatsappNumber,
  whatsappChatUrl,
  className,
}: ProductCardProps) {
  const { addItem, setDrawerOpen } = useCart();

  const isDraftListing = Boolean(product.isDraftListing || !product.is_published);
  const isDemoOnly = Boolean(product.isDemo && !product.isDraftListing);
  const isNonCheckoutListing = Boolean(
    product.isDemo || product.isDraftListing || !product.is_published
  );

  const activePlans =
    product.isDemo && !product.isDraftListing
      ? []
      : (product.plans ?? []).filter((p) => p.is_active);

  const lowestPlan =
    activePlans.length > 0
      ? [...activePlans].sort((a, b) => a.price - b.price)[0]
      : null;

  const displayPrice = lowestPlan
    ? formatCurrency(lowestPlan.price, lowestPlan.currency)
    : product.draftPriceInr != null
      ? formatCurrency(product.draftPriceInr, "INR")
      : null;

  const displayValidity =
    lowestPlan?.duration_label || product.draftValidity || "Configured per plan";

  const canCartAdd =
    !isNonCheckoutListing &&
    lowestPlan !== null &&
    product.availability_status !== "unavailable" &&
    lowestPlan.availability_status !== "unavailable";

  const activeOfferBadge =
    product.offer_label || product.offers?.[0]?.label || null;

  const theme = getProductAccentTheme(
    product.slug,
    product.name,
    product.category?.slug
  );

  const whatsappBuyUrl = buildWhatsAppEnquiryUrl({
    whatsappNumber,
    whatsappChatUrl,
    productName: product.name,
    durationLabel: displayValidity,
    priceText: displayPrice,
  });

  function handleQuickAdd() {
    if (!lowestPlan || !canCartAdd) return;
    addItem({
      productId: product.id,
      productName: product.name,
      productSlug: product.slug,
      logoUrl: product.logo_url,
      planId: lowestPlan.id,
      planName: lowestPlan.name,
      durationLabel: lowestPlan.duration_label,
      unitPrice: lowestPlan.price,
      currency: lowestPlan.currency,
      isStudentEligible: lowestPlan.is_student_eligible,
      quantity: 1,
    });
    setDrawerOpen(true);
  }

  return (
    <Card
      className={cn(
        "group/card clay-card-interactive relative flex h-full min-w-0 flex-col gap-0 overflow-hidden py-0",
        className
      )}
    >
      {/* Top brand accent strip flush to card top edge */}
      <div
        className={cn("h-1.5 w-full shrink-0", theme.topStrip)}
        aria-hidden="true"
      />

      {/* Main content container */}
      <div className="flex min-w-0 flex-1 flex-col gap-3.5 p-5">
        {/* Top Row: Logo & compact non-overlapping badges within fixed min-height */}
        <div className="flex min-h-17 items-start justify-between gap-2.5">
          <ProductLogo
            name={product.name}
            slug={product.slug}
            logoUrl={product.logo_url}
            categorySlug={product.category?.slug}
            size="md"
          />

          <div className="flex min-w-0 flex-1 flex-wrap items-start justify-end gap-1">
            {isDraftListing ? (
              <OfferBadge label="DRAFT" tone="peach" />
            ) : isDemoOnly ? (
              <OfferBadge label="DEMO" tone="demo" />
            ) : null}
            {product.is_best_seller ? (
              <OfferBadge label="Best Seller" tone="blue" />
            ) : null}
            {product.is_featured ? (
              <OfferBadge label="Featured" tone="primary" />
            ) : null}
            {activeOfferBadge ? (
              <OfferBadge label={activeOfferBadge} tone="coral" />
            ) : null}
          </div>
        </div>

        {/* Category, Title & Short Description with exact vertical rhythm */}
        <div className="min-w-0 space-y-1.5">
          {product.category ? (
            <p
              className={cn(
                "min-h-4 text-xs leading-4 font-semibold break-words",
                theme.categoryColor
              )}
            >
              {product.category.name}
            </p>
          ) : null}

          <h3 className="min-h-12 text-base leading-6 font-bold tracking-tight text-foreground break-words">
            <Link
              href={`/products/${product.slug}`}
              className="underline-offset-4 transition-colors hover:text-primary hover:underline"
            >
              {product.name}
            </Link>
          </h3>

          <p className="line-clamp-2 min-h-10 text-[13px] leading-5 text-muted-foreground break-words">
            {product.short_description}
          </p>
        </div>

        {/* Aligned Price & Validity Panel */}
        <div className="rounded-2xl border border-primary/15 bg-[#F4F8FF] p-3.5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold tracking-wide text-primary uppercase">
                {isDraftListing ? "Draft Price" : "Price"}
              </p>
              <p className="mt-0.5 font-mono text-xl leading-tight font-extrabold whitespace-nowrap text-foreground">
                {displayPrice ?? "Enquire"}
              </p>
            </div>
            <div className="min-w-0 text-right">
              <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                Validity
              </p>
              <p className="mt-1 inline-flex items-center justify-end gap-1 font-mono text-xs leading-snug font-semibold text-foreground break-words">
                <Clock
                  className="size-3.5 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <span>{displayValidity}</span>
              </p>
            </div>
          </div>
        </div>

        {/* Activation, Warranty & Status anchored cleanly to fill remaining height */}
        <div className="flex min-w-0 flex-1 flex-col justify-between gap-2.5 text-xs leading-relaxed text-muted-foreground">
          <div className="space-y-2">
            <p className="flex items-start gap-2">
              <KeyRound
                className="mt-0.5 size-3.5 shrink-0 text-primary"
                aria-hidden="true"
              />
              <span className="min-w-0 break-words">
                <span className="font-semibold text-foreground">
                  Activation:{" "}
                </span>
                {product.activation_method || "Pending admin verification"}
              </span>
            </p>
            <p className="flex items-start gap-2">
              <ShieldCheck
                className="mt-0.5 size-3.5 shrink-0 text-primary"
                aria-hidden="true"
              />
              <span className="min-w-0 break-words">
                <span className="font-semibold text-foreground">
                  Warranty:{" "}
                </span>
                {product.warranty_info || "Pending admin verification"}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            {isDraftListing ? (
              <DraftStatusBadge mode="draft" />
            ) : isDemoOnly ? (
              <DraftStatusBadge mode="demo" />
            ) : (
              <AvailabilityBadge status={product.availability_status} />
            )}
          </div>
        </div>
      </div>

      {/* Consistent Card Footer Actions */}
      <div className="flex flex-col items-stretch gap-2 border-t border-border bg-[#FAFBFD] px-5 py-4">
        {whatsappBuyUrl ? (
          <Button size="sm" asChild className="min-h-10 w-full">
            <a href={whatsappBuyUrl} target="_blank" rel="noopener noreferrer">
              <MessageSquare className="size-3.5" />
              <span>Buy via WhatsApp</span>
            </a>
          </Button>
        ) : (
          <Button size="sm" asChild className="min-h-10 w-full">
            <Link href="/contact">
              <MessageSquare className="size-3.5" />
              <span>Enquire Now</span>
            </Link>
          </Button>
        )}

        <div className="flex w-full items-center gap-2">
          <Button variant="outline" size="sm" asChild className="min-h-9 flex-1">
            <Link href={`/products/${product.slug}`}>
              <span>View Details</span>
              <ArrowUpRight className="size-3.5" />
            </Link>
          </Button>

          {canCartAdd ? (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={handleQuickAdd}
              className="min-h-9 flex-1"
            >
              <ShoppingBag className="size-3.5" />
              <span>Add to Cart</span>
            </Button>
          ) : null}
        </div>
      </div>
    </Card>
  );
}
