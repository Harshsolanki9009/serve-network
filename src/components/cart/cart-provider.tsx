"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import type { CartItem } from "@/types/marketplace";

const CART_STORAGE_KEY = "serve_network_cart_v1";
const CART_EVENT = "serve-network-cart-updated";
const EMPTY_CART: CartItem[] = [];

let cachedRaw: string | null = null;
let cachedItems: CartItem[] = EMPTY_CART;

function readCartSnapshot(): CartItem[] {
  if (typeof window === "undefined") return EMPTY_CART;
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (raw === cachedRaw) return cachedItems;
    cachedRaw = raw;
    if (!raw) {
      cachedItems = EMPTY_CART;
      return cachedItems;
    }
    const parsed = JSON.parse(raw);
    cachedItems = Array.isArray(parsed) ? (parsed as CartItem[]) : EMPTY_CART;
    return cachedItems;
  } catch {
    return EMPTY_CART;
  }
}

function getServerCartSnapshot(): CartItem[] {
  return EMPTY_CART;
}

function writeCartItems(nextItems: CartItem[]) {
  if (typeof window === "undefined") return;
  try {
    const raw = JSON.stringify(nextItems);
    cachedRaw = raw;
    cachedItems = nextItems;
    window.localStorage.setItem(CART_STORAGE_KEY, raw);
    window.dispatchEvent(new CustomEvent(CART_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

function subscribeToCart(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};

  const handleStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === CART_STORAGE_KEY) {
      callback();
    }
  };
  const handleLocalChange = () => callback();

  window.addEventListener("storage", handleStorage);
  window.addEventListener(CART_EVENT, handleLocalChange);
  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(CART_EVENT, handleLocalChange);
  };
}

function subscribeHydration(): () => void {
  return () => {};
}

interface AddToCartPayload {
  productId: string;
  productName: string;
  productSlug: string;
  logoUrl?: string | null;
  planId: string;
  planName: string;
  durationLabel: string;
  unitPrice: number;
  currency: string;
  isStudentEligible: boolean;
  quantity?: number;
}

interface CartContextValue {
  items: CartItem[];
  hydrated: boolean;
  itemCount: number;
  subtotal: number;
  isDrawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  addItem: (payload: AddToCartPayload) => void;
  updateQuantity: (planId: string, quantity: number) => void;
  removeItem: (planId: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const items = useSyncExternalStore(
    subscribeToCart,
    readCartSnapshot,
    getServerCartSnapshot
  );
  const hydrated = useSyncExternalStore(
    subscribeHydration,
    () => true,
    () => false
  );
  const [isDrawerOpen, setDrawerOpen] = useState(false);

  const addItem = useCallback((payload: AddToCartPayload) => {
    const qtyToAdd = Math.max(1, Math.min(20, payload.quantity ?? 1));
    const current = readCartSnapshot();
    const existingIndex = current.findIndex(
      (item) => item.planId === payload.planId
    );
    if (existingIndex !== -1) {
      const next = [...current];
      const existing = next[existingIndex];
      next[existingIndex] = {
        ...existing,
        quantity: Math.min(20, existing.quantity + qtyToAdd),
      };
      writeCartItems(next);
      return;
    }

    writeCartItems([
      ...current,
      {
        productId: payload.productId,
        productName: payload.productName,
        productSlug: payload.productSlug,
        logoUrl: payload.logoUrl ?? null,
        planId: payload.planId,
        planName: payload.planName,
        durationLabel: payload.durationLabel,
        unitPrice: payload.unitPrice,
        currency: payload.currency,
        quantity: qtyToAdd,
        isStudentEligible: payload.isStudentEligible,
      },
    ]);
  }, []);

  const updateQuantity = useCallback((planId: string, quantity: number) => {
    const current = readCartSnapshot();
    if (quantity <= 0) {
      writeCartItems(current.filter((item) => item.planId !== planId));
      return;
    }
    const clamped = Math.min(20, quantity);
    writeCartItems(
      current.map((item) =>
        item.planId === planId ? { ...item, quantity: clamped } : item
      )
    );
  }, []);

  const removeItem = useCallback((planId: string) => {
    const current = readCartSnapshot();
    writeCartItems(current.filter((item) => item.planId !== planId));
  }, []);

  const clearCart = useCallback(() => {
    writeCartItems([]);
  }, []);

  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [items]
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      hydrated,
      itemCount,
      subtotal,
      isDrawerOpen,
      setDrawerOpen,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    }),
    [
      items,
      hydrated,
      itemCount,
      subtotal,
      isDrawerOpen,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return ctx;
}
