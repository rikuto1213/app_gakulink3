// app/(user)/student.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  FlatList,
  Alert,
  Image,
  ActivityIndicator,
} from 'react-native';
import { useAuthStore } from '@/store/authStore';
import Constants from 'expo-constants';

const API_URL = Constants.expoConfig?.extra?.apiUrl || process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';

// Prismaスキーマに基づいた型定義
interface Coupon {
  id: number;
  code: number;
  title: string;
  description: string | null;
  validUntil: string | null;
  maxUsesPerUser: number;
  maxUsesTotal: number | null;
  totalUsedCount: number;
  store?: {
    id: string;
    name: string;
    category: string;
    image: string | null;
    location: string;
    distance?: number;
  };
  usedByUsers?: {
    id: number;
    status: 'UNUSED' | 'USED';
    usedCount: number;
    usedAt: string | null;
  }[];
}

const FILTER_OPTIONS = ['すべて', '未使用', '使用済み'];

export default function StudentScreen() {
  const [selectedFilter, setSelectedFilter] = useState('すべて');
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuthStore();

  useEffect(() => {
    fetchCoupons();
  }, []);

  const fetchCoupons = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/api/coupons?includeStore=true&includeUsage=true`, {
        headers: {
          'Authorization': `Bearer ${user?.token}`,
        }
      });

      if (!response.ok) {
        throw new Error('クーポンの取得に失敗しました');
      }

      const data = await response.json();
      setCoupons(data.coupons || []);
    } catch (error) {
      console.error('クーポン取得エラー:', error);
      Alert.alert('エラー', 'クーポンの読み込みに失敗しました');
    } finally {
      setLoading(false);
    }
  };

  const filteredCoupons = coupons.filter((coupon) => {
    const isUsed = coupon.usedByUsers && coupon.usedByUsers.length > 0 && 
                   coupon.usedByUsers[0].status === 'USED';
    
    if (selectedFilter === '未使用') return !isUsed;
    if (selectedFilter === '使用済み') return isUsed;
    return true;
  });

  const handleUseCoupon = async (coupon: Coupon) => {
    if (!user) {
      Alert.alert('エラー', 'ログインが必要です');
      return;
    }

    const usedCount = coupon.usedByUsers?.[0]?.usedCount || 0;
    if (usedCount >= coupon.maxUsesPerUser) {
      Alert.alert('エラー', 'このクーポンは使用回数の上限に達しています');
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
              const response = await fetch(`${API_URL}/api/coupons/${coupon.id}/use`, {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  'Authorization': `Bearer ${user.token}`,
                },
                body: JSON.stringify({ userId: user.id })
              });

              if (!response.ok) {
                throw new Error('クーポンの使用に失敗しました');
              }

              Alert.alert('成功', 'クーポンを使用しました!');
              fetchCoupons(); // リストを更新
            } catch (error) {
              console.error('クーポン使用エラー:', error);
              Alert.alert('エラー', 'クーポンの使用に失敗しました');
            }
          },
        },
      ]
    );
  };

  const renderCouponCard = ({ item }: { item: Coupon }) => {
    const isUsed = item.usedByUsers && item.usedByUsers.length > 0 && 
                   item.usedByUsers[0].status === 'USED';
    const usedCount = item.usedByUsers?.[0]?.usedCount || 0;
    const defaultImage = 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=800';

    return (
      <View style={[styles.couponCard, isUsed && styles.couponCardUsed]}>
        {isUsed && (
          <View style={styles.usedBadge}>
            <Text style={styles.usedBadgeText}>使用済み</Text>
          </View>
        )}

        {/* 店舗写真 */}
        <Image
          source={{ uri: item.store?.image || defaultImage }}
          style={styles.storeImage}
          resizeMode="cover"
        />

        {/* 店舗情報 */}
        {item.store && (
          <View style={styles.storeInfo}>
            <View style={styles.storeHeader}>
              <Text style={styles.storeName}>{item.store.name}</Text>
              {item.store.distance && (
                <Text style={styles.distance}>📍 {item.store.distance.toFixed(1)}km</Text>
              )}
            </View>
            <Text style={styles.storeCategory}>{item.store.category}</Text>
          </View>
        )}

        {/* クーポン情報 */}
        <View style={styles.couponContent}>
          <View style={styles.discountBadge}>
            <Text style={styles.studentIcon}>🎓</Text>
            <Text style={styles.discountText}>学割クーポン</Text>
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
                  {new Date(item.validUntil).toLocaleDateString('ja-JP')}まで
                </Text>
              </View>
            )}
            <View style={styles.conditionItem}>
              <Text style={styles.conditionIcon}>🔁</Text>
              <Text style={styles.conditionText}>
                {usedCount}/{item.maxUsesPerUser}回使用
              </Text>
            </View>
          </View>
        </View>

        {/* アクションボタン */}
        {!isUsed && usedCount < item.maxUsesPerUser ? (
          <TouchableOpacity
            style={styles.useButton}
            onPress={() => handleUseCoupon(item)}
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
      {loading ? (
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
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyIcon}>🎫</Text>
              <Text style={styles.emptyText}>クーポンがありません</Text>
              <Text style={styles.emptySubtext}>フィルターを変更してみてください</Text>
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
  storeImage: {
    width: '100%',
    height: 200,
    backgroundColor: '#e2e8f0',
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#64748b',
  },
});