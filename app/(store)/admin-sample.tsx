import React from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import Footer from '@/components/Footer';
import {
  HEADER_CONTENT_MAX_WIDTH,
  HEADER_MIN_HEIGHT,
  HEADER_PADDING_BOTTOM,
  HEADER_PADDING_HORIZONTAL,
  HEADER_PADDING_TOP,
} from '@/constants/layout';

const KPI_CARDS = [
  { icon: '🎫', label: '有効クーポン', value: '12件', sub: '公開中' },
  { icon: '✅', label: '本日の利用', value: '38回', sub: '前日比 +12%' },
  { icon: '📣', label: '配信中広告', value: '4件', sub: '停止中 1件' },
  { icon: '👀', label: '今週閲覧数', value: '1,284', sub: '店舗ページ' },
];

const TODO_ITEMS = [
  '期限が近いクーポンを確認する',
  '新規広告の画像差し替え',
  '週末キャンペーンの公開設定',
];

export default function AdminSampleScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerInner}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Text style={styles.backButtonText}>← 戻る</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>📊 管理画面サンプル</Text>
          <Text style={styles.headerSubtitle}>実データ接続前の見本レイアウトです</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.kpiGrid}>
          {KPI_CARDS.map((card) => (
            <View key={card.label} style={styles.kpiCard}>
              <Text style={styles.kpiIcon}>{card.icon}</Text>
              <Text style={styles.kpiValue}>{card.value}</Text>
              <Text style={styles.kpiLabel}>{card.label}</Text>
              <Text style={styles.kpiSub}>{card.sub}</Text>
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🧭 クイックアクション（サンプル）</Text>
          <View style={styles.actionsRow}>
            <TouchableOpacity style={styles.actionButton} onPress={() => router.push('/(store)/coupon-create-sample' as never)}>
              <Text style={styles.actionIcon}>➕</Text>
              <Text style={styles.actionText}>クーポン作成</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionButton} onPress={() => router.push('/(store)/coupon-manage-sample' as never)}>
              <Text style={styles.actionIcon}>📋</Text>
              <Text style={styles.actionText}>クーポン管理</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📝 本日のタスク（サンプル）</Text>
          {TODO_ITEMS.map((item) => (
            <View key={item} style={styles.todoRow}>
              <Text style={styles.todoBullet}>•</Text>
              <Text style={styles.todoText}>{item}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
      <Footer text="サンプル画面（管理画面）" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    backgroundColor: '#f0fdf4',
    minHeight: HEADER_MIN_HEIGHT,
    paddingTop: HEADER_PADDING_TOP,
    paddingBottom: HEADER_PADDING_BOTTOM,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#d1fae5',
  },
  headerInner: {
    width: '100%',
    maxWidth: HEADER_CONTENT_MAX_WIDTH,
    paddingHorizontal: HEADER_PADDING_HORIZONTAL,
  },
  backButton: {
    alignSelf: 'flex-start',
    marginBottom: 10,
  },
  backButtonText: {
    color: '#10b981',
    fontSize: 15,
    fontWeight: '700',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#111827',
  },
  headerSubtitle: {
    marginTop: 4,
    fontSize: 13,
    color: '#4b5563',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 24,
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16,
  },
  kpiCard: {
    width: '48%',
    backgroundColor: '#ffffff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#dcfce7',
    padding: 14,
  },
  kpiIcon: {
    fontSize: 22,
    marginBottom: 6,
  },
  kpiValue: {
    fontSize: 22,
    fontWeight: '800',
    color: '#166534',
  },
  kpiLabel: {
    marginTop: 2,
    fontSize: 13,
    color: '#1f2937',
    fontWeight: '700',
  },
  kpiSub: {
    marginTop: 4,
    fontSize: 12,
    color: '#64748b',
  },
  section: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 14,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 10,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  actionButton: {
    flex: 1,
    backgroundColor: '#ecfdf5',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#bbf7d0',
    paddingVertical: 14,
    alignItems: 'center',
  },
  actionIcon: {
    fontSize: 20,
  },
  actionText: {
    marginTop: 6,
    fontSize: 13,
    fontWeight: '700',
    color: '#166534',
  },
  todoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  todoBullet: {
    fontSize: 14,
    color: '#10b981',
    marginRight: 8,
    fontWeight: '700',
  },
  todoText: {
    flex: 1,
    fontSize: 14,
    color: '#334155',
  },
});
