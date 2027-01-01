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
  draftProducts: Product[];
  categories: Category[];
  whatsappNumber?: string | null;
  whatsappChatUrl?: string | null;
  initialCategory?: string;
  initialSpotlight?: string;
  initialQuery?: string;
}

type SortOption =
  | "popularity"
  | "price-asc"
  | "price-desc"
  | "featured"
  | "bestsellers"
  | "name-asc";

type AvailabilityFilter = "all" | "available" | "unavailable";
type SpotlightFilter = "all" | "featured" | "bestsellers" | "offers";

function getDisplayPriceNumeric(product: Product): number | null {
  const active = (product.plans ?? []).filter((p) => p.is_active);
  if (active.length > 0) {
    return Math.min(...active.map((p) => p.price));
  }
  if (product.draftPriceInr != null) {
    return product.draftPriceInr;
  }
  return null;
}

function matchesCategoryFilter(product: Product, selectedSlug: string): boolean {
  if (selectedSlug === "all") return true;
  const prodCatSlug = (product.category?.slug ?? "").toLowerCase();
  const target = selectedSlug.toLowerCase();
  if (prodCatSlug === target) return true;
  if (target.includes("ott") && (prodCatSlug.includes("ott") || prodCatSlug.includes("stream"))) return true;
  if (target.includes("design") && prodCatSlug.includes("design")) return true;
  if (target.includes("ai") && prodCatSlug.includes("ai")) return true;
  if (target.includes("course") && (prodCatSlug.includes("course") || prodCatSlug.includes("edu"))) return true;
  if (target.includes("software") && (prodCatSlug.includes("software") || prodCatSlug.includes("productiv") || prodCatSlug.includes("dev"))) return true;
  return false;
}

