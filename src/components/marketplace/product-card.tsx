"use client";

import Link from "next/link";
import { ArrowUpRight, Layers, ShoppingBag } from "lucide-react";
import { useCart } from "@/components/cart/cart-provider";
import {
  ProductLogo,
  getProductAccentTheme,
} from "@/components/marketplace/product-logo";
import { formatCurrency } from "@/lib/format";
import type { Product } from "@/types/marketplace";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { AvailabilityBadge, OfferBadge } from "@/components/ui/status-badge";

interface ProductCardProps {
  product: Product;
  className?: string;
}

export function ProductCard({ product, className }: ProductCardProps) {
  const { addItem, setDrawerOpen } = useCart();

  const isDemo = Boolean(product.isDemo);
  const activePlans = isDemo
    ? []
    : (product.plans ?? []).filter((p) => p.is_active);
  const lowestPlan =
    activePlans.length > 0
      ? [...activePlans].sort((a, b) => a.price - b.price)[0]
      : null;

  const canQuickAdd =
    !isDemo &&
    lowestPlan !== null &&
    product.availability_status !== "unavailable" &&
    lowestPlan.availability_status !== "unavailable";

  const activeOfferBadge =
    !isDemo ? product.offer_label || product.offers?.[0]?.label || null : null;

  const theme = getProductAccentTheme(
    product.slug,
    product.name,
    product.category?.slug
  );

  function handleQuickAdd() {
    if (!lowestPlan || !canQuickAdd || isDemo) return;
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
      className={`group/card clay-card-interactive relative flex h-full min-w-0 flex-col overflow-hidden ${className ?? ""}`}
    >
      {/* Subtle product-specific pastel top ribbon */}
      <div className={`h-1.5 w-full shrink-0 ${theme.topStrip}`} aria-hidden="true" />

      {/* TOP: Colored Logo Container + Badges */}
      <CardHeader className="min-w-0 space-y-3.5 p-5 pt-5">
        <div className="flex items-start justify-between gap-2.5">
          <ProductLogo
            name={product.name}
            slug={product.slug}
            logoUrl={product.logo_url}
            categorySlug={product.category?.slug}
            size="md"
          />
          <div className="flex min-w-0 flex-wrap justify-end gap-1.5">
            {isDemo ? <OfferBadge label="DEMO" tone="demo" /> : null}
            {!isDemo && product.is_featured ? (
              <OfferBadge label="Featured" tone="blue" />
            ) : null}
            {activeOfferBadge ? (
              <OfferBadge label={activeOfferBadge} tone="coral" />
            ) : null}
          </div>
        </div>

        {/* MIDDLE: Category, Product Name, Short Description */}
        <div className="min-w-0 space-y-1.5">
          {product.category ? (
            <p className={`truncate text-xs font-semibold ${theme.categoryColor}`}>
              {product.category.name}
            </p>
          ) : null}
          <CardTitle className="break-words text-lg font-bold tracking-tight text-foreground">
            <Link
              href={`/products/${product.slug}`}
              className="underline-offset-4 transition-colors hover:text-primary hover:underline"
            >
              {product.name}
            </Link>
          </CardTitle>
          <CardDescription className="line-clamp-2 min-h-[2.6rem] break-words text-sm leading-relaxed text-muted-foreground">
            {product.short_description}
          </CardDescription>
        </div>
      </CardHeader>

      {/* BOTTOM: Starting Price & Availability */}
      <CardContent className="mt-auto min-w-0 space-y-2.5 px-5 pt-0 pb-5">
        <div className="clay-inset p-3.5">
          {isDemo ? (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-foreground">
                  Demo Showcase
                </p>
                <p className="text-[11px] text-muted-foreground">
                  Pricing set in Admin
                </p>
              </div>
              <span className="shrink-0 rounded-full border border-border bg-white px-2.5 py-0.5 text-[11px] font-semibold text-muted-foreground">
                Preview
              </span>
            </div>
          ) : lowestPlan ? (
            <div className="space-y-2">
              <div className="flex items-baseline justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-xs text-muted-foreground">
                    {activePlans.length > 1 ? "Starting from" : lowestPlan.name}
                  </p>
                  <p className="font-mono text-xs font-medium text-foreground">
                    {lowestPlan.duration_label} &middot; {activePlans.length}{" "}
                    {activePlans.length === 1 ? "plan" : "plans"}
                  </p>
                </div>
                <p className="shrink-0 font-mono text-lg font-bold text-foreground">
                  {formatCurrency(lowestPlan.price, lowestPlan.currency)}
                </p>
              </div>
              <div className="pt-0.5">
                <AvailabilityBadge status={product.availability_status} />
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-muted-foreground">
                Plans pending admin setup
              </p>
              <AvailabilityBadge status={product.availability_status} />
            </div>
          )}
        </div>
      </CardContent>

      <CardFooter className="flex flex-wrap items-center gap-2 border-t border-border bg-[#FAF9F6] px-5 py-3.5">
        <Button variant="outline" size="sm" asChild className="min-h-10 flex-1 sm:min-h-9 sm:flex-initial">
          <Link href={`/products/${product.slug}`}>
            <span>View Details</span>
            <ArrowUpRight className="size-3.5" />
          </Link>
        </Button>

        {isDemo ? (
          <Button
            size="sm"
            variant="secondary"
            disabled
            className="min-h-10 flex-1 sm:ml-auto sm:min-h-9 sm:flex-initial"
          >
            <span>Demo Only</span>
          </Button>
        ) : activePlans.length > 1 && canQuickAdd ? (
          <Button
            size="sm"
            asChild
            className="min-h-10 flex-1 sm:ml-auto sm:min-h-9 sm:flex-initial"
          >
            <Link href={`/products/${product.slug}`}>
              <Layers className="size-3.5" />
              <span>Select Plan</span>
            </Link>
          </Button>
        ) : (
          <Button
            size="sm"
            onClick={handleQuickAdd}
            disabled={!canQuickAdd}
            className="min-h-10 flex-1 sm:ml-auto sm:min-h-9 sm:flex-initial"
          >
            <ShoppingBag className="size-3.5" />
            <span>{canQuickAdd ? "Add to Cart" : "Unavailable"}</span>
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
