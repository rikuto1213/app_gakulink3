// types/common.ts

/**
 * API レスポンス
 */
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  statusCode?: number;
}

/**
 * ページネーション
 */
export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

/**
 * ページネーション付きレスポンス
 */
export interface PaginatedResponse<T> {
  data: T[];
  pagination: Pagination;
}

/**
 * エラーレスポンス
 */
export interface ErrorResponse {
  error: string;
  message?: string;
  statusCode: number;
}

/**
 * 座標
 */
export interface Coordinates {
  latitude: number;
  longitude: number;
}

/**
 * 住所
 */
export interface Address {
  postalCode?: string;
  prefecture: string;
  city: string;
  street?: string;
  building?: string;
}

/**
 * 日付範囲
 */
export interface DateRange {
  startDate: Date;
  endDate: Date;
}

/**
 * ソート順
 */
export type SortOrder = 'asc' | 'desc';

/**
 * ソート設定
 */
export interface SortConfig {
  field: string;
  order: SortOrder;
}

/**
 * 検索クエリ
 */
export interface SearchQuery {
  query?: string;
  filters?: Record<string, any>;
  sort?: SortConfig;
  pagination?: {
    page: number;
    limit: number;
  };
}

/**
 * ファイルアップロード
 */
export interface FileUpload {
  uri: string;
  name: string;
  type: string;
}

/**
 * 画像情報
 */
export interface ImageInfo {
  id: string;
  url: string;
  thumbnailUrl?: string;
  width?: number;
  height?: number;
  size?: number;
}

/**
 * 通知設定
 */
export interface NotificationSettings {
  pushEnabled: boolean;
  emailEnabled: boolean;
  newCouponAlert: boolean;
  favoriteStoreAlert: boolean;
}

/**
 * レビュー
 */
export interface Review {
  id: number;
  userId: string;
  storeId: string;
  rating: number;
  comment?: string;
  createdAt: Date;
}

/**
 * レビュー作成リクエスト
 */
export interface ReviewCreateRequest {
  storeId: string;
  rating: number;
  comment?: string;
}

/**
 * 統計情報
 */
export interface Stats {
  total: number;
  active: number;
  inactive: number;
}

/**
 * 基本フィルター
 */
export interface BaseFilter {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: SortOrder;
}

/**
 * バリデーションエラー
 */
export interface ValidationError {
  field: string;
  message: string;
}

/**
 * バリデーションエラーレスポンス
 */
export interface ValidationErrorResponse {
  errors: ValidationError[];
}

/**
 * アプリバージョン
 */
export interface AppVersion {
  version: string;
  buildNumber: number;
  minimumVersion: string;
  updateRequired: boolean;
}

/**
 * デバイス情報
 */
export interface DeviceInfo {
  platform: 'ios' | 'android';
  osVersion: string;
  appVersion: string;
  deviceId: string;
}

/**
 * ユーザータイプ
 */
export type UserType = 'user' | 'store';

/**
 * 認証トークン
 */
export interface AuthToken {
  token: string;
  expiresAt: Date;
}
