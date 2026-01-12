// app/_layout.tsx
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: '#ffffff' },
        }}
      >
        {/* 認証画面グループ */}
        <Stack.Screen
          name="(auth)"
          options={{
            headerShown: false,
          }}
        />

        {/* ユーザー画面グループ */}
        <Stack.Screen
          name="(user)"
          options={{
            headerShown: false,
          }}
        />

        {/* 店舗画面グループ */}
        <Stack.Screen
          name="(store)"
          options={{
            headerShown: false,
          }}
        />

        {/* インデックス(リダイレクト用) */}
        <Stack.Screen
          name="index"
          options={{
            headerShown: false,
          }}
        />
      </Stack>
    </>
  );
}