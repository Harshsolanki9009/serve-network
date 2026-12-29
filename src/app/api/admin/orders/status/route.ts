import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/admin/api-guard";
import { isValidOrderStatusTransition } from "@/lib/validators/order-transitions";
import type { OrderStatus } from "@/types/marketplace";

const updateOrderStatusSchema = z.object({
  orderId: z.string().uuid("Valid order ID is required."),
  status: z.enum([
    "pending_payment",
    "payment_submitted",
    "payment_verified",
    "processing",
    "completed",
    "rejected",
    "cancelled",
  ]),
  adminNotes: z.string().trim().max(500).optional(),
});

export async function PATCH(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const parsed = updateOrderStatusSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message ?? "Invalid order status update.",
      },
      { status: 400 }
    );
  }

  const { data: existingOrder, error: fetchError } = await auth.supabase
    .from("orders")
    .select("id, status")
    .eq("id", parsed.data.orderId)
    .maybeSingle();

  if (fetchError || !existingOrder) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  const currentStatus = existingOrder.status as OrderStatus;
  if (!isValidOrderStatusTransition(currentStatus, parsed.data.status)) {
    return NextResponse.json(
      {
        error: `Invalid status transition from "${currentStatus}" to "${parsed.data.status}".`,
      },
      { status: 409 }
    );
  }

  const { data, error } = await auth.supabase
    .from("orders")
    .update({
      status: parsed.data.status,
      ...(parsed.data.adminNotes !== undefined
        ? { admin_notes: parsed.data.adminNotes || null }
        : {}),
    })
    .eq("id", parsed.data.orderId)
    .select("id, order_number, status, admin_notes, updated_at")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ order: data });
}
