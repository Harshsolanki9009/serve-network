import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/api-guard";
import { planMutationSchema } from "@/lib/validators/admin";

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = planMutationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid plan data." },
      { status: 400 }
    );
  }

  const { data, error } = await auth.supabase
    .from("plans")
    .insert({
      product_id: parsed.data.product_id,
      name: parsed.data.name,
      duration_label: parsed.data.duration_label,
      price: parsed.data.price,
      compare_at_price: parsed.data.compare_at_price ?? null,
      currency: parsed.data.currency,
      availability_status: parsed.data.availability_status,
      is_student_eligible: parsed.data.is_student_eligible,
      is_active: parsed.data.is_active,
      sort_order: parsed.data.sort_order,
      notes: parsed.data.notes || null,
    })
    .select("*, product:products(id, name, slug)")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  revalidateTag("catalog", { expire: 0 });
  return NextResponse.json({ plan: data }, { status: 201 });
}
