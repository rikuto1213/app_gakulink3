export interface User {
  id: string;
  email: string;
  name: string;
  studentId?: string;
  university?: string;
  phoneNumber?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserProfile extends User {
  favoriteStores: string[];
  usedCoupons: string[];
}
