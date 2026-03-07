// app/(user)/store/[storeId].tsx
import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, ActivityIndicator, TouchableOpacity, Alert } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useStoreStore } from '@/store/storeStore';
import { useAuthStore } from '@/store/authStore';
import apiClient from '@/services/api';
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
  const { user } = useAuthStore();
  const [coupons, setCoupons] = React.useState<any[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [usingCouponId, setUsingCouponId] = React.useState<number | null>(null);

  const normalizedStoreId = Array.isArray(storeId) ? storeId[0] : storeId;

  const store = stores.find((s) => String(s.id) === String(normalizedStoreId));

  const fetchCoupons = React.useCallback(async () => {
    if (!normalizedStoreId) {
      setIsLoading(false);
      setError('店舗IDが不正です');
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      const qs = new URLSearchParams();
      qs.append('storeId', String(normalizedStoreId));
      qs.append('isValid', 'true');
      qs.append('includeStore', 'true');

      const response = await apiClient.get<any>(`/api/coupons?${qs.toString()}`);

      if (!response.success) {
        setError(response.error || 'クーポンの取得に失敗しました');
        setCoupons([]);
        return;
      }

      const data = response.data as any;
      const list = Array.isArray(data) ? data : Array.isArray(data?.coupons) ? data.coupons : [];
      setCoupons(list);
    } catch (e: any) {
      setError(e?.message || 'クーポンの取得に失敗しました');
    } finally {
      setIsLoading(false);
    }
  }, [normalizedStoreId]);

  React.useEffect(() => {
    void fetchCoupons();
  }, [fetchCoupons]);

  const handleUseCoupon = (coupon: any) => {
    if (!user?.id) {
      Alert.alert('ログインが必要です', 'クーポンを使用するにはログインしてください');
      return;
    }

    Alert.alert('確認', '本当に使用しますか？', [
      { text: 'キャンセル', style: 'cancel' },
      {
        text: '使用する',
        style: 'destructive',
        onPress: () => {
          void (async () => {
            try {
              setUsingCouponId(coupon.id);
              const res = await apiClient.post<any>(`/api/coupons/${coupon.id}/use`, {
                userId: user.id,
              });

              if (!res.success) {
                Alert.alert('エラー', res.error || 'クーポンの使用に失敗しました');
                return;
              }

              if (res.data?.success) {
                Alert.alert('成功', res.data?.message || 'クーポンを使用しました');
                await fetchCoupons();
                return;
              }

              Alert.alert('エラー', res.data?.error || 'クーポンの使用に失敗しました');
            } finally {
              setUsingCouponId(null);
            }
          })();
        },
      },
    ]);
  };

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
        {isLoading ? (
          <View style={styles.loadingWrap}>
            <ActivityIndicator size="small" color="#16a34a" />
            <Text style={styles.loadingText}>クーポンを読み込み中...</Text>
          </View>
        ) : error ? (
          <Text style={styles.errorText}>{error}</Text>
        ) : (
        <FlatList
          data={coupons}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => (
            <View style={styles.couponCard}>
              <Text style={styles.couponName}>{item.title}</Text>
              <Text style={styles.couponDesc}>{item.description}</Text>
              <TouchableOpacity
                style={[styles.useButton, usingCouponId === item.id && styles.useButtonDisabled]}
                disabled={usingCouponId === item.id}
                onPress={() => handleUseCoupon(item)}
              >
                <Text style={styles.useButtonText}>
                  {usingCouponId === item.id ? '使用中...' : 'このクーポンを使用する'}
                </Text>
              </TouchableOpacity>
            </View>
          )}
          ListEmptyComponent={<Text style={styles.emptyCoupon}>クーポンはありません</Text>}
        />
        )}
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
    flex: 1,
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
  useButton: {
    marginTop: 10,
    backgroundColor: '#16a34a',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  useButtonDisabled: {
    opacity: 0.7,
  },
  useButtonText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
  emptyCoupon: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
    marginTop: 20,
  },
  loadingWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 12,
  },
  loadingText: {
    fontSize: 13,
    color: '#64748b',
    fontWeight: '600',
  },
  errorText: {
    fontSize: 13,
    color: '#b91c1c',
    fontWeight: '700',
    marginTop: 8,
  },
  notFound: {
    fontSize: 18,
    color: '#dc2626',
    textAlign: 'center',
    marginTop: 40,
  },
});
