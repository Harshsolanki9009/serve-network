import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/admin/api-guard";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

const uuidSchema = z.string().uuid();
const SIGNED_URL_EXPIRY_SECONDS = 120;

export async function GET(
  _request: Request,
  context: { params: Promise<{ submissionId: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { submissionId } = await context.params;
  if (!uuidSchema.safeParse(submissionId).success) {
    return NextResponse.json(
      { error: "Invalid payment submission ID." },
      { status: 400 }
    );
  }

  const { data: submission, error } = await auth.supabase
    .from("payment_submissions")
    .select("id, proof_storage_path")
    .eq("id", submissionId)
    .maybeSingle();

  if (error || !submission) {
    return NextResponse.json(
      { error: "Payment submission not found." },
      { status: 404 }
    );
  }

  if (!submission.proof_storage_path) {
    return NextResponse.json(
      { error: "No payment proof screenshot was uploaded for this submission." },
      { status: 404 }
    );
  }

  const serviceClient = createAdminSupabaseClient();
  const storageClient = serviceClient ?? auth.supabase;

  const { data: signed, error: signError } = await storageClient.storage
    .from("payment-proofs")
    .createSignedUrl(submission.proof_storage_path, SIGNED_URL_EXPIRY_SECONDS);

  if (signError || !signed?.signedUrl) {
    return NextResponse.json(
      { error: signError?.message ?? "Unable to generate signed preview URL." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    signedUrl: signed.signedUrl,
    expiresInSeconds: SIGNED_URL_EXPIRY_SECONDS,
  });
}
