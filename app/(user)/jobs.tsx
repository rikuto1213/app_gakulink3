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
  HEADER_MIN_HEIGHT,
  HEADER_PADDING_BOTTOM,
  HEADER_PADDING_HORIZONTAL,
  HEADER_PADDING_TOP,
} from '@/constants/layout';

const JOB_TYPES = ['すべて', 'アルバイト', 'パート', '正社員'];
type TopTab = 'jobs' | 'ads';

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
      const response = await apiClient.get<any>('/api/jobs');
      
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
    const storeName = typeof job?.storeName === 'string' ? job.storeName.trim() : '';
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
    const matchesSearch = searchQuery
      ? job.storeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        job.title.toLowerCase().includes(searchQuery.toLowerCase())
      : true;
    const matchesType = selectedType === 'すべて' || selectedType === 'アルバイト';
    return matchesSearch && matchesType;
  });

  const renderJobCard = ({ item }: { item: any }) => (
    <View style={styles.jobCard}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', marginBottom: 12 }}>
        {/* 店舗写真（stores.tsxと同じロジック） */}
        {item.storeImage || (item.store && item.store.image) ? (
          <Image
            source={{ uri: item.storeImage || (item.store && item.store.image) }}
            style={{ width: 60, height: 60, borderRadius: 10, marginRight: 12, backgroundColor: '#f1f5f9' }}
            resizeMode="cover"
          />
        ) : (
          <View style={{ width: 60, height: 60, borderRadius: 10, marginRight: 12, backgroundColor: '#f1f5f9', justifyContent: 'center', alignItems: 'center' }}>
            <Text style={{ fontSize: 28 }}>🏪</Text>
          </View>
        )}
        <View style={{ flex: 1 }}>
          <View style={styles.jobHeader}>
            <View style={styles.jobHeaderLeft}>
              <Text style={styles.storeName}>{item.storeName}</Text>
              <Text style={styles.storeCategory}>{item.storeCategory}</Text>
            </View>
            <TouchableOpacity
              style={styles.favoriteButton}
              onPress={() => toggleFavorite(item.id)}
            >
              <Text style={styles.favoriteIcon}>
                {favoriteJobs.has(item.id) ? '❤️' : '♡'}
              </Text>
            </TouchableOpacity>
          </View>
          <View style={styles.jobInfo}>
            <Text style={styles.position}>{item.title}</Text>
            {item.hourlyWage && (
              <View style={styles.salaryBadge}>
                <Text style={styles.salaryText}>{item.hourlyWage}</Text>
              </View>
            )}
          </View>
        </View>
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

      <View style={styles.workInfo}>
        <View style={styles.workInfoItem}>
          <Text style={styles.workInfoIcon}>📍</Text>
          <Text style={styles.workInfoText}>{item.location}</Text>
        </View>
        <View style={styles.workInfoItem}>
          <Text style={styles.workInfoIcon}>👥</Text>
          <Text style={styles.workInfoText}>{item.headcount}名募集</Text>
        </View>
        {item.storeDistance && (
          <View style={styles.workInfoItem}>
            <Text style={styles.workInfoIcon}>🚶</Text>
            <Text style={styles.workInfoText}>{item.storeDistance.toFixed(1)}km</Text>
          </View>
        )}
      </View>

      {item.tags && item.tags.length > 0 && (
        <View style={styles.features}>
          {item.tags.map((tag: string, index: number) => (
            <View key={index} style={styles.featureTag}>
              <Text style={styles.featureTagText}>{tag}</Text>
            </View>
          ))}
        </View>
      )}

      <View style={styles.jobFooter}>
        <Text style={styles.postedAt}>投稿: {item.postedAt}</Text>
      </View>
    </View>
  );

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
        <Text style={styles.headerTitle}>💼 求人</Text>
        <Text style={styles.headerSubtitle}>求人とお知らせを切り替え</Text>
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
            <ActivityIndicator size="large" color="#667eea" />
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
            keyExtractor={(item) => item.id.toString()}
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
          <ActivityIndicator size="large" color="#667eea" />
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
          keyExtractor={(item) => item.id.toString()}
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
    paddingHorizontal: HEADER_PADDING_HORIZONTAL,
    paddingTop: HEADER_PADDING_TOP,
    paddingBottom: HEADER_PADDING_BOTTOM,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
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
    backgroundColor: '#667eea',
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
  typeChipActive: { backgroundColor: '#667eea' },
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
  jobCard: { backgroundColor: '#ffffff', borderRadius: 16, padding: 16, marginBottom: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 3 },
  jobHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
  jobHeaderLeft: { flex: 1 },
  storeName: { fontSize: 16, fontWeight: 'bold', color: '#1a202c', marginBottom: 2 },
  storeCategory: { fontSize: 13, color: '#667eea', fontWeight: '600' },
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