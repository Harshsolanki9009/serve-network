export interface WhatsAppEnquiryParams {
  whatsappNumber: string | null | undefined;
  productName: string;
  planName?: string | null;
  durationLabel?: string | null;
  priceText?: string | null;
  customIntro?: string | null;
}

/**
 * Normalizes a phone number to digits only for wa.me links.
 * Returns null if no valid phone digits exist.
 */
export function normalizeWhatsAppDigits(
  rawNumber: string | null | undefined
): string | null {
  if (!rawNumber) return null;
  const digits = rawNumber.replace(/\D/g, "");
  return digits.length >= 7 ? digits : null;
}

/**
 * Builds a prefilled WhatsApp enquiry URL for a subscription product and plan.
 * Returns null when no configured WhatsApp number is available.
 */
export function buildWhatsAppEnquiryUrl({
  whatsappNumber,
  productName,
  planName,
  durationLabel,
  priceText,
  customIntro,
}: WhatsAppEnquiryParams): string | null {
  const digits = normalizeWhatsAppDigits(whatsappNumber);
  if (!digits) return null;

  const lines: string[] = [
    customIntro?.trim() || "Hello Serve Network, I would like to enquire about:",
    `Product: ${productName}`,
  ];

  if (planName) {
    lines.push(`Plan: ${planName}`);
  }
  if (durationLabel) {
    lines.push(`Duration: ${durationLabel}`);
  }
  if (priceText) {
    lines.push(`Listed Price: ${priceText}`);
  }

  const encodedText = encodeURIComponent(lines.join("\n"));
  return `https://wa.me/${digits}?text=${encodedText}`;
}
