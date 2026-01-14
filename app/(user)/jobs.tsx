// app/(user)/jobs.tsx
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
} from 'react-native';
import Constants from 'expo-constants';
import type { JobPostingWithStore } from '@/types';

const API_URL = Constants.expoConfig?.extra?.apiUrl || process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';

// 仮の求人データ
const JOB_LISTINGS = [
  {
    id: '1',
    storeName: 'カフェ山田',
    storeCategory: 'カフェ',
    position: 'ホールスタッフ',
    type: 'アルバイト',
    salary: '時給1,200円〜',
    shift: '週2日〜OK',
    workTime: 'シフト制(9:00-22:00)',
    features: ['週2日〜OK', '学生歓迎', 'まかない付き', '交通費支給'],
    distance: '0.3km',
    postedAt: '2日前',
    isFavorite: false,
  },
  {
    id: '2',
    storeName: 'ラーメン太郎',
    storeCategory: 'ラーメン',
    position: 'キッチンスタッフ',
    type: 'アルバイト',
    salary: '時給1,100円〜',
    shift: '週3日〜OK',
    workTime: '11:00-15:00, 18:00-23:00',
    features: ['週3日〜OK', '短時間OK', 'まかない無料', '髪型自由'],
    distance: '0.5km',
    postedAt: '5日前',
    isFavorite: true,
  },
  {
    id: '3',
    storeName: 'ハンバーガーキング',
    storeCategory: 'ファストフード',
    position: 'クルー',
    type: 'アルバイト',
    salary: '時給1,300円〜',
    shift: '週2日〜OK',
    workTime: 'シフト制(24時間営業)',
    features: ['週2日〜OK', '深夜勤務可', '昇給あり', '社割あり'],
    distance: '1.2km',
    postedAt: '1週間前',
    isFavorite: false,
  },
  {
    id: '4',
    storeName: 'ピザハウス',
    storeCategory: 'イタリアン',
    position: 'デリバリースタッフ',
    type: 'アルバイト',
    salary: '時給1,400円〜',
    shift: '週3日〜OK',
    workTime: '17:00-23:00',
    features: ['バイク免許必要', '高時給', 'まかない付き', 'ガソリン代支給'],
    distance: '0.8km',
    postedAt: '3日前',
    isFavorite: false,
  },
];

const JOB_TYPES = ['すべて', 'アルバイト', 'パート', '正社員'];

