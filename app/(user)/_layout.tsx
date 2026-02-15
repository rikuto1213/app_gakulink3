// app/(user)/_layout.tsx
import React from 'react';
import { Redirect, Stack } from 'expo-router';
import { useAuthStore } from '@/store/authStore';

export default function UserLayout() {
  const { userType, isLoading } = useAuthStore();

  if (!isLoading && userType !== 'user' && userType !== 'guest') {
    return <Redirect href="/(auth)/welcome" />;
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'fade',
        contentStyle: { backgroundColor: '#ffffff' },
      }}
    >
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="ads" />
      <Stack.Screen name="coupons_old" />
      <Stack.Screen name="store-coupons" />
    </Stack>
  );
}
