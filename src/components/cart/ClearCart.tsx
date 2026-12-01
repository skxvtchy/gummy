"use client";

import { useEffect } from "react";
import { CART_STORAGE_KEY, useCart } from "./CartProvider";

/** Empties the cart once an order is confirmed. */
export function ClearCart() {
  const { clear } = useCart();
  useEffect(() => {
    // Remove the persisted copy too, in case the provider hasn't restored it yet.
    localStorage.removeItem(CART_STORAGE_KEY);
    clear();
  }, [clear]);
  return null;
}
