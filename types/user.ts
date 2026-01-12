// types/user.ts

/**
 * ユーザー情報
 */
export interface User {
  id: string;
  gender?: string | null;
  birthDate?: string | null;
  university?: string | null;
  faculty?: string | null;
  grade?: string | null;
  city?: string | null;
  email: string;
  emailVerified: boolean;
  verifyToken?: string | null;
  verifyExpires?: Date | null;
  pushToken?: string | null;
  emailVerifiedAt?: Date | null;
  createdAt: Date;
}

/**
 * ユーザー登録リクエスト（簡易版）
 */
export interface UserRegisterRequest {
  email: string;
  password: string;
  gender?: string;
  birthDate?: string;
  university?: string;
  faculty?: string;
  grade?: string;
  city?: string;
}

/**
 * ユーザーログインリクエスト
 */
export interface UserLoginRequest {
  email: string;
  password: string;
}

/**
 * 認証レスポンス
 */
export interface AuthResponse {
  user: User;
  token: string;
}

/**
 * ユーザー更新リクエスト
 */
export interface UserUpdateRequest {
  gender?: string;
  birthDate?: string;
  university?: string;
  faculty?: string;
  grade?: string;
  city?: string;
  pushToken?: string;
}

/**
 * お気に入り
 */
export interface Favorite {
  id: number;
  userId: string;
  storeId: string;
  createdAt: Date;
}

/**
 * クーポン使用履歴
 */
export interface CouponUsed {
  id: number;
  userId: string;
  couponId: number;
  usedAt?: Date | null;
  status: CouponStatus;
  usedCount: number;
}

/**
 * クーポンステータス
 */
export enum CouponStatus {
  UNUSED = 'UNUSED',
  USED = 'USED',
}

/**
 * メール認証
 */
export interface EmailVerification {
  id: number;
  email: string;
  token: string;
  type: EmailVerificationType;
  expiresAt: Date;
  isUsed: boolean;
  usedAt?: Date | null;
  createdAt: Date;
  userId?: string | null;
  storeUserId?: string | null;
}

/**
 * メール認証タイプ
 */
export enum EmailVerificationType {
  REGISTRATION = 'REGISTRATION',
  PASSWORD_RESET = 'PASSWORD_RESET',
  EMAIL_CHANGE = 'EMAIL_CHANGE',
}