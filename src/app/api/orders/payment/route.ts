import crypto from "node:crypto";
import { NextResponse } from "next/server";
import {
  readOrderTokenMap,
  verifyOrderAccessToken,
} from "@/lib/security/order-access";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { paymentSubmissionSchema } from "@/lib/validators/checkout";
import {
  getExtensionForMimeType,
  hasValidImageMagicBytes,
  validateProofMetadata,
} from "@/lib/validators/payment-proof";
import type { PaymentSubmission } from "@/types/marketplace";

const PAYMENT_PROOFS_BUCKET = "payment-proofs";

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

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Request must be multipart/form-data." },
      { status: 400 }
    );
  }

  const orderId = String(formData.get("orderId") ?? "").trim();
  const orderNumber = String(formData.get("orderNumber") ?? "").trim();
  const upiReference = String(formData.get("upiReference") ?? "").trim();
  const payerUpiId = String(formData.get("payerUpiId") ?? "").trim();
  const notes = String(formData.get("notes") ?? "").trim();
  const proofEntry = formData.get("proofFile");

  const parsed = paymentSubmissionSchema.safeParse({
    orderNumber,
    upiReference,
    payerUpiId,
    notes,
  });

  if (!orderId || !parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.success
            ? "Order ID is required."
            : parsed.error.issues[0]?.message ??
              "Invalid payment verification details.",
      },
      { status: 400 }
    );
  }

  // Verify trusted order ownership (cryptographic HttpOnly token OR authenticated user_id)
  const { data: orderRow, error: orderError } = await adminSupabase
    .from("orders")
    .select("id, order_number, user_id, status, access_token_hash")
    .eq("id", orderId)
    .eq("order_number", parsed.data.orderNumber)
    .maybeSingle();

  if (orderError || !orderRow) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  const tokenMap = await readOrderTokenMap();
  const cookieToken = tokenMap[orderRow.order_number];
  const hasValidToken = verifyOrderAccessToken(
    cookieToken,
    orderRow.access_token_hash
  );

  let isAuthenticatedOwner = false;
  if (!hasValidToken && orderRow.user_id) {
    const userSupabase = await createServerSupabaseClient();
    if (userSupabase) {
      const {
        data: { user },
      } = await userSupabase.auth.getUser();
      isAuthenticatedOwner = Boolean(user && user.id === orderRow.user_id);
    }
  }

  if (!hasValidToken && !isAuthenticatedOwner) {
    return NextResponse.json(
      { error: "Unauthorized to submit payment for this order." },
      { status: 403 }
    );
  }

  if (!["pending_payment", "rejected"].includes(orderRow.status)) {
    return NextResponse.json(
      {
        error:
          "Payment has already been submitted or processed for this order.",
      },
      { status: 409 }
    );
  }

  // Validate & upload optional payment screenshot to private Storage bucket
  let proofStoragePath: string | null = null;
  let proofFileName: string | null = null;

  if (proofEntry instanceof File && proofEntry.size > 0) {
    const metaCheck = validateProofMetadata({
      size: proofEntry.size,
      type: proofEntry.type,
    });
    if (!metaCheck.ok) {
      return NextResponse.json({ error: metaCheck.error }, { status: 400 });
    }

    const arrayBuffer = await proofEntry.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);
    if (!hasValidImageMagicBytes(bytes, metaCheck.mimeType)) {
      return NextResponse.json(
        {
          error:
            "Uploaded file content does not match a valid PNG, JPEG, or WebP image.",
        },
        { status: 400 }
      );
    }

    const extension = getExtensionForMimeType(metaCheck.mimeType);
    const objectPath = `${orderRow.id}/${crypto.randomUUID()}.${extension}`;

    const { error: uploadError } = await adminSupabase.storage
      .from(PAYMENT_PROOFS_BUCKET)
      .upload(objectPath, bytes, {
        contentType: metaCheck.mimeType,
        upsert: false,
      });

    if (uploadError) {
      return NextResponse.json(
        {
          error: `Failed to store payment screenshot: ${uploadError.message}`,
        },
        { status: 500 }
      );
    }

    proofStoragePath = objectPath;
    proofFileName = proofEntry.name;
  }

  // Atomically create payment_submissions ('submitted') and update order ('payment_submitted')
  const { data: submissionData, error: rpcError } = await adminSupabase.rpc(
    "submit_manual_payment_atomic",
    {
      p_order_id: orderRow.id,
      p_upi_reference: parsed.data.upiReference,
      p_payer_upi_id: parsed.data.payerUpiId || null,
      p_proof_storage_path: proofStoragePath,
      p_customer_notes: parsed.data.notes || null,
    }
  );

  if (rpcError || !submissionData) {
    // Clean up orphaned private upload on DB failure
    if (proofStoragePath) {
      await adminSupabase.storage
        .from(PAYMENT_PROOFS_BUCKET)
        .remove([proofStoragePath]);
    }

    if (rpcError?.code === "23505") {
      return NextResponse.json(
        {
          error:
            "This UPI transaction reference has already been submitted for an order.",
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        error:
          rpcError?.message ||
          "Unable to record payment submission in the database.",
      },
      { status: rpcError?.code === "P0001" ? 409 : 500 }
    );
  }

  const submission: PaymentSubmission = {
    ...(submissionData as PaymentSubmission),
    proof_file_name: proofFileName,
  };

  return NextResponse.json(
    {
      orderStatus: "payment_submitted",
      submission,
    },
    { status: 201 }
  );
}
