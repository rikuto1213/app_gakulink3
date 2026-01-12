// store/favoriteStore.ts
import { create } from 'zustand';
import { favoriteService } from '@/services';
import type { StoreWithDistance } from '@/types';

interface FavoriteState {
  favorites: StoreWithDistance[];
  favoriteStoreIds: Set<string>;
  isLoading: boolean;
  error: string | null;

  // アクション
  fetchFavorites: (userId: string) => Promise<void>;
  addFavorite: (userId: string, storeId: string) => Promise<void>;
  removeFavorite: (userId: string, storeId: string) => Promise<void>;
  toggleFavorite: (userId: string, storeId: string) => Promise<void>;
  isFavorite: (storeId: string) => boolean;
  clearError: () => void;
}

export const useFavoriteStore = create<FavoriteState>((set, get) => ({
  favorites: [],
  favoriteStoreIds: new Set(),
  isLoading: false,
  error: null,

  fetchFavorites: async (userId) => {
    set({ isLoading: true, error: null });
    try {
      const favorites = await favoriteService.getFavorites(userId);
      const favoriteStoreIds = new Set(favorites.map((f) => f.id));
      set({ favorites, favoriteStoreIds, isLoading: false });
    } catch (error: any) {
      set({
        error: error.message || 'お気に入りの取得に失敗しました',
        isLoading: false,
      });
    }
  },

  addFavorite: async (userId, storeId) => {
    set({ isLoading: true, error: null });
    try {
      await favoriteService.addFavorite(userId, storeId);
      // お気に入りを再取得
      await get().fetchFavorites(userId);
    } catch (error: any) {
      set({
        error: error.message || 'お気に入りの追加に失敗しました',
        isLoading: false,
      });
      throw error;
    }
  },

  removeFavorite: async (userId, storeId) => {
    set({ isLoading: true, error: null });
    try {
      await favoriteService.removeFavorite(userId, storeId);
      // お気に入りから削除
      set((state) => ({
        favorites: state.favorites.filter((f) => f.id !== storeId),
        favoriteStoreIds: new Set(
          Array.from(state.favoriteStoreIds).filter((id) => id !== storeId)
        ),
        isLoading: false,
      }));
    } catch (error: any) {
      set({
        error: error.message || 'お気に入りの削除に失敗しました',
        isLoading: false,
      });
      throw error;
    }
  },

  toggleFavorite: async (userId, storeId) => {
    const isFav = get().isFavorite(storeId);
    
    if (isFav) {
      await get().removeFavorite(userId, storeId);
    } else {
      await get().addFavorite(userId, storeId);
    }
  },

  isFavorite: (storeId) => {
    return get().favoriteStoreIds.has(storeId);
  },

  clearError: () => set({ error: null }),
}));