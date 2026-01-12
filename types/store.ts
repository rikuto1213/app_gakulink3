export interface Store {
  id: string;
  name: string;
  description?: string;
  address: string;
  latitude: number;
  longitude: number;
  phoneNumber: string;
  email: string;
  imageUrl?: string;
  openingHours?: OpeningHours;
  category: StoreCategory;
  activeCoupons: number;
  isFavorite?: boolean;
  distance?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface OpeningHours {
  monday?: TimeRange;
  tuesday?: TimeRange;
  wednesday?: TimeRange;
  thursday?: TimeRange;
  friday?: TimeRange;
  saturday?: TimeRange;
  sunday?: TimeRange;
}

export interface TimeRange {
  open: string;
  close: string;
  isClosed?: boolean;
}

export type StoreCategory = 
  | 'restaurant'
  | 'cafe'
  | 'retail'
  | 'entertainment'
  | 'beauty'
  | 'other';

export interface StoreProfile extends Store {
  ownerId: string;
  totalCouponsIssued: number;
  totalCouponsUsed: number;
  favoriteCount: number;
}
