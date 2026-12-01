"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  MAX_LINES,
  MAX_QTY_PER_LINE,
  getProduct,
  isFlavorOption,
  type FlavorOptionId,
  type ProductId,
} from "@/lib/catalog";

export type CartItem = {
  productId: ProductId;
  flavorId: FlavorOptionId;
  quantity: number;
};

type CartContextValue = {
  items: CartItem[];
  count: number;
  subtotal: number;
  isOpen: boolean;
  open: () => void;
  close: () => void;
  add: (productId: ProductId, flavorId: FlavorOptionId, quantity?: number) => void;
  setQuantity: (productId: ProductId, flavorId: FlavorOptionId, quantity: number) => void;
  remove: (productId: ProductId, flavorId: FlavorOptionId) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
export const CART_STORAGE_KEY = "sunbear-cart-v1";

function sanitize(raw: unknown): CartItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (i): i is CartItem =>
        typeof i === "object" &&
        i !== null &&
        !!getProduct((i as CartItem).productId) &&
        isFlavorOption((i as CartItem).flavorId) &&
        Number.isInteger((i as CartItem).quantity) &&
        (i as CartItem).quantity > 0,
    )
    .map((i) => ({ ...i, quantity: Math.min(i.quantity, MAX_QTY_PER_LINE) }))
    .slice(0, MAX_LINES);
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(CART_STORAGE_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- restoring persisted cart after hydration
      if (stored) setItems(sanitize(JSON.parse(stored)));
    } catch {
      // ignore corrupt storage
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  }, [items, hydrated]);

  const add = useCallback((productId: ProductId, flavorId: FlavorOptionId, quantity = 1) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.productId === productId && i.flavorId === flavorId);
      if (existing) {
        return prev.map((i) =>
          i === existing ? { ...i, quantity: Math.min(i.quantity + quantity, MAX_QTY_PER_LINE) } : i,
        );
      }
      if (prev.length >= MAX_LINES) return prev;
      return [...prev, { productId, flavorId, quantity: Math.min(quantity, MAX_QTY_PER_LINE) }];
    });
    setIsOpen(true);
  }, []);

  const setQuantity = useCallback((productId: ProductId, flavorId: FlavorOptionId, quantity: number) => {
    setItems((prev) =>
      quantity <= 0
        ? prev.filter((i) => !(i.productId === productId && i.flavorId === flavorId))
        : prev.map((i) =>
            i.productId === productId && i.flavorId === flavorId
              ? { ...i, quantity: Math.min(quantity, MAX_QTY_PER_LINE) }
              : i,
          ),
    );
  }, []);

  const remove = useCallback((productId: ProductId, flavorId: FlavorOptionId) => {
    setItems((prev) => prev.filter((i) => !(i.productId === productId && i.flavorId === flavorId)));
  }, []);

  const clear = useCallback(() => setItems([]), []);
  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);

  const value = useMemo<CartContextValue>(() => {
    const count = items.reduce((n, i) => n + i.quantity, 0);
    const subtotal = items.reduce((sum, i) => sum + (getProduct(i.productId)?.price ?? 0) * i.quantity, 0);
    return { items, count, subtotal, isOpen, open, close, add, setQuantity, remove, clear };
  }, [items, isOpen, open, close, add, setQuantity, remove, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
