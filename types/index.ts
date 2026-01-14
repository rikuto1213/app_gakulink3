// types/index.ts

/**
 * 全ての型定義をエクスポート
 */

// User types
export type {
  User,
  UserRegisterRequest,
  UserLoginRequest,
  AuthResponse,
  UserUpdateRequest,
  Favorite,
  CouponUsed,
  EmailVerification,
} from './user';

export { CouponStatus, EmailVerificationType } from './user';

// Store types
export type {
  Store,
  StoreUser,
  StoreRegisterRequest,
  StoreLoginRequest,
  StoreAuthResponse,
  StoreUpdateRequest,
  StoreSearchFilter,
  StoreListResponse,
  StoreWithDistance,
  StoreStats,
  StoreAdvertisement,
} from './store';

// Coupon types
export type {
  Coupon,
  CouponWeeklyRule,
  CouponSpecialDate,
  CouponCreateRequest,
  CouponUpdateRequest,
  CouponSearchFilter,
  CouponWithStore,
  CouponUseRequest,
  CouponUseResponse,
  CouponDetail,
  StudentDiscount,
} from './coupon';

export { Weekday } from './coupon';

// Job types
export type {
  JobPosting,
  StoreEmploy,
  JobPostingCreateRequest,
  JobPostingUpdateRequest,
  JobSearchFilter,
  JobPostingWithStore,
  JobPostingListResponse,
} from './job';

// Common types
export type {
  ApiResponse,
  Pagination,
  PaginatedResponse,
  ErrorResponse,
  Coordinates,
  Address,
  DateRange,
  SortOrder,
  SortConfig,
  SearchQuery,
  FileUpload,
  ImageInfo,
  NotificationSettings,
  Review,
  ReviewCreateRequest,
  Stats,
  BaseFilter,
  ValidationError,
  ValidationErrorResponse,
  AppVersion,
  DeviceInfo,
  UserType,
  AuthToken,
} from './common';