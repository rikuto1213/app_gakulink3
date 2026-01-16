import React, { useEffect, useRef } from 'react';
import {
  Animated,
  ActivityIndicator,
  Alert,
  Dimensions,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '@/store/authStore';
import apiClient from '@/services/api';

type Props = {
  visible: boolean;
  onClose: () => void;
};

export default function StoreAccountSidebar({ visible, onClose }: Props) {
  const router = useRouter();
  const { storeUser, userType, isAuthenticated, logout } = useAuthStore();
  const [isDeletingAccount, setIsDeletingAccount] = React.useState(false);

  const accountAnim = useRef(new Animated.Value(0)).current;
  const screenWidth = Dimensions.get('window').width;
  const panelWidth = Math.min(320, Math.round(screenWidth * 0.85));

  useEffect(() => {
    Animated.timing(accountAnim, {
      toValue: visible ? 1 : 0,
      duration: 220,
      useNativeDriver: true,
    }).start();
  }, [visible, accountAnim]);

  const navigate = (path: string) => {
    onClose();
    router.push(path as any);
  };

  const handleLogout = async () => {
    await logout();
    onClose();
    router.replace('/(auth)/welcome');
  };

  const handleDeleteAccount = async () => {
    Alert.alert(
      'アカウント削除',
      '店舗アカウントを削除します。ログインできなくなりますがよろしいですか？',
      [
        { text: 'キャンセル', style: 'cancel' },
        {
          text: '削除する',
          style: 'destructive',
          onPress: async () => {
            try {
              setIsDeletingAccount(true);
              const res = await apiClient.delete<{ message?: string }>('/api/store/me');
              if (!res.success) {
                Alert.alert('エラー', res.error || 'アカウント削除に失敗しました');
                return;
              }
              await logout();
              onClose();
              Alert.alert('完了', res.data?.message || 'アカウントを削除しました', [
                { text: 'OK', onPress: () => router.replace('/(auth)/welcome') },
              ]);
            } catch (error: any) {
              Alert.alert('エラー', error?.message || 'アカウント削除に失敗しました');
            } finally {
              setIsDeletingAccount(false);
            }
          },
        },
      ]
    );
  };

  const storeName = (storeUser as any)?.store?.name;

  return (
    <Modal transparent visible={visible} animationType="none" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Modal
          transparent
          visible={isDeletingAccount}
          animationType="fade"
          onRequestClose={() => {
            // 処理中は閉じさせない
          }}
        >
          <View style={styles.progressOverlay}>
            <View style={styles.progressCard}>
              <ActivityIndicator size="large" color="#ef4444" />
              <Text style={styles.progressTitle}>アカウント削除中...</Text>
              <Text style={styles.progressSubtitle}>しばらくお待ちください</Text>
            </View>
          </View>
        </Modal>

        <Pressable style={styles.backdrop} onPress={onClose} />


        <Animated.View
          style={[
            styles.panel,
            {
              width: panelWidth,
              transform: [
                {
                  translateX: accountAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [panelWidth, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <ScrollView contentContainerStyle={{ paddingBottom: 32 }} showsVerticalScrollIndicator={false}>
            <View style={styles.topSpacer} />
            <View style={styles.header}>
              <Text style={styles.title}>店舗メニュー</Text>
              <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                <Text style={styles.closeText}>✕</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>ログイン状態</Text>
              <Text style={styles.value}>{isAuthenticated ? 'ログイン中' : '未ログイン'}</Text>
              {isAuthenticated && (
                <Text style={styles.subValue}>種別: {userType === 'store' ? '店舗' : 'ユーザー'}</Text>
              )}
            </View>

            {isAuthenticated && userType === 'store' ? (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>店舗アカウント</Text>
                <Text style={styles.row}>
                  <Text style={styles.key}>メール: </Text>
                  {storeUser?.email ?? '-'}
                </Text>
                <Text style={styles.row}>
                  <Text style={styles.key}>店舗ユーザーID: </Text>
                  {storeUser?.id ?? '-'}
                </Text>
                <Text style={styles.row}>
                  <Text style={styles.key}>店舗ID: </Text>
                  {(storeUser as any)?.storeId ?? '-'}
                </Text>
                {!!storeName && (
                  <Text style={styles.row}>
                    <Text style={styles.key}>店舗名: </Text>
                    {storeName}
                  </Text>
                )}
              </View>
            ) : (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>ログイン</Text>
                <TouchableOpacity
                  style={[styles.actionButton, styles.primaryButton]}
                  onPress={() => navigate('/(auth)/store-login')}
                >
                  <Text style={[styles.actionText, styles.primaryText]}>店舗ログイン</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionButton} onPress={() => navigate('/(auth)/store-register')}>
                  <Text style={styles.actionText}>店舗新規登録</Text>
                </TouchableOpacity>
              </View>
            )}

            {isAuthenticated && userType === 'store' && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>メニュー</Text>

                <TouchableOpacity style={styles.actionButton} onPress={() => navigate('/(store)/dashboard')}>
                  <Text style={styles.actionText}>ダッシュボード</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionButton} onPress={() => navigate('/(store)/coupons')}>
                  <Text style={styles.actionText}>クーポン管理</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionButton} onPress={() => navigate('/(store)/create-coupon')}>
                  <Text style={styles.actionText}>クーポン作成</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionButton} onPress={() => navigate('/(store)/ads')}>
                  <Text style={styles.actionText}>広告編集</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionButton} onPress={() => navigate('/(store)/edit-store')}>
                  <Text style={styles.actionText}>店舗情報編集</Text>
                </TouchableOpacity>
              </View>
            )}

            {isAuthenticated && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>操作</Text>
                {userType === 'store' && (
                  <TouchableOpacity
                    style={[styles.actionButton, styles.dangerButton]}
                    onPress={handleDeleteAccount}
                  >
                    <Text style={[styles.actionText, styles.dangerText]}>アカウントを削除する</Text>
                  </TouchableOpacity>
                )}
                <TouchableOpacity style={[styles.actionButton, styles.dangerButton]} onPress={handleLogout}>
                  <Text style={[styles.actionText, styles.dangerText]}>ログアウト</Text>
                </TouchableOpacity>
              </View>
            )}
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.25)',
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  progressOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  progressCard: {
    width: '100%',
    maxWidth: 320,
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 18,
    alignItems: 'center',
  },
  progressTitle: {
    marginTop: 12,
    fontSize: 16,
    fontWeight: '800',
    color: '#0f172a',
  },
  progressSubtitle: {
    marginTop: 6,
    fontSize: 13,
    color: '#64748b',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  panel: {
    height: '100%',
    backgroundColor: '#ffffff',
    paddingTop: 20,
    paddingHorizontal: 16,
    paddingBottom: 24,
    borderTopLeftRadius: 16,
    borderBottomLeftRadius: 16,
  },
  topSpacer: {
    height: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a202c',
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    fontSize: 16,
    color: '#475569',
    fontWeight: 'bold',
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
    fontSize: 13,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 8,
  },
  value: {
    fontSize: 14,
    fontWeight: '700',
    color: '#10b981',
  },
  subValue: {
    marginTop: 6,
    fontSize: 12,
    color: '#64748b',
  },
  row: {
    fontSize: 13,
    color: '#334155',
    marginBottom: 6,
  },
  key: {
    fontWeight: '700',
    color: '#475569',
  },
  actionButton: {
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 12,
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 10,
  },
  actionText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0f172a',
    textAlign: 'center',
  },
  primaryButton: {
    backgroundColor: '#10b981',
    borderColor: '#10b981',
  },
  primaryText: {
    color: '#ffffff',
  },
  dangerButton: {
    backgroundColor: '#fff1f2',
    borderColor: '#fecdd3',
  },
  dangerText: {
    color: '#e11d48',
  },
});
