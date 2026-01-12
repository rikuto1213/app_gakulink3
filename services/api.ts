// services/api.ts
import axios, { AxiosInstance, AxiosRequestConfig, AxiosError } from 'axios';
import * as SecureStore from 'expo-secure-store';
import type { ApiResponse, ErrorResponse } from '@/types';

// 環境変数からAPIのベースURLを取得
const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';

/**
 * APIクライアントクラス
 */
class ApiClient {
  private client: AxiosInstance;
  private token: string | null = null;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // リクエストインターセプター
    this.client.interceptors.request.use(
      async (config) => {
        // トークンがあればヘッダーに追加
        if (!this.token) {
          this.token = await this.getToken();
        }
        
        if (this.token) {
          config.headers.Authorization = `Bearer ${this.token}`;
        }

        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // レスポンスインターセプター
    this.client.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        // 401エラー（未認証）の場合、トークンをクリア
        if (error.response?.status === 401) {
          await this.clearToken();
          this.token = null;
          // TODO: ログイン画面にリダイレクト
        }

        return Promise.reject(this.handleError(error));
      }
    );
  }

  /**
   * トークンを取得
   */
  private async getToken(): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync('authToken');
    } catch (error) {
      console.error('Failed to get token:', error);
      return null;
    }
  }

  /**
   * トークンを保存
   */
  async setToken(token: string): Promise<void> {
    try {
      await SecureStore.setItemAsync('authToken', token);
      this.token = token;
    } catch (error) {
      console.error('Failed to save token:', error);
    }
  }

  /**
   * トークンをクリア
   */
  async clearToken(): Promise<void> {
    try {
      await SecureStore.deleteItemAsync('authToken');
      this.token = null;
    } catch (error) {
      console.error('Failed to clear token:', error);
    }
  }

  /**
   * ユーザータイプを保存
   */
  async setUserType(userType: 'user' | 'store'): Promise<void> {
    try {
      await SecureStore.setItemAsync('userType', userType);
    } catch (error) {
      console.error('Failed to save userType:', error);
    }
  }

  /**
   * ユーザータイプを取得
   */
  async getUserType(): Promise<'user' | 'store' | null> {
    try {
      return (await SecureStore.getItemAsync('userType')) as 'user' | 'store' | null;
    } catch (error) {
      console.error('Failed to get userType:', error);
      return null;
    }
  }

  /**
   * エラーハンドリング
   */
  private handleError(error: AxiosError): ErrorResponse {
    if (error.response) {
      // サーバーからのエラーレスポンス
      const data = error.response.data as any;
      return {
        error: data.error || 'Server Error',
        message: data.message || 'An error occurred',
        statusCode: error.response.status,
      };
    } else if (error.request) {
      // リクエストは送信されたがレスポンスがない
      return {
        error: 'Network Error',
        message: 'ネットワークエラーが発生しました',
        statusCode: 0,
      };
    } else {
      // リクエスト設定中のエラー
      return {
        error: 'Request Error',
        message: error.message || 'リクエストエラーが発生しました',
        statusCode: 0,
      };
    }
  }

  /**
   * GETリクエスト
   */
  async get<T>(url: string, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    try {
      const response = await this.client.get<T>(url, config);
      return {
        success: true,
        data: response.data,
      };
    } catch (error) {
      const errorResponse = this.handleError(error as AxiosError);
      return {
        success: false,
        error: errorResponse.message,
      };
    }
  }

  /**
   * POSTリクエスト
   */
  async post<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    try {
      const response = await this.client.post<T>(url, data, config);
      return {
        success: true,
        data: response.data,
      };
    } catch (error) {
      const errorResponse = this.handleError(error as AxiosError);
      return {
        success: false,
        error: errorResponse.message,
      };
    }
  }

  /**
   * PUTリクエスト
   */
  async put<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    try {
      const response = await this.client.put<T>(url, data, config);
      return {
        success: true,
        data: response.data,
      };
    } catch (error) {
      const errorResponse = this.handleError(error as AxiosError);
      return {
        success: false,
        error: errorResponse.message,
      };
    }
  }

  /**
   * DELETEリクエスト
   */
  async delete<T>(url: string, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    try {
      const response = await this.client.delete<T>(url, config);
      return {
        success: true,
        data: response.data,
      };
    } catch (error) {
      const errorResponse = this.handleError(error as AxiosError);
      return {
        success: false,
        error: errorResponse.message,
      };
    }
  }
}

// シングルトンインスタンス
const apiClient = new ApiClient();

export default apiClient;