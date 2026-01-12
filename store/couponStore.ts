import { create } from 'zustand';
import type { Coupon } from '@/types/coupon';

interface CouponState {
  coupons: Coupon[];
  favoriteCoupons: Set<string>;
  setCoupons: (coupons: Coupon[]) => void;
  addCoupon: (coupon: Coupon) => void;
  updateCoupon: (id: string, coupon: Partial<Coupon>) => void;
  deleteCoupon: (id: string) => void;
  toggleFavorite: (couponId: string) => void;
  isFavorite: (couponId: string) => boolean;
}

export const useCouponStore = create<CouponState>((set, get) => ({
  coupons: [],
  favoriteCoupons: new Set(),

  setCoupons: (coupons) => set({ coupons }),

  addCoupon: (coupon) =>
    set((state) => ({
      coupons: [...state.coupons, coupon],
    })),

  updateCoupon: (id, updatedCoupon) =>
    set((state) => ({
      coupons: state.coupons.map((coupon) =>
        coupon.id === id ? { ...coupon, ...updatedCoupon } : coupon
      ),
    })),

  deleteCoupon: (id) =>
    set((state) => ({
      coupons: state.coupons.filter((coupon) => coupon.id !== id),
    })),

  toggleFavorite: (couponId) =>
    set((state) => {
      const newFavorites = new Set(state.favoriteCoupons);
      if (newFavorites.has(couponId)) {
        newFavorites.delete(couponId);
      } else {
        newFavorites.add(couponId);
      }
      return { favoriteCoupons: newFavorites };
    }),

  isFavorite: (couponId) => get().favoriteCoupons.has(couponId),
}));
