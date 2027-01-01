import { NextResponse } from "next/server";
import { createPublicSupabaseClient } from "@/lib/supabase/public";
import { enquirySubmissionSchema } from "@/lib/validators/admin";

export async function POST(request: Request) {
  const supabase = createPublicSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      {
        error:
          "Supabase is not configured yet. Use WhatsApp Support or email lodhiboss99@gmail.com directly.",
      },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = enquirySubmissionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid enquiry details." },
      { status: 400 }
    );
  }

  const { error } = await supabase.from("enquiries").insert({
    customer_name: parsed.data.customer_name,
    customer_email: parsed.data.customer_email || null,
    customer_phone: parsed.data.customer_phone || null,
    product_id: parsed.data.product_id || null,
    product_name: parsed.data.product_name || null,
    selected_plan: parsed.data.selected_plan || null,
    message: parsed.data.message,
    source: parsed.data.source,
    status: "new",
  });

  if (error) {
    return NextResponse.json(
      { error: `Unable to submit enquiry: ${error.message}` },
      { status: 400 }
    );
  }

  return NextResponse.json({ ok: true }, { status: 201 });
}
