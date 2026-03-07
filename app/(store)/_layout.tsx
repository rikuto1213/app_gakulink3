// app/(store)/_layout.tsx
import React from 'react';
import { Tabs, Redirect, Stack } from 'expo-router';
import { View, Text, StyleSheet } from 'react-native';
import { useAuthStore } from '@/store/authStore';

// タブアイコンコンポーネント
const TabIcon = ({ icon, label, focused }: { icon: string; label: string; focused: boolean }) => (
  <View style={styles.tabIconContainer}>
    <Text style={[styles.tabIcon, focused && styles.tabIconFocused]}>{icon}</Text>
    <Text style={[styles.tabLabel, focused && styles.tabLabelFocused]}>{label}</Text>
  </View>
);

export default function StoreLayout() {
  const { userType, isLoading } = useAuthStore();

  // 未ログイン/種別違いの場合は店舗ログインへ（ログアウト時の画面残り対策）
  if (!isLoading && userType !== 'store' && userType !== 'guest') {
    return <Redirect href="/(auth)/welcome" />;
  }

  if (!isLoading && userType === 'guest') {
    return (
      <Stack
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen
          name="guest"
          options={{
            title: 'ゲスト閲覧',
          }}
        />
        <Stack.Screen
          name="admin-sample"
          options={{
            title: '管理画面サンプル',
          }}
        />
        <Stack.Screen
          name="coupon-create-sample"
          options={{
            title: 'クーポン作成サンプル',
          }}
        />
        <Stack.Screen
          name="coupon-manage-sample"
          options={{
            title: 'クーポン管理サンプル',
          }}
        />
      </Stack>
    );
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#ffffff',
          borderTopWidth: 1,
          borderTopColor: '#e2e8f0',
          height: 85,
          paddingBottom: 25,
          paddingTop: 10,
        },
        tabBarActiveTintColor: '#10b981',
        tabBarInactiveTintColor: '#94a3b8',
      }}
    >
      <Tabs.Screen
        name="dashboard"
        options={{
          title: 'ダッシュボード',
          tabBarIcon: ({ focused }) => (
            <TabIcon icon="📊" label="ダッシュボード" focused={focused} />
          ),
          tabBarLabel: () => null,
        }}
      />
      <Tabs.Screen
        name="coupons"
        options={{
          title: 'クーポン管理',
          tabBarIcon: ({ focused }) => (
            <TabIcon icon="🎫" label="クーポン" focused={focused} />
          ),
          tabBarLabel: () => null,
        }}
      />
      <Tabs.Screen
        name="create-coupon"
        options={{
          title: 'クーポン作成',
          tabBarIcon: ({ focused }) => (
            <TabIcon icon="➕" label="作成" focused={focused} />
          ),
          tabBarLabel: () => null,
          href: null, // タブに表示しないが画面として存在
        }}
      />

      <Tabs.Screen
        name="create-advertisement"
        options={{
          title: '広告作成',
          href: null,
        }}
      />


      <Tabs.Screen
        name="jobs"
        options={{
          title: '求人',
          tabBarIcon: ({ focused }) => (
            <TabIcon icon="💼" label="求人" focused={focused} />
          ),
          tabBarLabel: () => null,
        }}
      />

      <Tabs.Screen
        name="edit-store"
        options={{
          title: '店舗情報編集',
          href: null,
        }}
      />
      <Tabs.Screen
        name="ads"
        options={{
          title: '広告一覧',
          href: null,
        }}
      />
      <Tabs.Screen
        name="ads/[adId]"
        options={{
          title: '広告詳細',
          href: null,
        }}
      />
      <Tabs.Screen
        name="coupons_old"
        options={{
          title: 'クーポン旧',
          href: null,
        }}
      />
      <Tabs.Screen
        name="guest"
        options={{
          title: 'ゲスト閲覧',
          href: null,
        }}
      />
      <Tabs.Screen
        name="admin-sample"
        options={{
          title: '管理画面サンプル',
          href: null,
        }}
      />
      <Tabs.Screen
        name="coupon-create-sample"
        options={{
          title: 'クーポン作成サンプル',
          href: null,
        }}
      />
      <Tabs.Screen
        name="coupon-manage-sample"
        options={{
          title: 'クーポン管理サンプル',
          href: null,
        }}
      />
      <Tabs.Screen
        name="store-ad"
        options={{
          title: '店舗広告',
          href: null,
        }}
      />
      <Tabs.Screen
        name="create-job"
        options={{
          title: '求人作成',
          href: null,
        }}
      />
      <Tabs.Screen
        name="edit-job/[jobId]"
        options={{
          title: '求人編集',
          href: null,
        }}
      />
      <Tabs.Screen
        name="job/[jobId]"
        options={{
          title: '求人詳細',
          href: null,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabIconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  tabIcon: {
    fontSize: 24,
    opacity: 0.6,
  },
  tabIconFocused: {
    opacity: 1,
    transform: [{ scale: 1.1 }],
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#94a3b8',
  },
  tabLabelFocused: {
    color: '#10b981',
    fontWeight: 'bold',
  },
});
