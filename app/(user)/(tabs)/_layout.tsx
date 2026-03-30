// app/(user)/(tabs)/_layout.tsx
import React from 'react';
import { Tabs } from 'expo-router';
import { View, Text, StyleSheet, Image, ImageSourcePropType } from 'react-native';

// タブアイコンコンポーネント
const TabIcon = ({
  icon,
  label,
  focused,
}: {
  icon: ImageSourcePropType;
  label: string;
  focused: boolean;
}) => (
  <View style={styles.tabIconContainer}>
    <Image source={icon} style={[styles.tabIcon, focused && styles.tabIconFocused]} resizeMode="contain" />
    <Text style={[styles.tabLabel, focused && styles.tabLabelFocused]} numberOfLines={1}>
      {label}
    </Text>
  </View>
);

export default function TabsLayout() {
  return (
    <Tabs
      detachInactiveScreens={false}
      screenOptions={{
        headerShown: false,
        animation: 'fade',
        freezeOnBlur: false,
        sceneStyle: {
          backgroundColor: '#f8fafc',
        },
        tabBarShowLabel: false,
        tabBarStyle: {
          backgroundColor: '#ffffff',
          borderTopWidth: 1,
          borderTopColor: '#e2e8f0',
          height: 112,
          paddingBottom: 12,
          paddingTop: 10,
          flexDirection: 'row',
          justifyContent: 'space-around',
        },
        tabBarActiveTintColor: '#7ac143',
        tabBarInactiveTintColor: '#94a3b8',
      }}
    >
      <Tabs.Screen
        name="stores"
        options={{
          title: '店舗一覧',
          tabBarIcon: ({ focused }) => (
            <TabIcon icon={require('@/assets/tab_icon/store.png')} label="店舗" focused={focused} />
          ),
          tabBarLabel: () => null,
        }}
      />
      <Tabs.Screen
        name="map"
        options={{
          title: '地図',
          tabBarIcon: ({ focused }) => <TabIcon icon={require('@/assets/tab_icon/map.png')} label="地図" focused={focused} />,
          tabBarLabel: () => null,
        }}
      />
      <Tabs.Screen
        name="student"
        options={{
          title: '学割',
          tabBarIcon: ({ focused }) => (
            <TabIcon icon={require('@/assets/tab_icon/student.png')} label="学割" focused={focused} />
          ),
          tabBarLabel: () => null,
        }}
      />
      <Tabs.Screen
        name="favorites"
        options={{
          title: 'お気に入り',
          tabBarIcon: ({ focused }) => (
            <TabIcon icon={require('@/assets/tab_icon/favorite.png')} label="お気に入り" focused={focused} />
          ),
          tabBarLabel: () => null,
        }}
      />
      <Tabs.Screen
        name="jobs"
        options={{
          title: '求人',
          tabBarIcon: ({ focused }) => <TabIcon icon={require('@/assets/tab_icon/job.png')} label="求人" focused={focused} />,
          tabBarLabel: () => null,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabIconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 86,
    gap: 4,
  },
  tabIcon: {
    width: 68,
    height: 68,
    marginTop: 32,
    opacity: 0.6,
  },
  tabIconFocused: {
    opacity: 1,
    transform: [{ scale: 1.03 }],
  },
  tabLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6ea63a',
    textAlign: 'center',
    width: '100%',
  },
  tabLabelFocused: {
    color: '#4f7f25',
    fontWeight: 'bold',
  },
});
