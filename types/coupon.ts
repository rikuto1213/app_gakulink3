// types/coupon.ts

/**
 * クーポン情報
 */
export interface Coupon {
  id: number;
  code: number;
  title: string;
  description?: string | null;
  createdAt: Date;
  validUntil?: Date | null;
  storeId?: string | null;
  maxUsesPerUser: number;
  maxUsesTotal?: number | null;
  totalUsedCount: number;
}

/**
 * クーポン週間ルール
 */
export interface CouponWeeklyRule {
  id: number;
  storeId?: string | null;
  couponId?: number | null;
  weekday: Weekday;
  startTime?: string | null;
  endTime?: string | null;
}

/**
 * 曜日
 */
export enum Weekday {
  MON = 'MON',
  TUE = 'TUE',
  WED = 'WED',
  THU = 'THU',
  FRI = 'FRI',
  SAT = 'SAT',
  SUN = 'SUN',
}

/**
 * クーポン特別日設定
 */
export interface CouponSpecialDate {
  id: number;
  storeId: string;
  date: Date;
  startTime?: string | null;
  endTime?: string | null;
}

/**
 * クーポン作成リクエスト
 */
export interface CouponCreateRequest {
  title: string;
  description?: string;
  validUntil?: Date;
  storeId: string;
  maxUsesPerUser?: number;
  maxUsesTotal?: number;
}

/**
 * クーポン更新リクエスト
 */
export interface CouponUpdateRequest {
  title?: string;
  description?: string;
  validUntil?: Date;
  maxUsesPerUser?: number;
  maxUsesTotal?: number;
}

/**
 * クーポン検索フィルター
 */
export interface CouponSearchFilter {
  storeId?: string;
  isActive?: boolean;
  isValid?: boolean;
  query?: string;
}

/**
 * 店舗情報付きクーポン
 */
export interface CouponWithStore extends Coupon {
  store?: {
    id: string;
    name: string;
    category: string;
    location: string;
    couponStartTime?: string | null;
    couponEndTime?: string | null;
    couponWeeklyRules?: CouponWeeklyRule[];
    couponSpecialDates?: CouponSpecialDate[];
  };
}

/**
 * クーポン使用リクエスト
 */
export interface CouponUseRequest {
  couponId: number;
  userId: string;
}

/**
 * クーポン使用レスポンス
 */
export interface CouponUseResponse {
  success: boolean;
  message: string;
  usedAt: Date;
}

/**
 * クーポン詳細
 */
export interface CouponDetail extends Coupon {
  remainingUses?: number;
  userUsedCount?: number;
  canUse: boolean;
}

/**
 * 学割情報
 */
export interface StudentDiscount {
  id: number;
  chain: string;
  discount?: string | null;
  description?: string | null;
  requirements?: string | null;
  category?: string | null;
  url?: string | null;
  logoUrl?: string | null;
  createdAt: Date;
}
