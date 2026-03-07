// services/auth.ts
import apiClient from './api';
import type {
  UserLoginRequest,
  UserRegisterRequest,
  AuthResponse,
  StoreLoginRequest,
  StoreRegisterRequest,
  StoreAuthResponse,
} from '@/types';

/**
 * 認証APIサービス
 */
export const authService = {
  /**
   * ユーザー登録
   */
  async registerUser(data: UserRegisterRequest): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>('/api/auth/user/register', data);
    
    if (response.success && response.data) {
      await apiClient.setToken(response.data.token);
      await apiClient.setUserType('user');
      await apiClient.setLastLoginAt(Date.now());
      return response.data;
    }
    
    throw new Error(response.error || '登録に失敗しました');
  },

  /**
   * ユーザーログイン
   */
  async loginUser(data: UserLoginRequest): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>('/api/auth/user/login', data);
    
    if (response.success && response.data) {
      await apiClient.setToken(response.data.token);
      await apiClient.setUserType('user');
      await apiClient.setLastLoginAt(Date.now());
      return response.data;
    }
    
    throw new Error(response.error || 'ログインに失敗しました');
  },

  /**
   * 店舗登録
   */
  async registerStore(data: StoreRegisterRequest): Promise<StoreAuthResponse> {
    const response = await apiClient.post<StoreAuthResponse>('/api/auth/store/register', data);
    
    if (response.success && response.data) {
      await apiClient.setToken(response.data.token);
      await apiClient.setUserType('store');
      await apiClient.setLastLoginAt(Date.now());
      return response.data;
    }
    
    throw new Error(response.error || '登録に失敗しました');
  },

  /**
   * 店舗ログイン
   */
  async loginStore(data: StoreLoginRequest): Promise<StoreAuthResponse> {
    const response = await apiClient.post<StoreAuthResponse>('/api/auth/store/login', data);
    
    if (response.success && response.data) {
      await apiClient.setToken(response.data.token);
      await apiClient.setUserType('store');
      await apiClient.setLastLoginAt(Date.now());
      return response.data;
    }
    
    throw new Error(response.error || 'ログインに失敗しました');
  },

  /**
   * ログアウト
   */
  async logout(): Promise<void> {
    await apiClient.clearToken();
    // TODO: サーバー側でトークンを無効化する場合はAPIを呼ぶ
    // await apiClient.post('/api/auth/logout');
  },

  /**
   * メール認証トークン送信
   */
  async sendVerificationEmail(email: string): Promise<void> {
    const response = await apiClient.post('/api/auth/send-verification', { email });
    
    if (!response.success) {
      throw new Error(response.error || '認証メールの送信に失敗しました');
    }
  },

  /**
   * メール認証トークン確認
   */
  async verifyEmail(token: string): Promise<void> {
    const response = await apiClient.post('/api/auth/verify-email', { token });
    
    if (!response.success) {
      throw new Error(response.error || 'メール認証に失敗しました');
    }
  },

  /**
   * パスワードリセットリクエスト
   */
  async requestPasswordReset(email: string): Promise<void> {
    const response = await apiClient.post('/api/auth/password-reset/request', { email });
    
    if (!response.success) {
      throw new Error(response.error || 'パスワードリセットメールの送信に失敗しました');
    }
  },

  /**
   * パスワードリセット実行
   */
  async resetPassword(token: string, newPassword: string): Promise<void> {
    const response = await apiClient.post('/api/auth/password-reset/confirm', {
      token,
      newPassword,
    });
    
    if (!response.success) {
      throw new Error(response.error || 'パスワードのリセットに失敗しました');
    }
  },

  async requestStorePasswordReset(email: string): Promise<{ resetToken?: string; expiresAt?: string }> {
    const response = await apiClient.post<{ message?: string; resetToken?: string; expiresAt?: string }>(
      '/api/auth/store/password-reset/request',
      { email }
    );

    if (!response.success) {
      throw new Error(response.error || 'パスワードリセットの受付に失敗しました');
    }

    return {
      resetToken: response.data?.resetToken,
      expiresAt: response.data?.expiresAt,
    };
  },

  async resetStorePassword(token: string, newPassword: string): Promise<void> {
    const response = await apiClient.post('/api/auth/store/password-reset/confirm', {
      token,
      newPassword,
    });

    if (!response.success) {
      throw new Error(response.error || 'パスワードのリセットに失敗しました');
    }
  },

  /**
   * 現在のユーザー情報取得
   */
  async getCurrentUser(): Promise<AuthResponse | null> {
    const response = await apiClient.get<AuthResponse>('/api/auth/me');
    
    if (response.success && response.data) {
      return response.data;
    }
    
    return null;
  },

  /**
   * 現在の店舗情報取得
   */
  async getCurrentStore(): Promise<StoreAuthResponse | null> {
    const response = await apiClient.get<StoreAuthResponse>('/api/auth/store/me');
    
    if (response.success && response.data) {
      return response.data;
    }
    
    return null;
  },

  /**
   * ユーザーアカウント削除（本人のみ）
   */
  async deleteUserAccount(userId: string): Promise<void> {
    if (!userId) {
      throw new Error('ユーザーIDが必要です');
    }

    const response = await apiClient.delete<{ success: boolean; message?: string }>(
      `/api/users/${userId}`
    );

    if (!response.success) {
      throw new Error(response.error || 'アカウント削除に失敗しました');
    }
  },

  /**
   * 保存済みトークン取得
   */
  async getStoredToken(): Promise<string | null> {
    return apiClient.getStoredToken();
  },

  /**
   * 保存済みユーザー種別取得
   */
  async getStoredUserType(): Promise<'user' | 'store' | null> {
    return apiClient.getUserType();
  },

  /**
   * 保存済みの最終ログイン日時(ms)を取得
   */
  async getStoredLastLoginAt(): Promise<number | null> {
    return apiClient.getLastLoginAt();
  },
};
