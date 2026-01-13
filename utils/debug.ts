// utils/debug.ts

/**
 * デバッグ用ユーティリティ
 */

// 開発環境かどうか
export const isDev = __DEV__;

/**
 * カラフルなログ出力
 */
export const logger = {
  info: (message: string, data?: any) => {
    if (isDev) {
      console.log(`ℹ️ [INFO] ${message}`, data || '');
    }
  },
  
  success: (message: string, data?: any) => {
    if (isDev) {
      console.log(`✅ [SUCCESS] ${message}`, data || '');
    }
  },
  
  warning: (message: string, data?: any) => {
    if (isDev) {
      console.warn(`⚠️ [WARNING] ${message}`, data || '');
    }
  },
  
  error: (message: string, error?: any) => {
    if (isDev) {
      console.error(`❌ [ERROR] ${message}`, error || '');
    }
  },
  
  api: (method: string, url: string, data?: any) => {
    if (isDev) {
      console.log(`🌐 [API ${method}] ${url}`, data || '');
    }
  },
  
  navigation: (screen: string) => {
    if (isDev) {
      console.log(`🧭 [NAVIGATION] → ${screen}`);
    }
  },
  
  state: (storeName: string, data: any) => {
    if (isDev) {
      console.log(`📦 [STATE ${storeName}]`, data);
    }
  },
};

/**
 * API URLの確認
 */
export function checkApiUrl() {
  const apiUrl = process.env.EXPO_PUBLIC_API_URL;
  
  if (!apiUrl) {
    logger.error('EXPO_PUBLIC_API_URL が設定されていません!');
    return false;
  }
  
  logger.info('API URL:', apiUrl);
  return true;
}

/**
 * ネットワーク接続テスト
 */
export async function testNetworkConnection(): Promise<boolean> {
  try {
    const apiUrl = process.env.EXPO_PUBLIC_API_URL;
    
    if (!apiUrl) {
      logger.error('API URLが設定されていません');
      return false;
    }
    
    logger.info('ネットワーク接続テスト開始...', apiUrl);
    
    const response = await fetch(`${apiUrl}/api/stores`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    if (response.ok) {
      logger.success('✅ API接続成功!', {
        status: response.status,
        url: `${apiUrl}/api/stores`,
      });
      return true;
    } else {
      logger.error('API接続失敗', {
        status: response.status,
        statusText: response.statusText,
      });
      return false;
    }
  } catch (error: any) {
    logger.error('ネットワークエラー', {
      message: error.message,
      name: error.name,
    });
    return false;
  }
}

/**
 * トークンの確認
 */
export async function checkAuthToken(): Promise<void> {
  try {
    const SecureStore = await import('expo-secure-store');
    const token = await SecureStore.getItemAsync('authToken');
    const userType = await SecureStore.getItemAsync('userType');
    
    if (token) {
      logger.success('認証トークンが見つかりました', {
        userType,
        tokenLength: token.length,
        tokenPreview: token.substring(0, 20) + '...',
      });
    } else {
      logger.warning('認証トークンが見つかりません（未ログイン状態）');
    }
  } catch (error) {
    logger.error('トークン確認エラー', error);
  }
}

/**
 * デバッグ情報を一括表示
 */
export async function showDebugInfo() {
  console.log('\n========== DEBUG INFO ==========');
  checkApiUrl();
  await checkAuthToken();
  await testNetworkConnection();
  console.log('================================\n');
}