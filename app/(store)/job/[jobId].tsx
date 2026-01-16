import React, { useEffect, useState } from 'react';
import { SafeAreaView, View, Text, StyleSheet, ActivityIndicator, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { jobService } from '@/services/jobs';
import type { JobPostingWithStore } from '@/types';

export default function JobDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const jobId = Number(params.jobId);

  const [job, setJob] = useState<JobPostingWithStore | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      if (!jobId) return;
      try {
        const data = await jobService.getJob(jobId);
        setJob(data);
      } catch (err) {
        console.error(err);
        Alert.alert('エラー', '求人情報の取得に失敗しました');
        router.back();
      } finally {
        setLoading(false);
      }
    })();
  }, [jobId]);

  const onDelete = () => {
    if (!jobId) return;
    Alert.alert('削除確認', 'この求人を削除しますか？', [
      { text: 'キャンセル', style: 'cancel' },
      {
        text: '削除',
        style: 'destructive',
        onPress: async () => {
          try {
            await jobService.deleteJob(jobId);
            router.replace('/(store)/jobs');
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

  if (!job) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          <Text style={styles.emptyText}>求人が見つかりません</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>{job.title}</Text>
        <View style={styles.metaRow}>
          <Text style={styles.meta}>{job.store?.name ?? ''}</Text>
          <Text style={styles.meta}>{job.location}</Text>
          <Text style={styles.meta}>{job.phone}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>募集人数</Text>
          <Text style={styles.sectionText}>{job.headcount}人</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>時給</Text>
          <Text style={styles.sectionText}>{job.hourlyWage ?? '指定なし'}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>仕事内容</Text>
          <Text style={styles.sectionText}>{job.workContent ?? 'なし'}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>備考</Text>
          <Text style={styles.sectionText}>{job.notes ?? 'なし'}</Text>
        </View>

        <View style={styles.actionsRow}>
          <TouchableOpacity style={[styles.button, { backgroundColor: '#10b981' }]} onPress={() => router.push(`/(store)/edit-job/${job.id}`)}>
            <Text style={styles.buttonText}>編集</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.button, { backgroundColor: '#ef4444' }]} onPress={onDelete}>
            <Text style={[styles.buttonText, { color: '#fff' }]}>削除</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f8fafc' },
  container: { padding: 16, paddingBottom: 40 },
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 22, fontWeight: 'bold', color: '#1a202c', marginBottom: 8 },
  metaRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  meta: { fontSize: 12, color: '#64748b', marginRight: 8 },
  section: { marginTop: 12 },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: '#1a202c', marginBottom: 6 },
  sectionText: { fontSize: 14, color: '#475569' },
  actionsRow: { flexDirection: 'row', gap: 12, marginTop: 20 },
  button: { flex: 1, padding: 12, borderRadius: 10, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: '700' },
  emptyText: { color: '#64748b', textAlign: 'center', marginTop: 20 },
});
