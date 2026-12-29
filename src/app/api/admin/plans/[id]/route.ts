import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/admin/api-guard";
import { planMutationSchema } from "@/lib/validators/admin";

const uuidSchema = z.string().uuid();

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json({ error: "Invalid plan ID." }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = planMutationSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid plan update." },
      { status: 400 }
    );
  }

  // Enforce compare_at_price > price against current stored values on partial updates
  if (parsed.data.price !== undefined || parsed.data.compare_at_price !== undefined) {
    const { data: existing, error: fetchErr } = await auth.supabase
      .from("plans")
      .select("price, compare_at_price")
      .eq("id", id)
      .maybeSingle();

    if (fetchErr || !existing) {
      return NextResponse.json({ error: "Plan not found." }, { status: 404 });
    }

    const nextPrice = parsed.data.price ?? Number(existing.price);
    const nextCompare =
      parsed.data.compare_at_price !== undefined
        ? parsed.data.compare_at_price
        : existing.compare_at_price;

    if (
      nextCompare !== null &&
      nextCompare !== undefined &&
      Number(nextCompare) <= nextPrice
    ) {
      return NextResponse.json(
        {
          error:
            "Comparison price must be strictly greater than the selling price.",
        },
        { status: 400 }
      );
    }
  }

  const updates: Record<string, unknown> = {};
  const d = parsed.data;
  if (d.product_id !== undefined) updates.product_id = d.product_id;
  if (d.name !== undefined) updates.name = d.name;
  if (d.duration_label !== undefined) updates.duration_label = d.duration_label;
  if (d.price !== undefined) updates.price = d.price;
  if (d.compare_at_price !== undefined) updates.compare_at_price = d.compare_at_price;
  if (d.currency !== undefined) updates.currency = d.currency;
  if (d.availability_status !== undefined) updates.availability_status = d.availability_status;
  if (d.is_student_eligible !== undefined) updates.is_student_eligible = d.is_student_eligible;
  if (d.is_active !== undefined) updates.is_active = d.is_active;
  if (d.sort_order !== undefined) updates.sort_order = d.sort_order;
  if (d.notes !== undefined) updates.notes = d.notes || null;

  const { data, error } = await auth.supabase
    .from("plans")
    .update(updates)
    .eq("id", id)
    .select("*, product:products(id, name, slug)")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  revalidateTag("catalog", { expire: 0 });
  return NextResponse.json({ plan: data });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json({ error: "Invalid plan ID." }, { status: 400 });
  }

  const { count, error: refError } = await auth.supabase
    .from("order_items")
    .select("id", { count: "exact", head: true })
    .eq("plan_id", id);

  if (refError) {
    return NextResponse.json({ error: refError.message }, { status: 500 });
  }

  if ((count ?? 0) > 0) {
    return NextResponse.json(
      {
        error:
          "This plan is referenced by existing order records. Deactivate it instead of deleting.",
      },
      { status: 409 }
    );
  }

  const { error } = await auth.supabase.from("plans").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  revalidateTag("catalog", { expire: 0 });
  return NextResponse.json({ deleted: true });
}
