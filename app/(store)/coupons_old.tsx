// app/(store)/coupons.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  FlatList,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  HEADER_MIN_HEIGHT,
  HEADER_PADDING_BOTTOM,
  HEADER_PADDING_HORIZONTAL,
  HEADER_PADDING_TOP,
} from '@/constants/layout';

type CouponStatus = 'active' | 'inactive' | 'expired';

type MockCoupon = {
  id: string;
  title: string;
  status: CouponStatus;
  discount: string;
  target: string;
  studentOnly: boolean;
  usageLimit: string;
  expiresAt: string;
  usageCount: number;
};

// 仮のクーポンデータ
const MOCK_COUPONS: MockCoupon[] = [
  {
    id: '1',
    title: 'ランチ10%OFF',
    status: 'active',
    discount: '10%OFF',
    target: '全メニュー',
    studentOnly: false,
    usageLimit: '1人1回まで',
    expiresAt: '2026-03-31',
    usageCount: 45,
  },
  {
    id: '2',
    title: '学割ドリンク無料',
    status: 'active',
    discount: 'ドリンク無料',
    target: 'ドリンク全種',
    studentOnly: true,
    usageLimit: '毎日OK',
    expiresAt: '2026-12-31',
    usageCount: 128,
  },
  {
    id: '3',
    title: '冬の特別クーポン',
    status: 'expired',
    discount: '20%OFF',
    target: '全メニュー',
    studentOnly: false,
    usageLimit: '1人1回まで',
    expiresAt: '2025-12-31',
    usageCount: 89,
  },
  {
    id: '4',
    title: 'テイクアウト5%OFF',
    status: 'inactive',
    discount: '5%OFF',
    target: 'テイクアウトのみ',
    studentOnly: false,
    usageLimit: '制限なし',
    expiresAt: '2026-06-30',
    usageCount: 12,
  },
];

const getStatusColor = (status: CouponStatus) => {
  switch (status) {
    case 'active':
      return '#10b981';
    case 'inactive':
      return '#94a3b8';
    case 'expired':
      return '#ef4444';
    default:
      return '#94a3b8';
  }
};

const getStatusText = (status: CouponStatus) => {
  switch (status) {
    case 'active':
      return '有効';
    case 'inactive':
      return '無効';
    case 'expired':
      return '期限切れ';
    default:
      return '不明';
  }
};

export default function StoreCouponsScreen() {
  const router = useRouter();
  const [coupons, setCoupons] = useState(MOCK_COUPONS);

  const handleToggleStatus = (id: string) => {
    Alert.alert(
      'クーポンの状態変更',
      'このクーポンの公開状態を変更しますか?',
      [
        { text: 'キャンセル', style: 'cancel' },
        {
          text: '変更する',
          onPress: () => {
            setCoupons(coupons.map(c => {
              if (c.id === id && c.status !== 'expired') {
                return { ...c, status: c.status === 'active' ? 'inactive' : 'active' };
              }
              return c;
            }));
          },
        },
      ]
    );
  };

  const handleEdit = (id: string) => {
    router.push({
      pathname: '/(store)/create-coupon',
      params: { couponId: id }
    });
  };

  const handleDelete = (id: string) => {
    Alert.alert(
      'クーポンの削除',
      'このクーポンを削除してもよろしいですか?',
      [
        { text: 'キャンセル', style: 'cancel' },
        {
          text: '削除',
          style: 'destructive',
          onPress: () => {
            setCoupons(coupons.filter(c => c.id !== id));
            Alert.alert('成功', 'クーポンを削除しました');
          },
        },
      ]
    );
  };

  const renderCouponCard = ({ item }: { item: typeof MOCK_COUPONS[0] }) => (
    <View style={styles.couponCard}>
      {/* ヘッダー */}
      <View style={styles.couponHeader}>
        <View style={styles.couponTitleRow}>
          <Text style={styles.couponTitle}>{item.title}</Text>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
            <Text style={styles.statusText}>{getStatusText(item.status)}</Text>
          </View>
        </View>
        <Text style={styles.couponDiscount}>{item.discount}</Text>
      </View>

      {/* 情報 */}
      <View style={styles.couponInfo}>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>対象:</Text>
          <Text style={styles.infoValue}>{item.target}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>利用条件:</Text>
          <Text style={styles.infoValue}>
            {item.studentOnly ? '学生証必須 / ' : ''}{item.usageLimit}
          </Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>有効期限:</Text>
          <Text style={styles.infoValue}>{item.expiresAt}まで</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>利用回数:</Text>
          <Text style={styles.infoValue}>{item.usageCount}回</Text>
        </View>
      </View>

      {/* アクションボタン */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => handleEdit(item.id)}
        >
          <Text style={styles.editButtonText}>✏️ 編集</Text>
        </TouchableOpacity>

        {item.status !== 'expired' && (
          <TouchableOpacity
            style={[
              styles.toggleButton,
              item.status === 'active' ? styles.stopButton : styles.activateButton
            ]}
            onPress={() => handleToggleStatus(item.id)}
          >
            <Text style={styles.toggleButtonText}>
              {item.status === 'active' ? '⏸️ 停止' : '▶️ 有効化'}
            </Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => handleDelete(item.id)}
        >
          <Text style={styles.deleteButtonText}>🗑️</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* ヘッダー */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>クーポン管理</Text>
        <Text style={styles.headerSubtitle}>全{coupons.length}件</Text>
      </View>

      {/* クーポンリスト */}
      <FlatList
        data={coupons}
        renderItem={renderCouponCard}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>📋</Text>
            <Text style={styles.emptyText}>クーポンがありません</Text>
            <Text style={styles.emptySubtext}>新しいクーポンを作成しましょう!</Text>
          </View>
        }
      />

      {/* 作成ボタン */}
      <TouchableOpacity
        style={styles.createButton}
        onPress={() => router.push('/(store)/create-coupon')}
      >
        <Text style={styles.createButtonText}>+ 新規クーポン作成</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    backgroundColor: '#ffffff',
    minHeight: HEADER_MIN_HEIGHT,
    paddingHorizontal: HEADER_PADDING_HORIZONTAL,
    paddingTop: HEADER_PADDING_TOP,
    paddingBottom: HEADER_PADDING_BOTTOM,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1a202c',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#64748b',
  },
  listContent: {
    padding: 16,
  },
  couponCard: {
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
  couponHeader: {
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  couponTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  couponTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a202c',
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  couponDiscount: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#10b981',
  },
  couponInfo: {
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  infoLabel: {
    fontSize: 13,
    color: '#64748b',
    width: 80,
  },
  infoValue: {
    fontSize: 13,
    color: '#334155',
    flex: 1,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  editButton: {
    flex: 1,
    backgroundColor: '#f1f5f9',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  editButtonText: {
    color: '#475569',
    fontSize: 14,
    fontWeight: '600',
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  stopButton: {
    backgroundColor: '#fef3c7',
  },
  activateButton: {
    backgroundColor: '#d1fae5',
  },
  toggleButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a202c',
  },
  deleteButton: {
    backgroundColor: '#fee2e2',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    justifyContent: 'center',
  },
  deleteButtonText: {
    fontSize: 18,
  },
  createButton: {
    backgroundColor: '#10b981',
    marginHorizontal: 16,
    marginVertical: 16,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#10b981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  createButtonText: {
    color: '#ffffff',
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