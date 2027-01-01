const DEFAULT_WA_CHAT_URL = "https://wa.me/message/PWS4KUFR5FVXM1?src=qr";

export interface WhatsAppEnquiryParams {
  whatsappNumber?: string | null | undefined;
  whatsappChatUrl?: string | null | undefined;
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
 * Formats the standard Serve Network WhatsApp purchase message.
 */
export function buildWhatsAppPurchaseMessage({
  productName,
  priceText,
  durationLabel,
  customIntro,
}: Pick<
  WhatsAppEnquiryParams,
  "productName" | "priceText" | "durationLabel" | "customIntro"
>): string {
  if (customIntro?.trim()) {
    return customIntro.trim();
  }

  const normalizedPrice = priceText?.trim()
    ? priceText.trim().startsWith("₹")
      ? priceText.trim()
      : `₹${priceText.trim()}`
    : "As listed";

  return [
    "Hello Serve Network! I want to purchase:",
    `Product: ${productName}`,
    `Price: ${normalizedPrice}`,
    `Validity: ${durationLabel?.trim() || "Standard"}`,
    "Please share the details.",
  ].join("\n");
}

/**
 * Builds a prefilled WhatsApp enquiry URL for a product and plan.
 * Uses configured phone number (wa.me/<digits>?text=...) when set,
 * or configured WhatsApp Business direct-chat link (e.g. from Support QR) with prefilled text.
 */
export function buildWhatsAppEnquiryUrl({
  whatsappNumber,
  whatsappChatUrl,
  productName,
  planName,
  durationLabel,
  priceText,
  customIntro,
}: WhatsAppEnquiryParams): string | null {
  const message = buildWhatsAppPurchaseMessage({
    productName,
    priceText,
    durationLabel: planName && durationLabel && planName !== durationLabel
      ? `${durationLabel} (${planName})`
      : durationLabel || planName,
    customIntro,
  });
  const encodedText = encodeURIComponent(message);

  const digits = normalizeWhatsAppDigits(whatsappNumber);
  if (digits) {
    return `https://wa.me/${digits}?text=${encodedText}`;
  }

  const directUrl = whatsappChatUrl?.trim();
  if (directUrl) {
    try {
      const parsed = new URL(directUrl);
      if (parsed.protocol === "https:" || parsed.protocol === "http:") {
        parsed.searchParams.set("text", message);
        return parsed.toString();
      }
    } catch {
      // Ignore malformed custom URL
    }
  }

  return null;
}

export function resolveSupportChatUrl(
  whatsappNumber?: string | null,
  whatsappChatUrl?: string | null,
  customIntro?: string | null
): string {
  const built = buildWhatsAppEnquiryUrl({
    whatsappNumber,
    whatsappChatUrl: whatsappChatUrl || DEFAULT_WA_CHAT_URL,
    productName: "General Support",
    customIntro:
      customIntro?.trim() ||
      "Hello Serve Network! I need assistance with a product or order.",
  });
  return built || DEFAULT_WA_CHAT_URL;
}
