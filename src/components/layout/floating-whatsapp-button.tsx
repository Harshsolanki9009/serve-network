"use client";

import { Suspense } from "react";
import { usePathname } from "next/navigation";
import { MessageSquare } from "lucide-react";
import { resolveSupportChatUrl } from "@/lib/whatsapp";

interface FloatingWhatsAppButtonProps {
  whatsappNumber?: string | null;
  whatsappChatUrl?: string | null;
  defaultMessage?: string | null;
}

function FloatingWhatsAppInner({
  whatsappNumber,
  whatsappChatUrl,
  defaultMessage,
}: FloatingWhatsAppButtonProps) {
  const pathname = usePathname();

  const supportUrl = resolveSupportChatUrl(
    whatsappNumber,
    whatsappChatUrl,
    defaultMessage
  );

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
      className="fixed right-3 bottom-4 z-40 inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full border border-primary/25 bg-white px-3 py-2.5 text-xs font-semibold text-primary shadow-[0_10px_28px_rgba(15,23,42,0.14)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:right-6 sm:bottom-6 sm:px-4"
    >
      <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-current">
        <MessageSquare className="size-3.5 shrink-0" aria-hidden="true" />
      </span>
      <span className={isCompactMobileRoute ? "hidden sm:inline" : "inline"}>
        WhatsApp Support
      </span>
    </a>
  );
}

/**
 * Floating WhatsApp Customer Support trigger.
 * Uses Admin-configured WhatsApp number or the verified Support Business QR chat URL.
 */
export function FloatingWhatsAppButton(props: FloatingWhatsAppButtonProps) {
  return (
    <Suspense fallback={null}>
      <FloatingWhatsAppInner {...props} />
    </Suspense>
  );
}
