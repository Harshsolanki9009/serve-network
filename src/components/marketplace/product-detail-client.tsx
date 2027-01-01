"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import {
  Check,
  Clock,
  ExternalLink,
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
import {
  AvailabilityBadge,
  DraftStatusBadge,
  OfferBadge,
} from "@/components/ui/status-badge";

interface ProductDetailClientProps {
  product: Product;
  whatsappNumber?: string | null;
  whatsappChatUrl?: string | null;
}

/**
 * Safely renders rich text paragraphs, headings, bold spans (**text**),
 * inline markdown links ([label](https://...)), and bullet lists without raw HTML injection.
 */
function renderFormattedInline(text: string): ReactNode[] {
  const parts: ReactNode[] = [];
  const tokenRegex = /(\*\*[^*]+\*\*|\[[^\]]+\]\(https?:\/\/[^\s)]+\))/g;
  let lastIdx = 0;
  let match: RegExpExecArray | null;
  let keyCounter = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIdx) {
      parts.push(text.slice(lastIdx, match.index));
    }
    const token = match[0];
    if (token.startsWith("**") && token.endsWith("**")) {
      parts.push(
        <strong key={`b-${keyCounter++}`} className="font-semibold text-foreground">
          {token.slice(2, -2)}
        </strong>
      );
    } else {
      const linkMatch = token.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
      if (linkMatch) {
        parts.push(
          <a
            key={`a-${keyCounter++}`}
            href={linkMatch[2]}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-primary underline underline-offset-4 hover:text-primary/80"
          >
            {linkMatch[1]}
          </a>
        );
      } else {
        parts.push(token);
      }
    }
    lastIdx = match.index + token.length;
  }

  if (lastIdx < text.length) {
    parts.push(text.slice(lastIdx));
  }

  return parts;
}

function RichProductDescription({ content }: { content: string }) {
  const blocks = content.split(/\r?\n/);
  const rendered: ReactNode[] = [];
  let bulletBuffer: string[] = [];

  function flushBullets(keyPrefix: number) {
    if (bulletBuffer.length === 0) return;
    rendered.push(
      <ul key={`ul-${keyPrefix}`} className="space-y-2 text-sm leading-relaxed text-muted-foreground">
        {bulletBuffer.map((line, idx) => (
          <li key={idx} className="flex items-start gap-2.5">
            <span className="mt-1 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/12 text-primary">
              <Check className="size-3" aria-hidden="true" />
            </span>
            <span>{renderFormattedInline(line)}</span>
          </li>
        ))}
      </ul>
    );
    bulletBuffer = [];
  }

  blocks.forEach((rawLine, index) => {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      flushBullets(index);
      return;
    }

    if (/^[-*•]\s+/.test(trimmed)) {
      bulletBuffer.push(trimmed.replace(/^[-*•]\s+/, ""));
      return;
    }

    flushBullets(index);

    if (/^#{1,3}\s+/.test(trimmed)) {
      const headingText = trimmed.replace(/^#{1,3}\s+/, "");
      rendered.push(
        <h3 key={`h-${index}`} className="pt-2 text-sm font-bold text-foreground">
          {renderFormattedInline(headingText)}
        </h3>
      );
      return;
    }

    rendered.push(
      <p key={`p-${index}`} className="text-sm leading-relaxed text-muted-foreground">
        {renderFormattedInline(trimmed)}
      </p>
    );
  });

  flushBullets(blocks.length + 1);
  return <div className="space-y-2.5">{rendered}</div>;
}

