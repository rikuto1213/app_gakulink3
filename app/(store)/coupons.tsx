// app/(store)/coupons.tsx
import React, { useState, useCallback, useRef } from 'react';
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
import { useFocusEffect } from '@react-navigation/native';
import apiClient from '@/services/api';
import { useAuthStore } from '@/store/authStore';
import StoreAccountSidebar from '@/components/StoreAccountSidebar';
import Footer from '@/components/Footer';
import {
  HEADER_MIN_HEIGHT,
  HEADER_PADDING_BOTTOM,
  HEADER_PADDING_HORIZONTAL,
  HEADER_PADDING_TOP,
} from '@/constants/layout';

type CouponStatus = 'active' | 'inactive' | 'expired';

type MessageResponse = { message?: string };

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
  const { storeUser, isAuthenticated, userType } = useAuthStore();
  const [coupons, setCoupons] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isFetchingRef = useRef(false);

  const fetchCoupons = async () => {
    // フォーカス復帰/連続レンダーで二重に叩かない
    if (isFetchingRef.current) return;
    isFetchingRef.current = true;

    if (!storeUser?.storeId) {
      setErrorMessage('店舗情報が取得できません。ログインし直してください');
      setCoupons([]);
      setIsLoading(false);
      isFetchingRef.current = false;
      return;
    }

    try {
      setErrorMessage(null);
      const response = await apiClient.get<any[]>(`/api/admin/stores/${storeUser.storeId}/coupons`);
      if (response.success) {
        setCoupons(Array.isArray(response.data) ? response.data : []);
      } else {
        setCoupons([]);
        setErrorMessage(response.error || 'クーポンの取得に失敗しました');
      }
    } catch (error) {
      console.error('Coupons fetch error:', error);
      setCoupons([]);
      setErrorMessage('クーポンの取得に失敗しました');
    } finally {
      setIsLoading(false);
      isFetchingRef.current = false;
    }
  };

  // 画面に戻ってきたタイミングでも再取得（作成/編集後に一覧が更新されない問題の対策）
  useFocusEffect(
    useCallback(() => {
      fetchCoupons();
      return () => {};
    }, [storeUser?.storeId])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchCoupons();
    setRefreshing(false);
  };

  const handleToggleStatus = async (id: string, currentStatus: CouponStatus) => {
    if (!storeUser?.storeId) return;
    
    Alert.alert(
      'クーポンの状態変更',
      'このクーポンの公開状態を変更しますか?',
      [
        { text: 'キャンセル', style: 'cancel' },
        {
          text: '変更する',
          onPress: async () => {
            try {
              const response = await apiClient.put<MessageResponse>(
                `/api/admin/stores/${storeUser.storeId}/coupons/${id}/toggle`,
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
    if (!storeUser?.storeId) return;
    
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
                `/api/admin/stores/${storeUser.storeId}/coupons/${id}`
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
          style={[styles.editButton, userType === 'guest' && { opacity: 0.5 }]}
          onPress={() => {
            if (userType === 'guest') {
              Alert.alert('ゲストモードでは利用できません', 'クーポンの編集はログイン後にご利用ください');
              return;
            }
            handleEdit(item.id);
          }}
          disabled={userType === 'guest'}
        >
          <Text style={styles.editButtonText}>✏️ 編集</Text>
        </TouchableOpacity>

        {item.status !== 'expired' && (
          <TouchableOpacity
            style={[
              styles.toggleButton,
              item.status === 'active' ? styles.stopButton : styles.activateButton,
              userType === 'guest' && { opacity: 0.5 }
            ]}
            onPress={() => {
              if (userType === 'guest') {
                Alert.alert('ゲストモードでは利用できません', 'クーポンの状態変更はログイン後にご利用ください');
                return;
              }
              handleToggleStatus(item.id, item.status);
            }}
            disabled={userType === 'guest'}
          >
            <Text style={styles.toggleButtonText}>
              {item.status === 'active' ? '⏸️ 停止' : '▶️ 有効化'}
            </Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={[styles.deleteButton, userType === 'guest' && { opacity: 0.5 }]}
          onPress={() => {
            if (userType === 'guest') {
              Alert.alert('ゲストモードでは利用できません', 'クーポンの削除はログイン後にご利用ください');
              return;
            }
            handleDelete(item.id);
          }}
          disabled={userType === 'guest'}
        >
          <Text style={styles.deleteButtonText}>🗑️</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StoreAccountSidebar visible={isAccountOpen} onClose={() => setIsAccountOpen(false)} />
      {/* ヘッダー */}
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>クーポン管理</Text>
            <Text style={styles.headerSubtitle}>全{coupons.length}件</Text>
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
            <Text style={styles.emptySubtext}>
              {errorMessage ? errorMessage : '新しいクーポンを作成しましょう!'}
            </Text>
            {!!errorMessage && (
              <TouchableOpacity
                style={styles.retryButton}
                onPress={() => {
                  setIsLoading(true);
                  fetchCoupons();
                }}
              >
                <Text style={styles.retryButtonText}>再読み込み</Text>
              </TouchableOpacity>
            )}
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
      <Footer />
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
    fontSize: 24,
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
  retryButton: {
    marginTop: 16,
    backgroundColor: '#e2e8f0',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
  retryButtonText: {
    color: '#334155',
    fontSize: 14,
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
