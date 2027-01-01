import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/api-guard";
import { productMutationSchema } from "@/lib/validators/admin";

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = productMutationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid product data." },
      { status: 400 }
    );
  }

  const { data, error } = await auth.supabase
    .from("products")
    .insert({
      category_id: parsed.data.category_id || null,
      name: parsed.data.name,
      slug: parsed.data.slug,
      short_description: parsed.data.short_description,
      description: parsed.data.description,
      logo_url: parsed.data.logo_url || null,
      availability_status: parsed.data.availability_status,
      is_featured: parsed.data.is_featured,
      is_best_seller: parsed.data.is_best_seller,
      popularity_score: parsed.data.popularity_score,
      is_student_offer: parsed.data.is_student_offer,
      offer_label: parsed.data.offer_label || null,
      authorization_note: parsed.data.authorization_note || null,
      activation_method: parsed.data.activation_method || null,
      activation_instructions: parsed.data.activation_instructions || null,
      warranty_info: parsed.data.warranty_info || null,
      important_notes: parsed.data.important_notes || null,
      external_links: parsed.data.external_links ?? [],
      is_published: parsed.data.is_published,
      sort_order: parsed.data.sort_order,
    })
    .select("*, category:categories(*), plans(*)")
    .single();

  if (error) {
    return NextResponse.json(
      { error: error.message },
      { status: error.code === "23505" ? 409 : 400 }
    );
  }

  revalidateTag("catalog", { expire: 0 });
  return NextResponse.json({ product: data }, { status: 201 });
}
