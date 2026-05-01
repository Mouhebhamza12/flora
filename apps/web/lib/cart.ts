export type CartItem = {
  id: string;
  slug: string;
  name: string;
  priceCents: number;
  quantity: number;
};

const STORAGE_KEY = "flora_cart";

function notify() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event("cart:change"));
}

export function getCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const data = JSON.parse(raw) as CartItem[];
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export function setCart(items: CartItem[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  notify();
}

export function addItem(item: Omit<CartItem, "quantity">, quantity = 1) {
  const items = getCart();
  const existing = items.find((entry) => entry.id === item.id);
  if (existing) {
    existing.quantity += quantity;
  } else {
    items.push({ ...item, quantity });
  }
  setCart(items);
}

export function updateQuantity(id: string, quantity: number) {
  const items = getCart()
    .map((entry) => (entry.id === id ? { ...entry, quantity } : entry))
    .filter((entry) => entry.quantity > 0);
  setCart(items);
}

export function removeItem(id: string) {
  const items = getCart().filter((entry) => entry.id !== id);
  setCart(items);
}

export function clearCart() {
  setCart([]);
}

export function getCartTotal(items: CartItem[]) {
  return items.reduce((sum, item) => sum + item.priceCents * item.quantity, 0);
}
