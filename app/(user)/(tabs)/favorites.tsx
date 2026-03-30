// app/(user)/favorites.tsx
import React, { useEffect, useRef, useState } from 'react';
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
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useFavoriteStore } from '@/store/favoriteStore';
import { useAuthStore } from '@/store/authStore';
import type { StoreWithDistance } from '@/types';
import {
  HEADER_CONTENT_MAX_WIDTH,
  HEADER_MIN_HEIGHT,
  HEADER_PADDING_BOTTOM,
  HEADER_PADDING_HORIZONTAL,
  HEADER_PADDING_TOP,
} from '@/constants/layout';

export default function FavoritesScreen() {
  const router = useRouter();
  const { favorites, isLoading, error, fetchFavorites, removeFavorite, clearError } = useFavoriteStore();
  const { user } = useAuthStore();
  const [refreshing, setRefreshing] = useState(false);
  const [imageErrorStoreIds, setImageErrorStoreIds] = useState<Set<string>>(new Set());
  const previousCouponCountsRef = useRef<Map<string, number>>(new Map());
  const hasLoadedOnceRef = useRef(false);

  useEffect(() => {
    if (user?.id) {
      loadFavorites();
    }
  }, [user]);

  const loadFavorites = async () => {
    if (user?.id) {
      await fetchFavorites(user.id);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadFavorites();
    setRefreshing(false);
  };

  const handleRemoveFavorite = (store: StoreWithDistance) => {
    if (!user?.id) {
      Alert.alert('エラー', 'ログインしてください');
      return;
    }

    Alert.alert(
      'お気に入りから削除',
      `「${store.name}」をお気に入りから削除しますか?`,
      [
        { text: 'キャンセル', style: 'cancel' },
        {
          text: '削除',
          style: 'destructive',
          onPress: async () => {
            try {
              await removeFavorite(user.id, store.id);
            } catch (err) {
              Alert.alert('エラー', 'お気に入りの削除に失敗しました');
            }
          },
        },
      ]
    );
  };

  const handleStorePress = (storeId: string) => {
    // 店舗詳細画面への遷移（実装する場合）
    // router.push(`/(user)/store/${storeId}`);
  };

  const handleExplorePress = () => {
    router.push('/(user)/stores');
  };

  useEffect(() => {
    if (error) {
      Alert.alert('エラー', error, [
        { text: 'OK', onPress: clearError }
      ]);
    }
  }, [error]);

  useEffect(() => {
    if (!user?.id) return;

    const previousCounts = previousCouponCountsRef.current;
    const nextCounts = new Map<string, number>();
    const notifications: string[] = [];

    favorites.forEach((store) => {
      const currentCount = store.activeCoupons ?? 0;
      const previousCount = previousCounts.get(store.id);

      if (previousCount !== undefined && currentCount > previousCount) {
        const diff = currentCount - previousCount;
        notifications.push(`「${store.name}」で新着クーポン${diff}件`);
      }

      nextCounts.set(store.id, currentCount);
    });

    previousCouponCountsRef.current = nextCounts;

    if (hasLoadedOnceRef.current && notifications.length > 0) {
      Alert.alert('新着クーポン', notifications.join('\n'));
    }

    if (!hasLoadedOnceRef.current) {
      hasLoadedOnceRef.current = true;
    }
  }, [favorites, user?.id]);

  const renderStoreCard = ({ item }: { item: StoreWithDistance }) => {
    const ratingValue = typeof item.rating === 'number' ? item.rating : Number(item.rating);
    const hasValidRating = Number.isFinite(ratingValue);

    return (
    <TouchableOpacity
      style={styles.storeCard}
      onPress={() => handleStorePress(item.id)}
      activeOpacity={0.7}
    >
      {/* 新着クーポンバッジ（仮データ） */}
      {item.hasStudentDiscount && (
        <View style={styles.newBadge}>
          <Text style={styles.newBadgeText}>🆕 新着</Text>
        </View>
      )}

      <View style={styles.cardContent}>
        {/* 店舗画像 */}
        <View style={styles.storeImageContainer}>
          {typeof item.image === 'string' &&
          item.image.startsWith('http') &&
          !imageErrorStoreIds.has(item.id) ? (
            <Image
              source={{ uri: item.image }}
              style={styles.storePhoto}
              resizeMode="cover"
              onError={() =>
                setImageErrorStoreIds((prev) => new Set(prev).add(item.id))
              }
            />
          ) : (
            <Text style={styles.storeImage}>{item.image || '🏪'}</Text>
          )}
        </View>

        {/* 店舗情報 */}
        <View style={styles.storeInfo}>
          <View style={styles.storeHeader}>
            <Text style={styles.storeName} numberOfLines={1}>{item.name}</Text>
            <TouchableOpacity
              style={styles.favoriteButton}
              onPress={() => handleRemoveFavorite(item)}
            >
              <Text style={styles.favoriteIcon}>❤️</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.storeCategory}>{item.category}</Text>

          <View style={styles.storeDetails}>
            {hasValidRating && (
              <View style={styles.ratingContainer}>
                <Text style={styles.ratingStar}>⭐</Text>
                <Text style={styles.ratingText}>{ratingValue.toFixed(1)}</Text>
              </View>
            )}
            {/* 距離表示は不要なので削除 */}
          </View>

          <Text style={styles.address} numberOfLines={1}>{item.location}</Text>
        </View>
      </View>

      {/* クーポン情報 */}
      {item.activeCoupons !== undefined && item.activeCoupons > 0 && (
        <View style={styles.couponSection}>
          <View style={styles.couponInfo}>
            <Text style={styles.couponCount}>
              🎫 {item.activeCoupons}件のクーポン利用可能
            </Text>
          </View>
          <TouchableOpacity
            style={styles.viewButton}
            onPress={() =>
              router.push({
                pathname: '/(user)/store/[storeId]',
                params: { storeId: item.id },
              })
            }
          >
            <Text style={styles.viewButtonText}>詳細を見る →</Text>
          </TouchableOpacity>
        </View>
      )}
    </TouchableOpacity>
    );
  };

  if (isLoading && favorites.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <View style={styles.headerInner}>
            <View style={styles.headerTop}>
              <Text style={styles.headerTitle}>❤️ お気に入り</Text>
            </View>
            <Text style={styles.headerSubtitle}>お気に入りの店舗</Text>
          </View>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#667eea" />
          <Text style={styles.loadingText}>読み込み中...</Text>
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
            <Text style={styles.headerTitle}>❤️ お気に入り</Text>
            <View style={styles.countBadge}>
              <Text style={styles.countBadgeText}>{favorites.length}件</Text>
            </View>
          </View>
          <Text style={styles.headerSubtitle}>お気に入りの店舗</Text>
        </View>
      </View>

      {/* 通知設定 */}
      <View style={styles.notificationBanner}>
        <Text style={styles.notificationIcon}>🔔</Text>
        <View style={styles.notificationContent}>
          <Text style={styles.notificationTitle}>新着クーポン通知</Text>
          <Text style={styles.notificationText}>
            お気に入り店舗の新着クーポンを通知でお知らせ
          </Text>
        </View>
        <TouchableOpacity style={styles.notificationButton}>
          <Text style={styles.notificationButtonText}>ON</Text>
        </TouchableOpacity>
      </View>

      {/* 店舗リスト */}
      <FlatList
        data={favorites}
        renderItem={renderStoreCard}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#667eea']}
            tintColor="#667eea"
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>💔</Text>
            <Text style={styles.emptyText}>お気に入りがありません</Text>
            <Text style={styles.emptySubtext}>
              気になる店舗をお気に入りに追加しましょう!
            </Text>
            <TouchableOpacity
              style={styles.exploreButton}
              onPress={handleExplorePress}
            >
              <Text style={styles.exploreButtonText}>店舗を探す</Text>
            </TouchableOpacity>
          </View>
        }
      />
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
  countBadge: {
    backgroundColor: '#fee2e2',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  countBadgeText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#dc2626',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#64748b',
  },
  notificationBanner: {
    flexDirection: 'row',
    backgroundColor: '#dbeafe',
    paddingHorizontal: 16,
    paddingVertical: 12,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#93c5fd',
  },
  notificationIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  notificationContent: {
    flex: 1,
  },
  notificationTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#1e40af',
    marginBottom: 2,
  },
  notificationText: {
    fontSize: 11,
    color: '#1e3a8a',
  },
  notificationButton: {
    backgroundColor: '#3b82f6',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 16,
  },
  notificationButtonText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  listContent: {
    padding: 16,
  },
  storeCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  newBadge: {
    backgroundColor: '#ef4444',
    paddingHorizontal: 12,
    paddingVertical: 6,
    position: 'absolute',
    top: 12,
    left: 12,
    borderRadius: 12,
    zIndex: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  newBadgeText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  cardContent: {
    flexDirection: 'row',
    padding: 16,
  },
  storeImageContainer: {
    width: 80,
    height: 80,
    backgroundColor: '#f1f5f9',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  storeImage: {
    fontSize: 40,
  },
  storePhoto: {
    width: 80,
    height: 80,
    borderRadius: 12,
  },
  storeInfo: {
    flex: 1,
  },
  storeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  storeName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a202c',
    flex: 1,
  },
  favoriteButton: {
    padding: 4,
  },
  favoriteIcon: {
    fontSize: 20,
  },
  storeCategory: {
    fontSize: 13,
    color: '#667eea',
    fontWeight: '600',
    marginBottom: 6,
  },
  storeDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 12,
  },
  ratingStar: {
    fontSize: 14,
    marginRight: 2,
  },
  ratingText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1a202c',
  },
  distance: {
    fontSize: 12,
    color: '#64748b',
  },
  address: {
    fontSize: 12,
    color: '#94a3b8',
  },
  couponSection: {
    backgroundColor: '#fef3c7',
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#fcd34d',
  },
  couponInfo: {
    flex: 1,
  },
  couponCount: {
    fontSize: 13,
    fontWeight: '600',
    color: '#92400e',
  },
  viewButton: {
    backgroundColor: '#fbbf24',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  viewButtonText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: 'bold',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
    paddingHorizontal: 40,
  },
  emptyIcon: {
    fontSize: 80,
    marginBottom: 20,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#334155',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  exploreButton: {
    backgroundColor: '#667eea',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 12,
    shadowColor: '#667eea',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  exploreButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 80,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#64748b',
  },
});
