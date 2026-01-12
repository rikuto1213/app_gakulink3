import { create } from 'zustand';
import * as authService from '@/services/auth';

export type UserType = 'user' | 'store';

interface AuthState {
  isAuthenticated: boolean;
  user: authService.AuthUser | null;
  userType: UserType | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string, userType: UserType) => Promise<void>;
  register: (email: string, password: string, userType: UserType, additionalData?: Record<string, any>) => Promise<void>;
  logout: () => Promise<void>;
  setUser: (user: authService.AuthUser | null) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  isAuthenticated: false,
  user: null,
  userType: null,
  token: null,
  isLoading: true,

  login: async (email: string, password: string, userType: UserType) => {
    try {
      const user = await authService.login(email, password, userType);
      set({
        isAuthenticated: true,
        user,
        userType,
        isLoading: false,
      });
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  },

  register: async (email: string, password: string, userType: UserType, additionalData?: Record<string, any>) => {
    try {
      const user = await authService.register(email, password, userType, additionalData);
      set({
        isAuthenticated: true,
        user,
        userType,
        isLoading: false,
      });
    } catch (error) {
      console.error('Register error:', error);
      throw error;
    }
  },

  logout: async () => {
    try {
      await authService.logout();
      set({
        isAuthenticated: false,
        user: null,
        userType: null,
        token: null,
        isLoading: false,
      });
    } catch (error) {
      console.error('Logout error:', error);
      throw error;
    }
  },

  setUser: (user: authService.AuthUser | null) => {
    set({
      isAuthenticated: !!user,
      user,
      userType: user?.userType || null,
      isLoading: false,
    });
  },
}));

// 認証状態の監視を初期化
authService.onAuthStateChanged((user) => {
  useAuthStore.getState().setUser(user);
});
