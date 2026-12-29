import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/admin/api-guard";

const reviewPaymentSchema = z.object({
  submissionId: z.string().uuid("Valid payment submission ID is required."),
  decision: z.enum(["verified", "rejected"]),
  rejectionReason: z.string().trim().max(500).optional(),
  adminNotes: z.string().trim().max(500).optional(),
});

export async function POST(request: Request) {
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

  const parsed = reviewPaymentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message ?? "Invalid payment review payload.",
      },
      { status: 400 }
    );
  }

  if (
    parsed.data.decision === "rejected" &&
    !parsed.data.rejectionReason?.trim()
  ) {
    return NextResponse.json(
      { error: "Provide a rejection reason when rejecting a payment." },
      { status: 400 }
    );
  }

  const { data, error } = await auth.supabase.rpc("admin_review_payment", {
    p_submission_id: parsed.data.submissionId,
    p_decision: parsed.data.decision,
    p_rejection_reason: parsed.data.rejectionReason || null,
    p_admin_notes: parsed.data.adminNotes || null,
  });

  if (error) {
    const status =
      error.code === "42501"
        ? 403
        : error.code === "P0001"
          ? 409
          : error.code === "P0002"
            ? 404
            : 400;
    return NextResponse.json({ error: error.message }, { status });
  }

  return NextResponse.json({ submission: data });
}
