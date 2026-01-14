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
} from 'react-native';
import apiClient from '@/services/api';

const JOB_TYPES = ['すべて', 'アルバイト', 'パート', '正社員'];

export default function JobsScreen() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [favoriteJobs, setFavoriteJobs] = useState<Set<number>>(new Set());
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('すべて');
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchJobs();
  }, []);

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

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchJobs();
    setRefreshing(false);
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

  const handleApply = (jobId: number, storeName: string, position: string) => {
    Alert.alert(
      '応募確認',
      `「${storeName} - ${position}」に応募しますか?`,
      [
        { text: 'キャンセル', style: 'cancel' },
        {
          text: '応募する',
          onPress: () => {
            Alert.alert('完了', '応募が完了しました!\n店舗から連絡をお待ちください。');
          },
        },
      ]
    );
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
        <TouchableOpacity
          style={styles.applyButton}
          onPress={() => handleApply(item.id, item.storeName, item.title)}
        >
          <Text style={styles.applyButtonText}>応募する →</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (error && !isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorIcon}>⚠️</Text>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchJobs}>
            <Text style={styles.retryButtonText}>再試行</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>💼 求人情報</Text>
        <Text style={styles.headerSubtitle}>学生歓迎の求人を探す</Text>
      </View>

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

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#667eea" />
          <Text style={styles.loadingText}>読み込み中...</Text>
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

// スタイルは前のバージョンと同じなので省略
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  header: { backgroundColor: '#ffffff', padding: 20, borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  headerTitle: { fontSize: 28, fontWeight: 'bold', color: '#1a202c', marginBottom: 4 },
  headerSubtitle: { fontSize: 14, color: '#64748b' },
  searchContainer: { backgroundColor: '#ffffff', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f1f5f9', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12 },
  searchIcon: { fontSize: 18, marginRight: 8 },
  searchInput: { flex: 1, fontSize: 16, color: '#1a202c' },
  clearIcon: { fontSize: 18, color: '#94a3b8', padding: 4 },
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
  workInfo: { marginBottom: 12 },
  workInfoItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  workInfoIcon: { fontSize: 14, marginRight: 6 },
  workInfoText: { fontSize: 13, color: '#475569' },
  features: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 12 },
  featureTag: { backgroundColor: '#f1f5f9', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  featureTagText: { fontSize: 12, color: '#475569', fontWeight: '600' },
  jobFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 12, borderTopWidth: 1, borderTopColor: '#f1f5f9' },
  postedAt: { fontSize: 12, color: '#94a3b8' },
  applyButton: { backgroundColor: '#667eea', paddingHorizontal: 20, paddingVertical: 8, borderRadius: 8 },
  applyButtonText: { color: '#ffffff', fontSize: 14, fontWeight: 'bold' },
  emptyContainer: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60 },
  emptyIcon: { fontSize: 64, marginBottom: 16 },
  emptyText: { fontSize: 18, fontWeight: 'bold', color: '#334155', marginBottom: 8 },
  emptySubtext: { fontSize: 14, color: '#64748b' },
});