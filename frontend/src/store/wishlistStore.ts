import { create } from 'zustand';
import { Product } from '@/types';
import { api } from '@/lib/api';

interface WishlistState {
  items: Product[];
  isLoading: boolean;
  fetchWishlist: () => Promise<void>;
  toggle: (productId: string) => Promise<boolean>;
  isInWishlist: (productId: string) => boolean;
}

export const useWishlistStore = create<WishlistState>((set, get) => ({
  items: [],
  isLoading: false,

  fetchWishlist: async () => {
    set({ isLoading: true });
    try {
      const res = await api.get<Product[]>('/reviews/wishlist');
      set({ items: res.data || [], isLoading: false });
    } catch {
      set({ items: [], isLoading: false });
    }
  },

  toggle: async (productId) => {
    const res = await api.post<Product[]>('/reviews/wishlist', { productId });
    const items = res.data || [];
    set({ items });
    return items.some((p) => p._id === productId);
  },

  isInWishlist: (productId) => get().items.some((p) => p._id === productId),
}));
