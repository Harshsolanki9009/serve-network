import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/admin/api-guard";
import { offerMutationSchema } from "@/lib/validators/admin";

const uuidSchema = z.string().uuid();

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json({ error: "Invalid offer ID." }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = offerMutationSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid offer update." },
      { status: 400 }
    );
  }

  const updates: Record<string, unknown> = {};
  const d = parsed.data;
  if (d.product_id !== undefined) updates.product_id = d.product_id || null;
  if (d.plan_id !== undefined) updates.plan_id = d.plan_id || null;
  if (d.label !== undefined) updates.label = d.label;
  if (d.description !== undefined) updates.description = d.description || null;
  if (d.discount_type !== undefined) updates.discount_type = d.discount_type ?? null;
  if (d.discount_value !== undefined) updates.discount_value = d.discount_value ?? null;
  if (d.is_student_offer !== undefined) updates.is_student_offer = d.is_student_offer;
  if (d.is_active !== undefined) updates.is_active = d.is_active;
  if (d.starts_at !== undefined) updates.starts_at = d.starts_at || null;
  if (d.ends_at !== undefined) updates.ends_at = d.ends_at || null;

  const { data, error } = await auth.supabase
    .from("offers")
    .update(updates)
    .eq("id", id)
    .select(
      "*, product:products(id, name, slug), plan:plans(id, name, duration_label)"
    )
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  revalidateTag("catalog", { expire: 0 });
  return NextResponse.json({ offer: data });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json({ error: "Invalid offer ID." }, { status: 400 });
  }

  const { error } = await auth.supabase.from("offers").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  revalidateTag("catalog", { expire: 0 });
  return NextResponse.json({ deleted: true });
}
