import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/admin/api-guard";
import { productMutationSchema } from "@/lib/validators/admin";

const uuidSchema = z.string().uuid();

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json({ error: "Invalid product ID." }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = productMutationSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid product update." },
      { status: 400 }
    );
  }

  const updates: Record<string, unknown> = {};
  const d = parsed.data;
  if (d.category_id !== undefined) updates.category_id = d.category_id || null;
  if (d.name !== undefined) updates.name = d.name;
  if (d.slug !== undefined) updates.slug = d.slug;
  if (d.short_description !== undefined) updates.short_description = d.short_description;
  if (d.description !== undefined) updates.description = d.description;
  if (d.logo_url !== undefined) updates.logo_url = d.logo_url || null;
  if (d.availability_status !== undefined) updates.availability_status = d.availability_status;
  if (d.is_featured !== undefined) updates.is_featured = d.is_featured;
  if (d.is_best_seller !== undefined) updates.is_best_seller = d.is_best_seller;
  if (d.popularity_score !== undefined) updates.popularity_score = d.popularity_score;
  if (d.is_student_offer !== undefined) updates.is_student_offer = d.is_student_offer;
  if (d.offer_label !== undefined) updates.offer_label = d.offer_label || null;
  if (d.authorization_note !== undefined) updates.authorization_note = d.authorization_note || null;
  if (d.activation_method !== undefined) updates.activation_method = d.activation_method || null;
  if (d.activation_instructions !== undefined) updates.activation_instructions = d.activation_instructions || null;
  if (d.warranty_info !== undefined) updates.warranty_info = d.warranty_info || null;
  if (d.important_notes !== undefined) updates.important_notes = d.important_notes || null;
  if (d.external_links !== undefined) updates.external_links = d.external_links;
  if (d.is_published !== undefined) updates.is_published = d.is_published;
  if (d.sort_order !== undefined) updates.sort_order = d.sort_order;

  const { data, error } = await auth.supabase
    .from("products")
    .update(updates)
    .eq("id", id)
    .select("*, category:categories(*), plans(*)")
    .single();

  if (error) {
    return NextResponse.json(
      { error: error.message },
      { status: error.code === "23505" ? 409 : 400 }
    );
  }

  revalidateTag("catalog", { expire: 0 });
  return NextResponse.json({ product: data });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json({ error: "Invalid product ID." }, { status: 400 });
  }

  // Prevent deletion of products referenced by existing order records
  const { count, error: refError } = await auth.supabase
    .from("order_items")
    .select("id", { count: "exact", head: true })
    .eq("product_id", id);

  if (refError) {
    return NextResponse.json({ error: refError.message }, { status: 500 });
  }

  if ((count ?? 0) > 0) {
    return NextResponse.json(
      {
        error:
          "This product is referenced by existing customer orders and cannot be deleted. Unpublish it instead to preserve order history.",
      },
      { status: 409 }
    );
  }

  const { error } = await auth.supabase.from("products").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  revalidateTag("catalog", { expire: 0 });
  return NextResponse.json({ deleted: true });
}
