// app/(user)/ads.tsx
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
import apiClient from '@/services/api';
import {
  HEADER_CONTENT_MAX_WIDTH,
  HEADER_MIN_HEIGHT,
  HEADER_PADDING_BOTTOM,
  HEADER_PADDING_HORIZONTAL,
  HEADER_PADDING_TOP,
} from '@/constants/layout';

type PublicAd = {
  id: number;
  storeId: string;
  title: string;
  description: string | null;
  imageUrl: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  store?: {
    id: string;
    name: string;
    category: string;
    location: string;
    image?: string | null;
  };
};

export default function AdsScreen() {
  const [items, setItems] = React.useState<PublicAd[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [refreshing, setRefreshing] = React.useState(false);

  const fetchAds = React.useCallback(async () => {
    const res = await apiClient.get<any>('/api/advertisements');
    if (!res.success) {
      throw new Error(res.error || '広告一覧の取得に失敗しました');
    }

    const body: any = res.data;
    const list: PublicAd[] = Array.isArray(body)
      ? body
      : Array.isArray(body?.advertisements)
        ? body.advertisements
        : [];

    setItems(list);
  }, []);

  React.useEffect(() => {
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
  }, [fetchAds]);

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

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="large" color="#667eea" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerInner}>
          <Text style={styles.headerTitle}>📣お知らせ</Text>
          <Text style={styles.headerSubtitle}>おすすめ情報</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={["#667eea"]} />}
      >
        {items.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>お知らせがありません</Text>
          </View>
        ) : (
          <View style={styles.list}>
            {items.map((ad) => (
              <TouchableOpacity
                key={ad.id}
                style={styles.card}
                activeOpacity={0.8}
                onPress={() => {
                  const lines: string[] = [];
                  if (ad.store?.name) lines.push(`店舗: ${ad.store.name}`);
                  lines.push(`タイトル: ${ad.title}`);
                  if (ad.description) lines.push(`内容: ${ad.description}`);
                  Alert.alert('お知らせ', lines.join('\n'));
                }}
              >
                <View style={styles.cardRow}>
                  <View style={styles.cardMain}>
                    <Text style={styles.cardTitle} numberOfLines={2}>
                      {ad.title}
                    </Text>
                    {!!ad.store?.name && (
                      <Text style={styles.cardStore} numberOfLines={1}>
                        {ad.store.name}
                      </Text>
                    )}
                    {!!ad.description && (
                      <Text style={styles.cardDesc} numberOfLines={3}>
                        {ad.description}
                      </Text>
                    )}
                  </View>

                  {!!ad.imageUrl && (
                    <Image source={{ uri: ad.imageUrl }} style={styles.thumb} />
                  )}
                </View>
              </TouchableOpacity>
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
  header: {
    backgroundColor: '#ffffff',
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
  headerTitle: { fontSize: 28, fontWeight: 'bold', color: '#1a202c', marginBottom: 4 },
  headerSubtitle: { fontSize: 14, color: '#64748b' },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  loadingWrap: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 18,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#64748b',
  },
  list: {
    gap: 12,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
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
    fontWeight: '900',
    color: '#0f172a',
    marginBottom: 6,
  },
  cardStore: {
    fontSize: 13,
    fontWeight: '700',
    color: '#667eea',
    marginBottom: 6,
  },
  cardDesc: {
    fontSize: 13,
    color: '#475569',
    lineHeight: 18,
  },
  thumb: {
    width: 86,
    height: 86,
    borderRadius: 12,
    backgroundColor: '#f1f5f9',
  },
});
