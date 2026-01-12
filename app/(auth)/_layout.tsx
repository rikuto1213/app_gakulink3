// app/(auth)/_layout.tsx
import { Stack } from 'expo-router';

export default function AuthLayout() {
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
        name="store-register"
        options={{
          title: '店舗登録',
        }}
      />
    </Stack>
  );
}