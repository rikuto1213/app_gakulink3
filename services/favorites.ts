// services/favorites.ts
import apiClient from './api';
import type { StoreWithDistance } from '@/types';

/**
 * お気に入りAPIサービス
 */
export const favoriteService = {
  /**
   * お気に入り一覧取得
   */
  async getFavorites(userId: string): Promise<StoreWithDistance[]> {
    const response = await apiClient.get<any>(`/api/favorites?userId=${userId}`);

    if (response.success && response.data) {
      const data = response.data as any;
      if (Array.isArray(data)) return data;
      if (Array.isArray(data.favorites)) return data.favorites;
    }

    throw new Error(response.error || 'お気に入りの取得に失敗しました');
  },

  /**
   * お気に入り追加
   */
  async addFavorite(userId: string, storeId: string): Promise<void> {
    const response = await apiClient.post<any>('/api/favorites', {
      userId,
      storeId,
    });

    if (response.success) {
      return;
    }

    // すでに登録済みは冪等な成功扱い（フロントの状態が遅れているケースを救済）
    if (response.error?.includes('既にお気に入り登録されています')) {
      return;
    }

    throw new Error(response.error || 'お気に入りの追加に失敗しました');
  },

  /**
   * お気に入り削除
   */
  async removeFavorite(userId: string, storeId: string): Promise<void> {
    const response = await apiClient.delete(`/api/favorites?userId=${userId}&storeId=${storeId}`);
    
    if (!response.success) {
      throw new Error(response.error || 'お気に入りの削除に失敗しました');
    }
  },

  /**
   * お気に入り状態確認
   */
  async isFavorite(userId: string, storeId: string): Promise<boolean> {
    const response = await apiClient.get<{ isFavorite: boolean }>(
      `/api/favorites/check?userId=${userId}&storeId=${storeId}`
    );
    
    if (response.success && response.data) {
      return response.data.isFavorite;
    }
    
    return false;
  },

  /**
   * お気に入りトグル（追加/削除）
   */
  async toggleFavorite(userId: string, storeId: string): Promise<boolean> {
    const isFav = await this.isFavorite(userId, storeId);
    
    if (isFav) {
      await this.removeFavorite(userId, storeId);
      return false;
    } else {
      await this.addFavorite(userId, storeId);
      return true;
    }
  },
};