export default function JobsScreen() {
  const [jobs, setJobs] = useState<JobPostingWithStore[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('すべて');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/api/jobs?includeStore=true`);
      
      if (!response.ok) {
        throw new Error('求人情報の取得に失敗しました');
      }

      const data = await response.json();
      setJobs(data.jobs || []);
    } catch (error) {
      console.error('求人取得エラー:', error);
      Alert.alert('エラー', '求人情報の読み込みに失敗しました');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchJobs();
    setRefreshing(false);
  };

  const filteredJobs = jobs.filter((job) => {
    const matchesSearch = 
      job.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.store?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.location?.toLowerCase().includes(searchQuery.toLowerCase());
    
    // タイプフィルター（タグで判定）
    const matchesType = selectedType === 'すべて' || 
      job.tags?.includes(selectedType);
    
    return matchesSearch && matchesType;
  });

  const toggleFavorite = (jobId: number) => {
    // TODO: お気に入り機能を実装
    Alert.alert('機能準備中', 'お気に入り機能は近日公開予定です');
  };

  const handleApply = (job: JobPostingWithStore) => {
    Alert.alert(
      '応募確認',
      `「${job.store?.name || ''} - ${job.title}」に応募しますか?`,
      [
        { text: 'キャンセル', style: 'cancel' },
        {
          text: '応募する',
          onPress: () => {
            Alert.alert('完了', '応募が完了しました!\n店舗から連絡をお待ちください。');
            // TODO: API呼び出しで応募処理
          },
        },
      ]
    );
  };

  const renderJobCard = ({ item }: { item: JobPostingWithStore }) => (
    <View style={styles.jobCard}>
      {/* ヘッダー */}
      <View style={styles.jobHeader}>
        <View style={styles.jobHeaderLeft}>
          <Text style={styles.storeName}>{item.store?.name || '店舗名不明'}</Text>
          <Text style={styles.storeCategory}>{item.store?.category || ''}</Text>
        </View>
        <TouchableOpacity
          style={styles.favoriteButton}
          onPress={() => toggleFavorite(item.id)}
        >
          <Text style={styles.favoriteIcon}>♡</Text>
        </TouchableOpacity>
      </View>

      {/* 職種・給与 */}
      <View style={styles.jobInfo}>
        <Text style={styles.position}>{item.title}</Text>
        {item.hourlyWage && (
          <View style={styles.salaryBadge}>
            <Text style={styles.salaryText}>{item.hourlyWage}</Text>
          </View>
        )}
      </View>

      {/* 勤務情報 */}
      <View style={styles.workInfo}>
        <View style={styles.workInfoItem}>
          <Text style={styles.workInfoIcon}>📍</Text>
          <Text style={styles.workInfoText}>{item.location}</Text>
        </View>
        {item.workContent && (
          <View style={styles.workInfoItem}>
            <Text style={styles.workInfoIcon}>📋</Text>
            <Text style={styles.workInfoText} numberOfLines={1}>
              {item.workContent}
            </Text>
          </View>
        )}
        <View style={styles.workInfoItem}>
          <Text style={styles.workInfoIcon}>👥</Text>
          <Text style={styles.workInfoText}>
            募集人数: {item.headcount}名
          </Text>
        </View>
      </View>

      {/* 特徴タグ */}
      {item.tags && item.tags.length > 0 && (
        <View style={styles.features}>
          {item.tags.map((tag, index) => (
            <View key={index} style={styles.featureTag}>
              <Text style={styles.featureTagText}>{tag}</Text>
            </View>
          ))}
        </View>
      )}

      {/* フッター */}
      <View style={styles.jobFooter}>
        <Text style={styles.postedAt}>📞 {item.phone}</Text>
        <TouchableOpacity
          style={styles.applyButton}
          onPress={() => handleApply(item)}
        >
          <Text style={styles.applyButtonText}>応募する →</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* ヘッダー */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>💼 求人情報</Text>
        <Text style={styles.headerSubtitle}>学生歓迎の求人を探す</Text>
      </View>

      {/* 検索バー */}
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

      {/* 雇用形態フィルター */}
      <View style={styles.typeContainer}>
        <FlatList
          horizontal
          data={JOB_TYPES}
          keyExtractor={(item) => item}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.typeList}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.typeChip,
                selectedType === item && styles.typeChipActive
              ]}
              onPress={() => setSelectedType(item)}
            >
              <Text style={[
                styles.typeChipText,
                selectedType === item && styles.typeChipTextActive
              ]}>
                {item}
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>

      {/* 求人リスト */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#667eea" />
          <Text style={styles.loadingText}>求人を読み込み中...</Text>
        </View>
      ) : (
        <FlatList
          data={filteredJobs}
          renderItem={renderJobCard}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['#667eea']}
              tintColor="#667eea"
            />
          }
          ListHeaderComponent={
            <View style={styles.listHeader}>
              <Text style={styles.resultCount}>
                {filteredJobs.length}件の求人
              </Text>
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
      )}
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
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1a202c',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#64748b',
  },
  searchContainer: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f1f5f9',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  searchIcon: {
    fontSize: 18,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#1a202c',
  },
  clearIcon: {
    fontSize: 18,
    color: '#94a3b8',
    padding: 4,
  },
  typeContainer: {
    backgroundColor: '#ffffff',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  typeList: {
    paddingHorizontal: 16,
    gap: 8,
  },
  typeChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f1f5f9',
    marginRight: 8,
  },
  typeChipActive: {
    backgroundColor: '#667eea',
  },
  typeChipText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#475569',
  },
  typeChipTextActive: {
    color: '#ffffff',
  },
  listContent: {
    padding: 16,
  },
  listHeader: {
    marginBottom: 12,
  },
  resultCount: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748b',
  },
  jobCard: {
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
  jobHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  jobHeaderLeft: {
    flex: 1,
  },
  storeName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1a202c',
    marginBottom: 2,
  },
  storeCategory: {
    fontSize: 13,
    color: '#667eea',
    fontWeight: '600',
  },
  favoriteButton: {
    padding: 4,
  },
  favoriteIcon: {
    fontSize: 24,
  },
  jobInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  position: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a202c',
    flex: 1,
  },
  salaryBadge: {
    backgroundColor: '#d1fae5',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  salaryText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#047857',
  },
  workInfo: {
    marginBottom: 12,
  },
  workInfoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  workInfoIcon: {
    fontSize: 14,
    marginRight: 6,
  },
  workInfoText: {
    fontSize: 13,
    color: '#475569',
  },
  features: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 12,
  },
  featureTag: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  featureTagText: {
    fontSize: 12,
    color: '#475569',
    fontWeight: '600',
  },
  jobFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  postedAt: {
    fontSize: 12,
    color: '#94a3b8',
  },
  applyButton: {
    backgroundColor: '#667eea',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 8,
  },
  applyButtonText: {
    color: '#ffffff',
    fontSize: 14,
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
    paddingVertical: 80,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#64748b',
  },
});