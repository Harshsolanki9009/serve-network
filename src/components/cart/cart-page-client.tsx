"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { useCart } from "@/components/cart/cart-provider";
import { ProductLogo } from "@/components/marketplace/product-logo";
import { formatCurrency } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { EmptyState } from "@/components/ui/state-feedback";

export function CartPageClient() {
  const {
    items,
    hydrated,
    itemCount,
    subtotal,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  if (!hydrated) {
    return (
      <div className="clay-card p-8 text-sm text-muted-foreground">
        Loading your cart...
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <EmptyState
        icon={<ShoppingBag className="size-5 text-primary" aria-hidden="true" />}
        title="Your shopping cart is empty"
        description="Explore digital subscriptions, office suites, and API plans to add active items to your cart."
        action={
          <div className="flex flex-wrap justify-center gap-3">
            <Button asChild>
              <Link href="/marketplace">Explore Marketplace</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/categories">Browse Categories</Link>
            </Button>
          </div>
        }
      />
    );
  }

  const currency = items[0]?.currency ?? "INR";

  return (
    <div className="grid gap-6 sm:gap-8 lg:grid-cols-12">
      {/* Items List */}
      <div className="min-w-0 space-y-4 lg:col-span-8">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-foreground">
            {itemCount} {itemCount === 1 ? "selected item" : "selected items"}
          </p>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={clearCart}
            className="text-xs text-muted-foreground hover:text-destructive"
          >
            Clear Cart
          </Button>
        </div>

        <ul className="space-y-4">
          {items.map((item) => (
            <li
              key={item.planId}
              className="clay-card flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
            >
              <div className="flex items-center gap-4">
                <ProductLogo
                  name={item.productName}
                  slug={item.productSlug}
                  logoUrl={item.logoUrl}
                  size="md"
                />
                <div className="min-w-0 space-y-1">
                  <Link
                    href={`/products/${item.productSlug}`}
                    className="block text-base leading-snug font-bold text-foreground break-words transition-colors hover:text-primary"
                  >
                    {item.productName}
                  </Link>
                  <p className="text-xs font-medium text-muted-foreground">
                    {item.planName} &middot;{" "}
                    <span className="font-mono text-foreground">
                      {item.durationLabel}
                    </span>
                  </p>
                  <p className="font-mono text-xs text-subtle-foreground">
                    {formatCurrency(item.unitPrice, item.currency)} each
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-5 sm:justify-end">
                <div className="inline-flex items-center rounded-xl border border-border bg-surface-secondary">
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.planId, item.quantity - 1)}
                    aria-label={`Decrease ${item.productName} quantity`}
                    className="inline-flex size-10 items-center justify-center text-foreground hover:text-primary sm:size-9"
                  >
                    <Minus className="size-3.5" />
                  </button>
                  <span className="w-9 text-center font-mono text-sm font-semibold text-foreground">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.planId, item.quantity + 1)}
                    aria-label={`Increase ${item.productName} quantity`}
                    className="inline-flex size-10 items-center justify-center text-foreground hover:text-primary sm:size-9"
                  >
                    <Plus className="size-3.5" />
                  </button>
                </div>

                <div className="text-right">
                  <p className="font-mono text-base font-bold text-foreground">
                    {formatCurrency(item.unitPrice * item.quantity, item.currency)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => removeItem(item.planId)}
                  aria-label={`Remove ${item.productName}`}
                  className="rounded-xl p-2 text-muted-foreground transition-colors hover:bg-[#FDF0EE] hover:text-destructive"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>

        <div className="pt-2">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/marketplace">
              <ArrowLeft className="size-4" />
              <span>Continue Browsing</span>
            </Link>
          </Button>
        </div>
      </div>

      {/* Summary Panel */}
      <div className="min-w-0 lg:col-span-4">
        <div className="clay-panel-blue space-y-5 p-5 sm:p-6 lg:sticky lg:top-24">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-foreground">Order Summary</h2>
            <p className="text-xs text-muted-foreground">
              Final pricing is verified server-side at checkout.
            </p>
          </div>

          <Separator className="bg-[#6D9FE8]/20" />

          <div className="space-y-2.5 text-sm">
            <div className="flex justify-between text-muted-foreground">
              <span>Selected Items</span>
              <span className="font-mono font-semibold text-foreground">
                {itemCount}
              </span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>Payment Workflow</span>
              <span className="font-medium text-foreground">Manual UPI</span>
            </div>
          </div>

          <Separator className="bg-[#6D9FE8]/20" />

          <div className="flex items-baseline justify-between">
            <span className="text-sm font-semibold text-foreground">
              Estimated Total
            </span>
            <span className="font-mono text-2xl font-bold text-foreground">
              {formatCurrency(subtotal, currency)}
            </span>
          </div>

          <Button size="lg" asChild className="w-full">
            <Link href="/checkout">
              <span>Proceed to Checkout</span>
              <ArrowRight className="size-4" />
            </Link>
          </Button>

          <div className="flex items-start gap-2.5 rounded-2xl border border-[#6D9FE8]/25 bg-white/85 p-3.5 text-xs leading-relaxed text-muted-foreground">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-[#29589E]" />
            <span>
              Manual UPI verification protects every order. We never request
              third-party passwords or OTPs.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
