import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartItem {
  id: string;
  name: string;
  slug: string;
  price: number;
  discountPercentage: number;
  image: string;
  quantity: number;
  stock: number;
}

interface CartStore {
  items: CartItem[];
  coupon: { code: string; type: 'percentage' | 'fixed'; value: number; id?: string } | null;
  addItem: (product: any, quantity?: number) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  applyCoupon: (coupon: { code: string; type: 'percentage' | 'fixed'; value: number; id?: string } | null) => void;
  getTotals: () => { subtotal: number; discount: number; total: number; count: number };
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      coupon: null,

      addItem: (product, quantity = 1) => {
        const items = get().items;
        const existingItem = items.find((item) => item.id === product.id);

        let newItems;
        if (existingItem) {
          const newQty = Math.min(product.stock, existingItem.quantity + quantity);
          newItems = items.map((item) =>
            item.id === product.id ? { ...item, quantity: newQty } : item
          );
        } else {
          newItems = [
            ...items,
            {
              id: product.id,
              name: product.name,
              slug: product.slug,
              price: product.price,
              discountPercentage: product.discountPercentage || 0,
              image: product.images?.[0] || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800',
              quantity: Math.min(product.stock, quantity),
              stock: product.stock,
            },
          ];
        }
        set({ items: newItems });
      },

      removeItem: (id) => {
        set({ items: get().items.filter((item) => item.id !== id) });
      },

      updateQuantity: (id, quantity) => {
        const items = get().items;
        const newItems = items.map((item) => {
          if (item.id === id) {
            const qty = Math.min(item.stock, Math.max(1, quantity));
            return { ...item, quantity: qty };
          }
          return item;
        });
        set({ items: newItems });
      },

      clearCart: () => set({ items: [], coupon: null }),

      applyCoupon: (coupon) => set({ coupon }),

      getTotals: () => {
        const items = get().items;
        const coupon = get().coupon;

        const subtotal = items.reduce((sum, item) => {
          const actualPrice = item.price * (1 - item.discountPercentage / 100);
          return sum + actualPrice * item.quantity;
        }, 0);

        let discount = 0;
        if (coupon) {
          if (coupon.type === 'percentage') {
            discount = subtotal * (coupon.value / 100);
          } else {
            discount = coupon.value;
          }
        }

        const count = items.reduce((sum, item) => sum + item.quantity, 0);
        const total = Math.max(0, subtotal - discount);

        return { subtotal, discount, total, count };
      },
    }),
    {
      name: 'aura-cart-storage',
    }
  )
);
