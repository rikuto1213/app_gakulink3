export interface Coupon {
  id: string;
  storeId: string;
  storeName: string;
  title: string;
  description: string;
  discount: string;
  termsAndConditions?: string;
  validFrom: Date;
  validUntil: Date;
  maxUses?: number;
  usedCount: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CouponUsage {
  id: string;
  couponId: string;
  userId: string;
  usedAt: Date;
  storeVerified: boolean;
}

export type CouponStatus = 'active' | 'expired' | 'used' | 'inactive';

export interface CouponWithStatus extends Coupon {
  status: CouponStatus;
}