export function ProductDetailClient({
  product,
  whatsappNumber,
  whatsappChatUrl,
}: ProductDetailClientProps) {
  const { addItem, setDrawerOpen } = useCart();
  const isDraftListing = Boolean(product.isDraftListing || !product.is_published);
  const isDemoOnly = Boolean(product.isDemo && !product.isDraftListing);
  const isDraftOrDemo = Boolean(
    product.isDemo || product.isDraftListing || !product.is_published
  );

  const activePlans =
    product.isDemo && !product.isDraftListing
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

  const canPurchaseViaCart =
    !isDraftOrDemo &&
    selectedPlan !== null &&
    product.availability_status !== "unavailable" &&
    selectedPlan.availability_status !== "unavailable";

  const activeOffers = isDraftOrDemo ? [] : (product.offers ?? []);

  const displayPrice = selectedPlan
    ? formatCurrency(selectedPlan.price, selectedPlan.currency)
    : product.draftPriceInr != null
      ? formatCurrency(product.draftPriceInr, "INR")
      : null;

  const displayValidity =
    selectedPlan?.duration_label || product.draftValidity || "Standard";

  const whatsappUrl = buildWhatsAppEnquiryUrl({
    whatsappNumber,
    whatsappChatUrl,
    productName: product.name,
    planName: selectedPlan?.name,
    durationLabel: displayValidity,
    priceText: displayPrice,
  });

  const externalLinks = Array.isArray(product.external_links)
    ? product.external_links.filter((link) => link?.url && link?.title)
    : [];

  function handleAddToCart() {
    if (!selectedPlan || !canPurchaseViaCart) return;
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
      {/* Left: Overview, Rich Description, Activation/Warranty, External Links */}
      <div className="min-w-0 space-y-6 lg:col-span-7">
        <div className="clay-card space-y-6 p-5 sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            {product.category ? (
              <span className="rounded-full border border-border bg-surface-secondary px-3 py-0.5 text-xs font-semibold text-primary">
                {product.category.name}
              </span>
            ) : null}
            {isDraftListing ? (
              <OfferBadge label="DRAFT · Unverified" tone="peach" />
            ) : isDemoOnly ? (
              <OfferBadge label="DEMO PREVIEW" tone="demo" />
            ) : null}
            {product.is_best_seller ? (
              <OfferBadge label="Best Seller" tone="blue" />
            ) : null}
            {product.is_featured ? (
              <OfferBadge label="Featured" tone="primary" />
            ) : null}
            {product.offer_label ? (
              <OfferBadge label={product.offer_label} tone="coral" />
            ) : null}
            {isDraftListing ? (
              <DraftStatusBadge mode="draft" />
            ) : isDemoOnly ? (
              <DraftStatusBadge mode="demo" />
            ) : (
              <AvailabilityBadge status={product.availability_status} />
            )}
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

          {/* Highlighted Price & Validity Strip */}
          {displayPrice ? (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-primary/20 bg-[#EFF5FD] p-4">
              <div>
                <p className="text-xs font-semibold tracking-wider text-primary uppercase">
                  {product.isDraftListing ? "Client Draft Price" : "Starting Price"}
                </p>
                <p className="font-mono text-2xl font-extrabold text-foreground">
                  {displayPrice}
                </p>
              </div>
              <div className="text-left sm:text-right">
                <p className="text-xs font-semibold text-muted-foreground">
                  Validity / Duration
                </p>
                <p className="mt-0.5 inline-flex items-center gap-1.5 font-mono text-sm font-bold text-foreground">
                  <Clock className="size-3.5 text-primary" aria-hidden="true" />
                  <span>{displayValidity}</span>
                </p>
              </div>
            </div>
          ) : null}

          <Separator className="bg-border" />

          <div className="space-y-3">
            <h2 className="text-sm font-bold text-foreground">
              Overview &amp; Plan Details
            </h2>
            <RichProductDescription content={product.description} />
          </div>

          {/* Activation, Warranty & Important Notes Cards */}
          <div className="grid gap-3.5 sm:grid-cols-2">
            <div className="clay-inset p-4">
              <p className="flex items-center gap-1.5 text-xs font-bold text-foreground">
                <KeyRound className="size-3.5 text-primary" aria-hidden="true" />
                <span>Activation Method</span>
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                {product.activation_method ||
                  "Pending admin verification — confirm via WhatsApp."}
              </p>
              {product.activation_instructions ? (
                <div className="mt-2.5 border-t border-border pt-2">
                  <RichProductDescription
                    content={product.activation_instructions}
                  />
                </div>
              ) : null}
            </div>

            <div className="clay-inset p-4">
              <p className="flex items-center gap-1.5 text-xs font-bold text-foreground">
                <ShieldCheck className="size-3.5 text-primary" aria-hidden="true" />
                <span>Warranty Terms</span>
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                {product.warranty_info ||
                  "Pending licensing & warranty verification by Serve Network admin."}
              </p>
            </div>
          </div>

          {product.important_notes ? (
            <div className="rounded-2xl border border-[#F5B78D]/50 bg-[#FDF5EE] p-4 text-xs leading-relaxed text-foreground">
              <p className="font-bold text-[#854A22]">Important Notes</p>
              <div className="mt-1.5 text-[#5C3A21]">
                <RichProductDescription content={product.important_notes} />
              </div>
            </div>
          ) : null}

          {externalLinks.length > 0 ? (
            <div className="space-y-3 rounded-2xl border border-primary/20 bg-[#F4F8FF] p-4">
              <p className="text-xs font-bold tracking-wider text-primary uppercase">
                Reference &amp; Useful Links
              </p>
              <ul className="grid gap-2 sm:grid-cols-2">
                {externalLinks.map((link, idx) => (
                  <li key={`${link.url}-${idx}`}>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-2 rounded-xl border border-border bg-white px-3.5 py-2.5 text-xs font-semibold text-foreground transition-colors hover:border-primary/40 hover:text-primary"
                    >
                      <span className="truncate">{link.title}</span>
                      <ExternalLink className="size-3.5 shrink-0 text-primary" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {activeOffers.length > 0 ? (
            <div className="clay-inset space-y-2 p-4">
              <p className="text-xs font-semibold tracking-wider text-foreground uppercase">
                Active Offers
              </p>
              <ul className="space-y-1.5 text-xs text-muted-foreground">
                {activeOffers.map((offer) => (
                  <li key={offer.id} className="flex items-center gap-2">
                    <OfferBadge label={offer.label} tone="coral" />
                    <span>{offer.description || "Active promotional offer"}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {product.authorization_note ? (
            <div className="clay-inset p-4 text-xs leading-relaxed text-muted-foreground">
              <p className="font-semibold text-foreground">
                Listing &amp; Licensing Notice
              </p>
              <p className="mt-1">{product.authorization_note}</p>
            </div>
          ) : null}
        </div>
      </div>

      {/* Right: Plan Selection + Buy Now (WhatsApp) + Cart */}
      <div className="min-w-0 lg:col-span-5">
        <div className="clay-card space-y-6 p-5 sm:p-6 lg:sticky lg:top-24">
          {product.isDraftListing ? (
            <>
              <div className="space-y-2">
                <OfferBadge label="DRAFT LISTING" tone="peach" />
                <h2 className="text-lg font-bold text-foreground">
                  Enquire &amp; Buy via WhatsApp
                </h2>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  This is a client-provided draft listing awaiting admin licensing
                  confirmation before automated website checkout is enabled. You
                  can enquire directly via WhatsApp with pre-filled details.
                </p>
              </div>

              <div className="rounded-2xl border border-primary/20 bg-[#F4F8FF] p-4 space-y-2">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs font-semibold text-muted-foreground">
                    Listed Draft Price
                  </span>
                  <span className="font-mono text-2xl font-extrabold text-foreground">
                    {displayPrice}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Validity</span>
                  <span className="font-mono font-semibold text-foreground">
                    {displayValidity}
                  </span>
                </div>
              </div>

              <div className="space-y-2.5">
                {whatsappUrl ? (
                  <Button size="lg" asChild className="min-h-11 w-full">
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <MessageSquare className="size-4" />
                      <span>Buy Now on WhatsApp</span>
                    </a>
                  </Button>
                ) : null}
                <Button variant="outline" size="lg" asChild className="min-h-11 w-full">
                  <Link href="/marketplace">Browse Marketplace</Link>
                </Button>
              </div>
            </>
          ) : isDraftOrDemo ? (
            <>
              <div className="space-y-2">
                <OfferBadge label="DEMO PREVIEW" tone="demo" />
                <h2 className="text-lg font-semibold text-foreground">
                  Demonstration Showcase Listing
                </h2>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  This preview listing demonstrates storefront layout without
                  active checkout.
                </p>
              </div>

              <div className="clay-inset flex items-start gap-2.5 p-4 text-xs text-muted-foreground">
                <Info className="mt-0.5 size-4 shrink-0 text-primary" />
                <p>
                  Publish real products and verified plans from the Serve Network
                  Admin Dashboard to enable cart checkout.
                </p>
              </div>

              <div className="space-y-2.5">
                {whatsappUrl ? (
                  <Button variant="outline" size="lg" asChild className="w-full">
                    <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                      <MessageSquare className="size-4" />
                      <span>Enquire on WhatsApp</span>
                    </a>
                  </Button>
                ) : null}
                <Button variant="outline" size="lg" asChild className="w-full">
                  <Link href="/marketplace">Browse Marketplace</Link>
                </Button>
              </div>
            </>
          ) : (
            <>
              <div className="space-y-1">
                <h2 className="text-lg font-bold text-foreground">
                  Select Plan &amp; Purchase
                </h2>
                <p className="text-xs text-muted-foreground">
                  Choose an active duration plan to purchase via WhatsApp or cart.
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
                            ? "border-primary bg-[#EFF5FD] shadow-sm"
                            : "border-border bg-surface hover:border-border-strong",
                          isUnavailable && "opacity-65"
                        )}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="space-y-1">
                            <span className="text-sm font-bold text-foreground">
                              {plan.name}
                            </span>
                            <p className="font-mono text-xs text-muted-foreground">
                              Validity: {plan.duration_label}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-mono text-lg font-extrabold text-foreground">
                              {formatCurrency(plan.price, plan.currency)}
                            </p>
                            {hasComparePrice ? (
                              <p className="font-mono text-xs text-subtle-foreground line-through">
                                {formatCurrency(
                                  plan.compare_at_price!,
                                  plan.currency
                                )}
                              </p>
                            ) : null}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {selectedPlan ? (
                <>
                  <div className="flex items-center justify-between pt-2">
                    <span className="text-sm font-medium text-foreground">
                      Quantity
                    </span>
                    <div className="inline-flex items-center rounded-xl border border-border bg-surface-secondary">
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        aria-label="Decrease quantity"
                        className="inline-flex size-9 items-center justify-center text-foreground hover:text-primary"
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
                        className="inline-flex size-9 items-center justify-center text-foreground hover:text-primary"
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
                {whatsappUrl ? (
                  <Button size="lg" asChild className="min-h-11 w-full">
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <MessageSquare className="size-4" />
                      <span>Buy Now via WhatsApp</span>
                    </a>
                  </Button>
                ) : null}

                <Button
                  size="lg"
                  variant="outline"
                  className="min-h-11 w-full"
                  disabled={!canPurchaseViaCart}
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
                        {canPurchaseViaCart ? "Add to Cart" : "Currently Unavailable"}
                      </span>
                    </>
                  )}
                </Button>

                {justAdded ? (
                  <Button
                    variant="secondary"
                    size="lg"
                    asChild
                    className="w-full"
                  >
                    <Link href="/checkout">Proceed to Website Checkout</Link>
                  </Button>
                ) : null}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
