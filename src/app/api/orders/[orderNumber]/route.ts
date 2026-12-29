import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth/admin";
import {
  readOrderTokenMap,
  verifyOrderAccessToken,
} from "@/lib/security/order-access";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function GET(
  _request: Request,
  context: { params: Promise<{ orderNumber: string }> }
) {
  const adminSupabase = createAdminSupabaseClient();
  if (!adminSupabase) {
    return NextResponse.json(
      { error: "Supabase backend is not configured." },
      { status: 503 }
    );
  }

  const { orderNumber } = await context.params;
  if (!orderNumber || orderNumber.length < 6) {
    return NextResponse.json(
      { error: "Valid order number is required." },
      { status: 400 }
    );
  }

  const { data: orderRow, error } = await adminSupabase
    .from("orders")
    .select(
      "id, order_number, user_id, customer_name, customer_email, customer_phone, customer_note, currency, subtotal_amount, total_amount, status, created_at, updated_at, access_token_hash"
    )
    .eq("order_number", orderNumber)
    .maybeSingle();

  if (error || !orderRow) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  const tokenMap = await readOrderTokenMap();
  const hasValidToken = verifyOrderAccessToken(
    tokenMap[orderRow.order_number],
    orderRow.access_token_hash
  );

  let isAuthorizedUser = false;
  if (!hasValidToken) {
    const adminSession = await getAdminSession();
    if (adminSession) {
      isAuthorizedUser = true;
    } else if (orderRow.user_id) {
      const userSupabase = await createServerSupabaseClient();
      if (userSupabase) {
        const {
          data: { user },
        } = await userSupabase.auth.getUser();
        isAuthorizedUser = Boolean(user && user.id === orderRow.user_id);
      }
    }
  }

  if (!hasValidToken && !isAuthorizedUser) {
    return NextResponse.json(
      { error: "Unauthorized to access this order." },
      { status: 403 }
    );
  }

  const [{ data: items }, { data: submissions }] = await Promise.all([
    adminSupabase
      .from("order_items")
      .select("*")
      .eq("order_id", orderRow.id),
    adminSupabase
      .from("payment_submissions")
      .select(
        "id, order_id, upi_reference, payer_upi_id, amount_submitted, customer_notes, verification_status, verified_at, rejection_reason, created_at, updated_at"
      )
      .eq("order_id", orderRow.id)
      .order("created_at", { ascending: false }),
  ]);

  const { access_token_hash: _omitted, ...safeOrder } = orderRow;
  void _omitted;

  return NextResponse.json({
    order: {
      ...safeOrder,
      items: items ?? [],
      payment_submissions: submissions ?? [],
    },
  });
}
