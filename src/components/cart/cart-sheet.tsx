"use client";

import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "@/components/cart/cart-provider";
import { ProductLogo } from "@/components/marketplace/product-logo";
import { formatCurrency } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

export function CartSheet() {
  const {
    items,
    itemCount,
    subtotal,
    isDrawerOpen,
    setDrawerOpen,
    updateQuantity,
    removeItem,
  } = useCart();

  return (
    <Sheet open={isDrawerOpen} onOpenChange={setDrawerOpen}>
      <SheetContent
        side="right"
        className="flex w-full flex-col border-l border-border bg-background text-foreground sm:max-w-md"
      >
        <SheetHeader className="border-b border-border bg-surface pb-4 text-left">
          <SheetTitle className="flex items-center gap-2 text-foreground">
            <ShoppingBag className="size-4 text-primary" aria-hidden="true" />
            <span>Your Cart ({itemCount})</span>
          </SheetTitle>
          <SheetDescription className="text-muted-foreground">
            Review selected subscription plans before creating a manual UPI
            order.
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-4 py-4">
          {items.length === 0 ? (
            <div className="clay-card flex h-full flex-col items-center justify-center gap-3 p-8 text-center">
              <div className="flex size-12 items-center justify-center rounded-2xl border border-border bg-surface-secondary text-muted-foreground">
                <ShoppingBag className="size-5" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-semibold text-foreground">
                  Your cart is empty
                </p>
                <p className="max-w-xs text-xs text-muted-foreground">
                  Browse the marketplace to select a digital product or
                  subscription plan.
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                asChild
                onClick={() => setDrawerOpen(false)}
                className="mt-2"
              >
                <Link href="/marketplace">Browse Marketplace</Link>
              </Button>
            </div>
          ) : (
            <ul className="space-y-3">
              {items.map((item) => (
                <li key={item.planId} className="clay-card p-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <ProductLogo
                        name={item.productName}
                        slug={item.productSlug}
                        logoUrl={item.logoUrl}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <Link
                          href={`/products/${item.productSlug}`}
                          onClick={() => setDrawerOpen(false)}
                          className="block text-sm leading-snug font-semibold text-foreground break-words hover:text-primary"
                        >
                          {item.productName}
                        </Link>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {item.planName} &middot;{" "}
                          <span className="font-mono">{item.durationLabel}</span>
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.planId)}
                      aria-label={`Remove ${item.productName} ${item.planName}`}
                      className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-surface-secondary hover:text-destructive"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-3">
                    <div className="inline-flex items-center rounded-xl border border-border bg-surface-secondary">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.planId, item.quantity - 1)}
                        aria-label="Decrease quantity"
                        className="inline-flex size-7 items-center justify-center text-foreground transition-colors hover:text-primary"
                      >
                        <Minus className="size-3" />
                      </button>
                      <span className="w-8 text-center font-mono text-xs font-medium text-foreground">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.planId, item.quantity + 1)}
                        aria-label="Increase quantity"
                        className="inline-flex size-7 items-center justify-center text-foreground transition-colors hover:text-primary"
                      >
                        <Plus className="size-3" />
                      </button>
                    </div>
                    <span className="font-mono text-sm font-semibold text-foreground">
                      {formatCurrency(item.unitPrice * item.quantity, item.currency)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 ? (
          <SheetFooter className="border-t border-border bg-surface p-4">
            <div className="w-full space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Order Summary</span>
                <span className="font-mono text-base font-bold text-foreground">
                  {formatCurrency(subtotal, items[0]?.currency ?? "INR")}
                </span>
              </div>
              <Separator className="bg-border" />
              <div className="grid grid-cols-2 gap-2.5">
                <Button
                  variant="outline"
                  asChild
                  size="lg"
                  onClick={() => setDrawerOpen(false)}
                >
                  <Link href="/cart">View Cart</Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  onClick={() => setDrawerOpen(false)}
                >
                  <Link href="/checkout">
                    <span>Checkout</span>
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
              </div>
            </div>
          </SheetFooter>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
