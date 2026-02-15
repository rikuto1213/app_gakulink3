// services/api.ts
import axios, { AxiosInstance, AxiosRequestConfig, AxiosError } from 'axios';
import * as SecureStore from 'expo-secure-store';
import type { ApiResponse, ErrorResponse } from '@/types';

// 環境変数からAPIのベースURLを取得
const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'https://gakulink-backend.vercel.app';

console.log('🌐 API Base URL:', API_BASE_URL);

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

    console.log('✅ API Client initialized with base URL:', API_BASE_URL);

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

        // ここで独自エラー型に変換すると、呼び出し側のcatchでAxiosErrorとして扱えず
        // config等が欠落して二重ログが出るため、そのまま投げる
        return Promise.reject(error);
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
   * 保存済みトークンを取得
   */
  async getStoredToken(): Promise<string | null> {
    return this.getToken();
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
      // userType も同時にクリアして、ログアウト後に種別が残らないようにする
      await SecureStore.deleteItemAsync('userType');
      await SecureStore.deleteItemAsync('lastLoginAt');
      this.token = null;
    } catch (error) {
      console.error('Failed to clear token:', error);
    }
  }

  /**
   * 最終ログイン日時(ms)を保存
   */
  async setLastLoginAt(timestampMs: number): Promise<void> {
    try {
      await SecureStore.setItemAsync('lastLoginAt', String(timestampMs));
    } catch (error) {
      console.error('Failed to save lastLoginAt:', error);
    }
  }

  /**
   * 最終ログイン日時(ms)を取得
   */
  async getLastLoginAt(): Promise<number | null> {
    try {
      const raw = await SecureStore.getItemAsync('lastLoginAt');
      if (!raw) {
        return null;
      }
      const parsed = Number(raw);
      return Number.isFinite(parsed) ? parsed : null;
    } catch (error) {
      console.error('Failed to get lastLoginAt:', error);
      return null;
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
  private handleError(error: unknown): ErrorResponse {
    // 既にErrorResponseが投げられているケース（念のため）
    const maybeErrorResponse = error as Partial<ErrorResponse> | null;
    if (
      maybeErrorResponse &&
      typeof maybeErrorResponse === 'object' &&
      typeof maybeErrorResponse.error === 'string' &&
      typeof maybeErrorResponse.statusCode === 'number'
    ) {
      return {
        error: maybeErrorResponse.error,
        message: maybeErrorResponse.message,
        statusCode: maybeErrorResponse.statusCode,
      };
    }

    const axiosError = error as AxiosError;

    // NOTE:
    // Expo/React Native の console.error はスタックトレース付きで出力されやすく、
    // さらに Next.js の 404 HTML など巨大なレスポンスを丸ごと吐きがち。
    // ここでは「変換処理」に徹して、ログは必要最小限に留める。
    const status = axiosError?.response?.status;
    const shouldLog = __DEV__ && (status === undefined || status >= 500);
    if (shouldLog) {
      const responseData = axiosError?.response?.data as unknown;
      const dataSummary =
        typeof responseData === 'string'
          ? `${responseData.slice(0, 120)}${responseData.length > 120 ? '…(truncated)' : ''}`
          : typeof responseData === 'object' && responseData !== null
            ? {
                error: (responseData as any)?.error,
                message: (responseData as any)?.message,
              }
            : responseData;

      console.log('⚠️ API Debug (5xx/unknown):', {
        message: axiosError?.message,
        url: axiosError?.config?.url,
        method: axiosError?.config?.method,
        baseURL: axiosError?.config?.baseURL,
        status,
        dataSummary,
      });
    }

    if (axiosError?.response) {
      const data = axiosError.response.data as any;
      const serverError = typeof data?.error === 'string' ? data.error : 'Server Error';
      let serverMessage =
        typeof data?.message === 'string'
          ? data.message
          : typeof data?.error === 'string'
            ? data.error
            : 'An error occurred';

      const missingFieldsRaw = (data as any)?.missingFields;
      const missingFields = Array.isArray(missingFieldsRaw)
        ? missingFieldsRaw.filter((v: unknown) => typeof v === 'string')
        : [];

      if (missingFields.length > 0) {
        serverMessage = `${serverMessage}\n不足項目: ${missingFields.join(', ')}`;
      }

      return {
        error: serverError,
        message: serverMessage,
        statusCode: axiosError.response.status,
      };
    }

    if ((axiosError as any)?.request) {
      if (__DEV__) {
        console.log('⚠️ Network Error - No response received');
      }
      return {
        error: 'Network Error',
        message: `ネットワークエラー: ${API_BASE_URL} に接続できません`,
        statusCode: 0,
      };
    }

    return {
      error: 'Request Error',
      message: axiosError?.message || 'リクエストエラーが発生しました',
      statusCode: 0,
    };
  }

  /**
   * GETリクエスト
   */
  async get<T>(url: string, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    try {
      console.log(`🌐 GET Request: ${API_BASE_URL}${url}`);
      const response = await this.client.get<T>(url, config);
      console.log(`✅ GET Success: ${url}`);
      return {
        success: true,
        data: response.data,
        statusCode: response.status,
      };
    } catch (error) {
      const errorResponse = this.handleError(error);
      console.log(`❌ GET Failed: ${url}`, {
        statusCode: errorResponse.statusCode,
        message: errorResponse.message,
      });
      return {
        success: false,
        error: errorResponse.message,
        statusCode: errorResponse.statusCode,
      };
    }
  }

  /**
   * POSTリクエスト
   */
  async post<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    try {
      console.log(`🌐 POST Request: ${API_BASE_URL}${url}`);
      const response = await this.client.post<T>(url, data, config);
      console.log(`✅ POST Success: ${url}`);
      return {
        success: true,
        data: response.data,
        statusCode: response.status,
      };
    } catch (error) {
      const errorResponse = this.handleError(error);
      console.log(`❌ POST Failed: ${url}`, {
        statusCode: errorResponse.statusCode,
        message: errorResponse.message,
      });
      return {
        success: false,
        error: errorResponse.message,
        statusCode: errorResponse.statusCode,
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
        statusCode: response.status,
      };
    } catch (error) {
      const errorResponse = this.handleError(error);
      return {
        success: false,
        error: errorResponse.message,
        statusCode: errorResponse.statusCode,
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
        statusCode: response.status,
      };
    } catch (error) {
      const errorResponse = this.handleError(error);
      return {
        success: false,
        error: errorResponse.message,
        statusCode: errorResponse.statusCode,
      };
    }
  }
}

// シングルトンインスタンス
const apiClient = new ApiClient();

export default apiClient;
