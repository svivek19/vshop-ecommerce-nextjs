import { create } from 'zustand';

export interface CompareItem {
  id: string;
  name: string;
  slug: string;
  price: number;
  discountPercentage: number;
  image: string;
  stock: number;
  rating: number;
  description: string;
  tags: string[];
  categoryName?: string;
}

interface CompareStore {
  items: CompareItem[];
  addItem: (product: any) => boolean; // returns true if added successfully
  removeItem: (id: string) => void;
  hasItem: (id: string) => boolean;
  clearCompare: () => void;
}

export const useCompareStore = create<CompareStore>((set, get) => ({
  items: [],
  addItem: (product) => {
    const items = get().items;
    if (items.length >= 3) {
      return false; // Limit reached
    }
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
            rating: product.rating,
            description: product.description,
            tags: product.tags || [],
          },
        ],
      });
      return true;
    }
    return false;
  },
  removeItem: (id) => set({ items: get().items.filter((item) => item.id !== id) }),
  hasItem: (id) => get().items.some((item) => item.id === id),
  clearCompare: () => set({ items: [] }),
}));
