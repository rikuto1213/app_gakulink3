import React from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import apiClient from '@/services/api';
import { useAuthStore } from '@/store/authStore';

type StoreAd = {
  id: number;
  storeId: string;
  title: string;
  description: string | null;
  imageUrl: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export default function StoreAdsScreen() {
  const router = useRouter();
  const { storeUser } = useAuthStore();

  const [items, setItems] = React.useState<StoreAd[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [refreshing, setRefreshing] = React.useState(false);

  const storeId = storeUser?.storeId;

  const fetchAds = React.useCallback(async () => {
    if (!storeId) {
      setItems([]);
      setLoading(false);
      return;
    }

    const res = await apiClient.get<StoreAd[]>(`/api/admin/stores/${storeId}/ads`);
    if (!res.success) {
      throw new Error(res.error || '広告一覧の取得に失敗しました');
    }
    setItems(res.data || []);
  }, [storeId]);

  useFocusEffect(
    React.useCallback(() => {
      let cancelled = false;

      (async () => {
        try {
          setLoading(true);
          await fetchAds();
        } catch (e) {
          if (!cancelled) {
            Alert.alert('エラー', e instanceof Error ? e.message : '広告一覧の取得に失敗しました');
          }
        } finally {
          if (!cancelled) setLoading(false);
        }
      })();

      return () => {
        cancelled = true;
      };
    }, [fetchAds])
  );

  const onRefresh = async () => {
    try {
      setRefreshing(true);
      await fetchAds();
    } catch (e) {
      Alert.alert('エラー', e instanceof Error ? e.message : '広告一覧の取得に失敗しました');
    } finally {
      setRefreshing(false);
    }
  };

  const toggleAd = async (ad: StoreAd) => {
    if (!storeId) return;

    const nextIsActive = !ad.isActive;
    const res = await apiClient.put(`/api/admin/stores/${storeId}/ads/${ad.id}/toggle`, {
      isActive: nextIsActive,
    });

    if (!res.success) {
      Alert.alert('エラー', res.error || '表示状態の変更に失敗しました');
      return;
    }

    setItems((prev) => prev.map((x) => (x.id === ad.id ? { ...x, isActive: nextIsActive } : x)));
  };

  const deleteAd = async (ad: StoreAd) => {
    if (!storeId) return;

    Alert.alert('削除確認', 'この広告を削除しますか？', [
      { text: 'キャンセル', style: 'cancel' },
      {
        text: '削除',
        style: 'destructive',
        onPress: async () => {
          const res = await apiClient.delete(`/api/admin/stores/${storeId}/ads/${ad.id}`);
          if (!res.success) {
            Alert.alert('エラー', res.error || '削除に失敗しました');
            return;
          }
          setItems((prev) => prev.filter((x) => x.id !== ad.id));
        },
      },
    ]);
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="large" color="#10b981" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.backText}>← 戻る</Text>
          </TouchableOpacity>
          <Text style={styles.title}>🛠️ 広告編集</Text>
        </View>

        <TouchableOpacity style={styles.primaryButton} onPress={() => router.push('/(store)/store-ad')}>
          <Text style={styles.primaryButtonText}>➕ 新規作成</Text>
        </TouchableOpacity>

        {items.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>広告がありません</Text>
          </View>
        ) : (
          <View style={styles.list}>
            {items.map((ad) => (
              <View key={ad.id} style={styles.card}>
                <View style={styles.cardRow}>
                  <View style={styles.cardMain}>
                    <Text style={styles.cardTitle}>{ad.title}</Text>
                    {!!ad.description && <Text style={styles.cardDesc}>{ad.description}</Text>}
                    <Text style={styles.cardMeta}>状態: {ad.isActive ? '公開' : '非公開'}</Text>
                  </View>
                  {!!ad.imageUrl && (
                    <Image source={{ uri: ad.imageUrl }} style={styles.thumb} />
                  )}
                </View>

                <View style={styles.actionsRow}>
                  <TouchableOpacity
                    style={[styles.actionBtn, styles.actionBtnPrimary]}
                    onPress={() => router.push(`/(store)/ads/${ad.id}` as any)}
                  >
                    <Text style={[styles.actionText, styles.actionTextPrimary]}>編集</Text>
                  </TouchableOpacity>

                  <TouchableOpacity style={styles.actionBtn} onPress={() => toggleAd(ad)}>
                    <Text style={styles.actionText}>{ad.isActive ? '非公開にする' : '公開する'}</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.actionBtn, styles.actionBtnDanger]}
                    onPress={() => deleteAd(ad)}
                  >
                    <Text style={[styles.actionText, styles.actionTextDanger]}>削除</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  loadingWrap: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  backText: {
    fontSize: 14,
    color: '#10b981',
    fontWeight: '700',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a202c',
  },
  primaryButton: {
    backgroundColor: '#10b981',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 12,
  },
  primaryButtonText: {
    color: '#ffffff',
    fontWeight: '800',
    fontSize: 15,
  },
  emptyCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 18,
    alignItems: 'center',
    marginTop: 10,
  },
  emptyText: {
    color: '#64748b',
    fontWeight: '700',
  },
  list: {
    gap: 12,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 14,
  },
  cardRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
  },
  cardMain: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 6,
  },
  cardDesc: {
    fontSize: 13,
    color: '#475569',
    marginBottom: 6,
  },
  cardMeta: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '700',
  },
  thumb: {
    width: 64,
    height: 64,
    borderRadius: 12,
    backgroundColor: '#f1f5f9',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  actionBtn: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  actionBtnPrimary: {
    backgroundColor: '#10b981',
    borderColor: '#10b981',
  },
  actionBtnDanger: {
    backgroundColor: '#fff1f2',
    borderColor: '#fecdd3',
  },
  actionText: {
    fontWeight: '800',
    color: '#0f172a',
    fontSize: 13,
  },
  actionTextPrimary: {
    color: '#ffffff',
  },
  actionTextDanger: {
    color: '#e11d48',
  },
});
