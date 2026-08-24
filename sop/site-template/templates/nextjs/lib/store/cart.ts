import { create } from 'zustand';

export interface CartItem {
  productId: string;
  title: string;
  price: number;
  image: string;
  qty: number;
  variant: string;
}

interface CartState {
  items: CartItem[];
  add: (item: CartItem) => void;
  remove: (productId: string, variant: string) => void;
  updateQty: (productId: string, variant: string, qty: number) => void;
  clear: () => void;
}

export const useCart = create<CartState>((set) => ({
  items: [],
  add: (item) => set((s) => {
    const existing = s.items.find((i) => i.productId === item.productId && i.variant === item.variant);
    if (existing) {
      return { items: s.items.map((i) => i.productId === item.productId && i.variant === item.variant ? { ...i, qty: i.qty + item.qty } : i) };
    }
    return { items: [...s.items, item] };
  }),
  remove: (productId, variant) => set((s) => ({ items: s.items.filter((i) => !(i.productId === productId && i.variant === variant)) })),
  updateQty: (productId, variant, qty) => set((s) => ({
    items: qty <= 0 ? s.items.filter((i) => !(i.productId === productId && i.variant === variant))
      : s.items.map((i) => i.productId === productId && i.variant === variant ? { ...i, qty } : i),
  })),
  clear: () => set({ items: [] }),
}));

export function cartCount(items: CartItem[]) { return items.reduce((n, i) => n + i.qty, 0); }
export function cartTotal(items: CartItem[]) { return items.reduce((n, i) => n + i.price * i.qty, 0); }
