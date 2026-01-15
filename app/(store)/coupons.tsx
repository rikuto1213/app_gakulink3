// app/(store)/coupons.tsx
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
import { useRouter } from 'expo-router';
import apiClient from '@/services/api';
import { useAuthStore } from '@/store/authStore';

type CouponStatus = 'active' | 'inactive' | 'expired';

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
  const { user } = useAuthStore();
  const [coupons, setCoupons] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchCoupons();
  }, []);

  const fetchCoupons = async () => {
    if (!user?.storeId) return;
    
    try {
      const response = await apiClient.get(`/api/admin/stores/${user.storeId}/coupons`);
      if (response.success && response.data) {
        setCoupons(Array.isArray(response.data) ? response.data : []);
      }
    } catch (error) {
      console.error('Coupons fetch error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchCoupons();
    setRefreshing(false);
  };

  const handleToggleStatus = async (id: string, currentStatus: CouponStatus) => {
    if (!user?.storeId) return;
    
    Alert.alert(
      'クーポンの状態変更',
      'このクーポンの公開状態を変更しますか?',
      [
        { text: 'キャンセル', style: 'cancel' },
        {
          text: '変更する',
          onPress: async () => {
            try {
              const response = await apiClient.put(
                `/api/admin/stores/${user.storeId}/coupons/${id}/toggle`,
                {}
              );
              if (response.success) {
                Alert.alert('成功', response.data?.message || '状態を変更しました');
                fetchCoupons();
              } else {
                Alert.alert('エラー', response.error || '変更に失敗しました');
              }
            } catch (error) {
              Alert.alert('エラー', '状態変更に失敗しました');
            }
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

  const handleDelete = async (id: string) => {
    if (!user?.storeId) return;
    
    Alert.alert(
      'クーポンの削除',
      'このクーポンを削除してもよろしいですか?',
      [
        { text: 'キャンセル', style: 'cancel' },
        {
          text: '削除',
          style: 'destructive',
          onPress: async () => {
            try {
              const response = await apiClient.delete(
                `/api/admin/stores/${user.storeId}/coupons/${id}`
              );
              if (response.success) {
                Alert.alert('成功', 'クーポンを削除しました');
                fetchCoupons();
              } else {
                Alert.alert('エラー', response.error || '削除に失敗しました');
              }
            } catch (error) {
              Alert.alert('エラー', 'クーポンの削除に失敗しました');
            }
          },
        },
      ]
    );
  };

  const getDiscountDisplay = (item: any) => {
    if (item.discountType === 'percentage') return `${item.discountValue}%OFF`;
    if (item.discountType === 'fixed') return `${item.discountValue}円OFF`;
    return item.discountValue;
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

  const renderCouponCard = ({ item }: { item: any }) => (
    <View style={styles.couponCard}>
      {/* ヘッダー */}
      <View style={styles.couponHeader}>
        <View style={styles.couponTitleRow}>
          <Text style={styles.couponTitle}>{item.title}</Text>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
            <Text style={styles.statusText}>{getStatusText(item.status)}</Text>
          </View>
        </View>
        <Text style={styles.couponDiscount}>{getDiscountDisplay(item)}</Text>
      </View>

      {/* 情報 */}
      <View style={styles.couponInfo}>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>対象:</Text>
          <Text style={styles.infoValue}>
            {item.targetType === 'all' ? '全メニュー' : item.targetDetails || '一部メニュー'}
          </Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>利用条件:</Text>
          <Text style={styles.infoValue}>
            {item.requiresStudentId ? '学生証必須 / ' : ''}
            {item.maxUsesPerUser === 1 ? '1人1回まで' : item.maxUsesPerUser > 1 ? `最大${item.maxUsesPerUser}回` : '制限なし'}
          </Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>有効期限:</Text>
          <Text style={styles.infoValue}>
            {item.expiresAt ? new Date(item.expiresAt).toLocaleDateString('ja-JP') : '無期限'}まで
          </Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>利用回数:</Text>
          <Text style={styles.infoValue}>{item.usageCount || 0}回</Text>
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
            onPress={() => handleToggleStatus(item.id, item.status)}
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
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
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
    padding: 20,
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
