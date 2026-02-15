// types/store.ts

/**
 * 店舗情報
 */
export interface Store {
  id: string;
  name: string;
  category: string;
  location: string;
  lat?: number | null;
  lng?: number | null;
  discount?: string | null;
  image?: string | null;
  createdAt: Date;
  couponStartTime?: string | null;
  couponEndTime?: string | null;
  distance?: number;
}

/**
 * 距離情報付き店舗
 */
export interface StoreWithDistance extends Store {
  favoriteCount: number;
  distance?: number;
  activeCoupons?: number;
  hasStudentDiscount?: boolean;
  rating?: number;
  reviewCount?: number;
}

/**
 * 店舗ユーザー（店舗側アカウント）
 */
export interface StoreUser {
  id: string;
  email: string;
  storeId: string;
  createdAt: Date;
  store?: Store;
}

/**
 * 店舗登録リクエスト
 */
export interface StoreRegisterRequest {
  email: string;
  password: string;
  storeName: string;
  // 店舗アカウントの担当者名など（任意）。未指定の場合はサーバ側で null になる想定
  name?: string;
  category: string;
  location: string;
  lat?: number;
  lng?: number;
  discount?: string;
  couponStartTime?: string;
  couponEndTime?: string;
  image?: string;
}

/**
 * 店舗ログインリクエスト
 */
export interface StoreLoginRequest {
  email: string;
  password: string;
}

/**
 * 店舗認証レスポンス
 */
export interface StoreAuthResponse {
  storeUser: StoreUser;
  token: string;
}

/**
 * 店舗更新リクエスト
 */
export interface StoreUpdateRequest {
  name?: string;
  category?: string;
  location?: string;
  lat?: number;
  lng?: number;
  discount?: string;
  image?: string;
  couponStartTime?: string;
  couponEndTime?: string;
}

/**
 * 店舗検索フィルター
 */
export interface StoreSearchFilter {
  query?: string;
  category?: string;
  latitude?: number;
  longitude?: number;
  radiusKm?: number;
}

/**
 * 店舗一覧レスポンス
 */
export interface StoreListResponse {
  stores: StoreWithDistance[];
  total: number;
}

/**
 * 店舗統計情報
 */
export interface StoreStats {
  totalViews: number;
  totalCouponUsed: number;
  totalFavorites: number;
  activeCoupons: number;
}

/**
 * 店舗広告
 */
export interface StoreAdvertisement {
  id: number;
  storeId: string;
  title: string;
  description?: string | null;
  imageUrl?: string | null;
  startDate: Date;
  endDate: Date;
  isActive: boolean;
  createdAt: Date;
}
