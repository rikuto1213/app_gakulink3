// app/(user)/store/[storeId].tsx
import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useStoreStore } from '@/store/storeStore';
import { useCouponStore } from '@/store/couponStore';
import {
  HEADER_CONTENT_MAX_WIDTH,
  HEADER_MIN_HEIGHT,
  HEADER_PADDING_BOTTOM,
  HEADER_PADDING_HORIZONTAL,
  HEADER_PADDING_TOP,
} from '@/constants/layout';

export default function StoreDetailScreen() {
  const { storeId } = useLocalSearchParams();
  const { stores } = useStoreStore();
  const { coupons } = useCouponStore();

  const store = stores.find(s => s.id === storeId);
  const storeCoupons = coupons.filter(coupon => coupon.storeId === storeId);

  if (!store) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.notFound}>店舗情報が見つかりません</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* ヘッダー: 店舗名 */}
      <View style={styles.header}>
        <View style={styles.headerInner}>
          <Text style={styles.headerTitle}>{store.name}</Text>
        </View>
      </View>
      {/* 住所 */}
      <View style={styles.body}>
        <Text style={styles.addressLabel}>住所</Text>
        <Text style={styles.address}>{store.location}</Text>
      </View>
      {/* クーポン一覧 */}
      <View style={styles.couponSection}>
        <Text style={styles.couponTitle}>店舗のクーポン一覧</Text>
        <FlatList
          data={storeCoupons}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => (
            <View style={styles.couponCard}>
              <Text style={styles.couponName}>{item.title}</Text>
              <Text style={styles.couponDesc}>{item.description}</Text>
            </View>
          )}
          ListEmptyComponent={<Text style={styles.emptyCoupon}>クーポンはありません</Text>}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    backgroundColor: '#e6f7e6',
    minHeight: HEADER_MIN_HEIGHT,
    paddingHorizontal: 0,
    paddingTop: HEADER_PADDING_TOP,
    paddingBottom: HEADER_PADDING_BOTTOM,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    alignItems: 'center',
  },
  headerInner: {
    width: '100%',
    maxWidth: HEADER_CONTENT_MAX_WIDTH,
    paddingHorizontal: HEADER_PADDING_HORIZONTAL,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1a202c',
  },
  body: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  addressLabel: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 4,
  },
  address: {
    fontSize: 16,
    color: '#334155',
    marginBottom: 8,
  },
  couponSection: {
    padding: 20,
  },
  couponTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e40af',
    marginBottom: 12,
  },
  couponCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  couponName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1a202c',
    marginBottom: 4,
  },
  couponDesc: {
    fontSize: 13,
    color: '#64748b',
  },
  emptyCoupon: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
    marginTop: 20,
  },
  notFound: {
    fontSize: 18,
    color: '#dc2626',
    textAlign: 'center',
    marginTop: 40,
  },
});
