// app/(user)/jobs.tsx (API接続版)
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  FlatList,
  Alert,
  ActivityIndicator,
  RefreshControl,
  Image,
} from 'react-native';
import apiClient from '@/services/api';
import type { StudentDiscount } from '@/types';
import {
  HEADER_CONTENT_MAX_WIDTH,
  HEADER_MIN_HEIGHT,
  HEADER_PADDING_BOTTOM,
  HEADER_PADDING_HORIZONTAL,
  HEADER_PADDING_TOP,
} from '@/constants/layout';

const JOB_TYPES = ['すべて', 'アルバイト', 'パート', '正社員'];
type TopTab = 'jobs' | 'ads';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'https://gakulink-backend.vercel.app';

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

export default function JobsScreen() {
  const [activeTab, setActiveTab] = useState<TopTab>('jobs');
  const [jobs, setJobs] = useState<any[]>([]);
  const [favoriteJobs, setFavoriteJobs] = useState<Set<number>>(new Set());
  const [studentDiscounts, setStudentDiscounts] = useState<StudentDiscount[]>([]);
  const [ads, setAds] = useState<PublicAd[]>([]);
  const [adsLoading, setAdsLoading] = useState(false);
  const [adsError, setAdsError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('すべて');
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchJobs();
    fetchStudentDiscounts();
    fetchAds();
  }, []);

  useEffect(() => {
    // 画面内タブ切替時の体感改善（未取得なら取りにいく）
    if (activeTab === 'ads' && ads.length === 0) {
      fetchAds();
    }
  }, [activeTab]);

  const fetchStudentDiscounts = async () => {
    try {
      const res = await apiClient.get<any>('/api/student-discounts');
      if (!res.success) return;

      const body: any = res.data;
      const list: StudentDiscount[] = Array.isArray(body)
        ? body
        : Array.isArray(body?.discounts)
          ? body.discounts
          : [];

      setStudentDiscounts(list);
    } catch {
      // 学割表示は補助情報なので、失敗してもページは動かす
      setStudentDiscounts([]);
    }
  };

  const fetchJobs = async () => {
    try {
      setError(null);
      // 店舗画像を表示するため store 情報も含める
      const response = await apiClient.get<any>('/api/jobs?includeStore=true');
      
      if (response.success && response.data) {
        setJobs(response.data.jobs || []);
      } else {
        setError(response.error || '取得に失敗しました');
      }
    } catch (error: any) {
      console.error('Fetch jobs error:', error);
      setError('求人情報の取得に失敗しました');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchAds = async () => {
    try {
      setAdsError(null);
      setAdsLoading(true);
      const res = await apiClient.get<any>('/api/advertisements');
      if (!res.success) {
        setAds([]);
        setAdsError(res.error || '広告一覧の取得に失敗しました');
        return;
      }

      const body: any = res.data;
      const list: PublicAd[] = Array.isArray(body)
        ? body
        : Array.isArray(body?.advertisements)
          ? body.advertisements
          : [];
      setAds(list);
    } catch {
      setAds([]);
      setAdsError('お知らせ一覧の取得に失敗しました');
    } finally {
      setAdsLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    if (activeTab === 'jobs') {
      await fetchJobs();
      await fetchStudentDiscounts();
    } else {
      await fetchAds();
    }
    setRefreshing(false);
  };

  const findStudentDiscountForJob = (job: any): StudentDiscount | null => {
    const storeNameCandidate = job?.store?.name ?? job?.storeName;
    const storeName = typeof storeNameCandidate === 'string' ? storeNameCandidate.trim() : '';
    if (!storeName) return null;

    const storeNameLower = storeName.toLowerCase();
    return (
      studentDiscounts.find((d) => {
        const chain = typeof d?.chain === 'string' ? d.chain.trim() : '';
        if (!chain) return false;
        return storeNameLower.includes(chain.toLowerCase());
      }) ?? null
    );
  };

  const toggleFavorite = (jobId: number) => {
    setFavoriteJobs(prev => {
      const newSet = new Set(prev);
      if (newSet.has(jobId)) {
        newSet.delete(jobId);
      } else {
        newSet.add(jobId);
      }
      return newSet;
    });
  };

  const filteredJobs = jobs.filter((job) => {
    const storeNameCandidate = job?.store?.name ?? job?.storeName ?? '';
    const titleCandidate = job?.title ?? '';
    const matchesSearch = searchQuery
      ? String(storeNameCandidate).toLowerCase().includes(searchQuery.toLowerCase()) ||
        String(titleCandidate).toLowerCase().includes(searchQuery.toLowerCase())
      : true;
    const matchesType = selectedType === 'すべて' || selectedType === 'アルバイト';
    return matchesSearch && matchesType;
  });

  const renderJobCard = ({ item }: { item: any }) => {
    const storeName = item?.store?.name ?? item?.storeName ?? '店舗';
    const storeCategory = item?.store?.category ?? item?.storeCategory ?? '';
    const storeImageRaw = item?.storeImage ?? item?.store?.image ?? item?.store?.imageUrl ?? item?.storeImageUrl;

    const storeImageUri =
      typeof storeImageRaw === 'string' && storeImageRaw.trim().length > 0
        ? storeImageRaw.startsWith('http')
          ? storeImageRaw
          : storeImageRaw.startsWith('/')
            ? `${API_BASE_URL}${storeImageRaw}`
            : null
        : null;

    const storeEmoji =
      typeof storeImageRaw === 'string' && storeImageRaw.trim().length > 0 && !storeImageUri
        ? storeImageRaw.trim()
        : '🏪';

    const location = item?.location ?? item?.store?.location ?? '';
    const phone = item?.phone ?? '';
    const description = item?.description ?? item?.notes ?? item?.workDescription ?? '';
    const workContent = item?.workContent ?? '';

    const hourlyWage = item?.hourlyWage ?? item?.wage ?? '';
    const tags: string[] = Array.isArray(item?.tags) ? item.tags : [];

    return (
      <View style={styles.jobCard}>
        {/* 店舗写真（カード上側に大きく表示） */}
        {storeImageUri ? (
          <Image
            source={{ uri: storeImageUri }}
            style={styles.jobCoverImage}
            resizeMode="cover"
            onError={(e) => {
              console.log('🖼️ Job cover image failed to load:', {
                uri: storeImageUri,
                error: (e as any)?.nativeEvent,
              });
            }}
          />
        ) : (
          <View style={styles.jobCoverPlaceholder}>
            <Text style={styles.jobCoverPlaceholderIcon}>{storeEmoji}</Text>
          </View>
        )}

        <View style={styles.jobCardBody}>
          <View style={styles.jobHeader}>
            <View style={styles.jobHeaderLeft}>
              <Text style={styles.storeName} numberOfLines={1} ellipsizeMode="tail">
                {storeName}
              </Text>
              {!!storeCategory && (
                <Text style={styles.storeCategory} numberOfLines={1} ellipsizeMode="tail">
                  {storeCategory}
                </Text>
              )}
            </View>
            <TouchableOpacity style={styles.favoriteButton} onPress={() => toggleFavorite(item.id)}>
              <Text style={styles.favoriteIcon}>{favoriteJobs.has(item.id) ? '❤️' : '♡'}</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.jobInfo}>
            <Text style={styles.position} numberOfLines={2} ellipsizeMode="tail">
              {item.title}
            </Text>
            {!!hourlyWage && (
              <View style={styles.salaryBadge}>
                <Text style={styles.salaryText}>{String(hourlyWage)}</Text>
              </View>
            )}
          </View>

          {(() => {
            const discount = findStudentDiscountForJob(item);
            if (!discount) return null;

        const badgeText = discount.discount
          ? `🎓 学割: ${discount.discount}`
          : '🎓 学割あり';

            return (
              <TouchableOpacity
                style={styles.studentDiscountBadge}
                onPress={() => {
                  const lines: string[] = [];
                  lines.push(`チェーン: ${discount.chain}`);
                  if (discount.discount) lines.push(`内容: ${discount.discount}`);
                  if (discount.requirements) lines.push(`条件: ${discount.requirements}`);
                  if (discount.description) lines.push(`詳細: ${discount.description}`);
                  if (discount.url) lines.push(`URL: ${discount.url}`);

                  Alert.alert('学割情報', lines.join('\n'));
                }}
              >
                <Text style={styles.studentDiscountText}>{badgeText}</Text>
              </TouchableOpacity>
            );
          })()}

          {/* 住所・電話・workContent・description */}
          <View style={styles.workInfo}>
            {!!location && (
              <View style={styles.workInfoItem}>
                <Text style={styles.workInfoIcon}>📍</Text>
                <Text style={styles.workInfoText} numberOfLines={2} ellipsizeMode="tail">
                  {String(location)}
                </Text>
              </View>
            )}
            {!!phone && (
              <View style={styles.workInfoItem}>
                <Text style={styles.workInfoIcon}>📞</Text>
                <Text style={styles.workInfoText} numberOfLines={1} ellipsizeMode="tail">
                  {String(phone)}
                </Text>
              </View>
            )}
            {typeof item?.headcount === 'number' && (
              <View style={styles.workInfoItem}>
                <Text style={styles.workInfoIcon}>👥</Text>
                <Text style={styles.workInfoText}>{item.headcount}名募集</Text>
              </View>
            )}
            {!!workContent && (
              <View style={styles.workInfoItem}>
                <Text style={styles.workInfoIcon}>🧾</Text>
                <Text style={styles.workInfoText} numberOfLines={3} ellipsizeMode="tail">
                  {String(workContent)}
                </Text>
              </View>
            )}
            {!!description && (
              <View style={styles.workInfoItem}>
                <Text style={styles.workInfoIcon}>📝</Text>
                <Text style={styles.workInfoText} numberOfLines={3} ellipsizeMode="tail">
                  {String(description)}
                </Text>
              </View>
            )}
          </View>

          {/* tags */}
          {tags.length > 0 && (
            <View style={styles.features}>
              {tags.map((tag: string, index: number) => (
                <View key={`${tag}_${index}`} style={styles.featureTag}>
                  <Text style={styles.featureTagText} numberOfLines={1} ellipsizeMode="tail">
                    {tag}
                  </Text>
                </View>
              ))}
            </View>
          )}

          <View style={styles.jobFooter}>
            <Text style={styles.postedAt}>
              投稿: {item?.postedAt ?? (item?.createdAt ? new Date(item.createdAt).toLocaleDateString('ja-JP') : '-')}
            </Text>
          </View>
        </View>
      </View>
    );
  };

  const renderAdCard = ({ item }: { item: PublicAd }) => (
    <TouchableOpacity
      style={styles.adCard}
      activeOpacity={0.85}
      onPress={() => {
        const lines: string[] = [];
        if (item.store?.name) lines.push(`店舗: ${item.store.name}`);
        lines.push(`タイトル: ${item.title}`);
        if (item.description) lines.push(`内容: ${item.description}`);
        Alert.alert('お知らせ', lines.join('\n'));
      }}
    >
      <View style={styles.adRow}>
        <View style={styles.adMain}>
          <Text style={styles.adTitle} numberOfLines={2}>
            {item.title}
          </Text>
          {!!item.store?.name && (
            <Text style={styles.adStore} numberOfLines={1}>
              {item.store.name}
            </Text>
          )}
          {!!item.description && (
            <Text style={styles.adDesc} numberOfLines={3}>
              {item.description}
            </Text>
          )}
        </View>

        {!!item.imageUrl && <Image source={{ uri: item.imageUrl }} style={styles.adThumb} />}
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerInner}>
          <Text style={styles.headerTitle}>💼 求人</Text>
          <Text style={styles.headerSubtitle}>求人とお知らせを切り替え</Text>
        </View>
      </View>

      <View style={styles.topTabs}>
        <TouchableOpacity
          style={[styles.topTab, activeTab === 'jobs' && styles.topTabActive]}
          onPress={() => setActiveTab('jobs')}
        >
          <Text style={[styles.topTabText, activeTab === 'jobs' && styles.topTabTextActive]}>
            求人
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.topTab, activeTab === 'ads' && styles.topTabActive]}
          onPress={() => setActiveTab('ads')}
        >
          <Text style={[styles.topTabText, activeTab === 'ads' && styles.topTabTextActive]}>
            お知らせ
          </Text>
        </TouchableOpacity>
      </View>

      {activeTab === 'jobs' && (
        <>
          <View style={styles.searchContainer}>
            <View style={styles.searchBar}>
              <Text style={styles.searchIcon}>🔍</Text>
              <TextInput
                style={styles.searchInput}
                placeholder="店舗名・職種で検索"
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity onPress={() => setSearchQuery('')}>
                  <Text style={styles.clearIcon}>✕</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>

          <View style={styles.typeContainer}>
            <FlatList
              horizontal
              data={JOB_TYPES}
              keyExtractor={(item) => item}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.typeList}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[styles.typeChip, selectedType === item && styles.typeChipActive]}
                  onPress={() => setSelectedType(item)}
                >
                  <Text style={[styles.typeChipText, selectedType === item && styles.typeChipTextActive]}>
                    {item}
                  </Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </>
      )}

      {activeTab === 'jobs' ? (
        isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#16a34a" />
            <Text style={styles.loadingText}>読み込み中...</Text>
          </View>
        ) : error ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorIcon}>⚠️</Text>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity style={styles.retryButton} onPress={fetchJobs}>
              <Text style={styles.retryButtonText}>再試行</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <FlatList
            data={filteredJobs}
            renderItem={renderJobCard}
            keyExtractor={(item, index) => String(item?.id ?? `job_${index}`)}
            contentContainerStyle={styles.listContent}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#667eea']} />}
            ListHeaderComponent={
              <View style={styles.listHeader}>
                <Text style={styles.resultCount}>{filteredJobs.length}件の求人</Text>
              </View>
            }
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyIcon}>📋</Text>
                <Text style={styles.emptyText}>求人が見つかりませんでした</Text>
                <Text style={styles.emptySubtext}>検索条件を変更してみてください</Text>
              </View>
            }
          />
        )
      ) : adsLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#16a34a" />
          <Text style={styles.loadingText}>読み込み中...</Text>
        </View>
      ) : adsError ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorIcon}>⚠️</Text>
          <Text style={styles.errorText}>{adsError}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchAds}>
            <Text style={styles.retryButtonText}>再試行</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={ads}
          renderItem={renderAdCard}
          keyExtractor={(item, index) => String(item?.id ?? `ad_${index}`)}
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#667eea']} />}
          ListHeaderComponent={
            <View style={styles.listHeader}>
              <Text style={styles.resultCount}>{ads.length}件のお知らせ</Text>
            </View>
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyIcon}>📣</Text>
              <Text style={styles.emptyText}>広告がありません</Text>
              <Text style={styles.emptySubtext}>しばらくしてから再度お試しください</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

