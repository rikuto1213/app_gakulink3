// app/(user)/student.tsx (StudentDiscount一覧)
import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Linking,
  RefreshControl,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import apiClient from '@/services/api';
import type { StudentDiscount } from '@/types/coupon';
import {
  HEADER_CONTENT_MAX_WIDTH,
  HEADER_MIN_HEIGHT,
  HEADER_PADDING_BOTTOM,
  HEADER_PADDING_HORIZONTAL,
  HEADER_PADDING_TOP,
} from '@/constants/layout';

type StudentDiscountsResponse = {
  discounts: StudentDiscount[];
  total: number;
};

export default function StudentScreen() {
  const [selectedCategory, setSelectedCategory] = useState<string>('すべて');
  const [chainQuery, setChainQuery] = useState<string>('');
  const [discounts, setDiscounts] = useState<StudentDiscount[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 初回読み込み
  useEffect(() => {
    fetchDiscounts();
  }, []);

  const fetchDiscounts = async () => {
    try {
      setError(null);

      const qs = new URLSearchParams();
      if (selectedCategory !== 'すべて') {
        qs.append('category', selectedCategory);
      }
      if (chainQuery.trim().length > 0) {
        qs.append('chain', chainQuery.trim());
      }

      const url = qs.toString().length > 0 ? `/api/student-discounts?${qs.toString()}` : '/api/student-discounts';
      const response = await apiClient.get<StudentDiscountsResponse>(url);

      if (!response.success) {
        setError(response.error || '取得に失敗しました');
        setDiscounts([]);
        return;
      }

      const body = response.data;
      const list = Array.isArray(body?.discounts) ? body.discounts : [];
      setDiscounts(list);
    } catch (error: any) {
      console.error('Fetch student discounts error:', error);
      setError('学割情報の取得に失敗しました');
      setDiscounts([]);
    } finally {
      setIsLoading(false);
    }
  };

  // リフレッシュ
  const onRefresh = async () => {
    setRefreshing(true);
    await fetchDiscounts();
    setRefreshing(false);
  };

  const categories = useMemo(() => {
    const unique = new Set<string>();
    for (const d of discounts) {
      if (typeof d.category === 'string' && d.category.trim().length > 0) {
        unique.add(d.category.trim());
      }
    }
    return ['すべて', ...Array.from(unique).sort((a, b) => a.localeCompare(b, 'ja'))];
  }, [discounts]);

  useEffect(() => {
    const id = setTimeout(() => {
      fetchDiscounts();
    }, 300);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCategory, chainQuery]);

  const openUrl = async (url: string) => {
    try {
      const ok = await Linking.canOpenURL(url);
      if (!ok) return;
      await Linking.openURL(url);
    } catch {
      // noop
    }
  };

  const renderDiscountCard = ({ item }: { item: StudentDiscount }) => {
    const hasLogo = typeof item.logoUrl === 'string' && item.logoUrl.trim().length > 0;
    const hasUrl = typeof item.url === 'string' && item.url.trim().length > 0;

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          {hasLogo ? (
            <Image source={{ uri: item.logoUrl! }} style={styles.logo} />
          ) : (
            <View style={styles.logoFallback}>
              <Text style={styles.logoFallbackText}>🎓</Text>
            </View>
          )}

          <View style={styles.cardHeaderText}>
            <Text style={styles.chainName}>{item.chain}</Text>
            {!!item.category && <Text style={styles.categoryText}>{item.category}</Text>}
          </View>
        </View>

        {!!item.discount && <Text style={styles.discountText}>{item.discount}</Text>}
        {!!item.description && <Text style={styles.descriptionText}>{item.description}</Text>}

        {!!item.requirements && (
          <View style={styles.requirementsBox}>
            <Text style={styles.requirementsLabel}>利用条件</Text>
            <Text style={styles.requirementsText}>{item.requirements}</Text>
          </View>
        )}

        {hasUrl && (
          <TouchableOpacity style={styles.linkButton} onPress={() => openUrl(item.url!.trim())}>
            <Text style={styles.linkButtonText}>公式サイトを開く</Text>
          </TouchableOpacity>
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
          <TouchableOpacity style={styles.retryButton} onPress={fetchDiscounts}>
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
        <View style={styles.headerInner}>
          <View style={styles.headerTop}>
            <Text style={styles.headerTitle}>🎓 学割情報</Text>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{discounts.length}件</Text>
            </View>
          </View>
          <Text style={styles.headerSubtitle}>チェーン別の学生向け割引情報</Text>
        </View>
      </View>

      {/* 検索 */}
      <View style={styles.searchContainer}>
        <Text style={styles.searchLabel}>チェーン検索</Text>
        <View style={styles.searchBar}>
          <Text style={styles.searchIcon}>🔎</Text>
          <TextInput
            value={chainQuery}
            onChangeText={setChainQuery}
            placeholder="例: マクドナルド"
            placeholderTextColor="#94a3b8"
            style={styles.searchInput}
            autoCorrect={false}
            autoCapitalize="none"
            returnKeyType="search"
          />
          {chainQuery.length > 0 && (
            <TouchableOpacity onPress={() => setChainQuery('')} style={styles.clearButton}>
              <Text style={styles.clearIcon}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* カテゴリ */}
      <View style={styles.filterContainer}>
        <FlatList
          data={categories}
          keyExtractor={(v) => v}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterListContent}
          renderItem={({ item }) => {
            const active = selectedCategory === item;
            return (
              <TouchableOpacity
                onPress={() => setSelectedCategory(item)}
                style={[styles.filterChip, active && styles.filterChipActive]}
              >
                <Text style={[styles.filterChipText, active && styles.filterChipTextActive]}>
                  {item}
                </Text>
              </TouchableOpacity>
            );
          }}
        />
      </View>

      {/* 注意事項バナー */}
      <View style={styles.noticeBanner}>
        <Text style={styles.noticeIcon}>ℹ️</Text>
        <Text style={styles.noticeText}>
          学割の利用条件は各チェーンの案内をご確認ください
        </Text>
      </View>

      {/* ローディング */}
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#fbbf24" />
          <Text style={styles.loadingText}>読み込み中...</Text>
        </View>
      ) : (
        /* 学割情報リスト */
        <FlatList
          data={discounts}
          renderItem={renderDiscountCard}
          keyExtractor={(item) => String(item.id)}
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
              <Text style={styles.emptyIcon}>🎓</Text>
              <Text style={styles.emptyText}>学割情報がありません</Text>
              <Text style={styles.emptySubtext}>
                検索条件を変更してみてください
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
    backgroundColor: '#e6f7e6', // 淡い緑
    minHeight: HEADER_MIN_HEIGHT,
    paddingHorizontal: 0,
    paddingTop: HEADER_PADDING_TOP,
    paddingBottom: HEADER_PADDING_BOTTOM,
    borderBottomWidth: 1,
    borderBottomColor: '#bbf7d0', // 緑系
    alignItems: 'center',
  },
  headerInner: {
    width: '100%',
    maxWidth: HEADER_CONTENT_MAX_WIDTH,
    paddingHorizontal: HEADER_PADDING_HORIZONTAL,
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
    backgroundColor: '#ffffff',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  filterListContent: {
    paddingHorizontal: 16,
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: '#f1f5f9',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  filterChipActive: {
    backgroundColor: '#34d399', // 緑
    borderColor: '#059669', // 濃い緑
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#475569',
  },
  filterChipTextActive: {
    color: '#ffffff',
  },
  searchContainer: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
  },
  searchLabel: {
    fontSize: 12,
    color: '#64748b',
    marginBottom: 8,
    fontWeight: '600',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  searchIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#0f172a',
  },
  clearButton: {
    paddingLeft: 8,
    paddingVertical: 4,
  },
  clearIcon: {
    fontSize: 14,
    color: '#64748b',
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
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    backgroundColor: '#e6f7e6', // 淡い緑
    borderBottomWidth: 1,
    borderBottomColor: '#bbf7d0', // 緑系
    gap: 12,
  },
  logo: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: '#ffffff',
  },
  logoFallback: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoFallbackText: {
    fontSize: 20,
  },
  cardHeaderText: {
    flex: 1,
  },
  chainName: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1f2937',
  },
  categoryText: {
    marginTop: 2,
    fontSize: 12,
    color: '#92400e',
    fontWeight: '700',
  },
  discountText: {
    paddingHorizontal: 14,
    paddingTop: 12,
    fontSize: 15,
    fontWeight: '800',
    color: '#92400e',
  },
  descriptionText: {
    paddingHorizontal: 14,
    paddingTop: 8,
    fontSize: 13,
    color: '#475569',
    lineHeight: 18,
  },
  requirementsBox: {
    marginTop: 12,
    marginHorizontal: 14,
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  requirementsLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: '#334155',
    marginBottom: 6,
  },
  requirementsText: {
    fontSize: 13,
    color: '#334155',
    lineHeight: 18,
  },
  linkButton: {
    marginTop: 12,
    marginHorizontal: 14,
    marginBottom: 14,
    backgroundColor: '#fbbf24',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  linkButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '800',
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