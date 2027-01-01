import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/api-guard";
import { DRAFT_CATEGORIES, DRAFT_SEEDS } from "@/lib/data/initial-draft-catalog";

/**
 * Safely imports client-provided draft categories, unpublished product rows
 * (is_published = false), and reference plans into Supabase so admin can verify
 * licensing, edit instructions/links, and publish manually.
 */
export async function POST() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const categoryIdBySlug = new Map<string, string>();
  const categoriesList = Object.values(DRAFT_CATEGORIES);

  for (const cat of categoriesList) {
    const { data: existing } = await auth.supabase
      .from("categories")
      .select("id, slug")
      .eq("slug", cat.slug)
      .maybeSingle();

    if (existing?.id) {
      categoryIdBySlug.set(cat.slug, existing.id);
      continue;
    }

    const { data: inserted, error } = await auth.supabase
      .from("categories")
      .insert({
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        sort_order: cat.sort_order,
        is_active: true,
      })
      .select("id, slug")
      .single();

    if (error || !inserted) {
      return NextResponse.json(
        { error: `Category import failed (${cat.name}): ${error?.message ?? "Unknown error"}` },
        { status: 400 }
      );
    }
    categoryIdBySlug.set(inserted.slug, inserted.id);
  }

  let createdCount = 0;
  let skippedCount = 0;

  for (let i = 0; i < DRAFT_SEEDS.length; i += 1) {
    const seed = DRAFT_SEEDS[i];
    const { data: existingProduct } = await auth.supabase
      .from("products")
      .select("id")
      .eq("slug", seed.slug)
      .maybeSingle();

    if (existingProduct?.id) {
      skippedCount += 1;
      continue;
    }

    const categorySlug = DRAFT_CATEGORIES[seed.categoryKey].slug;
    const categoryId = categoryIdBySlug.get(categorySlug) ?? null;

    const { data: insertedProduct, error: prodErr } = await auth.supabase
      .from("products")
      .insert({
        category_id: categoryId,
        name: seed.name,
        slug: seed.slug,
        short_description: seed.shortDescription,
        description: seed.description,
        availability_status: "available",
        is_featured: Boolean(seed.isFeatured),
        is_best_seller: Boolean(seed.isBestSeller),
        popularity_score: seed.popularityScore,
        is_student_offer: false,
        offer_label: seed.offerLabel ?? null,
        authorization_note:
          "Client draft entry. Verify licensing and distribution authorization before setting Published.",
        activation_method: seed.activationMethod,
        activation_instructions:
          "Confirm exact delivery workflow and credentials policy before publishing.",
        warranty_info: seed.warrantyInfo,
        important_notes: seed.importantNotes ?? null,
        external_links: [],
        is_published: false,
        sort_order: i + 1,
      })
      .select("id")
      .single();

    if (prodErr || !insertedProduct) {
      return NextResponse.json(
        {
          error: `Draft product import failed (${seed.name}): ${prodErr?.message ?? "Unknown error"}`,
        },
        { status: 400 }
      );
    }

    await auth.supabase.from("plans").insert({
      product_id: insertedProduct.id,
      name: `${seed.name} (${seed.validity})`,
      duration_label: seed.validity,
      price: seed.priceInr,
      currency: "INR",
      availability_status: "available",
      is_active: true,
      sort_order: 1,
      notes: "Client draft pricing — verify before publishing product.",
    });

    createdCount += 1;
  }

  revalidateTag("catalog", { expire: 0 });
  return NextResponse.json(
    { createdCount, skippedCount, totalSeeds: DRAFT_SEEDS.length },
    { status: 201 }
  );
}