// スタイルは前のバージョンと同じなので省略
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  header: {
    backgroundColor: '#e6f7e6',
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
  topTabs: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    gap: 8,
  },
  topTab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: '#f1f5f9',
  },
  topTabActive: {
    backgroundColor: '#16a34a',
  },
  topTabText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#475569',
  },
  topTabTextActive: {
    color: '#ffffff',
  },
  searchContainer: { backgroundColor: '#ffffff', paddingHorizontal: 16, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f1f5f9', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 8 },
  searchIcon: { fontSize: 16, marginRight: 8 },
  searchInput: { flex: 1, fontSize: 14, color: '#1a202c' },
  clearIcon: { fontSize: 16, color: '#94a3b8', padding: 4 },
  typeContainer: { backgroundColor: '#ffffff', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  typeList: { paddingHorizontal: 16, gap: 8 },
  typeChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: '#f1f5f9', marginRight: 8 },
  typeChipActive: { backgroundColor: '#16a34a' },
  typeChipText: { fontSize: 14, fontWeight: '600', color: '#475569' },
  typeChipTextActive: { color: '#ffffff' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 16, fontSize: 16, color: '#64748b' },
  errorContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  errorIcon: { fontSize: 64, marginBottom: 16 },
  errorText: { fontSize: 16, color: '#ef4444', textAlign: 'center', marginBottom: 24 },
  retryButton: { backgroundColor: '#667eea', paddingHorizontal: 32, paddingVertical: 12, borderRadius: 10 },
  retryButtonText: { color: '#ffffff', fontSize: 16, fontWeight: 'bold' },
  listContent: { padding: 16 },
  listHeader: { marginBottom: 12 },
  resultCount: { fontSize: 14, fontWeight: '600', color: '#64748b' },
  jobCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    overflow: 'hidden',
  },
  jobCoverImage: {
    width: '100%',
    height: 180,
    backgroundColor: '#f1f5f9',
  },
  jobCoverPlaceholder: {
    width: '100%',
    height: 180,
    backgroundColor: '#f1f5f9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  jobCoverPlaceholderIcon: {
    fontSize: 56,
  },
  jobCardBody: {
    padding: 16,
  },
  jobHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
  jobHeaderLeft: { flex: 1 },
  storeName: { fontSize: 16, fontWeight: 'bold', color: '#1a202c', marginBottom: 2 },
  storeCategory: { fontSize: 13, color: '#16a34a', fontWeight: '600' },
  favoriteButton: { padding: 4 },
  favoriteIcon: { fontSize: 24 },
  jobInfo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  position: { fontSize: 18, fontWeight: 'bold', color: '#1a202c', flex: 1 },
  salaryBadge: { backgroundColor: '#d1fae5', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  salaryText: { fontSize: 14, fontWeight: 'bold', color: '#047857' },
  studentDiscountBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#fef3c7',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    marginBottom: 12,
  },
  studentDiscountText: { fontSize: 13, fontWeight: '800', color: '#92400e' },
  workInfo: { marginBottom: 12 },
  workInfoItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  workInfoIcon: { fontSize: 14, marginRight: 6 },
  workInfoText: { fontSize: 13, color: '#475569' },
  features: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 12 },
  featureTag: { backgroundColor: '#f1f5f9', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  featureTagText: { fontSize: 12, color: '#475569', fontWeight: '600' },
  jobFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 12, borderTopWidth: 1, borderTopColor: '#f1f5f9' },
  postedAt: { fontSize: 12, color: '#94a3b8' },
  emptyContainer: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60 },
  emptyIcon: { fontSize: 64, marginBottom: 16 },
  emptyText: { fontSize: 18, fontWeight: 'bold', color: '#334155', marginBottom: 8 },
  emptySubtext: { fontSize: 14, color: '#64748b' },
  adCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 14,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  adRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
  },
  adMain: {
    flex: 1,
  },
  adTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: '#0f172a',
    marginBottom: 6,
  },
  adStore: {
    fontSize: 13,
    fontWeight: '700',
    color: '#667eea',
    marginBottom: 6,
  },
  adDesc: {
    fontSize: 13,
    color: '#475569',
    lineHeight: 18,
  },
  adThumb: {
    width: 86,
    height: 86,
    borderRadius: 12,
    backgroundColor: '#f1f5f9',
  },
});