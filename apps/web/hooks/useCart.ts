"use client";

import { useEffect, useState } from "react";
import { getCart, getCartTotal, type CartItem } from "../lib/cart";

export function useCartItems() {
  const [items, setItems] = useState<CartItem[]>([]);

  useEffect(() => {
    setItems(getCart());
    const handleChange = () => setItems(getCart());
    window.addEventListener("cart:change", handleChange);
    return () => window.removeEventListener("cart:change", handleChange);
  }, []);

  return items;
}

export function useCartCount() {
  const items = useCartItems();
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

export function useCartTotal() {
  const items = useCartItems();
  return getCartTotal(items);
}
