import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/api-guard";
import { offerMutationSchema } from "@/lib/validators/admin";

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = offerMutationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid offer data." },
      { status: 400 }
    );
  }

  const { data, error } = await auth.supabase
    .from("offers")
    .insert({
      product_id: parsed.data.product_id || null,
      plan_id: parsed.data.plan_id || null,
      label: parsed.data.label,
      description: parsed.data.description || null,
      discount_type: parsed.data.discount_type ?? null,
      discount_value: parsed.data.discount_value ?? null,
      is_student_offer: parsed.data.is_student_offer,
      is_active: parsed.data.is_active,
      starts_at: parsed.data.starts_at || null,
      ends_at: parsed.data.ends_at || null,
    })
    .select(
      "*, product:products(id, name, slug), plan:plans(id, name, duration_label)"
    )
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  revalidateTag("catalog", { expire: 0 });
  return NextResponse.json({ offer: data }, { status: 201 });
}
