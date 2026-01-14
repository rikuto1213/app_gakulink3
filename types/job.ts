// types/job.ts

/**
 * 求人情報
 */
export interface JobPosting {
  id: number;
  storeId: string;
  title: string;
  location: string;
  phone: string;
  headcount: number;
  hourlyWage?: string | null;
  workContent?: string | null;
  notes?: string | null;
  description?: string | null;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

/**
 * 店舗求人（StoreEmploy）
 */
export interface StoreEmploy {
  id: number;
  name: string;
  category: string;
  wage: number;
  phone?: string | null;
  location: string;
  hours: string;
  tags: string[];
  imageUrl?: string | null;
}

/**
 * 求人作成リクエスト
 */
export interface JobPostingCreateRequest {
  storeId: string;
  title: string;
  location: string;
  phone: string;
  headcount: number;
  hourlyWage?: string;
  workContent?: string;
  notes?: string;
  tags?: string[];
}

/**
 * 求人更新リクエスト
 */
export interface JobPostingUpdateRequest {
  title?: string;
  location?: string;
  phone?: string;
  headcount?: number;
  hourlyWage?: string;
  workContent?: string;
  notes?: string;
  tags?: string[];
}

/**
 * 求人検索フィルター
 */
export interface JobSearchFilter {
  storeId?: string;
  category?: string;
  minWage?: number;
  maxWage?: number;
  tags?: string[];
  query?: string;
}

/**
 * 店舗情報付き求人
 */
export interface JobPostingWithStore extends JobPosting {
  store?: {
    id: string;
    name: string;
    category: string;
    location: string;
  };
}

/**
 * 求人一覧レスポンス
 */
export interface JobPostingListResponse {
  jobs: JobPostingWithStore[];
  total: number;
}
