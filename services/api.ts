import axios from 'axios';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// リクエストインターセプター（認証トークンの付与）
api.interceptors.request.use(
  (config) => {
    // TODO: トークンをストレージから取得して設定
    const token = null; // useAuthStore.getState().token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// レスポンスインターセプター（エラーハンドリング）
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      // 認証エラー時の処理
      // TODO: ログアウト処理
    }
    return Promise.reject(error);
  }
);

// 店舗関連API
export const fetchStores = async () => {
  return api.get('/stores');
};

export const fetchStoreById = async (id: string) => {
  return api.get(`/stores/${id}`);
};

export const fetchFavoriteStores = async () => {
  return api.get('/stores/favorites');
};

// クーポン関連API
export const fetchStudentCoupons = async () => {
  return api.get('/coupons/student');
};

export const fetchStoreCoupons = async () => {
  return api.get('/coupons/store');
};

export const createCoupon = async (data: any) => {
  return api.post('/coupons', data);
};

export const updateCoupon = async (id: string, data: any) => {
  return api.put(`/coupons/${id}`, data);
};

export const deleteCoupon = async (id: string) => {
  return api.delete(`/coupons/${id}`);
};

// 求人関連API
export const fetchJobs = async () => {
  return api.get('/jobs');
};

export const fetchJobById = async (id: string) => {
  return api.get(`/jobs/${id}`);
};

// ダッシュボード関連API
export const fetchStoreDashboard = async () => {
  return api.get('/dashboard/store');
};

export default api;
