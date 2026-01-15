// app/(user)/student.tsx (API接続版)
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  FlatList,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import apiClient from '@/services/api';
import { useAuthStore } from '@/store/authStore';
import { getCouponAvailability } from '@/utils/couponAvailability';
import {
  HEADER_MIN_HEIGHT,
  HEADER_PADDING_BOTTOM,
  HEADER_PADDING_HORIZONTAL,
  HEADER_PADDING_TOP,
} from '@/constants/layout';

const FILTER_OPTIONS = ['すべて', '未使用', '使用済み'];

type CouponUsedByUser = {
  id: number;
  status: string;
  usedCount: number;
  usedAt?: string | Date | null;
};

type CouponListItem = {
  id: number;
  title: string;
  description?: string | null;
  validUntil?: string | Date | null;
  maxUsesPerUser: number;
  weeklyRules?: Array<{ weekday: string; startTime?: string | null; endTime?: string | null }>;
  store?: {
    id: string;
    name: string;
    category: string;
    location: string;
    couponStartTime?: string | null;
    couponEndTime?: string | null;
    couponWeeklyRules?: Array<{ weekday: string; startTime?: string | null; endTime?: string | null }>;
    couponSpecialDates?: Array<{ date: string | Date; startTime?: string | null; endTime?: string | null }>;
  };
  usedByUsers?: CouponUsedByUser[];
};

type CouponsApiResponse = {
  success: boolean;
  coupons: CouponListItem[];
  error?: string;
};

