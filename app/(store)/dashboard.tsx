// app/(store)/dashboard.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import apiClient from '@/services/api';
import { useAuthStore } from '@/store/authStore';
import StoreAccountSidebar from '@/components/StoreAccountSidebar';
import Footer from '@/components/Footer';

let storeStatsRouteAvailability: 'unknown' | 'available' | 'missing' = 'unknown';
let storeStatsRouteMissingAt = 0;

// /api/store/stats が一時的に未デプロイだったケースから自然復帰できるように、
// "missing" 判定を一定時間で再チェックする（ログノイズを抑えつつ復帰）。
const STORE_STATS_MISSING_TTL_MS = 60_000;

export default function StoreDashboardScreen() {
  const router = useRouter();
  const { storeUser, isAuthenticated, userType } = useAuthStore();
  const [stats, setStats] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);

  const isFetchingRef = React.useRef(false);

  useEffect(() => {
    // storeUser が復元されるタイミングでも再取得できるようにする
    fetchStats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storeUser?.storeId]);

  // タブ切り替え/画面復帰時に統計を更新（作成/編集後に数がズレる問題の対策）
  useFocusEffect(
    React.useCallback(() => {
      fetchStats();
      return () => {};
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [storeUser?.storeId])
  );

  const fetchStats = async () => {
    if (isFetchingRef.current) return;
    isFetchingRef.current = true;

    if (!storeUser?.storeId) {
      setIsLoading(false);
      isFetchingRef.current = false;
      return;
    }

    try {
      if (
        storeStatsRouteAvailability === 'missing' &&
        storeStatsRouteMissingAt > 0 &&
        Date.now() - storeStatsRouteMissingAt > STORE_STATS_MISSING_TTL_MS
      ) {
        storeStatsRouteAvailability = 'unknown';
      }

      // 1回404になったら以降は /api/store/stats を叩かない（ログノイズ対策）
      if (storeStatsRouteAvailability !== 'missing') {
        const response = await apiClient.get('/api/store/stats');
        if (response.success && response.data) {
          storeStatsRouteAvailability = 'available';
          setStats(response.data);
          return;
        }
        if (response.statusCode === 404) {
          storeStatsRouteAvailability = 'missing';
          storeStatsRouteMissingAt = Date.now();
        }
      }

      const fallback = await apiClient.get(`/api/admin/stores/${storeUser.storeId}/stats`);
      if (fallback.success && fallback.data) {
        setStats(fallback.data);
        return;
      }
    } catch (error) {
      console.error('Stats fetch error:', error);
    } finally {
      setIsLoading(false);
      isFetchingRef.current = false;
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchStats();
    setRefreshing(false);
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#10b981" />
        </View>
      </SafeAreaView>
    );
  }

  if (!stats) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>データの取得に失敗しました</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StoreAccountSidebar visible={isAccountOpen} onClose={() => setIsAccountOpen(false)} />
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* ヘッダー */}
        <View style={styles.header}>
          <View style={styles.headerRow}>
            <View style={styles.headerText}>
              <Text style={styles.headerTitle}>
                📊 {storeUser?.store?.name ? `${storeUser.store.name}様` : 'ダッシュボード'}
              </Text>
              <Text style={styles.headerSubtitle}>店舗の利用状況を確認</Text>
            </View>

            <TouchableOpacity
              style={styles.accountButton}
              onPress={() => setIsAccountOpen(true)}
              accessibilityRole="button"
              accessibilityLabel="店舗メニュー"
            >
              <Text style={styles.accountIcon}>👤</Text>
              {isAuthenticated && <View style={styles.accountBadge} />}
            </TouchableOpacity>
          </View>
        </View>

        {/* 統計カード */}
        <View style={styles.statsGrid}>
          <View style={[styles.statCard, styles.statCardPrimary]}>
            <Text style={styles.statIcon}>🎫</Text>
            <Text style={styles.statValue}>{stats.activeCoupons}</Text>
            <Text style={styles.statLabel}>有効クーポン</Text>
            <Text style={styles.statSubtext}>全{stats.totalCoupons}件中</Text>
          </View>

          <View style={[styles.statCard, styles.statCardSuccess]}>
            <Text style={styles.statIcon}>✅</Text>
            <Text style={styles.statValue}>{stats.thisMonthUsage}</Text>
            <Text style={styles.statLabel}>今月の利用</Text>
            <Text style={styles.statSubtext}>累計{stats.totalUsage}回</Text>
          </View>

          <View style={[styles.statCard, styles.statCardWarning]}>
            <Text style={styles.statIcon}>❤️</Text>
            <Text style={styles.statValue}>{stats.favoriteCount}</Text>
            <Text style={styles.statLabel}>お気に入り</Text>
            <Text style={styles.statSubtext}>登録ユーザー</Text>
          </View>

          <View style={[styles.statCard, styles.statCardInfo]}>
            <Text style={styles.statIcon}>👀</Text>
            <Text style={styles.statValue}>{stats.viewCount}</Text>
            <Text style={styles.statLabel}>今月の閲覧</Text>
            <Text style={styles.statSubtext}>店舗ページ</Text>
          </View>
        </View>

        {/* クイックアクション */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>クイックアクション</Text>
          <View style={styles.quickActions}>
            <TouchableOpacity
              style={[styles.actionCard, userType === 'guest' && { opacity: 0.5 }]}
              onPress={() => {
                if (userType === 'guest') {
                  Alert.alert('ゲストモードでは利用できません', 'この機能はログイン後にご利用ください');
                  return;
                }
                router.push('/(store)/create-coupon');
              }}
              disabled={userType === 'guest'}
            >
              <Text style={styles.actionIcon}>➕</Text>
              <Text style={styles.actionText}>クーポン作成</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionCard, userType === 'guest' && { opacity: 0.5 }]}
              onPress={() => {
                if (userType === 'guest') {
                  Alert.alert('ゲストモードでは利用できません', 'この機能はログイン後にご利用ください');
                  return;
                }
                router.push('/(store)/coupons');
              }}
              disabled={userType === 'guest'}
            >
              <Text style={styles.actionIcon}>📋</Text>
              <Text style={styles.actionText}>クーポン管理</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionCard, userType === 'guest' && { opacity: 0.5 }]}
              onPress={() => {
                if (userType === 'guest') {
                  Alert.alert('ゲストモードでは利用できません', 'この機能はログイン後にご利用ください');
                  return;
                }
                router.push('/(store)/store-ad');
              }}
              accessibilityRole="button"
              accessibilityLabel="広告作成"
              disabled={userType === 'guest'}
            >
              <Text style={styles.actionIcon}>📣</Text>
              <Text style={styles.actionText}>広告作成</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionCard, userType === 'guest' && { opacity: 0.5 }]}
              onPress={() => {
                if (userType === 'guest') {
                  Alert.alert('ゲストモードでは利用できません', 'この機能はログイン後にご利用ください');
                  return;
                }
                router.push('/(store)/ads');
              }}
              accessibilityRole="button"
              accessibilityLabel="広告編集"
              disabled={userType === 'guest'}
            >
              <Text style={styles.actionIcon}>🛠️</Text>
              <Text style={styles.actionText}>広告編集</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 最近の利用履歴 */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>最近の利用履歴</Text>
            <TouchableOpacity>
              <Text style={styles.viewAllText}>すべて見る →</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.usageList}>
            {stats.recentUsage && stats.recentUsage.length > 0 ? (
              stats.recentUsage.map((usage: any) => (
                <View key={usage.id} style={styles.usageItem}>
                  <View style={styles.usageIcon}>
                    <Text style={styles.usageIconText}>✓</Text>
                  </View>
                  <View style={styles.usageInfo}>
                    <Text style={styles.usageTitle}>{usage.couponTitle}</Text>
                    <Text style={styles.usageDate}>
                      {new Date(usage.date).toLocaleString('ja-JP')}
                    </Text>
                  </View>
                  <View style={styles.usageBadge}>
                    <Text style={styles.usageBadgeText}>{usage.user}</Text>
                  </View>
                </View>
              ))
            ) : (
              <View style={styles.emptyUsage}>
                <Text style={styles.emptyText}>利用履歴がありません</Text>
              </View>
            )}
          </View>
        </View>

        {/* 人気クーポンランキング */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🏆 人気クーポンランキング</Text>
          
          <View style={styles.rankingCard}>
            {stats.ranking && stats.ranking.length > 0 ? (
              stats.ranking.slice(0, 3).map((item: any, index: number) => (
                <View key={item.id} style={styles.rankingItem}>
                  <Text style={styles.rankingNumber}>{index + 1}</Text>
                  <View style={styles.rankingInfo}>
                    <Text style={styles.rankingTitle}>{item.title}</Text>
                    <Text style={styles.rankingCount}>{item.totalUsage}回利用</Text>
                  </View>
                </View>
              ))
            ) : (
              <View style={styles.emptyRanking}>
                <Text style={styles.emptyText}>ランキングデータがありません</Text>
              </View>
            )}
          </View>
        </View>

        {/* ヒント */}
        <View style={styles.tipCard}>
          <Text style={styles.tipIcon}>💡</Text>
          <View style={styles.tipContent}>
            <Text style={styles.tipTitle}>集客のヒント</Text>
            <Text style={styles.tipText}>
              学割クーポンは平均2倍の利用率!学生をターゲットにしたクーポンで集客アップを狙いましょう。
            </Text>
          </View>
        </View>
      </ScrollView>
      <Footer />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 24,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerText: {
    flex: 1,
    paddingRight: 12,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1a202c',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#64748b',
  },
  accountButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    position: 'relative',
  },
  accountIcon: {
    fontSize: 22,
  },
  accountBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#10b981',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    minWidth: '47%',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
  },
  statCardPrimary: {
    backgroundColor: '#dbeafe',
  },
  statCardSuccess: {
    backgroundColor: '#d1fae5',
  },
  statCardWarning: {
    backgroundColor: '#fed7aa',
  },
  statCardInfo: {
    backgroundColor: '#e0e7ff',
  },
  statIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  statValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1a202c',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#475569',
    marginBottom: 2,
  },
  statSubtext: {
    fontSize: 12,
    color: '#64748b',
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1a202c',
  },
  viewAllText: {
    fontSize: 14,
    color: '#10b981',
    fontWeight: '600',
  },
  quickActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  actionCard: {
    flex: 1,
    minWidth: '47%',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  actionIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  actionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#334155',
    textAlign: 'center',
  },
  usageList: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    overflow: 'hidden',
  },
  usageItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  usageIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#d1fae5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  usageIconText: {
    fontSize: 18,
  },
  usageInfo: {
    flex: 1,
  },
  usageTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a202c',
    marginBottom: 2,
  },
  usageDate: {
    fontSize: 12,
    color: '#64748b',
  },
  usageBadge: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  usageBadgeText: {
    fontSize: 12,
    color: '#475569',
    fontWeight: '600',
  },
  rankingCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
  },
  rankingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  rankingNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#fef3c7',
    textAlign: 'center',
    lineHeight: 32,
    fontSize: 16,
    fontWeight: 'bold',
    color: '#92400e',
    marginRight: 12,
  },
  rankingInfo: {
    flex: 1,
  },
  rankingTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a202c',
    marginBottom: 2,
  },
  rankingCount: {
    fontSize: 12,
    color: '#64748b',
  },
  tipCard: {
    flexDirection: 'row',
    backgroundColor: '#dbeafe',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#93c5fd',
  },
  tipIcon: {
    fontSize: 32,
    marginRight: 12,
  },
  tipContent: {
    flex: 1,
  },
  tipTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1e40af',
    marginBottom: 4,
  },
  tipText: {
    fontSize: 13,
    color: '#1e3a8a',
    lineHeight: 18,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 16,
    color: '#64748b',
  },
  emptyUsage: {
    padding: 20,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#64748b',
  },
  emptyRanking: {
    padding: 20,
    alignItems: 'center',
  },
});