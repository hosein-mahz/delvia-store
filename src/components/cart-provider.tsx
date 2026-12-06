"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

export type CartItem = {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image: string | null;
  vertical: string;
};

type CartContextValue = {
  items: CartItem[];
  hydrated: boolean;
  itemCount: number;
  subtotal: number;
  addItem: (item: Omit<CartItem, "quantity">, availableStock: number) => string | null;
  setQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "delvia-cart-v1";

function parseStoredItems(raw: string | null): CartItem[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is CartItem =>
      item && typeof item === "object" &&
      typeof item.productId === "string" && typeof item.name === "string" &&
      typeof item.price === "number" && Number.isFinite(item.price) && item.price >= 0 &&
      Number.isInteger(item.quantity) && item.quantity > 0 &&
      (typeof item.image === "string" || item.image === null) && typeof item.vertical === "string",
    );
  } catch {
    return [];
  }
}

function mergeCartItems(persisted: CartItem[], addedBeforeHydration: CartItem[]) {
  const merged = new Map(persisted.map((item) => [item.productId, item]));
  for (const item of addedBeforeHydration) {
    const existing = merged.get(item.productId);
    merged.set(item.productId, existing
      ? { ...existing, ...item, quantity: Math.min(99, existing.quantity + item.quantity) }
      : item);
  }
  return [...merged.values()];
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const itemsRef = useRef<CartItem[]>([]);
  const hydratedRef = useRef(false);
  const publishItems = useCallback((next: CartItem[]) => {
    itemsRef.current = next;
    setItems(next);
  }, []);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      let restored: CartItem[] = [];
      try {
        restored = parseStoredItems(window.localStorage.getItem(STORAGE_KEY));
      } catch {
        restored = [];
      }
      publishItems(mergeCartItems(restored, itemsRef.current));
      hydratedRef.current = true;
      setHydrated(true);
    });
    const syncFromAnotherTab = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY && event.key !== null) return;
      const next = parseStoredItems(event.newValue);
      publishItems(hydratedRef.current ? next : mergeCartItems(next, itemsRef.current));
    };
    window.addEventListener("storage", syncFromAnotherTab);
    return () => {
      active = false;
      window.removeEventListener("storage", syncFromAnotherTab);
    };
  }, [publishItems]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // The cart still works for the current session when browser storage is unavailable.
    }
  }, [hydrated, items]);

  const addItem = useCallback((newItem: Omit<CartItem, "quantity">, availableStock: number) => {
    const current = itemsRef.current;
    const existing = current.find((item) => item.productId === newItem.productId);
    const currentQuantity = existing?.quantity || 0;
    if (availableStock <= 0) return "این محصول در حال حاضر ناموجود است.";
    if (currentQuantity >= Math.min(availableStock, 99)) return "تعداد انتخاب‌شده از موجودی فعلی بیشتر است.";
    const next = existing
      ? current.map((item) => item.productId === newItem.productId ? { ...item, ...newItem, quantity: item.quantity + 1 } : item)
      : [...current, { ...newItem, quantity: 1 }];
    publishItems(next);
    return null;
  }, [publishItems]);

  const setQuantity = useCallback((productId: string, quantity: number) => {
    const current = itemsRef.current;
    const next = quantity <= 0
      ? current.filter((item) => item.productId !== productId)
      : current.map((item) => item.productId === productId ? { ...item, quantity: Math.min(99, Math.floor(quantity)) } : item);
    publishItems(next);
  }, [publishItems]);

  const removeItem = useCallback((productId: string) => publishItems(itemsRef.current.filter((item) => item.productId !== productId)), [publishItems]);
  const clearCart = useCallback(() => publishItems([]), [publishItems]);
  const value = useMemo(() => ({
    items,
    hydrated,
    itemCount: items.reduce((total, item) => total + item.quantity, 0),
    subtotal: items.reduce((total, item) => total + item.price * item.quantity, 0),
    addItem,
    setQuantity,
    removeItem,
    clearCart,
  }), [items, hydrated, addItem, setQuantity, removeItem, clearCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("Cart context is unavailable. Wrap storefront UI in <CartProvider>.");
  return context;
}
