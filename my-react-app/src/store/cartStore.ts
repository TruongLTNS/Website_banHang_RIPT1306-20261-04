// Mạnh-code
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Product, ShopRef } from '../types/shop';

export interface CartItem {
  productId: string;
  shopId: string;
  shopName: string;
  name: string;
  price: number;
  image: string;
  stock: number;
  qty: number;
}

interface CartState {
  items: CartItem[];
  add: (p: Product, qty?: number) => void;
  setQty: (productId: string, qty: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
}

const shopOf = (p: Product) => {
  const s = p.shop as ShopRef | string;
  return typeof s === 'object' ? { shopId: s._id, shopName: s.name } : { shopId: s, shopName: '' };
};

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      add: (p, qty = 1) =>
        set((s) => {
          const found = s.items.find((i) => i.productId === p._id);
          if (found) {
            return {
              items: s.items.map((i) =>
                i.productId === p._id ? { ...i, stock: p.stock, qty: Math.min(i.qty + qty, p.stock) } : i
              ),
            };
          }
          return {
            items: [
              ...s.items,
              {
                productId: p._id,
                ...shopOf(p),
                name: p.name,
                price: p.price,
                image: p.image,
                stock: p.stock,
                qty: Math.min(qty, p.stock),
              },
            ],
          };
        }),
      setQty: (productId, qty) =>
        set((s) => ({
          items: s.items.map((i) => (i.productId === productId ? { ...i, qty: Math.max(1, Math.min(qty, i.stock)) } : i)),
        })),
      remove: (productId) => set((s) => ({ items: s.items.filter((i) => i.productId !== productId) })),
      clear: () => set({ items: [] }),
    }),
    { name: 'cart-v2' }
  )
);

export const selectCount = (s: CartState) => s.items.reduce((n, i) => n + i.qty, 0);
export const selectTotal = (s: CartState) => s.items.reduce((n, i) => n + i.qty * i.price, 0);
