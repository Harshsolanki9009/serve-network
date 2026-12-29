"use client";

import { Suspense } from "react";
import { usePathname } from "next/navigation";
import { MessageSquare } from "lucide-react";
import { buildWhatsAppEnquiryUrl } from "@/lib/whatsapp";

interface FloatingWhatsAppButtonProps {
  whatsappNumber?: string | null;
  defaultMessage?: string | null;
}

function FloatingWhatsAppInner({
  whatsappNumber,
  defaultMessage,
}: FloatingWhatsAppButtonProps) {
  const pathname = usePathname();

  const supportUrl = buildWhatsAppEnquiryUrl({
    whatsappNumber,
    productName: "Customer Support",
    customIntro:
      defaultMessage?.trim() ||
      "Hello Serve Network, I would like customer support regarding a digital product or subscription plan.",
  });

  if (!supportUrl) {
    return null;
  }

  // On checkout/cart/product mobile screens, keep a compact 44x44 corner trigger so full-width action buttons stay unobstructed
  const isCompactMobileRoute =
    pathname.startsWith("/checkout") ||
    pathname.startsWith("/cart") ||
    pathname.startsWith("/products");

  return (
    <a
      href={supportUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="WhatsApp Customer Support"
      title="WhatsApp Support"
      className="fixed right-3 bottom-4 z-40 inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full border border-[#A7CFC0]/65 bg-white px-3 py-2.5 text-xs font-semibold text-[#225949] shadow-[6px_10px_24px_rgba(30,35,45,0.14),-3px_-3px_12px_rgba(255,255,255,0.9)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#6D9FE8]/50 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:right-6 sm:bottom-6 sm:px-4"
    >
      <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[#EFF7F4] text-[#225949]">
        <MessageSquare className="size-3.5 shrink-0" aria-hidden="true" />
      </span>
      <span className={isCompactMobileRoute ? "hidden sm:inline" : "inline"}>
        WhatsApp Support
      </span>
    </a>
  );
}

/**
 * Soft clay floating customer support button.
 * Renders only when a valid WhatsApp number is configured in Supabase site_settings.
 */
export function FloatingWhatsAppButton(props: FloatingWhatsAppButtonProps) {
  return (
    <Suspense fallback={null}>
      <FloatingWhatsAppInner {...props} />
    </Suspense>
  );
}
