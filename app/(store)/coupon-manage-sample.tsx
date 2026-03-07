import React from 'react';
import {
  Alert,
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import Footer from '@/components/Footer';

type SampleCoupon = {
  id: string;
  title: string;
  discountLabel: string;
  targetLabel: string;
  expiresAt: string;
  usageCount: number;
  status: 'active' | 'inactive' | 'expired';
};

const SAMPLE_COUPONS: SampleCoupon[] = [
  {
    id: 'sample-1',
    title: 'ランチ10%OFF',
    discountLabel: '10%OFF',
    targetLabel: '全メニュー',
    expiresAt: '2026-12-31',
    usageCount: 58,
    status: 'active',
  },
  {
    id: 'sample-2',
    title: 'ドリンク100円OFF',
    discountLabel: '100円OFF',
    targetLabel: 'ドリンクのみ',
    expiresAt: '2026-10-20',
    usageCount: 21,
    status: 'inactive',
  },
  {
    id: 'sample-3',
    title: '学祭応援クーポン',
    discountLabel: '15%OFF',
    targetLabel: 'セットメニュー',
    expiresAt: '2025-12-31',
    usageCount: 120,
    status: 'expired',
  },
];

const getStatusText = (status: SampleCoupon['status']) => {
  if (status === 'active') return '有効';
  if (status === 'inactive') return '無効';
  return '期限切れ';
};

const getStatusColor = (status: SampleCoupon['status']) => {
  if (status === 'active') return '#10b981';
  if (status === 'inactive') return '#94a3b8';
  return '#ef4444';
};

export default function CouponManageSampleScreen() {
  const router = useRouter();

  const showSampleAlert = (label: string) => {
    Alert.alert('サンプル画面', `${label}は見本表示です。`);
  };

  const renderCouponCard = ({ item }: { item: SampleCoupon }) => (
    <View style={styles.couponCard}>
      <View style={styles.couponHeader}>
        <View style={styles.couponTitleRow}>
          <Text style={styles.couponTitle}>{item.title}</Text>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
            <Text style={styles.statusText}>{getStatusText(item.status)}</Text>
          </View>
        </View>
        <Text style={styles.couponDiscount}>{item.discountLabel}</Text>
      </View>

      <View style={styles.couponInfo}>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>対象:</Text>
          <Text style={styles.infoValue}>{item.targetLabel}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>有効期限:</Text>
          <Text style={styles.infoValue}>{item.expiresAt}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>利用回数:</Text>
          <Text style={styles.infoValue}>{item.usageCount}回</Text>
        </View>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity style={styles.editButton} onPress={() => showSampleAlert('編集')}>
          <Text style={styles.editButtonText}>✏️ 編集</Text>
        </TouchableOpacity>

        {item.status !== 'expired' && (
          <TouchableOpacity
            style={[styles.toggleButton, item.status === 'active' ? styles.stopButton : styles.activateButton]}
            onPress={() => showSampleAlert(item.status === 'active' ? '停止' : '有効化')}
          >
            <Text style={styles.toggleButtonText}>{item.status === 'active' ? '⏸️ 停止' : '▶️ 有効化'}</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity style={styles.deleteButton} onPress={() => showSampleAlert('削除')}>
          <Text style={styles.deleteButtonText}>🗑️</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backButtonText}>← 戻る</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>クーポン管理（サンプル）</Text>
        <Text style={styles.headerSubtitle}>全{SAMPLE_COUPONS.length}件</Text>
      </View>

      <FlatList
        data={SAMPLE_COUPONS}
        renderItem={renderCouponCard}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
      />
      <Footer text="サンプル画面（クーポン管理）" />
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
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#d1fae5',
  },
  backButton: {
    alignSelf: 'flex-start',
    marginBottom: 8,
  },
  backButtonText: {
    color: '#10b981',
    fontSize: 15,
    fontWeight: '700',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1f2937',
  },
  headerSubtitle: {
    marginTop: 3,
    fontSize: 13,
    color: '#64748b',
  },
  listContent: {
    padding: 16,
    paddingBottom: 24,
  },
  couponCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    overflow: 'hidden',
  },
  couponHeader: {
    backgroundColor: '#f8fafc',
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  couponTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  couponTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1f2937',
    flex: 1,
    marginRight: 8,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  statusText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  couponDiscount: {
    marginTop: 8,
    fontSize: 19,
    fontWeight: '900',
    color: '#10b981',
  },
  couponInfo: {
    padding: 14,
    gap: 8,
  },
  infoRow: {
    flexDirection: 'row',
  },
  infoLabel: {
    width: 68,
    color: '#64748b',
    fontSize: 13,
    fontWeight: '700',
  },
  infoValue: {
    flex: 1,
    color: '#334155',
    fontSize: 13,
  },
  actions: {
    flexDirection: 'row',
    paddingHorizontal: 14,
    paddingBottom: 14,
    gap: 8,
  },
  editButton: {
    flex: 1,
    backgroundColor: '#f8fafc',
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    alignItems: 'center',
  },
  editButtonText: {
    color: '#334155',
    fontSize: 13,
    fontWeight: '700',
  },
  toggleButton: {
    flex: 1.4,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  activateButton: {
    backgroundColor: '#10b981',
  },
  stopButton: {
    backgroundColor: '#f59e0b',
  },
  toggleButtonText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
  deleteButton: {
    width: 46,
    backgroundColor: '#ef4444',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteButtonText: {
    color: '#ffffff',
    fontSize: 15,
  },
});
