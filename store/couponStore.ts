// store/couponStore.ts
import { create } from 'zustand';
import { couponService } from '@/services';
import type { CouponWithStore, CouponCreateRequest, CouponUpdateRequest } from '@/types';

interface CouponState {
  coupons: CouponWithStore[];
  selectedCoupon: CouponWithStore | null;
  isLoading: boolean;
  error: string | null;

  // アクション
  fetchCoupons: (storeId?: string) => Promise<void>;
  fetchCouponById: (couponId: number) => Promise<void>;
  createCoupon: (data: CouponCreateRequest) => Promise<void>;
  updateCoupon: (couponId: number, data: CouponUpdateRequest) => Promise<void>;
  deleteCoupon: (couponId: number) => Promise<void>;
  useCoupon: (couponId: number, userId: string) => Promise<void>;
  clearError: () => void;
}

export const useCouponStore = create<CouponState>((set) => ({
  coupons: [],
  selectedCoupon: null,
  isLoading: false,
  error: null,

  fetchCoupons: async (storeId) => {
    set({ isLoading: true, error: null });
    try {
      const coupons = await couponService.getCoupons(
        storeId ? { storeId } : undefined
      );
      set({ coupons, isLoading: false });
    } catch (error: any) {
      set({
        error: error.message || 'クーポンの取得に失敗しました',
        isLoading: false,
      });
    }
  },

  fetchCouponById: async (couponId) => {
    set({ isLoading: true, error: null });
    try {
      const coupon = await couponService.getCoupon(couponId);
      set({ selectedCoupon: coupon, isLoading: false });
    } catch (error: any) {
      set({
        error: error.message || 'クーポン情報の取得に失敗しました',
        isLoading: false,
      });
    }
  },

  createCoupon: async (data) => {
    set({ isLoading: true, error: null });
    try {
      await couponService.createCoupon(data);
      // 作成後、一覧を再取得
      const coupons = await couponService.getCoupons({ storeId: data.storeId });
      set({ coupons, isLoading: false });
    } catch (error: any) {
      set({
        error: error.message || 'クーポンの作成に失敗しました',
        isLoading: false,
      });
      throw error;
    }
  },

  updateCoupon: async (couponId, data) => {
    set({ isLoading: true, error: null });
    try {
      await couponService.updateCoupon(couponId, data);
      // 更新後、一覧を再取得
      const coupons = await couponService.getCoupons();
      set({ coupons, isLoading: false });
    } catch (error: any) {
      set({
        error: error.message || 'クーポンの更新に失敗しました',
        isLoading: false,
      });
      throw error;
    }
  },

  deleteCoupon: async (couponId) => {
    set({ isLoading: true, error: null });
    try {
      await couponService.deleteCoupon(couponId);
      // 削除後、一覧から削除
      set((state) => ({
        coupons: state.coupons.filter((c) => c.id !== couponId),
        isLoading: false,
      }));
    } catch (error: any) {
      set({
        error: error.message || 'クーポンの削除に失敗しました',
        isLoading: false,
      });
      throw error;
    }
  },

  useCoupon: async (couponId, userId) => {
    set({ isLoading: true, error: null });
    try {
      await couponService.useCoupon({ couponId, userId });
      set({ isLoading: false });
    } catch (error: any) {
      set({
        error: error.message || 'クーポンの使用に失敗しました',
        isLoading: false,
      });
      throw error;
    }
  },

  clearError: () => set({ error: null }),
}));