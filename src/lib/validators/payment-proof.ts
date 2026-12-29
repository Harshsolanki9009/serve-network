export const MAX_PAYMENT_PROOF_BYTES = 5 * 1024 * 1024; // 5 MB

export const ALLOWED_PROOF_MIME_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
] as const;

export type AllowedProofMimeType = (typeof ALLOWED_PROOF_MIME_TYPES)[number];

export function isAllowedProofMimeType(
  mimeType: string
): mimeType is AllowedProofMimeType {
  return (ALLOWED_PROOF_MIME_TYPES as readonly string[]).includes(mimeType);
}

export function getExtensionForMimeType(mimeType: AllowedProofMimeType): string {
  switch (mimeType) {
    case "image/png":
      return "png";
    case "image/jpeg":
      return "jpg";
    case "image/webp":
      return "webp";
  }
}

/**
 * Verifies image file magic bytes so spoofed MIME headers are rejected server-side.
 */
export function hasValidImageMagicBytes(
  bytes: Uint8Array,
  mimeType: AllowedProofMimeType
): boolean {
  if (bytes.byteLength < 12) return false;

  if (mimeType === "image/png") {
    return (
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a
    );
  }

  if (mimeType === "image/jpeg") {
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }

  if (mimeType === "image/webp") {
    const riff =
      bytes[0] === 0x52 &&
      bytes[1] === 0x49 &&
      bytes[2] === 0x46 &&
      bytes[3] === 0x46;
    const webp =
      bytes[8] === 0x57 &&
      bytes[9] === 0x45 &&
      bytes[10] === 0x42 &&
      bytes[11] === 0x50;
    return riff && webp;
  }

  return false;
}

export function validateProofMetadata(file: {
  size: number;
  type: string;
}): { ok: true; mimeType: AllowedProofMimeType } | { ok: false; error: string } {
  if (file.size <= 0) {
    return { ok: false, error: "Payment proof file cannot be empty." };
  }
  if (file.size > MAX_PAYMENT_PROOF_BYTES) {
    return {
      ok: false,
      error: "Payment proof screenshot must be 5 MB or smaller.",
    };
  }
  if (!isAllowedProofMimeType(file.type)) {
    return {
      ok: false,
      error: "Payment proof must be a PNG, JPEG, or WebP image.",
    };
  }
  return { ok: true, mimeType: file.type };
}