export function MarketplaceBrowser({
  liveProducts,
  draftProducts,
  categories,
  whatsappNumber,
  whatsappChatUrl,
  initialCategory = "all",
  initialSpotlight = "all",
  initialQuery = "",
}: MarketplaceBrowserProps) {
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [availabilityFilter, setAvailabilityFilter] =
    useState<AvailabilityFilter>("all");
  const [spotlightFilter, setSpotlightFilter] = useState<SpotlightFilter>(
    initialSpotlight === "featured" ||
      initialSpotlight === "bestsellers" ||
      initialSpotlight === "offers"
      ? initialSpotlight
      : "all"
  );
  const [sortBy, setSortBy] = useState<SortOption>("popularity");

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

  const parsedMin = minPrice.trim() !== "" ? Number(minPrice) : null;
  const parsedMax = maxPrice.trim() !== "" ? Number(maxPrice) : null;

  function filterAndSort(items: Product[]): Product[] {
    const query = searchQuery.trim().toLowerCase();

    const filtered = items.filter((product) => {
      if (!matchesCategoryFilter(product, selectedCategory)) {
        return false;
      }

      if (availabilityFilter === "available") {
        if (product.isDraftListing || !product.is_published) return false;
        if (product.availability_status === "unavailable") return false;
      } else if (availabilityFilter === "unavailable") {
        if (product.isDraftListing || !product.is_published) return false;
        if (product.availability_status !== "unavailable") return false;
      }

      if (spotlightFilter === "featured" && !product.is_featured) {
        return false;
      }
      if (spotlightFilter === "bestsellers" && !product.is_best_seller) {
        return false;
      }
      if (
        spotlightFilter === "offers" &&
        !product.offer_label &&
        (product.offers?.length ?? 0) === 0
      ) {
        return false;
      }

      const effectivePrice = getDisplayPriceNumeric(product);
      if (parsedMin !== null && !Number.isNaN(parsedMin)) {
        if (effectivePrice === null || effectivePrice < parsedMin) return false;
      }
      if (parsedMax !== null && !Number.isNaN(parsedMax)) {
        if (effectivePrice === null || effectivePrice > parsedMax) return false;
      }

      if (query) {
        const haystack = [
          product.name,
          product.short_description,
          product.description,
          product.category?.name ?? "",
          product.offer_label ?? "",
          product.activation_method ?? "",
          product.draftValidity ?? "",
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      return true;
    });

    const sorted = [...filtered];
    sorted.sort((a, b) => {
      const priceA = getDisplayPriceNumeric(a) ?? Number.MAX_SAFE_INTEGER;
      const priceB = getDisplayPriceNumeric(b) ?? Number.MAX_SAFE_INTEGER;

      switch (sortBy) {
        case "price-asc":
          return priceA - priceB;
        case "price-desc":
          return priceB - priceA;
        case "name-asc":
          return a.name.localeCompare(b.name);
        case "featured":
          if (a.is_featured !== b.is_featured) {
            return a.is_featured ? -1 : 1;
          }
          return a.sort_order - b.sort_order;
        case "bestsellers":
          if (Boolean(a.is_best_seller) !== Boolean(b.is_best_seller)) {
            return a.is_best_seller ? -1 : 1;
          }
          return (b.popularity_score ?? 0) - (a.popularity_score ?? 0);
        case "popularity":
        default: {
          const popDiff = (b.popularity_score ?? 0) - (a.popularity_score ?? 0);
          if (popDiff !== 0) return popDiff;
          return a.sort_order - b.sort_order;
        }
      }
    });

    return sorted;
  }

  const filteredLive = useMemo(
    () => filterAndSort(liveProducts),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      liveProducts,
      searchQuery,
      selectedCategory,
      minPrice,
      maxPrice,
      availabilityFilter,
      spotlightFilter,
      sortBy,
    ]
  );

  const filteredDrafts = useMemo(
    () => filterAndSort(draftProducts),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      draftProducts,
      searchQuery,
      selectedCategory,
      minPrice,
      maxPrice,
      availabilityFilter,
      spotlightFilter,
      sortBy,
    ]
  );

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    selectedCategory !== "all" ||
    minPrice.trim() !== "" ||
    maxPrice.trim() !== "" ||
    availabilityFilter !== "all" ||
    spotlightFilter !== "all" ||
    sortBy !== "popularity";

  function resetFilters() {
    setSearchQuery("");
    setSelectedCategory("all");
    setMinPrice("");
    setMaxPrice("");
    setAvailabilityFilter("all");
    setSpotlightFilter("all");
    setSortBy("popularity");
  }

  return (
    <div className="space-y-10">
      {/* Search, Price Range, Availability, Spotlight & Sorting Toolbar */}
      <div className="clay-panel-blue space-y-4 p-4 sm:p-6">
        <div className="grid gap-3 lg:grid-cols-12">
          <div className="relative lg:col-span-5">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-subtle-foreground"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search product name, tool, or duration..."
              aria-label="Search digital products"
              className="bg-white pl-10"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5 lg:col-span-3">
            <Input
              type="number"
              min={0}
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              placeholder="Min ₹"
              aria-label="Minimum price INR"
              className="bg-white font-mono text-xs sm:text-sm"
            />
            <Input
              type="number"
              min={0}
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="Max ₹"
              aria-label="Maximum price INR"
              className="bg-white font-mono text-xs sm:text-sm"
            />
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2 lg:col-span-4">
            <Select
              value={sortBy}
              onValueChange={(value) => setSortBy(value as SortOption)}
            >
              <SelectTrigger aria-label="Sort products" className="w-full bg-white">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="popularity">Sort: Popularity</SelectItem>
                <SelectItem value="price-asc">Price: Low to High</SelectItem>
                <SelectItem value="price-desc">Price: High to Low</SelectItem>
                <SelectItem value="featured">Featured First</SelectItem>
                <SelectItem value="bestsellers">Best Sellers First</SelectItem>
                <SelectItem value="name-asc">Name: A to Z</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={availabilityFilter}
              onValueChange={(value) =>
                setAvailabilityFilter(value as AvailabilityFilter)
              }
            >
              <SelectTrigger aria-label="Availability filter" className="w-full bg-white">
                <SelectValue placeholder="Availability" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Availability</SelectItem>
                <SelectItem value="available">Available &amp; Limited</SelectItem>
                <SelectItem value="unavailable">Unavailable Only</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Category Chips + Spotlight Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-primary/15 pt-3.5">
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
                  ? "border-primary bg-primary text-white shadow-sm"
                  : "border-border bg-white text-muted-foreground hover:border-primary/40 hover:text-foreground"
              )}
            >
              All Categories
            </button>
            {filterChips.map((category) => (
              <button
                key={category.slug}
                type="button"
                onClick={() => setSelectedCategory(category.slug)}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all duration-200",
                  selectedCategory === category.slug
                    ? "border-primary bg-primary text-white shadow-sm"
                    : "border-border bg-white text-muted-foreground hover:border-primary/40 hover:text-foreground"
                )}
              >
                {category.name}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: "all", label: "All Items" },
                { id: "featured", label: "Featured" },
                { id: "bestsellers", label: "Best Sellers" },
                { id: "offers", label: "Special Notes" },
              ] as const
            ).map((pill) => (
              <button
                key={pill.id}
                type="button"
                onClick={() => setSpotlightFilter(pill.id)}
                className={cn(
                  "inline-flex items-center gap-1 rounded-xl border px-3 py-1 text-xs font-semibold transition-colors",
                  spotlightFilter === pill.id
                    ? "border-primary bg-[#1D5FD6] text-white"
                    : "border-border bg-white text-muted-foreground hover:text-foreground"
                )}
              >
                <SlidersHorizontal className="size-3" aria-hidden="true" />
                <span>{pill.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Summary & Reset Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-primary/10 pt-3 text-xs">
          <span className="font-mono font-semibold text-primary">
            Showing {filteredLive.length} active &middot; {filteredDrafts.length}{" "}
            initial draft listing(s)
          </span>
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 font-semibold text-primary underline-offset-4 hover:underline"
            >
              <X className="size-3" />
              <span>Reset All Filters</span>
            </button>
          ) : null}
        </div>
      </div>

      {/* Live Verified Catalog */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-bold tracking-tight text-foreground">
            Active Storefront Catalog
          </h2>
          <span className="rounded-full border border-primary/25 bg-[#EFF5FD] px-3 py-1 font-mono text-xs font-semibold text-primary">
            {filteredLive.length} live{" "}
            {filteredLive.length === 1 ? "product" : "products"}
          </span>
        </div>

        {filteredLive.length === 0 ? (
          <EmptyState
            title="No active published products match your filter"
            description="Admin-verified active products with published plans appear here for cart & WhatsApp checkout. Browse the initial client draft catalogue below or adjust your filters."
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
              <ProductCard
                key={product.id}
                product={product}
                whatsappNumber={whatsappNumber}
                whatsappChatUrl={whatsappChatUrl}
              />
            ))}
          </div>
        )}
      </section>

      {/* Initial Client Draft Catalogue (Unpublished until admin confirms licensing) */}
      {filteredDrafts.length > 0 ? (
        <section className="clay-panel-lavender space-y-5 p-5 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0 space-y-1">
              <h2 className="text-xl font-bold tracking-tight text-foreground">
                Initial Draft Catalogue (Pending Licensing Review)
              </h2>
              <p className="text-xs text-muted-foreground">
                Client-submitted draft entries across OTT, Design, AI, Courses &amp;
                Software. Marked DRAFT until licensing, activation &amp; warranty
                terms are verified and published by the administrator.
              </p>
            </div>
            <span className="rounded-full border border-[#F5B78D]/50 bg-[#FDF5EE] px-3.5 py-1 text-xs font-bold text-[#854A22]">
              {filteredDrafts.length} Draft Items
            </span>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredDrafts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                whatsappNumber={whatsappNumber}
                whatsappChatUrl={whatsappChatUrl}
              />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
