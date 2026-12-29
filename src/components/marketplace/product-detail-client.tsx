"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Check,
  Info,
  KeyRound,
  MessageSquare,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
} from "lucide-react";
import { cn } from "cn";
import { useCart } from "@/components/cart/cart-provider";
import { ProductLogo } from "@/components/marketplace/product-logo";
import { formatCurrency } from "@/lib/format";
import { buildWhatsAppEnquiryUrl } from "@/lib/whatsapp";
import type { Plan, Product } from "@/types/marketplace";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { AvailabilityBadge, OfferBadge } from "@/components/ui/status-badge";

interface ProductDetailClientProps {
  product: Product;
  whatsappNumber?: string | null;
}

function extractFeatureLines(product: Product): string[] {
  if (product.demoFeatures && product.demoFeatures.length > 0) {
    return product.demoFeatures;
  }
  return product.description
    .split(/\r?\n/)
    .map((line) => line.replace(/^[-*•]\s*/, "").trim())
    .filter((line) => line.length > 0);
}

export function ProductDetailClient({
  product,
  whatsappNumber,
}: ProductDetailClientProps) {
  const { addItem, setDrawerOpen } = useCart();
  const isDemo = Boolean(product.isDemo);

  const activePlans = isDemo
    ? []
    : (product.plans ?? []).filter((p) => p.is_active);
  const initialPlan: Plan | null =
    activePlans.find((p) => p.availability_status !== "unavailable") ??
    activePlans[0] ??
    null;

  const [selectedPlanId, setSelectedPlanId] = useState<string>(
    initialPlan?.id ?? ""
  );
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  const selectedPlan =
    activePlans.find((p) => p.id === selectedPlanId) ?? initialPlan;

  const canPurchase =
    !isDemo &&
    selectedPlan !== null &&
    product.availability_status !== "unavailable" &&
    selectedPlan.availability_status !== "unavailable";

  const isApiProduct = Boolean(
    product.apiDeliveryDetails ||
      product.category?.slug?.toLowerCase().includes("api") ||
      product.category?.name?.toLowerCase().includes("api") ||
      product.slug.toLowerCase().includes("api")
  );

  const featureLines = extractFeatureLines(product);
  const activeOffers = isDemo ? [] : (product.offers ?? []);

  const whatsappUrl = buildWhatsAppEnquiryUrl({
    whatsappNumber,
    productName: product.name,
    planName: selectedPlan?.name,
    durationLabel: selectedPlan?.duration_label,
    priceText: selectedPlan
      ? formatCurrency(selectedPlan.price, selectedPlan.currency)
      : null,
  });

  function handleAddToCart() {
    if (!selectedPlan || !canPurchase || isDemo) return;
    addItem({
      productId: product.id,
      productName: product.name,
      productSlug: product.slug,
      logoUrl: product.logo_url,
      planId: selectedPlan.id,
      planName: selectedPlan.name,
      durationLabel: selectedPlan.duration_label,
      unitPrice: selectedPlan.price,
      currency: selectedPlan.currency,
      isStudentEligible: selectedPlan.is_student_eligible,
      quantity,
    });
    setJustAdded(true);
    setDrawerOpen(true);
  }

  return (
    <div className="grid gap-6 sm:gap-8 lg:grid-cols-12">
      {/* Left: Overview, Features, API Details & Privacy */}
      <div className="min-w-0 space-y-6 lg:col-span-7">
        <div className="clay-card space-y-6 p-5 sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            {product.category ? (
              <span className="rounded-full border border-border bg-surface-secondary px-3 py-0.5 text-xs font-medium text-foreground">
                {product.category.name}
              </span>
            ) : null}
            {isDemo ? <OfferBadge label="DEMO PREVIEW" tone="demo" /> : null}
            {!isDemo && product.is_featured ? (
              <OfferBadge label="Featured" tone="primary" />
            ) : null}
            {!isDemo && product.offer_label ? (
              <OfferBadge label={product.offer_label} tone="secondary" />
            ) : null}
            {!isDemo ? (
              <AvailabilityBadge status={product.availability_status} />
            ) : null}
          </div>

          <div className="flex flex-col items-start gap-4 sm:flex-row">
            <ProductLogo
              name={product.name}
              slug={product.slug}
              logoUrl={product.logo_url}
              categorySlug={product.category?.slug}
              size="lg"
            />
            <div className="min-w-0 space-y-2">
              <h1 className="page-title font-bold text-foreground break-words">
                {product.name}
              </h1>
              <p className="text-sm leading-relaxed text-muted-foreground break-words sm:text-base">
                {product.short_description}
              </p>
            </div>
          </div>

          <Separator className="bg-border" />

          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-foreground">
              Description &amp; Features
            </h2>
            {featureLines.length > 1 ? (
              <ul className="space-y-2.5 text-sm leading-relaxed text-muted-foreground">
                {featureLines.map((line, index) => (
                  <li key={index} className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/12 text-primary">
                      <Check className="size-3" aria-hidden="true" />
                    </span>
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm leading-relaxed text-muted-foreground">
                {product.description}
              </p>
            )}
          </div>

          {activeOffers.length > 0 ? (
            <div className="clay-inset space-y-2 p-4">
              <p className="text-xs font-semibold tracking-wider text-foreground uppercase">
                Active Offers
              </p>
              <ul className="space-y-1.5 text-xs text-muted-foreground">
                {activeOffers.map((offer) => (
                  <li key={offer.id} className="flex items-center gap-2">
                    <OfferBadge label={offer.label} tone="secondary" />
                    <span>{offer.description || "Active promotional offer"}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {product.authorization_note ? (
            <div className="clay-inset p-4 text-xs leading-relaxed text-muted-foreground">
              <p className="font-semibold text-foreground">
                Distribution &amp; Fulfillment Note
              </p>
              <p className="mt-1">{product.authorization_note}</p>
            </div>
          ) : null}
        </div>

        {isApiProduct ? (
          <div className="clay-card space-y-3 p-6">
            <div className="flex items-center gap-2.5 text-foreground">
              <KeyRound className="size-5 text-primary" aria-hidden="true" />
              <h2 className="text-sm font-semibold">
                Developer API Access &amp; Delivery Model
              </h2>
            </div>
            <div className="grid gap-3 text-xs sm:grid-cols-2">
              <div className="clay-inset p-3">
                <p className="font-semibold text-foreground">Access Method</p>
                <p className="mt-1 text-muted-foreground">
                  {product.apiDeliveryDetails?.accessMethod ??
                    "Scoped API token or workspace invite provisioned per plan."}
                </p>
              </div>
              <div className="clay-inset p-3">
                <p className="font-semibold text-foreground">Validity</p>
                <p className="mt-1 text-muted-foreground">
                  {product.apiDeliveryDetails?.validity ??
                    "Matches the active subscription duration selected at checkout."}
                </p>
              </div>
              <div className="clay-inset p-3">
                <p className="font-semibold text-foreground">Usage Limits</p>
                <p className="mt-1 text-muted-foreground">
                  {product.apiDeliveryDetails?.usageLimits ??
                    "Defined by the selected plan tier notes and quota."}
                </p>
              </div>
              <div className="clay-inset p-3">
                <p className="font-semibold text-foreground">Delivery Method</p>
                <p className="mt-1 text-muted-foreground">
                  {product.apiDeliveryDetails?.deliveryMethod ??
                    "Secure server-side delivery after manual UPI verification. Private API keys are never exposed in client code."}
                </p>
              </div>
            </div>
          </div>
        ) : null}

        <div className="clay-card flex items-start gap-3.5 p-5">
          <ShieldCheck
            className="mt-0.5 size-5 shrink-0 text-primary"
            aria-hidden="true"
          />
          <div className="space-y-1 text-xs leading-relaxed text-muted-foreground">
            <p className="font-semibold text-foreground">
              Security &amp; Account Privacy
            </p>
            <p>
              Serve Network never asks for third-party account passwords,
              security codes, or OTPs. Orders are created on the website, paid
              manually via UPI, and verified by an administrator before
              fulfillment.
            </p>
          </div>
        </div>
      </div>

      {/* Right: Selectable Plans or Demo Preview Box */}
      <div className="min-w-0 lg:col-span-5">
        <div className="clay-card space-y-6 p-5 sm:p-6 lg:sticky lg:top-24">
          {isDemo ? (
            <>
              <div className="space-y-2">
                <OfferBadge label="DEMO PREVIEW" tone="demo" />
                <h2 className="text-lg font-semibold text-foreground">
                  Demonstration Showcase Listing
                </h2>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  This demo product illustrates Serve Network&apos;s digital
                  storefront experience. No fabricated pricing is shown, and
                  checkout is disabled for demo items.
                </p>
              </div>

              <div className="clay-inset flex items-start gap-2.5 p-4 text-xs text-muted-foreground">
                <Info className="mt-0.5 size-4 shrink-0 text-primary" />
                <p>
                  To sell this product live, publish it with verified plan prices
                  through the Serve Network Admin Dashboard.
                </p>
              </div>

              <div className="space-y-2.5">
                <Button size="lg" className="w-full" disabled>
                  <ShoppingBag className="size-4" />
                  <span>Checkout Disabled (Demo Preview)</span>
                </Button>
                <Button variant="outline" size="lg" asChild className="w-full">
                  <Link href="/marketplace">Browse Live Marketplace</Link>
                </Button>
              </div>
            </>
          ) : (
            <>
              <div className="space-y-1">
                <h2 className="text-lg font-semibold text-foreground">
                  Select Subscription Plan
                </h2>
                <p className="text-xs text-muted-foreground">
                  Choose an active duration tier to add to your cart.
                </p>
              </div>

              {activePlans.length === 0 ? (
                <div className="clay-inset p-5 text-center text-sm text-muted-foreground">
                  No active plans are currently published for this product.
                </div>
              ) : (
                <div
                  className="space-y-2.5"
                  role="radiogroup"
                  aria-label="Subscription plans"
                >
                  {activePlans.map((plan) => {
                    const isSelected = selectedPlan?.id === plan.id;
                    const isUnavailable =
                      plan.availability_status === "unavailable";
                    const hasComparePrice =
                      plan.compare_at_price !== null &&
                      plan.compare_at_price !== undefined &&
                      plan.compare_at_price > plan.price;

                    return (
                      <button
                        key={plan.id}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        onClick={() => {
                          setSelectedPlanId(plan.id);
                          setJustAdded(false);
                        }}
                        className={cn(
                          "w-full rounded-2xl border p-4 text-left transition-all duration-200",
                          isSelected
                            ? "border-primary bg-[#EEF2FA]/65 shadow-[0_4px_14px_rgba(114,150,212,0.16)]"
                            : "border-border bg-surface hover:border-border-strong hover:bg-surface-secondary/40",
                          isUnavailable && "opacity-65"
                        )}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="space-y-1">
                            <span className="text-sm font-semibold text-foreground">
                              {plan.name}
                            </span>
                            <p className="font-mono text-xs text-muted-foreground">
                              Duration: {plan.duration_label}
                            </p>
                          </div>
                          <div className="text-right">
                            <div className="flex items-baseline justify-end gap-2">
                              {hasComparePrice ? (
                                <span className="font-mono text-xs text-[#9A9DA3] line-through">
                                  {formatCurrency(
                                    plan.compare_at_price!,
                                    plan.currency
                                  )}
                                </span>
                              ) : null}
                              <p className="font-mono text-base font-bold text-foreground">
                                {formatCurrency(plan.price, plan.currency)}
                              </p>
                            </div>
                            <div className="mt-1">
                              <AvailabilityBadge
                                status={plan.availability_status}
                              />
                            </div>
                          </div>
                        </div>
                        {plan.notes ? (
                          <p className="mt-2 border-t border-border pt-2 text-xs text-muted-foreground">
                            {plan.notes}
                          </p>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              )}

              {selectedPlan ? (
                <>
                  <div className="clay-inset flex items-center justify-between gap-4 px-4 py-3">
                    <span className="text-sm font-medium text-foreground">
                      Quantity
                    </span>
                    <div className="inline-flex items-center rounded-xl border border-border bg-white">
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        aria-label="Decrease quantity"
                        className="inline-flex size-8 items-center justify-center text-foreground hover:text-primary"
                      >
                        <Minus className="size-3.5" />
                      </button>
                      <span className="w-9 text-center font-mono text-sm font-semibold text-foreground">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                        aria-label="Increase quantity"
                        className="inline-flex size-8 items-center justify-center text-foreground hover:text-primary"
                      >
                        <Plus className="size-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-baseline justify-between border-t border-border pt-4">
                    <span className="text-sm text-muted-foreground">Subtotal</span>
                    <span className="font-mono text-xl font-bold text-foreground">
                      {formatCurrency(
                        selectedPlan.price * quantity,
                        selectedPlan.currency
                      )}
                    </span>
                  </div>
                </>
              ) : null}

              <div className="space-y-2.5">
                <Button
                  size="lg"
                  className="w-full"
                  disabled={!canPurchase}
                  onClick={handleAddToCart}
                >
                  {justAdded ? (
                    <>
                      <Check className="size-4" />
                      <span>Added to Cart</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="size-4" />
                      <span>
                        {canPurchase ? "Add to Cart" : "Currently Unavailable"}
                      </span>
                    </>
                  )}
                </Button>

                {justAdded ? (
                  <Button
                    variant="outline"
                    size="lg"
                    asChild
                    className="w-full"
                  >
                    <Link href="/checkout">Proceed to Checkout</Link>
                  </Button>
                ) : null}

                {whatsappUrl ? (
                  <Button
                    variant="outline"
                    size="lg"
                    asChild
                    className="w-full"
                  >
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <MessageSquare className="size-4" />
                      <span>Enquire on WhatsApp</span>
                    </a>
                  </Button>
                ) : (
                  <Button
                    variant="outline"
                    size="lg"
                    asChild
                    className="w-full"
                  >
                    <Link href="/contact">
                      <MessageSquare className="size-4" />
                      <span>Customer Support</span>
                    </Link>
                  </Button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
