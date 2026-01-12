// app/(store)/dashboard.tsx
import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';

// 仮の統計データ
const STATS = {
  totalCoupons: 8,
  activeCoupons: 5,
  totalUsage: 342,
  thisMonthUsage: 89,
  favoriteCount: 156,
  viewCount: 1247,
};

const RECENT_USAGE = [
  { id: '1', couponTitle: 'ランチ10%OFF', date: '2026-01-12 14:32', user: '学生A' },
  { id: '2', couponTitle: '学割ドリンク無料', date: '2026-01-12 13:15', user: '学生B' },
  { id: '3', couponTitle: 'ランチ10%OFF', date: '2026-01-12 12:45', user: '学生C' },
  { id: '4', couponTitle: 'テイクアウト5%OFF', date: '2026-01-11 18:20', user: '学生D' },
  { id: '5', couponTitle: '学割ドリンク無料', date: '2026-01-11 15:30', user: '学生E' },
];

export default function StoreDashboardScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* ヘッダー */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>📊 ダッシュボード</Text>
          <Text style={styles.headerSubtitle}>店舗の利用状況を確認</Text>
        </View>

        {/* 統計カード */}
        <View style={styles.statsGrid}>
          <View style={[styles.statCard, styles.statCardPrimary]}>
            <Text style={styles.statIcon}>🎫</Text>
            <Text style={styles.statValue}>{STATS.activeCoupons}</Text>
            <Text style={styles.statLabel}>有効クーポン</Text>
            <Text style={styles.statSubtext}>全{STATS.totalCoupons}件中</Text>
          </View>

          <View style={[styles.statCard, styles.statCardSuccess]}>
            <Text style={styles.statIcon}>✅</Text>
            <Text style={styles.statValue}>{STATS.thisMonthUsage}</Text>
            <Text style={styles.statLabel}>今月の利用</Text>
            <Text style={styles.statSubtext}>累計{STATS.totalUsage}回</Text>
          </View>

          <View style={[styles.statCard, styles.statCardWarning]}>
            <Text style={styles.statIcon}>❤️</Text>
            <Text style={styles.statValue}>{STATS.favoriteCount}</Text>
            <Text style={styles.statLabel}>お気に入り</Text>
            <Text style={styles.statSubtext}>登録ユーザー</Text>
          </View>

          <View style={[styles.statCard, styles.statCardInfo]}>
            <Text style={styles.statIcon}>👀</Text>
            <Text style={styles.statValue}>{STATS.viewCount}</Text>
            <Text style={styles.statLabel}>今月の閲覧</Text>
            <Text style={styles.statSubtext}>店舗ページ</Text>
          </View>
        </View>

        {/* クイックアクション */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>クイックアクション</Text>
          <View style={styles.quickActions}>
            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => router.push('/(store)/create-coupon')}
            >
              <Text style={styles.actionIcon}>➕</Text>
              <Text style={styles.actionText}>クーポン作成</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => router.push('/(store)/coupons')}
            >
              <Text style={styles.actionIcon}>📋</Text>
              <Text style={styles.actionText}>クーポン管理</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionCard}>
              <Text style={styles.actionIcon}>⚙️</Text>
              <Text style={styles.actionText}>店舗情報編集</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionCard}>
              <Text style={styles.actionIcon}>📈</Text>
              <Text style={styles.actionText}>詳細分析</Text>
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
            {RECENT_USAGE.map((usage) => (
              <View key={usage.id} style={styles.usageItem}>
                <View style={styles.usageIcon}>
                  <Text style={styles.usageIconText}>✓</Text>
                </View>
                <View style={styles.usageInfo}>
                  <Text style={styles.usageTitle}>{usage.couponTitle}</Text>
                  <Text style={styles.usageDate}>{usage.date}</Text>
                </View>
                <View style={styles.usageBadge}>
                  <Text style={styles.usageBadgeText}>{usage.user}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* 人気クーポンランキング */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🏆 人気クーポンランキング</Text>
          
          <View style={styles.rankingCard}>
            <View style={styles.rankingItem}>
              <Text style={styles.rankingNumber}>1</Text>
              <View style={styles.rankingInfo}>
                <Text style={styles.rankingTitle}>学割ドリンク無料</Text>
                <Text style={styles.rankingCount}>128回利用</Text>
              </View>
            </View>

            <View style={styles.rankingItem}>
              <Text style={styles.rankingNumber}>2</Text>
              <View style={styles.rankingInfo}>
                <Text style={styles.rankingTitle}>ランチ10%OFF</Text>
                <Text style={styles.rankingCount}>89回利用</Text>
              </View>
            </View>

            <View style={styles.rankingItem}>
              <Text style={styles.rankingNumber}>3</Text>
              <View style={styles.rankingInfo}>
                <Text style={styles.rankingTitle}>テイクアウト5%OFF</Text>
                <Text style={styles.rankingCount}>67回利用</Text>
              </View>
            </View>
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
});