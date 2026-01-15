// services/coupons.ts
import apiClient from './api';
import type {
  Coupon,
  CouponWithStore,
  CouponCreateRequest,
  CouponUpdateRequest,
  CouponSearchFilter,
  CouponUseRequest,
  CouponUseResponse,
  CouponDetail,
  StudentDiscount,
} from '@/types';

/**
 * クーポンAPIサービス
 */
export const couponService = {
  /**
   * クーポン一覧取得
   */
  async getCoupons(filter?: CouponSearchFilter): Promise<CouponWithStore[]> {
    const params = new URLSearchParams();
    
    if (filter?.storeId) params.append('storeId', filter.storeId);
    if (filter?.isValid !== undefined) params.append('isValid', filter.isValid.toString());

    const response = await apiClient.get<any>(`/api/coupons?${params.toString()}`);

    if (response.success && response.data) {
      // API は { success: true, coupons: [...] } を返す
      if (Array.isArray(response.data)) return response.data as CouponWithStore[];
      if (Array.isArray(response.data?.coupons)) return response.data.coupons as CouponWithStore[];
      return [];
    }
    
    throw new Error(response.error || 'クーポン一覧の取得に失敗しました');
  },

  /**
   * クーポン詳細取得
   */
  async getCoupon(couponId: number): Promise<CouponDetail> {
    const response = await apiClient.get<CouponDetail>(`/api/coupons/${couponId}`);
    
    if (response.success && response.data) {
      return response.data;
    }
    
    throw new Error(response.error || 'クーポン情報の取得に失敗しました');
  },

  /**
   * クーポン作成
   */
  async createCoupon(data: CouponCreateRequest): Promise<Coupon> {
    const response = await apiClient.post<Coupon>('/api/coupons', data);
    
    if (response.success && response.data) {
      return response.data;
    }
    
    throw new Error(response.error || 'クーポンの作成に失敗しました');
  },

  /**
   * クーポン更新
   */
  async updateCoupon(couponId: number, data: CouponUpdateRequest): Promise<Coupon> {
    const response = await apiClient.put<Coupon>(`/api/coupons/${couponId}`, data);
    
    if (response.success && response.data) {
      return response.data;
    }
    
    throw new Error(response.error || 'クーポンの更新に失敗しました');
  },

  /**
   * クーポン削除
   */
  async deleteCoupon(couponId: number): Promise<void> {
    const response = await apiClient.delete(`/api/coupons/${couponId}`);
    
    if (!response.success) {
      throw new Error(response.error || 'クーポンの削除に失敗しました');
    }
  },

  /**
   * クーポン使用
   */
  async useCoupon(data: CouponUseRequest): Promise<CouponUseResponse> {
    const response = await apiClient.post<any>(`/api/coupons/${data.couponId}/use`, {
      userId: data.userId,
    });

    if (response.success && response.data) {
      // { success: true, message, usage } を返す
      if (typeof response.data?.success === 'boolean') {
        return {
          success: response.data.success,
          message: response.data.message || 'クーポンを使用しました',
          usedAt: response.data?.usage?.usedAt ? new Date(response.data.usage.usedAt) : new Date(),
        };
      }
    }

    throw new Error(response.error || response.data?.error || 'クーポンの使用に失敗しました');
  },

  /**
   * 店舗のクーポン一覧取得
   */
  async getStoreCoupons(storeId: string): Promise<CouponWithStore[]> {
    return this.getCoupons({ storeId });
  },

  /**
   * 有効なクーポンのみ取得
   */
  async getValidCoupons(storeId?: string): Promise<CouponWithStore[]> {
    return this.getCoupons({ storeId, isValid: true });
  },

  /**
   * 学生割引情報取得
   */
  async getStudentDiscounts(): Promise<StudentDiscount[]> {
    const response = await apiClient.get<StudentDiscount[]>('/api/student-discounts');
    
    if (response.success && response.data) {
      return response.data;
    }
    
    throw new Error(response.error || '学生割引情報の取得に失敗しました');
  },

  /**
   * ユーザーの使用済みクーポン取得
   */
  async getUserUsedCoupons(userId: string): Promise<CouponWithStore[]> {
    const response = await apiClient.get<CouponWithStore[]>(`/api/users/${userId}/used-coupons`);
    
    if (response.success && response.data) {
      return response.data;
    }
    
    throw new Error(response.error || '使用済みクーポンの取得に失敗しました');
  },
};