// app/(store)/jobs.tsx
import React, { useEffect, useState, useCallback } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '@/store/authStore';
import { jobService } from '@/services/jobs';
import type { JobPostingWithStore } from '@/types';
import Footer from '@/components/Footer';

export default function StoreJobsScreen() {
  const router = useRouter();
  const { storeUser } = useAuthStore();
  const [jobs, setJobs] = useState<JobPostingWithStore[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchJobs = useCallback(async () => {
    if (!storeUser?.storeId) return setLoading(false);
    setLoading(true);

    try {
      const list = await jobService.getStoreJobs(storeUser.storeId);
      setJobs(list);
    } catch (err) {
      console.error(err);
      Alert.alert('エラー', '求人一覧の取得に失敗しました');
    } finally {
      setLoading(false);
    }
  }, [storeUser?.storeId]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchJobs();
    setRefreshing(false);
  };

  const onDelete = (jobId: number) => {
    Alert.alert('削除確認', 'この求人を削除しますか？', [
      { text: 'キャンセル', style: 'cancel' },
      {
        text: '削除',
        style: 'destructive',
        onPress: async () => {
          try {
            await jobService.deleteJob(jobId);
            await fetchJobs();
          } catch (err) {
            console.error(err);
            Alert.alert('エラー', '求人の削除に失敗しました');
          }
        },
      },
    ]);
  };

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#10b981" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>求人管理</Text>
          <TouchableOpacity style={styles.createButton} onPress={() => router.push('/(store)/create-job')}>
            <Text style={styles.createButtonText}>＋ 作成</Text>
          </TouchableOpacity>
        </View>
        <ScrollView
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        >
          {jobs.length === 0 ? (
            <View style={styles.empty}>
              <Text style={styles.emptyText}>求人がありません</Text>
            </View>
          ) : (
            jobs.map((job) => (
              <TouchableOpacity
                key={job.id}
                style={styles.card}
                activeOpacity={0.9}
                onPress={() => router.push(`/(store)/job/${job.id}`)}
              >
                <View style={styles.cardLeft}>
                  <Text style={styles.jobTitle}>{job.title}</Text>
                  <Text style={styles.jobMeta}>{job.location} • {job.phone}</Text>
                </View>
                <View style={styles.cardRight}>
                  <TouchableOpacity style={styles.iconButton} onPress={() => router.push(`/(store)/edit-job/${job.id}`)}>
                    <Text style={styles.iconText}>編集</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.iconButton} onPress={() => onDelete(job.id)}>
                    <Text style={[styles.iconText, { color: '#ef4444' }]}>削除</Text>
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            ))
          )}
        </ScrollView>
      </View>
      <Footer />
    </SafeAreaView>
  );

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#10b981" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>求人管理</Text>
        <TouchableOpacity style={styles.createButton} onPress={() => router.push('/(store)/create-job')}>
          <Text style={styles.createButtonText}>＋ 作成</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {jobs.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>求人がありません</Text>
          </View>
        ) : (
          jobs.map((job) => (
            <TouchableOpacity
              key={job.id}
              style={styles.card}
              activeOpacity={0.9}
              onPress={() => router.push(`/(store)/job/${job.id}`)}
            >
              <View style={styles.cardLeft}>
                <Text style={styles.jobTitle}>{job.title}</Text>
                <Text style={styles.jobMeta}>{job.location} • {job.phone}</Text>
              </View>
              <View style={styles.cardRight}>
                <TouchableOpacity style={styles.iconButton} onPress={() => router.push(`/(store)/edit-job/${job.id}`)}>
                  <Text style={styles.iconText}>編集</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.iconButton} onPress={() => onDelete(job.id)}>
                  <Text style={[styles.iconText, { color: '#ef4444' }]}>削除</Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f8fafc' },
  container: { flex: 1, backgroundColor: '#f8fafc' },
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16 },
  title: { fontSize: 20, fontWeight: 'bold', color: '#1a202c' },
  createButton: { backgroundColor: '#10b981', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8 },
  createButtonText: { color: '#fff', fontWeight: '600' },
  list: { padding: 16, paddingBottom: 40 },
  empty: { padding: 20, alignItems: 'center' },
  emptyText: { color: '#64748b' },
  card: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', padding: 12, borderRadius: 12, marginBottom: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 1 },
  cardLeft: { flex: 1 },
  cardRight: { flexDirection: 'row', gap: 8 },
  jobTitle: { fontSize: 16, fontWeight: '700', color: '#1a202c' },
  jobMeta: { fontSize: 12, color: '#64748b', marginTop: 4 },
  iconButton: { paddingHorizontal: 8, paddingVertical: 6 },
  iconText: { color: '#0f172a', fontWeight: '600' },
});
