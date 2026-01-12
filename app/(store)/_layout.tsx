import { Stack } from 'expo-router';

export default function StoreLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: true,
      }}
    >
      <Stack.Screen
        name="dashboard"
        options={{
          title: 'ダッシュボード',
        }}
      />
      <Stack.Screen
        name="coupons"
        options={{
          title: 'クーポン一覧',
        }}
      />
      <Stack.Screen
        name="create-coupon"
        options={{
          title: 'クーポン作成',
        }}
      />
    </Stack>
  );
}
