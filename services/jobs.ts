// services/jobs.ts
import apiClient from './api';
import type {
  JobPosting,
  JobPostingWithStore,
  JobPostingCreateRequest,
  JobPostingUpdateRequest,
  JobSearchFilter,
  JobPostingListResponse,
} from '@/types';

/**
 * 求人APIサービス
 */
export const jobService = {
  /**
   * 求人一覧取得
   */
  async getJobs(filter?: JobSearchFilter): Promise<JobPostingWithStore[]> {
    const params = new URLSearchParams();
    
    if (filter?.query) params.append('q', filter.query);
    if (filter?.storeId) params.append('storeId', filter.storeId);
    if (filter?.category) params.append('category', filter.category);
    if (filter?.tags && filter.tags.length > 0) {
      filter.tags.forEach(tag => params.append('tags', tag));
    }

    const response = await apiClient.get<JobPostingListResponse>(
      `/api/jobs?${params.toString()}`
    );
    
    if (response.success && response.data) {
      return response.data.jobs;
    }
    
    throw new Error(response.error || '求人一覧の取得に失敗しました');
  },

  /**
   * 求人詳細取得
   */
  async getJob(jobId: number): Promise<JobPostingWithStore> {
    const response = await apiClient.get<JobPostingWithStore>(`/api/jobs/${jobId}`);
    
    if (response.success && response.data) {
      return response.data;
    }
    
    throw new Error(response.error || '求人情報の取得に失敗しました');
  },

  /**
   * 求人作成
   */
  async createJob(data: JobPostingCreateRequest): Promise<JobPosting> {
    const response = await apiClient.post<JobPosting>('/api/jobs', data);
    
    if (response.success && response.data) {
      return response.data;
    }
    
    throw new Error(response.error || '求人の作成に失敗しました');
  },

  /**
   * 求人更新
   */
  async updateJob(jobId: number, data: JobPostingUpdateRequest): Promise<JobPosting> {
    const response = await apiClient.put<JobPosting>(`/api/jobs/${jobId}`, data);
    
    if (response.success && response.data) {
      return response.data;
    }
    
    throw new Error(response.error || '求人の更新に失敗しました');
  },

  /**
   * 求人削除
   */
  async deleteJob(jobId: number): Promise<void> {
    const response = await apiClient.delete(`/api/jobs/${jobId}`);
    
    if (!response.success) {
      throw new Error(response.error || '求人の削除に失敗しました');
    }
  },

  /**
   * 店舗の求人一覧取得
   */
  async getStoreJobs(storeId: string): Promise<JobPostingWithStore[]> {
    return this.getJobs({ storeId });
  },

  /**
   * 求人検索
   */
  async searchJobs(query: string): Promise<JobPostingWithStore[]> {
    return this.getJobs({ query });
  },

  /**
   * カテゴリ別求人取得
   */
  async getJobsByCategory(category: string): Promise<JobPostingWithStore[]> {
    return this.getJobs({ category });
  },

  /**
   * タグ別求人取得
   */
  async getJobsByTags(tags: string[]): Promise<JobPostingWithStore[]> {
    return this.getJobs({ tags });
  },
};