export default function StudentScreen() {
  const [selectedFilter, setSelectedFilter] = useState('すべて');
  const [coupons, setCoupons] = useState<CouponListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { user } = useAuthStore();

  // 初回読み込み
  useEffect(() => {
    fetchCoupons();
  }, []);

  // クーポン取得
  const fetchCoupons = async () => {
    try {
      setError(null);

      const qs = new URLSearchParams();
      qs.append('isValid', 'true');
      qs.append('includeStore', 'true');
      qs.append('includeTimeConfig', 'true');
      if (user?.id) {
        qs.append('includeUsage', 'true');
        qs.append('userId', user.id);
      }

      const response = await apiClient.get<CouponsApiResponse>(`/api/coupons?${qs.toString()}`);

      if (!response.success) {
        setError(response.error || '取得に失敗しました');
        setCoupons([]);
        return;
      }

      const body: any = response.data;
      const list: CouponListItem[] = Array.isArray(body)
        ? body
        : Array.isArray(body?.coupons)
          ? body.coupons
          : [];

      setCoupons(list);
    } catch (error: any) {
      console.error('Fetch coupons error:', error);
      setError('クーポンの取得に失敗しました');
      setCoupons([]);
    } finally {
      setIsLoading(false);
    }
  };

  // リフレッシュ
  const onRefresh = async () => {
    setRefreshing(true);
    await fetchCoupons();
    setRefreshing(false);
  };

  // フィルタリング
  const filteredCoupons = (coupons || []).filter((coupon) => {
    const isUsed = Array.isArray(coupon.usedByUsers) && coupon.usedByUsers.length > 0;
    if (selectedFilter === '未使用') return !isUsed;
    if (selectedFilter === '使用済み') return isUsed;
    return true;
  });

  // クーポン使用
  const handleUseCoupon = (coupon: CouponListItem) => {
    if (!user?.id) {
      Alert.alert('ログインが必要です', 'クーポンを利用するにはログインしてください');
      return;
    }

    const availability = getCouponAvailability({
      couponWeeklyRules: (coupon.weeklyRules as any) ?? [],
      storeWeeklyRules: (coupon.store?.couponWeeklyRules as any) ?? [],
      storeSpecialDates: (coupon.store?.couponSpecialDates as any) ?? [],
      storeDefaultStartTime: coupon.store?.couponStartTime ?? null,
      storeDefaultEndTime: coupon.store?.couponEndTime ?? null,
    });

    if (!availability.isAvailable) {
      Alert.alert('利用できません', availability.message || '現在は利用できません');
      return;
    }

    Alert.alert(
      'クーポンを使用',
      `「${coupon.title}」を使用しますか?\n\n店舗で学生証を提示してください。`,
      [
        { text: 'キャンセル', style: 'cancel' },
        {
          text: '使用する',
          onPress: async () => {
            try {
              const res = await apiClient.post<any>(`/api/coupons/${coupon.id}/use`, {
                userId: user.id,
              });

              if (!res.success) {
                Alert.alert('エラー', res.error || 'クーポンの使用に失敗しました');
                return;
              }

              if (res.data?.success) {
                Alert.alert('成功', res.data?.message || 'クーポンを使用しました!');
                fetchCoupons();
                return;
              }

              Alert.alert('エラー', res.data?.error || 'クーポンの使用に失敗しました');
            } catch (error: any) {
              Alert.alert('エラー', error?.message || 'クーポンの使用に失敗しました');
            }
          },
        },
      ]
    );
  };

  const renderCouponCard = ({ item }: { item: CouponListItem }) => {
    const isUsed = Array.isArray(item.usedByUsers) && item.usedByUsers.length > 0;
    const availability = getCouponAvailability({
      couponWeeklyRules: (item.weeklyRules as any) ?? [],
      storeWeeklyRules: (item.store?.couponWeeklyRules as any) ?? [],
      storeSpecialDates: (item.store?.couponSpecialDates as any) ?? [],
      storeDefaultStartTime: item.store?.couponStartTime ?? null,
      storeDefaultEndTime: item.store?.couponEndTime ?? null,
    });

    return (
    <View style={[styles.couponCard, isUsed && styles.couponCardUsed]}>
      {isUsed && (
        <View style={styles.usedBadge}>
          <Text style={styles.usedBadgeText}>使用済み</Text>
        </View>
      )}

      {/* 店舗情報 */}
      <View style={styles.storeInfo}>
        <View style={styles.storeHeader}>
          <Text style={styles.storeName}>{item.store?.name || '店舗'}</Text>
        </View>
        <Text style={styles.storeCategory}>{item.store?.category || ''}</Text>
      </View>

      {/* クーポン情報 */}
      <View style={styles.couponContent}>
        <View style={styles.discountBadge}>
          <Text style={styles.studentIcon}>🎓</Text>
          <Text style={styles.discountText}>{item.title}</Text>
        </View>

        {!!item.description && <Text style={styles.couponDescription}>{item.description}</Text>}

        {/* 利用条件 */}
        <View style={styles.conditions}>
          {item.validUntil && (
            <View style={styles.conditionItem}>
              <Text style={styles.conditionIcon}>📅</Text>
              <Text style={styles.conditionText}>
                {new Date(item.validUntil).toLocaleDateString()}まで
              </Text>
            </View>
          )}
          <View style={styles.conditionItem}>
            <Text style={styles.conditionIcon}>🔁</Text>
            <Text style={styles.conditionText}>1人{item.maxUsesPerUser}回まで</Text>
          </View>

          {!availability.isAvailable && (
            <View style={styles.conditionItem}>
              <Text style={styles.conditionIcon}>⏰</Text>
              <Text style={styles.conditionText}>{availability.message || '利用可能時間外'}</Text>
            </View>
          )}
        </View>
      </View>

      {/* アクションボタン */}
      {!isUsed ? (
        <TouchableOpacity
          style={[
            styles.useButton,
            availability.isAvailable ? null : styles.useButtonDisabled,
          ]}
          onPress={() => handleUseCoupon(item)}
          disabled={!availability.isAvailable}
        >
          <Text style={styles.useButtonText}>🎫 このクーポンを使う</Text>
        </TouchableOpacity>
      ) : (
        <View style={styles.usedButton}>
          <Text style={styles.usedButtonText}>✓ 使用済み</Text>
        </View>
      )}
    </View>
  );
  };

  // エラー表示
  if (error && !isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorIcon}>⚠️</Text>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchCoupons}>
            <Text style={styles.retryButtonText}>再試行</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* ヘッダー */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text style={styles.headerTitle}>🎓 学割クーポン</Text>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{filteredCoupons.length}件</Text>
          </View>
        </View>
        <Text style={styles.headerSubtitle}>学生限定のお得なクーポン</Text>
      </View>

      {/* フィルター */}
      <View style={styles.filterContainer}>
        {FILTER_OPTIONS.map((option) => (
          <TouchableOpacity
            key={option}
            style={[
              styles.filterButton,
              selectedFilter === option && styles.filterButtonActive,
            ]}
            onPress={() => setSelectedFilter(option)}
          >
            <Text
              style={[
                styles.filterButtonText,
                selectedFilter === option && styles.filterButtonTextActive,
              ]}
            >
              {option}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* 注意事項バナー */}
      <View style={styles.noticeBanner}>
        <Text style={styles.noticeIcon}>ℹ️</Text>
        <Text style={styles.noticeText}>
          クーポン利用時は学生証の提示が必要です
        </Text>
      </View>

      {/* ローディング */}
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#fbbf24" />
          <Text style={styles.loadingText}>読み込み中...</Text>
        </View>
      ) : (
        /* クーポンリスト */
        <FlatList
          data={filteredCoupons}
          renderItem={renderCouponCard}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['#fbbf24']}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyIcon}>🎫</Text>
              <Text style={styles.emptyText}>クーポンがありません</Text>
              <Text style={styles.emptySubtext}>
                フィルターを変更してみてください
              </Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    backgroundColor: '#fef3c7',
    minHeight: HEADER_MIN_HEIGHT,
    paddingHorizontal: HEADER_PADDING_HORIZONTAL,
    paddingTop: HEADER_PADDING_TOP,
    paddingBottom: HEADER_PADDING_BOTTOM,
    borderBottomWidth: 1,
    borderBottomColor: '#fcd34d',
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1a202c',
    marginRight: 8,
  },
  badge: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#92400e',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#92400e',
  },
  filterContainer: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    padding: 16,
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  filterButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
  },
  filterButtonActive: {
    backgroundColor: '#fbbf24',
  },
  filterButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748b',
  },
  filterButtonTextActive: {
    color: '#ffffff',
  },
  noticeBanner: {
    flexDirection: 'row',
    backgroundColor: '#dbeafe',
    padding: 12,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 10,
    alignItems: 'center',
  },
  noticeIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  noticeText: {
    flex: 1,
    fontSize: 13,
    color: '#1e40af',
    fontWeight: '500',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#64748b',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  errorIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  errorText: {
    fontSize: 16,
    color: '#ef4444',
    textAlign: 'center',
    marginBottom: 24,
  },
  retryButton: {
    backgroundColor: '#fbbf24',
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 10,
  },
  retryButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  listContent: {
    padding: 16,
  },
  couponCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 2,
    borderColor: '#fbbf24',
  },
  couponCardUsed: {
    opacity: 0.6,
    borderColor: '#cbd5e0',
  },
  usedBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: '#94a3b8',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    zIndex: 1,
  },
  usedBadgeText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  storeInfo: {
    backgroundColor: '#fef3c7',
    padding: 12,
    borderBottomWidth: 2,
    borderBottomColor: '#fbbf24',
  },
  storeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  storeName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#92400e',
  },
  distance: {
    fontSize: 12,
    color: '#92400e',
  },
  storeCategory: {
    fontSize: 13,
    color: '#92400e',
    fontWeight: '600',
  },
  couponContent: {
    padding: 16,
  },
  discountBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fef3c7',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    alignSelf: 'flex-start',
    marginBottom: 12,
  },
  studentIcon: {
    fontSize: 20,
    marginRight: 6,
  },
  discountText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#92400e',
  },
  couponTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a202c',
    marginBottom: 6,
  },
  couponDescription: {
    fontSize: 14,
    color: '#64748b',
    lineHeight: 20,
    marginBottom: 12,
  },
  conditions: {
    flexDirection: 'row',
    gap: 16,
  },
  conditionItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  conditionIcon: {
    fontSize: 14,
    marginRight: 4,
  },
  conditionText: {
    fontSize: 13,
    color: '#475569',
  },
  useButton: {
    backgroundColor: '#fbbf24',
    paddingVertical: 14,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#f59e0b',
  },
  useButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  useButtonDisabled: {
    backgroundColor: '#94a3b8',
  },
  usedButton: {
    backgroundColor: '#f1f5f9',
    paddingVertical: 14,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
  usedButtonText: {
    color: '#94a3b8',
    fontSize: 16,
    fontWeight: 'bold',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#334155',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#64748b',
  },
});