// services/index.ts

/**
 * 全てのAPIサービスをエクスポート
 */

export { default as apiClient } from './api';
export { authService } from './auth';
export { storeService } from './stores';
export { couponService } from './coupons';
export { jobService } from './jobs';
export { favoriteService } from './favorites';

/**
 * 使用例:
 * 
 * import { authService, storeService, couponService } from '@/services';
 * 
 * // ユーザー登録
 * const result = await authService.registerUser({
 *   email: 'user@example.com',
 *   password: 'password123'
 * });
 * 
 * // 店舗一覧取得
 * const stores = await storeService.getStores();
 * 
 * // クーポン使用
 * await couponService.useCoupon({
 *   couponId: 1,
 *   userId: 'user123'
 * });
 */