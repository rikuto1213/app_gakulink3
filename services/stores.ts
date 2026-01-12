// services/stores.ts
import apiClient from './api';
import type {
  Store,
  StoreListResponse,
  StoreSearchFilter,
  StoreUpdateRequest,
  StoreStats,
  StoreWithDistance,
} from '@/types';

/**
 * 店舗APIサービス
 */
export const storeService = {
  /**
   * 店舗一覧取得
   */
  async getStores(filter?: StoreSearchFilter): Promise<StoreWithDistance[]> {
    const params = new URLSearchParams();
    
    if (filter?.query) params.append('q', filter.query);
    if (filter?.category) params.append('category', filter.category);
    if (filter?.latitude) params.append('lat', filter.latitude.toString());
    if (filter?.longitude) params.append('lng', filter.longitude.toString());
    if (filter?.radiusKm) params.append('radius', filter.radiusKm.toString());

    const response = await apiClient.get<StoreListResponse>(
      `/api/stores?${params.toString()}`
    );
    
    if (response.success && response.data) {
      return response.data.stores;
    }
    
    throw new Error(response.error || '店舗一覧の取得に失敗しました');
  },

  /**
   * 店舗詳細取得
   */
  async getStore(storeId: string): Promise<Store> {
    const response = await apiClient.get<Store>(`/api/stores/${storeId}`);
    
    if (response.success && response.data) {
      return response.data;
    }
    
    throw new Error(response.error || '店舗情報の取得に失敗しました');
  },

  /**
   * 店舗情報更新
   */
  async updateStore(storeId: string, data: StoreUpdateRequest): Promise<Store> {
    const response = await apiClient.put<Store>(`/api/stores/${storeId}`, data);
    
    if (response.success && response.data) {
      return response.data;
    }
    
    throw new Error(response.error || '店舗情報の更新に失敗しました');
  },

  /**
   * 店舗統計情報取得
   */
  async getStoreStats(storeId: string): Promise<StoreStats> {
    const response = await apiClient.get<StoreStats>(`/api/stores/${storeId}/stats`);
    
    if (response.success && response.data) {
      return response.data;
    }
    
    throw new Error(response.error || '統計情報の取得に失敗しました');
  },

  /**
   * 近くの店舗を取得
   */
  async getNearbyStores(
    latitude: number,
    longitude: number,
    radiusKm: number = 5
  ): Promise<StoreWithDistance[]> {
    return this.getStores({ latitude, longitude, radiusKm });
  },

  /**
   * カテゴリ別店舗取得
   */
  async getStoresByCategory(category: string): Promise<StoreWithDistance[]> {
    return this.getStores({ category });
  },

  /**
   * 店舗検索
   */
  async searchStores(query: string): Promise<StoreWithDistance[]> {
    return this.getStores({ query });
  },
};