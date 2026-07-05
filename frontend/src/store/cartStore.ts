import { create } from 'zustand';
import { Cart } from '@/types';
import { api } from '@/lib/api';

interface CartState {
  cart: Cart | null;
  isLoading: boolean;
  itemCount: number;
  fetchCart: () => Promise<void>;
  addItem: (productId: string, quantity?: number) => Promise<void>;
  updateItem: (itemId: string, quantity: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  applyCoupon: (code: string) => Promise<void>;
  removeCoupon: () => Promise<void>;
}

const getItemCount = (cart: Cart | null) =>
  cart?.items.reduce((sum, item) => sum + item.quantity, 0) || 0;

export const useCartStore = create<CartState>((set) => ({
  cart: null,
  isLoading: false,
  itemCount: 0,

  fetchCart: async () => {
    set({ isLoading: true });
    try {
      const res = await api.get<Cart>('/cart');
      set({ cart: res.data!, itemCount: getItemCount(res.data!), isLoading: false });
    } catch {
      set({ cart: null, itemCount: 0, isLoading: false });
    }
  },

  addItem: async (productId, quantity = 1) => {
    const res = await api.post<Cart>('/cart/items', { productId, quantity });
    set({ cart: res.data!, itemCount: getItemCount(res.data!) });
  },

  updateItem: async (itemId, quantity) => {
    const res = await api.put<Cart>(`/cart/items/${itemId}`, { quantity });
    set({ cart: res.data!, itemCount: getItemCount(res.data!) });
  },

  removeItem: async (itemId) => {
    const res = await api.delete<Cart>(`/cart/items/${itemId}`);
    set({ cart: res.data!, itemCount: getItemCount(res.data!) });
  },

  clearCart: async () => {
    const res = await api.delete<Cart>('/cart');
    set({ cart: res.data!, itemCount: 0 });
  },

  applyCoupon: async (code) => {
    const res = await api.post<Cart>('/cart/coupon', { code });
    set({ cart: res.data! });
  },

  removeCoupon: async () => {
    const res = await api.delete<Cart>('/cart/coupon');
    set({ cart: res.data! });
  },
}));
