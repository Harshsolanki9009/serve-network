import { cacheLife, cacheTag } from "next/cache";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createPublicSupabaseClient } from "@/lib/supabase/public";
import { isOfferCurrentlyActive } from "@/lib/validators/admin";
import type { Category, Offer, Plan, Product, SiteSettings } from "@/types/marketplace";

const EMPTY_SITE_SETTINGS: SiteSettings = {
  id: "unconfigured",
  business_name: null,
  tagline: null,
  upi_id: null,
  upi_payee_name: null,
  upi_qr_image_url: null,
  upi_instructions: null,
  whatsapp_number: null,
  whatsapp_default_message: null,
  community_invite_url: null,
  community_qr_image_url: null,
  community_title: "Serve Network Community",
  community_description:
    "Join our WhatsApp community for product restocks, active deals, and digital service announcements.",
  announcement_enabled: false,
  announcement_text: null,
  announcement_link: null,
  support_email: null,
  footer_text: null,
  updated_at: "1970-01-01T00:00:00.000Z",
};

export interface ActiveDealWithProduct extends Offer {
  product?: Pick<Product, "id" | "name" | "slug" | "short_description"> | null;
  plan?: Pick<Plan, "id" | "name" | "duration_label" | "price" | "currency"> | null;
}

export async function getActiveCategories(): Promise<Category[]> {
  "use cache";
  cacheTag("catalog");
  cacheLife("minutes");

  const supabase = createPublicSupabaseClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (error) {
    throw new Error(`Failed to fetch categories: ${error.message}`);
  }

  return (data ?? []) as Category[];
}

export async function getPublishedProducts(): Promise<Product[]> {
  "use cache";
  cacheTag("catalog");
  cacheLife("minutes");

  const supabase = createPublicSupabaseClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("products")
    .select(
      `
      *,
      category:categories(*),
      plans(*),
      offers(*)
    `
    )
    .eq("is_published", true)
    .order("sort_order", { ascending: true });

  if (error) {
    throw new Error(`Failed to fetch published products: ${error.message}`);
  }

  return ((data ?? []) as Product[]).map((product) => ({
    ...product,
    category: product.category?.is_active ? product.category : null,
    plans: (product.plans ?? [])
      .filter((plan) => plan.is_active)
      .sort((a, b) => a.sort_order - b.sort_order),
    offers: (product.offers ?? []).filter((offer) =>
      isOfferCurrentlyActive(offer)
    ),
  }));
}

export async function getFeaturedProducts(): Promise<Product[]> {
  "use cache";
  cacheTag("catalog");
  cacheLife("minutes");

  const all = await getPublishedProducts();
  return all.filter((product) => product.is_featured);
}

export async function getAiToolProducts(): Promise<Product[]> {
  "use cache";
  cacheTag("catalog");
  cacheLife("minutes");

  const all = await getPublishedProducts();
  return all.filter((product) => {
    const catSlug = product.category?.slug?.toLowerCase() ?? "";
    const catName = product.category?.name?.toLowerCase() ?? "";
    return (
      catSlug.includes("ai") ||
      catName.includes("ai") ||
      catSlug.includes("artificial")
    );
  });
}

export async function getActiveDeals(): Promise<ActiveDealWithProduct[]> {
  "use cache";
  cacheTag("catalog");
  cacheLife("minutes");

  const supabase = createPublicSupabaseClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("offers")
    .select(
      `
      *,
      product:products(id, name, slug, short_description, is_published),
      plan:plans(id, name, duration_label, price, currency, is_active)
    `
    )
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Failed to fetch active offers: ${error.message}`);
  }

  return ((data ?? []) as (ActiveDealWithProduct & {
    product?: { is_published?: boolean } | null;
  })[]).filter((offer) => {
    if (!isOfferCurrentlyActive(offer)) return false;
    if (offer.product && offer.product.is_published === false) return false;
    return true;
  });
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  "use cache";
  cacheTag("catalog");
  cacheLife("minutes");

  const supabase = createPublicSupabaseClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("products")
    .select(
      `
      *,
      category:categories(*),
      plans(*),
      offers(*)
    `
    )
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to fetch product "${slug}": ${error.message}`);
  }

  if (!data) return null;
  const product = data as Product;

  return {
    ...product,
    category: product.category?.is_active ? product.category : null,
    plans: (product.plans ?? [])
      .filter((plan) => plan.is_active)
      .sort((a, b) => a.sort_order - b.sort_order),
    offers: (product.offers ?? []).filter((offer) =>
      isOfferCurrentlyActive(offer)
    ),
  };
}

export async function getSiteSettings(): Promise<SiteSettings> {
  "use cache";
  cacheTag("site-settings");
  cacheLife("minutes");

  const supabase = createPublicSupabaseClient();
  if (!supabase) return EMPTY_SITE_SETTINGS;

  const { data, error } = await supabase
    .from("site_settings")
    .select("*")
    .limit(1)
    .maybeSingle();

  if (error || !data) {
    return EMPTY_SITE_SETTINGS;
  }

  return data as SiteSettings;
}

export function getLowestActivePlan(product: Product): Plan | null {
  const activePlans = (product.plans ?? []).filter((p) => p.is_active);
  if (activePlans.length === 0) return null;
  return [...activePlans].sort((a, b) => a.price - b.price)[0];
}

export function getBackendConnectionStatus(): boolean {
  return isSupabaseConfigured();
}
