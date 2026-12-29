"use client";

import { useState } from "react";
import {
  ArrowRight,
  Layers,
  MessageSquare,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { SITE_NAME, SITE_TAGLINE } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { AvailabilityBadge, OfferBadge } from "@/components/ui/status-badge";
import { SectionHeader } from "@/components/ui/section-header";
import {
  CardGridSkeleton,
  EmptyState,
  ErrorState,
} from "@/components/ui/state-feedback";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";

const COLOR_TOKENS = [
  { name: "Background", token: "--background", hex: "#050505", role: "Primary canvas" },
  { name: "Surface", token: "--surface", hex: "#0B0B0D", role: "Header, footer, wells" },
  { name: "Card", token: "--card", hex: "#101013", role: "Charcoal card base" },
  { name: "Elevated", token: "--surface-elevated", hex: "#16161A", role: "Hover & active states" },
  { name: "Foreground", token: "--foreground", hex: "#FAFAFA", role: "Primary headings & text" },
  { name: "Muted Text", token: "--muted-foreground", hex: "#A1A1AA", role: "Secondary metadata" },
] as const;

export function DesignSystemPreview() {
  const [selectedPlan, setSelectedPlan] = useState("plan-a");
  const [retryCount, setRetryCount] = useState(0);

  return (
    <div className="space-y-20 py-14 sm:py-20">
      {/* Hero Foundation */}
      <section className="container-page">
        <div className="surface-card relative overflow-hidden p-8 sm:p-12 lg:p-14">
          <div className="max-w-3xl space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-surface px-3 py-1 text-xs font-medium text-zinc-300">
              <Layers className="size-3.5 text-zinc-400" aria-hidden="true" />
              <span>Phase 1 &middot; Project Setup &amp; Monochrome Design System</span>
            </div>

            <div className="space-y-3">
              <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-5xl sm:leading-[1.08]">
                {SITE_NAME}
              </h1>
              <p className="text-lg font-medium text-zinc-200 sm:text-xl">
                {SITE_TAGLINE}
              </p>
              <p className="max-w-2xl text-sm leading-relaxed text-zinc-400 sm:text-base">
                Monochrome design architecture built on Next.js App Router,
                TypeScript, Tailwind CSS v4, and shadcn/ui. Engineered for clear
                subscription discovery, verified pricing transparency, and direct
                WhatsApp enquiries without clutter.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button size="lg">
                <span>Primary Action</span>
                <ArrowRight className="size-4" />
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="border-border bg-surface text-zinc-200 hover:bg-surface-elevated hover:text-white"
              >
                <SlidersHorizontal className="size-4" />
                <span>Secondary Outline</span>
              </Button>
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="ghost" size="lg" className="text-zinc-300">
                    <span>Preview Dialog</span>
                  </Button>
                </DialogTrigger>
                <DialogContent className="border border-border bg-card text-card-foreground">
                  <DialogHeader>
                    <DialogTitle>Dialog Primitive</DialogTitle>
                    <DialogDescription>
                      Accessible Radix dialog styled in Serve Network charcoal
                      monochrome tokens.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="rounded-lg border border-border bg-surface p-3.5 text-xs leading-relaxed text-zinc-300">
                    Used across Phase 2–4 for quick plan inspection, WhatsApp
                    enquiry previews, and admin confirmation prompts.
                  </div>
                  <DialogFooter showCloseButton />
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>
      </section>

      {/* Color & Surface Tokens */}
      <section className="container-page space-y-6">
        <SectionHeader
          title="Monochrome Surface & Color Tokens"
          description="Deep black canvas paired with charcoal card layers, crisp white primary ink, and hairline borders—strictly free of green hues or decorative gradients."
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {COLOR_TOKENS.map((item) => (
            <div
              key={item.token}
              className="surface-card flex items-center gap-4 p-4"
            >
              <div
                className="size-12 shrink-0 rounded-lg border border-white/20"
                style={{ backgroundColor: item.hex }}
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium text-white">{item.name}</p>
                  <code className="font-mono text-xs text-zinc-400">
                    {item.hex}
                  </code>
                </div>
                <p className="mt-0.5 text-xs text-zinc-400">{item.role}</p>
                <p className="mt-1 font-mono text-[11px] text-zinc-500">
                  var({item.token})
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Typography & Component Primitives */}
      <section className="container-page space-y-6">
        <SectionHeader
          title="Typography & UI Primitives"
          description="Geist Sans for clear hierarchy and Geist Mono for tabular pricing, durations, and system identifiers."
        />

        <Tabs defaultValue="components" className="space-y-6">
          <TabsList className="border border-border bg-surface p-1">
            <TabsTrigger value="components">Controls &amp; Badges</TabsTrigger>
            <TabsTrigger value="card-anatomy">Card Specimen</TabsTrigger>
            <TabsTrigger value="states">Loading, Empty &amp; Error</TabsTrigger>
          </TabsList>

          <TabsContent value="components" className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-2">
              <Card className="border border-border bg-card">
                <CardHeader>
                  <CardTitle>Typography Scale &amp; Status Badges</CardTitle>
                  <CardDescription>
                    Monochrome hierarchy and availability indicators.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="space-y-2 border-b border-border pb-4">
                    <p className="text-2xl font-semibold tracking-tight text-white">
                      Display Heading / 24px Semibold
                    </p>
                    <p className="text-base font-medium text-zinc-200">
                      Section Title / 16px Medium
                    </p>
                    <p className="text-sm leading-relaxed text-zinc-400">
                      Secondary body copy / 14px Regular at readable line height
                      for product summaries and policy clarity.
                    </p>
                    <p className="font-mono text-xs text-zinc-400">
                      Monospace Metadata / Geist Mono 12px
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    <p className="text-xs font-medium text-zinc-400 uppercase tracking-wider">
                      Availability &amp; Offer Indicators
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <AvailabilityBadge status="available" />
                      <AvailabilityBadge status="limited" />
                      <AvailabilityBadge status="unavailable" />
                      <OfferBadge label="Featured" isStudent />
                      <OfferBadge label="Promotional" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border border-border bg-card">
                <CardHeader>
                  <CardTitle>Form Controls</CardTitle>
                  <CardDescription>
                    Validated input, select, and textarea styling for enquiries
                    and admin CRUD forms.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="specimen-search">Search or Label</Label>
                    <Input
                      id="specimen-search"
                      placeholder="Filter subscriptions or enter value..."
                      className="border-border bg-surface text-white placeholder:text-zinc-500"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="specimen-plan">Plan Selector</Label>
                    <Select value={selectedPlan} onValueChange={setSelectedPlan}>
                      <SelectTrigger
                        id="specimen-plan"
                        className="w-full border-border bg-surface text-white"
                      >
                        <SelectValue placeholder="Choose a plan tier" />
                      </SelectTrigger>
                      <SelectContent className="border-border bg-popover text-popover-foreground">
                        <SelectItem value="plan-a">
                          Standard Tier (Specimen)
                        </SelectItem>
                        <SelectItem value="plan-b">
                          Pro Tier (Specimen)
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="specimen-notes">Enquiry Notes</Label>
                    <Textarea
                      id="specimen-notes"
                      rows={3}
                      placeholder="Optional context or requirements..."
                      className="border-border bg-surface text-white placeholder:text-zinc-500"
                    />
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="card-anatomy">
            <div className="grid gap-6 md:grid-cols-2">
              <Card className="surface-card-interactive border border-border bg-card">
                <CardHeader className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex size-11 items-center justify-center rounded-lg border border-white/15 bg-surface text-white">
                      <Sparkles className="size-5" aria-hidden="true" />
                    </div>
                    <div className="flex flex-wrap justify-end gap-1.5">
                      <OfferBadge label="Featured" isStudent />
                      <AvailabilityBadge status="available" />
                    </div>
                  </div>
                  <div>
                    <CardTitle className="text-lg text-white">
                      Subscription Card Specimen
                    </CardTitle>
                    <CardDescription className="mt-1">
                      Structural preview only — live products, verified pricing,
                      and active plans are connected in Phases 2 &amp; 3.
                    </CardDescription>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Separator className="bg-border" />
                  <div className="flex items-baseline justify-between gap-2 text-sm">
                    <span className="text-zinc-400">Category</span>
                    <span className="font-medium text-zinc-200">
                      Authorized Software
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between gap-2 text-sm">
                    <span className="text-zinc-400">Duration</span>
                    <span className="font-mono text-xs text-zinc-200">
                      Configurable in Admin
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between gap-2 text-sm">
                    <span className="text-zinc-400">Listed Pricing</span>
                    <span className="font-mono text-sm font-semibold text-white">
                      Admin-Configured
                    </span>
                  </div>
                </CardContent>
                <CardFooter className="flex items-center justify-between gap-3 border-t border-border bg-surface/60 py-3.5">
                  <Button variant="ghost" size="sm" className="text-zinc-300">
                    View details
                  </Button>
                  <Button size="sm">
                    <MessageSquare className="size-3.5" />
                    <span>Enquire on WhatsApp</span>
                  </Button>
                </CardFooter>
              </Card>

              <Card className="border border-border bg-surface">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <ShieldCheck className="size-4 text-zinc-300" />
                    <span>Integrity &amp; Authorization Guardrails</span>
                  </CardTitle>
                  <CardDescription>
                    Built into the architecture from Phase 1.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3 text-sm leading-relaxed text-zinc-400">
                  <p>
                    No fabricated prices, fake discounts, fake customer reviews,
                    or unverified contact details are seeded into the UI.
                  </p>
                  <p>
                    WhatsApp enquiry links are generated dynamically from
                    admin-configured settings and include only verified product
                    and plan selections.
                  </p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="states" className="space-y-8">
            <div className="space-y-3">
              <p className="text-xs font-medium tracking-wider text-zinc-400 uppercase">
                Loading Skeleton Grid
              </p>
              <CardGridSkeleton count={3} />
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <EmptyState
                title="No matching subscriptions"
                description="Reusable empty state displayed when category filters or search queries return zero matches."
                action={
                  <Button variant="outline" size="sm">
                    Reset filters
                  </Button>
                }
              />
              <ErrorState
                title="Connection interrupted"
                description={`Reusable error boundary feedback with explicit retry support.${
                  retryCount > 0 ? ` Retry clicked ${retryCount}x.` : ""
                }`}
                onRetry={() => setRetryCount((count) => count + 1)}
              />
            </div>
          </TabsContent>
        </Tabs>
      </section>
    </div>
  );
}
