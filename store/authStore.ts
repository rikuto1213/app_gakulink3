// store/authStore.ts
import { create } from 'zustand';
import { authService } from '@/services';
import type { User, StoreUser } from '@/types';

interface AuthState {
  // ユーザー情報
  user: User | null;
  storeUser: StoreUser | null;
  userType: 'user' | 'store' | 'guest' | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;

  // アクション
  loginUser: (email: string, password: string) => Promise<void>;
  loginStore: (email: string, password: string) => Promise<void>;
  loginGuest: () => void;
  registerUser: (data: any) => Promise<void>;
  registerStore: (data: any) => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  storeUser: null,
  userType: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
  loginGuest: () => {
    set({
      user: null,
      storeUser: null,
      userType: 'guest',
      isAuthenticated: false,
      isLoading: false,
      error: null,
    });
  },

  loginUser: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authService.loginUser({ email, password });
      set({
        user: response.user,
        userType: 'user',
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (error: any) {
      set({
        error: error.message || 'ログインに失敗しました',
        isLoading: false,
      });
      throw error;
    }
  },

  loginStore: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authService.loginStore({ email, password });
      set({
        storeUser: response.storeUser,
        userType: 'store',
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (error: any) {
      set({
        error: error.message || 'ログインに失敗しました',
        isLoading: false,
      });
      throw error;
    }
  },

  registerUser: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authService.registerUser(data);
      set({
        user: response.user,
        userType: 'user',
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (error: any) {
      set({
        error: error.message || '登録に失敗しました',
        isLoading: false,
      });
      throw error;
    }
  },

  registerStore: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authService.registerStore(data);
      set({
        storeUser: response.storeUser,
        userType: 'store',
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (error: any) {
      set({
        error: error.message || '登録に失敗しました',
        isLoading: false,
      });
      throw error;
    }
  },

  logout: async () => {
    set({ isLoading: true });
    try {
      await authService.logout();
      set({
        user: null,
        storeUser: null,
        userType: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      });
    } catch (error: any) {
      set({
        error: error.message || 'ログアウトに失敗しました',
        isLoading: false,
      });
    }
  },

  checkAuth: async () => {
    set({ isLoading: true });
    try {
      const userType = await authService.getCurrentUser();
      
      if (userType) {
        // ユーザーまたは店舗の情報を取得
        const currentUser = await authService.getCurrentUser();
        const currentStore = await authService.getCurrentStore();

        if (currentUser) {
          set({
            user: currentUser.user,
            userType: 'user',
            isAuthenticated: true,
            isLoading: false,
          });
        } else if (currentStore) {
          set({
            storeUser: currentStore.storeUser,
            userType: 'store',
            isAuthenticated: true,
            isLoading: false,
          });
        } else {
          set({ isLoading: false });
        }
      } else {
        set({ isLoading: false });
      }
    } catch (error) {
      set({ isLoading: false });
    }
  },

  clearError: () => set({ error: null }),
}));