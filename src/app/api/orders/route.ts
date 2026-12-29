import { NextResponse } from "next/server";
import { generateOrderNumber } from "@/lib/format";
import {
  generateOrderAccessToken,
  storeOrderAccessCookie,
} from "@/lib/security/order-access";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { checkoutSchema } from "@/lib/validators/checkout";
import type { Order, OrderItem } from "@/types/marketplace";

export async function POST(request: Request) {
  const adminSupabase = createAdminSupabaseClient();
  if (!adminSupabase) {
    return NextResponse.json(
      {
        error:
          "Supabase backend is not configured. Set NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, and SUPABASE_SERVICE_ROLE_KEY.",
      },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? "Invalid checkout payload.",
        issues: parsed.error.issues,
      },
      { status: 400 }
    );
  }

  // Link authenticated customer if signed in, plus cryptographic access token
  let userId: string | null = null;
  const userSupabase = await createServerSupabaseClient();
  if (userSupabase) {
    const {
      data: { user },
    } = await userSupabase.auth.getUser();
    userId = user?.id ?? null;
  }

  const { rawToken, tokenHash } = generateOrderAccessToken();
  const orderNumber = generateOrderNumber();

  const rpcItems = parsed.data.items.map((item) => ({
    product_id: item.productId,
    plan_id: item.planId,
    quantity: item.quantity,
  }));

  const { data: createdRows, error: rpcError } = await adminSupabase.rpc(
    "create_order_atomic",
    {
      p_order_number: orderNumber,
      p_user_id: userId,
      p_customer_name: parsed.data.customerName,
      p_customer_email: parsed.data.customerEmail,
      p_customer_phone: parsed.data.customerPhone,
      p_customer_note: parsed.data.customerNote || null,
      p_access_token_hash: tokenHash,
      p_items: rpcItems,
    }
  );

  if (rpcError || !createdRows || createdRows.length === 0) {
    const status =
      rpcError?.code === "P0001" ||
      rpcError?.code === "P0002" ||
      rpcError?.code === "22023"
        ? 400
        : 500;
    return NextResponse.json(
      {
        error:
          rpcError?.message || "Unable to create your order in the database.",
      },
      { status }
    );
  }

  const createdMeta = createdRows[0] as {
    order_id: string;
    order_number: string;
  };

  const { data: orderRow, error: fetchError } = await adminSupabase
    .from("orders")
    .select(
      "id, order_number, user_id, customer_name, customer_email, customer_phone, customer_note, currency, subtotal_amount, total_amount, status, admin_notes, created_at, updated_at"
    )
    .eq("id", createdMeta.order_id)
    .single();

  const { data: itemRows } = await adminSupabase
    .from("order_items")
    .select("*")
    .eq("order_id", createdMeta.order_id);

  if (fetchError || !orderRow) {
    return NextResponse.json(
      { error: "Order created but failed to load confirmation snapshot." },
      { status: 500 }
    );
  }

  await storeOrderAccessCookie(orderRow.order_number, rawToken);

  const order: Order = {
    ...(orderRow as Omit<Order, "items">),
    items: (itemRows ?? []) as OrderItem[],
  };

  return NextResponse.json({ order }, { status: 201 });
}
