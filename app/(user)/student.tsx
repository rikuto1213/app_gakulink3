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

const FILTER_OPTIONS = ['すべて', '未使用', '使用済み'];

export default function StudentScreen() {
  const [selectedFilter, setSelectedFilter] = useState('すべて');
  const [coupons, setCoupons] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 初回読み込み
  useEffect(() => {
    fetchCoupons();
  }, []);

  // クーポン取得
  const fetchCoupons = async () => {
    try {
      setError(null);
      const response = await apiClient.get<any[]>('/api/coupons');
      
      if (response.success && response.data) {
        setCoupons(Array.isArray(response.data) ? response.data : []);
      } else {
        setError(response.error || '取得に失敗しました');
        setCoupons([]);
      }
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
    if (selectedFilter === '未使用') return !coupon.isUsed;
    if (selectedFilter === '使用済み') return coupon.isUsed;
    return true;
  });

  // クーポン使用
  const handleUseCoupon = (couponId: number, couponTitle: string) => {
    Alert.alert(
      'クーポンを使用',
      `「${couponTitle}」を使用しますか?\n\n店舗で学生証を提示してください。`,
      [
        { text: 'キャンセル', style: 'cancel' },
        {
          text: '使用する',
          onPress: async () => {
            try {
              // TODO: クーポン使用API呼び出し
              Alert.alert('成功', 'クーポンを使用しました!');
              fetchCoupons(); // 再読み込み
            } catch (error) {
              Alert.alert('エラー', 'クーポンの使用に失敗しました');
            }
          },
        },
      ]
    );
  };

  const renderCouponCard = ({ item }: { item: any }) => (
    <View style={[styles.couponCard, item.isUsed && styles.couponCardUsed]}>
      {item.isUsed && (
        <View style={styles.usedBadge}>
          <Text style={styles.usedBadgeText}>使用済み</Text>
        </View>
      )}

      {/* 店舗情報 */}
      <View style={styles.storeInfo}>
        <View style={styles.storeHeader}>
          <Text style={styles.storeName}>{item.storeName}</Text>
          {item.storeDistance && (
            <Text style={styles.distance}>📍 {item.storeDistance.toFixed(1)}km</Text>
          )}
        </View>
        <Text style={styles.storeCategory}>{item.storeCategory}</Text>
      </View>

      {/* クーポン情報 */}
      <View style={styles.couponContent}>
        <View style={styles.discountBadge}>
          <Text style={styles.studentIcon}>🎓</Text>
          <Text style={styles.discountText}>{item.discount}</Text>
        </View>

        <Text style={styles.couponTitle}>{item.title}</Text>
        
        {item.description && (
          <Text style={styles.couponDescription}>{item.description}</Text>
        )}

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
            <Text style={styles.conditionText}>{item.usageLimit}</Text>
          </View>
        </View>
      </View>

      {/* アクションボタン */}
      {!item.isUsed ? (
        <TouchableOpacity
          style={styles.useButton}
          onPress={() => handleUseCoupon(item.id, item.title)}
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
    padding: 20,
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