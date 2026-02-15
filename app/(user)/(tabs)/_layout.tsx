// app/(user)/(tabs)/_layout.tsx
import React from 'react';
import { Tabs } from 'expo-router';
import { View, Text, StyleSheet } from 'react-native';

// タブアイコンコンポーネント
const TabIcon = ({ icon, label, focused }: { icon: string; label: string; focused: boolean }) => (
  <View style={styles.tabIconContainer}>
    <Text style={[styles.tabIcon, focused && styles.tabIconFocused]}>{icon}</Text>
    <Text
      numberOfLines={1}
      ellipsizeMode="tail"
      style={[styles.tabLabel, focused && styles.tabLabelFocused]}
    >
      {label}
    </Text>
  </View>
);

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        animation: 'fade',
        tabBarShowLabel: false,
        tabBarStyle: {
          backgroundColor: '#ffffff',
          borderTopWidth: 1,
          borderTopColor: '#e2e8f0',
          height: 85,
          paddingBottom: 25,
          paddingTop: 10,
          flexDirection: 'row',
          justifyContent: 'space-around',
        },
        tabBarActiveTintColor: '#667eea',
        tabBarInactiveTintColor: '#94a3b8',
      }}
    >
      <Tabs.Screen
        name="stores"
        options={{
          title: '店舗一覧',
          tabBarIcon: ({ focused }) => <TabIcon icon="🏪" label="店舗" focused={focused} />,
          tabBarLabel: () => null,
        }}
      />
      <Tabs.Screen
        name="map"
        options={{
          title: '地図',
          tabBarIcon: ({ focused }) => <TabIcon icon="🗺️" label="地図" focused={focused} />,
          tabBarLabel: () => null,
        }}
      />
      <Tabs.Screen
        name="student"
        options={{
          title: '学割',
          tabBarIcon: ({ focused }) => <TabIcon icon="🎓" label="学割" focused={focused} />,
          tabBarLabel: () => null,
        }}
      />
      <Tabs.Screen
        name="favorites"
        options={{
          title: 'お気に入り',
          tabBarIcon: ({ focused }) => <TabIcon icon="❤️" label="お気に入り" focused={focused} />,
          tabBarLabel: () => null,
        }}
      />
      <Tabs.Screen
        name="jobs"
        options={{
          title: '求人',
          tabBarIcon: ({ focused }) => <TabIcon icon="💼" label="求人" focused={focused} />,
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
    gap: 4,
    width: 64,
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
    fontSize: 10,
    fontWeight: '600',
    color: '#94a3b8',
    textAlign: 'center',
    width: '100%',
  },
  tabLabelFocused: {
    color: '#667eea',
    fontWeight: 'bold',
  },
});
