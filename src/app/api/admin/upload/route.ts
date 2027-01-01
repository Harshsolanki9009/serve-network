import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/api-guard";
import {
  getExtensionForMimeType,
  hasValidImageMagicBytes,
  validateProofMetadata,
} from "@/lib/validators/payment-proof";

const SITE_ASSETS_BUCKET = "site-assets";
const ALLOWED_FOLDERS = new Set([
  "product-logos",
  "upi-qr",
  "community-qr",
  "support-qr",
]);

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Upload must be multipart/form-data." },
      { status: 400 }
    );
  }

  const folder = String(formData.get("folder") ?? "product-logos").trim();
  if (!ALLOWED_FOLDERS.has(folder)) {
    return NextResponse.json(
      { error: "Invalid upload folder." },
      { status: 400 }
    );
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Image file is required." }, { status: 400 });
  }

  const meta = validateProofMetadata({ size: file.size, type: file.type });
  if (!meta.ok) {
    return NextResponse.json({ error: meta.error }, { status: 400 });
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!hasValidImageMagicBytes(bytes, meta.mimeType)) {
    return NextResponse.json(
      { error: "File content does not match PNG, JPEG, or WebP image." },
      { status: 400 }
    );
  }

  const ext = getExtensionForMimeType(meta.mimeType);
  const objectPath = `${folder}/${crypto.randomUUID()}.${ext}`;

  const { error: uploadError } = await auth.supabase.storage
    .from(SITE_ASSETS_BUCKET)
    .upload(objectPath, bytes, {
      contentType: meta.mimeType,
      upsert: false,
    });

  if (uploadError) {
    return NextResponse.json(
      { error: `Storage upload failed: ${uploadError.message}` },
      { status: 500 }
    );
  }

  const {
    data: { publicUrl },
  } = auth.supabase.storage.from(SITE_ASSETS_BUCKET).getPublicUrl(objectPath);

  return NextResponse.json({ path: objectPath, publicUrl }, { status: 201 });
}
