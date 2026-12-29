import "server-only";
import { cookies } from "next/headers";
import {
  generateOrderAccessToken,
  hashOrderAccessToken,
  verifyOrderAccessToken,
} from "@/lib/security/token-utils";

const ORDER_ACCESS_COOKIE = "sn_order_tokens";
const MAX_COOKIE_ORDERS = 10;

export {
  generateOrderAccessToken,
  hashOrderAccessToken,
  verifyOrderAccessToken,
};

export async function readOrderTokenMap(): Promise<Record<string, string>> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(ORDER_ACCESS_COOKIE)?.value;
  if (!raw) return {};

  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed as Record<string, string>;
    }
  } catch {
    // Ignore malformed cookie
  }
  return {};
}

export async function storeOrderAccessCookie(
  orderNumber: string,
  rawToken: string
): Promise<void> {
  const cookieStore = await cookies();
  const existing = await readOrderTokenMap();
  const entries = Object.entries(existing).filter(
    ([key]) => key !== orderNumber
  );
  entries.push([orderNumber, rawToken]);
  const trimmed = Object.fromEntries(entries.slice(-MAX_COOKIE_ORDERS));

  cookieStore.set(ORDER_ACCESS_COOKIE, JSON.stringify(trimmed), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
}
