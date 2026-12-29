"use client";

import { useMemo, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { cn } from "cn";
import { STOREFRONT_CATEGORIES } from "@/lib/constants";
import type { Category, Product } from "@/types/marketplace";
import { ProductCard } from "@/components/marketplace/product-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EmptyState } from "@/components/ui/state-feedback";

interface MarketplaceBrowserProps {
  liveProducts: Product[];
  demoProducts: Product[];
  categories: Category[];
  initialCategory?: string;
  initialDealsOnly?: boolean;
  initialQuery?: string;
}

type SortOption = "featured" | "price-asc" | "price-desc" | "name-asc";

function getLowestPlanPrice(product: Product): number {
  const active = (product.plans ?? []).filter((p) => p.is_active);
  if (active.length === 0) return Number.MAX_SAFE_INTEGER;
  return Math.min(...active.map((p) => p.price));
}

function matchesCategoryFilter(product: Product, selectedSlug: string): boolean {
  if (selectedSlug === "all") return true;
  const prodCatSlug = (product.category?.slug ?? "").toLowerCase();
  const target = selectedSlug.toLowerCase();
  if (prodCatSlug === target) return true;
  // Support matching short category keywords cleanly across DB & demo categories
  if (target.includes("stream") && prodCatSlug.includes("stream")) return true;
  if (target.includes("productiv") && prodCatSlug.includes("productiv")) return true;
  if (target.includes("ai") && prodCatSlug.includes("ai")) return true;
  if (target.includes("dev") && prodCatSlug.includes("dev")) return true;
  if (target.includes("design") && prodCatSlug.includes("design")) return true;
  if (target.includes("service") && prodCatSlug.includes("service")) return true;
  return false;
}

export function MarketplaceBrowser({
  liveProducts,
  demoProducts,
  categories,
  initialCategory = "all",
  initialDealsOnly = false,
  initialQuery = "",
}: MarketplaceBrowserProps) {
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [dealsOnly, setDealsOnly] = useState(initialDealsOnly);
  const [sortBy, setSortBy] = useState<SortOption>("featured");

  const filterChips = useMemo(() => {
    const merged = new Map<string, { slug: string; name: string }>();
    for (const bp of STOREFRONT_CATEGORIES) {
      merged.set(bp.slug, { slug: bp.slug, name: bp.name });
    }
    for (const cat of categories) {
      merged.set(cat.slug, { slug: cat.slug, name: cat.name });
    }
    return Array.from(merged.values());
  }, [categories]);

  function filterAndSort(items: Product[]): Product[] {
    const query = searchQuery.trim().toLowerCase();

    const filtered = items.filter((product) => {
      if (!matchesCategoryFilter(product, selectedCategory)) {
        return false;
      }
      if (
        dealsOnly &&
        !product.offer_label &&
        (product.offers?.length ?? 0) === 0
      ) {
        return false;
      }
      if (query) {
        const haystack = [
          product.name,
          product.short_description,
          product.description,
          product.category?.name ?? "",
          product.offer_label ?? "",
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });

    const sorted = [...filtered];
    sorted.sort((a, b) => {
      switch (sortBy) {
        case "price-asc":
          return getLowestPlanPrice(a) - getLowestPlanPrice(b);
        case "price-desc":
          return getLowestPlanPrice(b) - getLowestPlanPrice(a);
        case "name-asc":
          return a.name.localeCompare(b.name);
        case "featured":
        default:
          if (a.is_featured !== b.is_featured) {
            return a.is_featured ? -1 : 1;
          }
          return a.sort_order - b.sort_order;
      }
    });

    return sorted;
  }

  const filteredLive = useMemo(
    () => filterAndSort(liveProducts),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [liveProducts, searchQuery, selectedCategory, dealsOnly, sortBy]
  );

  const filteredDemo = useMemo(
    () => filterAndSort(demoProducts),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [demoProducts, searchQuery, selectedCategory, dealsOnly, sortBy]
  );

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    selectedCategory !== "all" ||
    dealsOnly ||
    sortBy !== "featured";

  function resetFilters() {
    setSearchQuery("");
    setSelectedCategory("all");
    setDealsOnly(false);
    setSortBy("featured");
  }

  return (
    <div className="space-y-10">
      {/* Search, Sort & Category Clay Toolbar */}
      <div className="clay-panel-blue space-y-4 p-4 sm:p-6">
        <div className="grid gap-3 lg:grid-cols-12">
          <div className="relative lg:col-span-6">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-subtle-foreground"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by product name, category, or description..."
              aria-label="Search digital products"
              className="bg-white pl-10"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:col-span-6">
            <Select
              value={sortBy}
              onValueChange={(value) => setSortBy(value as SortOption)}
            >
              <SelectTrigger
                aria-label="Sort products"
                className="w-full bg-white"
              >
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="featured">Featured first</SelectItem>
                <SelectItem value="name-asc">Name: A to Z</SelectItem>
                <SelectItem value="price-asc">Price: Low to High</SelectItem>
                <SelectItem value="price-desc">Price: High to Low</SelectItem>
              </SelectContent>
            </Select>

            <Button
              type="button"
              variant={dealsOnly ? "default" : "outline"}
              onClick={() => setDealsOnly((prev) => !prev)}
              className={cn(
                "h-10 w-full",
                dealsOnly
                  ? "bg-[#F28D83] text-white shadow-[4px_6px_14px_rgba(242,141,131,0.35)] hover:bg-[#E7786D]"
                  : "bg-white text-foreground hover:border-[#F28D83]/50"
              )}
            >
              <SlidersHorizontal className="size-3.5" />
              <span>Active Offers</span>
            </Button>
          </div>
        </div>

        {/* Category Filter Chips */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#6D9FE8]/20 pt-3.5">
          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Category filters"
          >
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all duration-200",
                selectedCategory === "all"
                  ? "border-primary bg-primary text-white shadow-[3px_4px_12px_rgba(109,159,232,0.32)]"
                  : "border-border bg-white text-muted-foreground hover:border-primary/40 hover:text-foreground"
              )}
            >
              All Products
            </button>
            {filterChips.map((category) => (
              <button
                key={category.slug}
                type="button"
                onClick={() => setSelectedCategory(category.slug)}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all duration-200",
                  selectedCategory === category.slug
                    ? "border-primary bg-primary text-white shadow-[3px_4px_12px_rgba(109,159,232,0.32)]"
                    : "border-border bg-white text-muted-foreground hover:border-primary/40 hover:text-foreground"
                )}
              >
                {category.name}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span className="rounded-full border border-[#6D9FE8]/25 bg-white px-3 py-1 font-mono font-medium text-foreground">
              {filteredLive.length} live &middot; {filteredDemo.length} demo
            </span>
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 font-semibold text-[#29589E] underline-offset-4 hover:underline"
              >
                <X className="size-3" />
                <span>Clear All</span>
              </button>
            ) : null}
          </div>
        </div>

        {/* Active Filter Indicator Strip */}
        {hasActiveFilters ? (
          <div className="flex flex-wrap items-center gap-2 border-t border-[#6D9FE8]/15 pt-3 text-xs">
            <span className="font-semibold text-[#29589E]">Active filters:</span>
            {selectedCategory !== "all" ? (
              <button
                type="button"
                onClick={() => setSelectedCategory("all")}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#6D9FE8]/35 bg-white px-2.5 py-1 font-medium text-[#29589E]"
              >
                <span>
                  Category:{" "}
                  {filterChips.find((c) => c.slug === selectedCategory)?.name ??
                    selectedCategory}
                </span>
                <X className="size-3" />
              </button>
            ) : null}
            {dealsOnly ? (
              <button
                type="button"
                onClick={() => setDealsOnly(false)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#F28D83]/45 bg-[#FDF0EE] px-2.5 py-1 font-medium text-[#8F332B]"
              >
                <span>Active Offers Only</span>
                <X className="size-3" />
              </button>
            ) : null}
            {searchQuery.trim() ? (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#A995E8]/40 bg-[#F4F1FC] px-2.5 py-1 font-medium text-[#4C3988]"
              >
                <span>Search: &ldquo;{searchQuery.trim()}&rdquo;</span>
                <X className="size-3" />
              </button>
            ) : null}
          </div>
        ) : null}
      </div>

      {/* Live Supabase Products */}
      <section className="space-y-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xl font-bold tracking-tight text-foreground">
            Available Catalog
          </h2>
          <span className="rounded-full border border-[#A7CFC0]/50 bg-[#EFF7F4] px-3 py-1 font-mono text-xs font-semibold text-[#225949]">
            {filteredLive.length} purchasable{" "}
            {filteredLive.length === 1 ? "product" : "products"}
          </span>
        </div>

        {filteredLive.length === 0 ? (
          <EmptyState
            title="No live products match your current filter"
            description="Live products published in Supabase with active plans appear here for checkout. You can reset filters or browse the demonstration showcase below."
            action={
              hasActiveFilters ? (
                <Button variant="outline" size="sm" onClick={resetFilters}>
                  Reset filters
                </Button>
              ) : undefined
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredLive.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Separate Presentation Demo Showcase (Non-Purchasable) */}
      {filteredDemo.length > 0 ? (
        <section className="clay-panel-lavender space-y-5 p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <h2 className="text-xl font-bold tracking-tight text-foreground">
                Demo Showcase Catalog
              </h2>
              <p className="text-xs text-muted-foreground">
                Sample listings marked DEMO for visual preview only. Demo items
                display no fabricated prices and cannot enter cart or checkout.
              </p>
            </div>
            <span className="rounded-full border border-[#A995E8]/45 bg-white px-3.5 py-1 text-xs font-semibold text-[#4C3988]">
              Preview Only
            </span>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredDemo.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
