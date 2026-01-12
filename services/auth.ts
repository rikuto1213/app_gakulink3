// TODO: Firebase Authenticationの実装
// 現在はモック実装です。実際のFirebase認証を使用する場合は、
// expo-auth-sessionまたはカスタム開発ビルドが必要です。

export type UserType = 'user' | 'store';

export interface AuthUser {
  uid: string;
  email: string | null;
  userType: UserType;
}

// モックデータベース（開発用）
let mockUsers: Record<string, { email: string; password: string; userType: UserType; data?: any }> = {};
let currentUser: AuthUser | null = null;

// ログイン（モック実装）
export const login = async (
  email: string,
  password: string,
  userType: UserType
): Promise<AuthUser> => {
  try {
    // モック認証
    await new Promise(resolve => setTimeout(resolve, 500)); // APIコールをシミュレート
    
    const user = mockUsers[email];
    if (user && user.password === password && user.userType === userType) {
      currentUser = {
        uid: `mock-${Date.now()}`,
        email,
        userType,
      };
      return currentUser;
    }
    
    throw new Error('メールアドレスまたはパスワードが間違っています');
  } catch (error: any) {
    throw new Error(error.message || 'ログインに失敗しました');
  }
};

// 登録（モック実装）
export const register = async (
  email: string,
  password: string,
  userType: UserType,
  additionalData?: Record<string, any>
): Promise<AuthUser> => {
  try {
    // モック認証
    await new Promise(resolve => setTimeout(resolve, 500)); // APIコールをシミュレート
    
    if (mockUsers[email]) {
      throw new Error('このメールアドレスは既に登録されています');
    }
    
    mockUsers[email] = { email, password, userType, data: additionalData };
    
    currentUser = {
      uid: `mock-${Date.now()}`,
      email,
      userType,
    };
    
    return currentUser;
  } catch (error: any) {
    throw new Error(error.message || '登録に失敗しました');
  }
};

// ログアウト（モック実装）
export const logout = async (): Promise<void> => {
  try {
    await new Promise(resolve => setTimeout(resolve, 300));
    currentUser = null;
  } catch (error: any) {
    throw new Error(error.message || 'ログアウトに失敗しました');
  }
};

// パスワードリセット（モック実装）
export const resetPassword = async (email: string): Promise<void> => {
  try {
    await new Promise(resolve => setTimeout(resolve, 500));
    console.log(`パスワードリセットメールを${email}に送信しました（モック）`);
  } catch (error: any) {
    throw new Error(error.message || 'パスワードリセットに失敗しました');
  }
};

// 現在のユーザーを取得
export const getCurrentUser = (): AuthUser | null => {
  return currentUser;
};

// 認証状態の監視（モック実装）
export const onAuthStateChanged = (callback: (user: AuthUser | null) => void) => {
  // 初回コールバック
  callback(currentUser);
  
  // クリーンアップ用のダミー関数を返す
  return () => {};
};
