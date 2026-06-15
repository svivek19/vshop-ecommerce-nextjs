import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface WishlistItem {
  id: string;
  name: string;
  slug: string;
  price: number;
  discountPercentage: number;
  image: string;
  stock: number;
}

interface WishlistStore {
  items: WishlistItem[];
  addItem: (product: any) => void;
  removeItem: (id: string) => void;
  hasItem: (id: string) => boolean;
  clearWishlist: () => void;
}

export const useWishlistStore = create<WishlistStore>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (product) => {
        const items = get().items;
        const exists = items.some((item) => item.id === product.id);
        if (!exists) {
          set({
            items: [
              ...items,
              {
                id: product.id,
                name: product.name,
                slug: product.slug,
                price: product.price,
                discountPercentage: product.discountPercentage || 0,
                image: product.images?.[0] || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800',
                stock: product.stock,
              },
            ],
          });
        }
      },

      removeItem: (id) => {
        set({ items: get().items.filter((item) => item.id !== id) });
      },

      hasItem: (id) => {
        return get().items.some((item) => item.id === id);
      },

      clearWishlist: () => set({ items: [] }),
    }),
    {
      name: 'aura-wishlist-storage',
    }
  )
);
