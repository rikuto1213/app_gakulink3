// store/storeStore.ts
import { create } from 'zustand';
import { storeService } from '@/services';
import type { StoreWithDistance, StoreSearchFilter } from '@/types';

interface StoreState {
  stores: StoreWithDistance[];
  selectedStore: StoreWithDistance | null;
  isLoading: boolean;
  error: string | null;

  // フィルター状態
  searchQuery: string;
  selectedCategory: string;
  showStudentOnly: boolean;

  // アクション
  fetchStores: (filter?: StoreSearchFilter) => Promise<void>;
  fetchStoreById: (storeId: string) => Promise<void>;
  searchStores: (query: string) => Promise<void>;
  filterByCategory: (category: string) => Promise<void>;
  toggleStudentFilter: () => void;
  setSearchQuery: (query: string) => void;
  setSelectedCategory: (category: string) => void;
  clearFilters: () => void;
  clearError: () => void;
}

export const useStoreStore = create<StoreState>((set, get) => ({
  stores: [],
  selectedStore: null,
  isLoading: false,
  error: null,
  searchQuery: '',
  selectedCategory: 'すべて',
  showStudentOnly: false,

  fetchStores: async (filter) => {
    set({ isLoading: true, error: null });
    try {
      const stores = await storeService.getStores(filter);
      set({ stores, isLoading: false });
    } catch (error: any) {
      set({
        error: error.message || '店舗の取得に失敗しました',
        isLoading: false,
      });
    }
  },

  fetchStoreById: async (storeId) => {
    set({ isLoading: true, error: null });
    try {
      const store = await storeService.getStore(storeId);
      set({ selectedStore: store as StoreWithDistance, isLoading: false });
    } catch (error: any) {
      set({
        error: error.message || '店舗情報の取得に失敗しました',
        isLoading: false,
      });
    }
  },

  searchStores: async (query) => {
    set({ searchQuery: query });
    await get().fetchStores({ query });
  },

  filterByCategory: async (category) => {
    set({ selectedCategory: category });
    const filter: StoreSearchFilter = {};
    
    if (category !== 'すべて') {
      filter.category = category;
    }
    
    if (get().searchQuery) {
      filter.query = get().searchQuery;
    }
    
    await get().fetchStores(filter);
  },

  toggleStudentFilter: () => {
    set((state) => ({ showStudentOnly: !state.showStudentOnly }));
  },

  setSearchQuery: (query) => {
    set({ searchQuery: query });
  },

  setSelectedCategory: (category) => {
    set({ selectedCategory: category });
  },

  clearFilters: () => {
    set({
      searchQuery: '',
      selectedCategory: 'すべて',
      showStudentOnly: false,
    });
  },

  clearError: () => set({ error: null }),
}));