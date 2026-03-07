// app/(auth)/_layout.tsx
import { Stack, useRouter } from 'expo-router';
import { useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';

export default function AuthLayout() {
  const router = useRouter();
  const checkAuth = useAuthStore((state) => state.checkAuth);
  const { isAuthenticated, userType, isLoading } = useAuthStore();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    if (isLoading) {
      return;
    }

    if (isAuthenticated && userType === 'store') {
      router.replace('/(store)/coupons');
    } else if (isAuthenticated && userType === 'user') {
      router.replace('/(user)/stores');
    }
  }, [isAuthenticated, isLoading, router, userType]);

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
        contentStyle: { backgroundColor: '#ffffff' },
      }}
    >
      <Stack.Screen
        name="welcome"
        options={{
          title: 'ようこそ',
        }}
      />
      <Stack.Screen
        name="user-login"
        options={{
          title: 'ログイン',
        }}
      />
      <Stack.Screen
        name="user-register"
        options={{
          title: '新規登録',
        }}
      />
      <Stack.Screen
        name="store-login"
        options={{
          title: '店舗ログイン',
        }}
      />
      <Stack.Screen
        name="store-forgot-password"
        options={{
          title: 'パスワード再設定',
        }}
      />
      <Stack.Screen
        name="store-register"
        options={{
          title: '店舗登録',
        }}
      />
    </Stack>
  );
}