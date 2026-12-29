"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Clock,
  Minus,
  Plus,
  QrCode,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Upload,
} from "lucide-react";
import { useCart } from "@/components/cart/cart-provider";
import { ProductLogo } from "@/components/marketplace/product-logo";
import { formatCurrency } from "@/lib/format";
import {
  checkoutSchema,
  paymentSubmissionSchema,
} from "@/lib/validators/checkout";
import { validateProofMetadata } from "@/lib/validators/payment-proof";
import type {
  Order,
  PaymentSubmission,
  SiteSettings,
} from "@/types/marketplace";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { EmptyState } from "@/components/ui/state-feedback";
import { Textarea } from "@/components/ui/textarea";

interface CheckoutFlowProps {
  settings: SiteSettings;
}

export function CheckoutFlow({ settings }: CheckoutFlowProps) {
  const {
    items,
    hydrated,
    subtotal,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  // Checkout customer fields
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerNote, setCustomerNote] = useState("");
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [submittingOrder, setSubmittingOrder] = useState(false);

  // Created order + manual UPI payment submission state
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);
  const [upiReference, setUpiReference] = useState("");
  const [payerUpiId, setPayerUpiId] = useState("");
  const [paymentNotes, setPaymentNotes] = useState("");
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [proofFileName, setProofFileName] = useState<string | null>(null);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [submittingPayment, setSubmittingPayment] = useState(false);
  const [submittedPayment, setSubmittedPayment] =
    useState<PaymentSubmission | null>(null);

  async function handleCreateOrder(e: React.FormEvent) {
    e.preventDefault();
    setCheckoutError(null);

    const payload = {
      customerName,
      customerEmail,
      customerPhone,
      customerNote,
      items: items.map((item) => ({
        productId: item.productId,
        planId: item.planId,
        quantity: item.quantity,
      })),
    };

    const parsed = checkoutSchema.safeParse(payload);
    if (!parsed.success) {
      setCheckoutError(
        parsed.error.issues[0]?.message || "Please verify your checkout details."
      );
      return;
    }

    setSubmittingOrder(true);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const data = await response.json();

      if (!response.ok || !data.order) {
        setCheckoutError(data.error || "Unable to create your order.");
        return;
      }

      setCreatedOrder(data.order as Order);
      clearCart();
    } catch {
      setCheckoutError("Network error while creating your order. Please retry.");
    } finally {
      setSubmittingOrder(false);
    }
  }

  async function handlePaymentSubmission(e: React.FormEvent) {
    e.preventDefault();
    if (!createdOrder) return;
    setPaymentError(null);

    const parsed = paymentSubmissionSchema.safeParse({
      orderNumber: createdOrder.order_number,
      upiReference,
      payerUpiId,
      notes: paymentNotes,
    });

    if (!parsed.success) {
      setPaymentError(
        parsed.error.issues[0]?.message || "Please verify your UPI reference."
      );
      return;
    }

    if (proofFile) {
      const proofCheck = validateProofMetadata({
        size: proofFile.size,
        type: proofFile.type,
      });
      if (!proofCheck.ok) {
        setPaymentError(proofCheck.error);
        return;
      }
    }

    setSubmittingPayment(true);
    try {
      const formData = new FormData();
      formData.append("orderId", createdOrder.id);
      formData.append("orderNumber", parsed.data.orderNumber);
      formData.append("upiReference", parsed.data.upiReference);
      formData.append("payerUpiId", parsed.data.payerUpiId || "");
      formData.append("notes", parsed.data.notes || "");
      if (proofFile) {
        formData.append("proofFile", proofFile);
      }

      const response = await fetch("/api/orders/payment", {
        method: "POST",
        body: formData,
      });
      const data = await response.json();

      if (!response.ok || !data.submission) {
        setPaymentError(
          data.error || "Unable to submit payment verification details."
        );
        return;
      }

      setCreatedOrder((prev) =>
        prev ? { ...prev, status: "payment_submitted" } : prev
      );
      setSubmittedPayment(data.submission as PaymentSubmission);
    } catch {
      setPaymentError("Network error while submitting payment proof.");
    } finally {
      setSubmittingPayment(false);
    }
  }

  if (!hydrated && !createdOrder) {
    return (
      <div className="clay-card p-8 text-sm text-muted-foreground">
        Loading checkout summary...
      </div>
    );
  }

  // Step 3: Payment Reference Submitted — Pending Manual Admin Verification
  if (createdOrder && submittedPayment) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <Card>
          <CardHeader className="space-y-3">
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-[#7296D4]/25 bg-[#EEF2FA] px-3 py-1 text-xs font-semibold text-[#3B5998]">
              <Clock className="size-3.5" aria-hidden="true" />
              <span>Status: Payment Submitted &middot; Pending Admin Verification</span>
            </div>
            <CardTitle className="text-2xl text-foreground">
              Order {createdOrder.order_number} Received
            </CardTitle>
            <CardDescription className="text-muted-foreground">
              Your UPI transaction reference has been recorded for manual review.
              An authorized Serve Network administrator verifies every payment
              before fulfillment begins.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="clay-inset grid gap-4 p-5 text-sm sm:grid-cols-2">
              <div>
                <p className="text-xs text-subtle-foreground">Order Number</p>
                <p className="mt-0.5 font-mono font-semibold text-foreground">
                  {createdOrder.order_number}
                </p>
              </div>
              <div>
                <p className="text-xs text-subtle-foreground">Order Total</p>
                <p className="mt-0.5 font-mono font-semibold text-foreground">
                  {formatCurrency(createdOrder.total_amount, createdOrder.currency)}
                </p>
              </div>
              <div>
                <p className="text-xs text-subtle-foreground">Submitted UPI Reference</p>
                <p className="mt-0.5 font-mono text-foreground">
                  {submittedPayment.upi_reference}
                </p>
              </div>
              <div>
                <p className="text-xs text-subtle-foreground">Verification State</p>
                <p className="mt-0.5 font-medium text-foreground">
                  Pending manual review (not auto-approved)
                </p>
              </div>
            </div>

            {submittedPayment.proof_file_name ? (
              <p className="text-xs text-muted-foreground">
                Uploaded proof screenshot:{" "}
                <span className="font-mono font-medium text-foreground">
                  {submittedPayment.proof_file_name}
                </span>{" "}
                (stored in private Supabase Storage; accessible only to the
                authorized administrator).
              </p>
            ) : null}

            <div className="flex flex-wrap gap-3 pt-2">
              <Button asChild>
                <Link href="/marketplace">Continue Browsing</Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href="/contact">Need Support?</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Step 2: Order Created — Manual UPI Instructions + Transaction Reference Form
  if (createdOrder) {
    const hasUpiConfigured = Boolean(
      settings.upi_id || settings.upi_qr_image_url
    );

    return (
      <div className="grid gap-6 sm:gap-8 lg:grid-cols-12">
        <div className="min-w-0 space-y-6 lg:col-span-7">
          <Card>
            <CardHeader className="space-y-2">
              <div className="inline-flex w-fit items-center gap-2 rounded-full border border-[#7296D4]/25 bg-[#EEF2FA] px-3 py-1 text-xs font-semibold text-[#3B5998]">
                <Clock className="size-3.5" aria-hidden="true" />
                <span>Step 2 of 2 &middot; Awaiting Manual UPI Payment</span>
              </div>
              <CardTitle className="text-2xl text-foreground">
                Order {createdOrder.order_number}
              </CardTitle>
              <CardDescription className="text-muted-foreground">
                Complete your manual UPI transfer using the configured payment
                details below, then submit your UPI transaction reference (UTR).
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-6">
              {/* Configured UPI Instructions */}
              <div className="clay-inset p-5">
                <h2 className="text-sm font-semibold text-foreground">
                  Manual UPI Payment Instructions
                </h2>

                {hasUpiConfigured ? (
                  <div className="mt-4 grid gap-4 sm:grid-cols-12 sm:items-center">
                    <div className="space-y-2 text-sm sm:col-span-7">
                      {settings.upi_payee_name ? (
                        <p className="text-muted-foreground">
                          Payee:{" "}
                          <span className="font-semibold text-foreground">
                            {settings.upi_payee_name}
                          </span>
                        </p>
                      ) : null}
                      {settings.upi_id ? (
                        <p className="text-muted-foreground">
                          UPI ID:{" "}
                          <code className="rounded-lg border border-border bg-white px-2.5 py-1 font-mono text-foreground">
                            {settings.upi_id}
                          </code>
                        </p>
                      ) : null}
                      <p className="text-muted-foreground">
                        Exact Amount:{" "}
                        <span className="font-mono font-bold text-foreground">
                          {formatCurrency(
                            createdOrder.total_amount,
                            createdOrder.currency
                          )}
                        </span>
                      </p>
                      {settings.upi_instructions ? (
                        <p className="text-xs leading-relaxed text-muted-foreground">
                          {settings.upi_instructions}
                        </p>
                      ) : null}
                    </div>
                    {settings.upi_qr_image_url ? (
                      <div className="flex justify-center sm:col-span-5">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={settings.upi_qr_image_url}
                          alt="Serve Network UPI QR Code"
                          className="size-36 rounded-2xl border border-border bg-white p-2 object-contain shadow-sm"
                        />
                      </div>
                    ) : null}
                  </div>
                ) : (
                  <div className="mt-3 flex items-start gap-3 text-xs leading-relaxed text-muted-foreground">
                    <QrCode className="mt-0.5 size-4 shrink-0 text-primary" />
                    <div>
                      <p className="font-semibold text-foreground">
                        UPI Configuration Pending
                      </p>
                      <p className="mt-1">
                        No placeholder UPI ID or QR code is shown. Once the
                        administrator configures UPI details in{" "}
                        <code className="font-mono text-foreground">
                          site_settings
                        </code>
                        , they appear here automatically.
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Payment Reference Submission Form */}
              <form onSubmit={handlePaymentSubmission} className="space-y-4">
                {paymentError ? (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive"
                  >
                    <AlertCircle className="mt-0.5 size-4 shrink-0" />
                    <span>{paymentError}</span>
                  </div>
                ) : null}

                <div className="space-y-2">
                  <Label htmlFor="upi-reference">
                    UPI Transaction Reference / UTR *
                  </Label>
                  <Input
                    id="upi-reference"
                    required
                    value={upiReference}
                    onChange={(e) => setUpiReference(e.target.value)}
                    placeholder="e.g. UTR123456789012"
                    className="font-mono"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="payer-upi">Payer UPI ID (Optional)</Label>
                  <Input
                    id="payer-upi"
                    value={payerUpiId}
                    onChange={(e) => setPayerUpiId(e.target.value)}
                    placeholder="e.g. yourname@bank"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="payment-proof">
                    Payment Proof Screenshot (Optional)
                  </Label>
                  <label
                    htmlFor="payment-proof"
                    className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-dashed border-border bg-surface-secondary px-4 py-3 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
                  >
                    <span className="inline-flex items-center gap-2 truncate">
                      <Upload className="size-4 text-primary" />
                      <span className="truncate">
                        {proofFileName ?? "Attach screenshot image (PNG/JPG/WebP)"}
                      </span>
                    </span>
                    <span className="shrink-0 font-mono text-[11px] font-semibold text-primary">
                      Browse
                    </span>
                  </label>
                  <input
                    id="payment-proof"
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="sr-only"
                    onChange={(e) => {
                      const file = e.target.files?.[0] ?? null;
                      setPaymentError(null);
                      if (file) {
                        const check = validateProofMetadata({
                          size: file.size,
                          type: file.type,
                        });
                        if (!check.ok) {
                          setPaymentError(check.error);
                          setProofFile(null);
                          setProofFileName(null);
                          return;
                        }
                      }
                      setProofFile(file);
                      setProofFileName(file ? file.name : null);
                    }}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="payment-notes">Notes (Optional)</Label>
                  <Textarea
                    id="payment-notes"
                    rows={2}
                    value={paymentNotes}
                    onChange={(e) => setPaymentNotes(e.target.value)}
                    placeholder="Any payment timing note (never share passwords or OTPs)"
                  />
                </div>

                <Button
                  type="submit"
                  size="lg"
                  disabled={submittingPayment}
                  className="w-full"
                >
                  <span>
                    {submittingPayment
                      ? "Submitting Reference..."
                      : "Submit Payment Reference for Verification"}
                  </span>
                  <ArrowRight className="size-4" />
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Order Snapshot Summary */}
        <div className="min-w-0 lg:col-span-5">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Order Snapshot</CardTitle>
              <CardDescription>
                Locked item pricing for {createdOrder.order_number}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-3 text-sm">
                {(createdOrder.items ?? []).map((item) => (
                  <li
                    key={item.id}
                    className="flex items-start justify-between gap-3 border-b border-border pb-3 last:border-b-0 last:pb-0"
                  >
                    <div>
                      <p className="font-semibold text-foreground">
                        {item.product_name_snapshot}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {item.plan_name_snapshot} ({item.duration_label_snapshot})
                        &times; {item.quantity}
                      </p>
                    </div>
                    <span className="font-mono font-semibold text-foreground">
                      {formatCurrency(item.line_total, item.currency_snapshot)}
                    </span>
                  </li>
                ))}
              </ul>
              <Separator />
              <div className="flex items-baseline justify-between">
                <span className="text-sm text-muted-foreground">
                  Amount Payable
                </span>
                <span className="font-mono text-xl font-bold text-foreground">
                  {formatCurrency(createdOrder.total_amount, createdOrder.currency)}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Empty Cart Guard
  if (items.length === 0) {
    return (
      <EmptyState
        icon={<ShoppingBag className="size-5" aria-hidden="true" />}
        title="Your checkout cart is empty"
        description="Add one or more subscription plans from the Serve Network marketplace to start an order."
        action={
          <Button asChild>
            <Link href="/marketplace">Browse Marketplace</Link>
          </Button>
        }
      />
    );
  }

  // Step 1: Responsive Checkout Form + Cart Summary
  return (
    <div className="grid gap-6 sm:gap-8 lg:grid-cols-12">
      <div className="min-w-0 space-y-6 lg:col-span-7">
        <Card>
          <CardHeader>
            <CardTitle className="text-xl text-foreground">
              Customer Checkout Details
            </CardTitle>
            <CardDescription>
              Step 1 of 2 &middot; Create your order to receive a unique order
              number and manual UPI instructions.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreateOrder} className="space-y-4">
              {checkoutError ? (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive"
                >
                  <AlertCircle className="mt-0.5 size-4 shrink-0" />
                  <span>{checkoutError}</span>
                </div>
              ) : null}

              <div className="space-y-2">
                <Label htmlFor="customer-name">Full Name *</Label>
                <Input
                  id="customer-name"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Enter your full name"
                  autoComplete="name"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="customer-email">Email Address *</Label>
                  <Input
                    id="customer-email"
                    type="email"
                    required
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="you@example.com"
                    autoComplete="email"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="customer-phone">Phone / WhatsApp Number *</Label>
                  <Input
                    id="customer-phone"
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+91 ..."
                    autoComplete="tel"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="customer-note">Order Note (Optional)</Label>
                <Textarea
                  id="customer-note"
                  rows={3}
                  value={customerNote}
                  onChange={(e) => setCustomerNote(e.target.value)}
                  placeholder="Optional delivery email or fulfillment instructions..."
                />
              </div>

              <div className="clay-inset flex items-start gap-2.5 p-4 text-xs text-muted-foreground">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" />
                <span>
                  Never share third-party service passwords, security codes, or
                  OTPs in this form. Payment is verified manually by an authorized
                  admin after order creation.
                </span>
              </div>

              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                <Button type="button" variant="ghost" asChild className="w-full sm:w-auto">
                  <Link href="/marketplace">
                    <ArrowLeft className="size-4" />
                    <span>Back to Marketplace</span>
                  </Link>
                </Button>

                <Button
                  type="submit"
                  size="lg"
                  disabled={submittingOrder}
                  className="w-full sm:w-auto"
                >
                  <span>
                    {submittingOrder
                      ? "Creating Order..."
                      : "Create Order & View UPI Instructions"}
                  </span>
                  <ArrowRight className="size-4" />
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>

      {/* Right Column: Cart Summary */}
      <div className="min-w-0 lg:col-span-5">
        <Card className="lg:sticky lg:top-24">
          <CardHeader>
            <CardTitle className="text-base text-foreground">Cart Summary</CardTitle>
            <CardDescription>
              Verify selected products, plans, and quantities.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <ul className="space-y-3">
              {items.map((item) => (
                <li
                  key={item.planId}
                  className="clay-inset p-3.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <ProductLogo
                        name={item.productName}
                        slug={item.productSlug}
                        logoUrl={item.logoUrl}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-foreground">
                          {item.productName}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {item.planName} &middot;{" "}
                          <span className="font-mono">{item.durationLabel}</span>
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.planId)}
                      aria-label={`Remove ${item.productName}`}
                      className="rounded-lg p-1.5 text-subtle-foreground transition-colors hover:bg-white hover:text-destructive"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-3">
                    <div className="inline-flex items-center rounded-xl border border-border bg-white shadow-xs">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.planId, item.quantity - 1)
                        }
                        aria-label="Decrease quantity"
                        className="inline-flex size-9 items-center justify-center text-muted-foreground hover:text-foreground"
                      >
                        <Minus className="size-3.5" />
                      </button>
                      <span className="w-8 text-center font-mono text-xs font-semibold text-foreground">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.planId, item.quantity + 1)
                        }
                        aria-label="Increase quantity"
                        className="inline-flex size-9 items-center justify-center text-muted-foreground hover:text-foreground"
                      >
                        <Plus className="size-3.5" />
                      </button>
                    </div>
                    <span className="font-mono text-sm font-semibold text-foreground">
                      {formatCurrency(item.unitPrice * item.quantity, item.currency)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>

            <Separator />

            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Payment Method</span>
                <span className="font-medium text-foreground">
                  Manual UPI Verification
                </span>
              </div>
              <div className="flex items-baseline justify-between pt-1">
                <span className="font-semibold text-foreground">Order Total</span>
                <span className="font-mono text-xl font-bold text-foreground">
                  {formatCurrency(subtotal, items[0]?.currency ?? "INR")}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
