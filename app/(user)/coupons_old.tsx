// app/(user)/coupons_old.tsx
// ユーザー向け: クーポン一覧（API接続版）
import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { apiClient } from '@/services';
import { useAuthStore } from '@/store/authStore';
import {
  HEADER_CONTENT_MAX_WIDTH,
  HEADER_MIN_HEIGHT,
  HEADER_PADDING_BOTTOM,
  HEADER_PADDING_HORIZONTAL,
  HEADER_PADDING_TOP,
} from '@/constants/layout';
import { getCouponAvailability, getCouponAvailabilityWindowForToday } from '@/utils/couponAvailability';

type CouponListItem = {
  id: number;
  title: string;
  description?: string | null;
  validUntil?: string | Date | null;
  maxUsesPerUser?: number;
  weeklyRules?: Array<{ weekday: string; startTime?: string | null; endTime?: string | null }>;
  usedByUsers?: Array<{ usedCount: number; status?: string; usedAt?: string | Date | null }>;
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
};

type CouponsApiResponse = {
  success?: boolean;
  coupons?: CouponListItem[];
};

export default function UserCouponsOldScreen() {
  const { user } = useAuthStore();

  const [items, setItems] = useState<CouponListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');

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

      const res = await apiClient.get<CouponsApiResponse | CouponListItem[]>(`/api/coupons?${qs.toString()}`);
      if (!res.success) {
        setItems([]);
        setError(res.error || 'クーポンの取得に失敗しました');
        return;
      }

      const data: any = res.data;
      const list: CouponListItem[] = Array.isArray(data)
        ? data
        : Array.isArray(data?.coupons)
          ? data.coupons
          : [];

      setItems(list);
    } catch (e: any) {
      setItems([]);
      setError(e?.message || 'クーポンの取得に失敗しました');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, [user?.id]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchCoupons();
    setRefreshing(false);
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;

    return items.filter((c: CouponListItem) => {
      const storeName = c.store?.name?.toLowerCase() ?? '';
      const title = c.title?.toLowerCase?.() ?? '';
      const desc = c.description?.toLowerCase?.() ?? '';
      return storeName.includes(q) || title.includes(q) || desc.includes(q);
    });
  }, [items, query]);

  const getCouponUnavailableReasons = (coupon: CouponListItem) => {
    const reasons: string[] = [];

    if (!user?.id) {
      reasons.push('このクーポンを使うにはログインが必要です。');
    }

    const availability = getCouponAvailability({
      couponWeeklyRules: (coupon.weeklyRules as any) ?? [],
      storeWeeklyRules: (coupon.store?.couponWeeklyRules as any) ?? [],
      storeSpecialDates: (coupon.store?.couponSpecialDates as any) ?? [],
      storeDefaultStartTime: coupon.store?.couponStartTime ?? null,
      storeDefaultEndTime: coupon.store?.couponEndTime ?? null,
    });

    const usedCount = Array.isArray(coupon.usedByUsers) && coupon.usedByUsers.length > 0 ? coupon.usedByUsers[0].usedCount : 0;
    const maxUsesPerUser = typeof coupon.maxUsesPerUser === 'number' ? coupon.maxUsesPerUser : null;
    const isUnlimited = maxUsesPerUser === -1;
    const remainingUses = maxUsesPerUser === null || isUnlimited ? null : Math.max(0, maxUsesPerUser - usedCount);

    if (remainingUses !== null && remainingUses <= 0) {
      reasons.push('このクーポンは使用回数制限を超えました。');
    }

    if (!availability.isAvailable) {
      reasons.push(availability.message ? `このクーポンは${availability.message}。` : 'このクーポンは現在利用できません。');
    }

    if (coupon.validUntil) {
      const validUntilDate = new Date(coupon.validUntil as any);
      if (!Number.isNaN(validUntilDate.getTime()) && validUntilDate.getTime() < Date.now()) {
        reasons.push('このクーポンは有効期限が切れています。');
      }
    }

    return {
      reasons,
      remainingUses,
    };
  };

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

    const usedCount = Array.isArray(coupon.usedByUsers) && coupon.usedByUsers.length > 0 ? coupon.usedByUsers[0].usedCount : 0;
    const maxUsesPerUser = typeof coupon.maxUsesPerUser === 'number' ? coupon.maxUsesPerUser : null;
    const isUnlimited = maxUsesPerUser === -1;
    const remainingUses = maxUsesPerUser === null || isUnlimited ? null : Math.max(0, maxUsesPerUser - usedCount);

    if (remainingUses !== null && remainingUses <= 0) {
      Alert.alert('利用できません', 'このクーポンは利用可能回数の上限に達しています');
      return;
    }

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
          style: 'destructive',
          onPress: () => {
            void (async () => {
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
            })();
          },
        },
      ]
    );
  };

  const renderItem = ({ item }: { item: CouponListItem }) => {
    const window = getCouponAvailabilityWindowForToday({
      couponWeeklyRules: (item.weeklyRules as any) ?? [],
      storeWeeklyRules: (item.store?.couponWeeklyRules as any) ?? [],
      storeSpecialDates: (item.store?.couponSpecialDates as any) ?? [],
      storeDefaultStartTime: item.store?.couponStartTime ?? null,
      storeDefaultEndTime: item.store?.couponEndTime ?? null,
    });

    const { reasons, remainingUses } = getCouponUnavailableReasons(item);
    const canUseCoupon = reasons.length === 0;

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.cardHeaderLeft}>
            <Text style={styles.storeName} numberOfLines={1}>
              {item.store?.name || '店舗'}
            </Text>
            {!!item.store?.category && <Text style={styles.storeCategory}>{item.store.category}</Text>}
          </View>

          <View style={styles.timeBadge}>
            <Text style={styles.timeBadgeText}>⏰ {window.windowText}</Text>
          </View>
        </View>

        <Text style={styles.couponTitle}>{item.title}</Text>
        {!!item.description && <Text style={styles.couponDesc}>{item.description}</Text>}

        <View style={styles.infoBox}>
          <Text style={styles.infoText}>⏰ 利用時間: {window.windowText}</Text>
          <Text style={styles.infoText}>🔁 利用回数: {remainingUses === null ? '無制限' : `${remainingUses}回`}</Text>
          {item.validUntil ? (
            <Text style={styles.infoText}>📅 期限: {new Date(item.validUntil as any).toLocaleDateString()}</Text>
          ) : (
            <Text style={styles.infoText}>📅 期限なし</Text>
          )}
        </View>

        {canUseCoupon ? (
          <TouchableOpacity style={styles.useBtn} onPress={() => handleUseCoupon(item)}>
            <Text style={styles.useBtnText}>🎫 このクーポンを使う</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.unavailableBox}>
            <Text style={styles.unavailableText}>{reasons.join('\n')}</Text>
          </View>
        )}
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="large" color="#667eea" />
          <Text style={styles.loadingText}>読み込み中...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorWrap}>
          <Text style={styles.errorIcon}>⚠️</Text>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={fetchCoupons}>
            <Text style={styles.retryBtnText}>再試行</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerInner}>
          <Text style={styles.headerTitle}>🎫 クーポン</Text>
          <Text style={styles.headerSubtitle}>全{filtered.length}件</Text>
        </View>
      </View>

      <View style={styles.searchWrap}>
        <View style={styles.searchBar}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="店舗名・クーポン名で検索"
            value={query}
            onChangeText={setQuery}
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')}>
              <Text style={styles.clearIcon}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <FlatList
        data={filtered}
        renderItem={renderItem}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={["#667eea"]} />}
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <Text style={styles.emptyIcon}>📋</Text>
            <Text style={styles.emptyText}>クーポンがありません</Text>
            <Text style={styles.emptySubtext}>しばらくしてから再度お試しください</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  header: {
    backgroundColor: '#ffffff',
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
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1a202c',
    marginBottom: 4,
  },
  headerSubtitle: { fontSize: 14, color: '#64748b' },

  searchWrap: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f1f5f9',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  searchIcon: { fontSize: 18, marginRight: 8 },
  searchInput: { flex: 1, fontSize: 16, color: '#1a202c' },
  clearIcon: { fontSize: 18, color: '#94a3b8', padding: 4 },

  listContent: { padding: 16 },

  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
    gap: 10,
  },
  cardHeaderLeft: { flex: 1 },
  storeName: { fontSize: 15, fontWeight: '800', color: '#0f172a' },
  storeCategory: { fontSize: 12, fontWeight: '700', color: '#667eea', marginTop: 2 },
  timeBadge: {
    backgroundColor: '#fef3c7',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  timeBadgeText: { fontSize: 12, fontWeight: '800', color: '#92400e' },

  couponTitle: { fontSize: 18, fontWeight: '900', color: '#1a202c', marginBottom: 6 },
  couponDesc: { fontSize: 13, color: '#64748b', lineHeight: 18, marginBottom: 10 },

  infoBox: {
    backgroundColor: '#f8fafc',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 12,
  },
  infoText: { fontSize: 12, color: '#475569', fontWeight: '700', lineHeight: 18 },

  useBtn: {
    backgroundColor: '#fbbf24',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  useBtnText: { color: '#ffffff', fontSize: 15, fontWeight: '900' },
  unavailableBox: {
    backgroundColor: '#fef2f2',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#fecaca',
    gap: 4,
  },
  unavailableText: {
    fontSize: 13,
    color: '#b91c1c',
    fontWeight: '700',
    lineHeight: 18,
  },

  loadingWrap: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 16, fontSize: 16, color: '#64748b' },

  errorWrap: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  errorIcon: { fontSize: 64, marginBottom: 16 },
  errorText: { fontSize: 16, color: '#ef4444', textAlign: 'center', marginBottom: 24 },
  retryBtn: { backgroundColor: '#667eea', paddingHorizontal: 32, paddingVertical: 12, borderRadius: 10 },
  retryBtnText: { color: '#ffffff', fontSize: 16, fontWeight: 'bold' },

  emptyWrap: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60 },
  emptyIcon: { fontSize: 64, marginBottom: 16 },
  emptyText: { fontSize: 18, fontWeight: 'bold', color: '#334155', marginBottom: 8 },
  emptySubtext: { fontSize: 14, color: '#64748b' },
});
