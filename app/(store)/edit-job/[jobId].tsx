import React, { useEffect, useState } from 'react';
import { SafeAreaView, View, Text, TextInput, StyleSheet, TouchableOpacity, Alert, ActivityIndicator, ScrollView } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { jobService } from '@/services/jobs';

export default function EditJobScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const jobId = Number(params.jobId);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [job, setJob] = useState<any>(null);

  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [phone, setPhone] = useState('');
  const [headcount, setHeadcount] = useState('1');
  const [hourlyWage, setHourlyWage] = useState('');
  const [workContent, setWorkContent] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    (async () => {
      if (!jobId) return;
      try {
        const data = await jobService.getJob(jobId);
        setJob(data);
        setTitle(data.title || '');
        setLocation(data.location || '');
        setPhone(data.phone || '');
        setHeadcount(String(data.headcount || 1));
        setHourlyWage(data.hourlyWage || '');
        setWorkContent(data.workContent || '');
        setNotes(data.notes || '');
      } catch (err) {
        console.error(err);
        Alert.alert('エラー', '求人情報の取得に失敗しました');
        router.back();
      } finally {
        setLoading(false);
      }
    })();
  }, [jobId]);

  const onSave = async () => {
    setSaving(true);
    try {
      await jobService.updateJob(jobId, {
        title,
        location,
        phone,
        headcount: parseInt(headcount, 10) || 1,
        hourlyWage: hourlyWage || undefined,
        workContent: workContent || undefined,
        notes: notes || undefined,
      });
      router.replace('/(store)/jobs');
    } catch (err) {
      console.error(err);
      Alert.alert('エラー', '求人の更新に失敗しました');
    } finally {
      setSaving(false);
    }
  };

  const onDelete = () => {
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

  if (loading) return <View style={styles.loading}><ActivityIndicator size="large" color="#10b981" /></View>;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>求人編集</Text>

      <Text style={styles.label}>タイトル</Text>
      <TextInput style={styles.input} value={title} onChangeText={setTitle} />

      <Text style={styles.label}>勤務地</Text>
      <TextInput style={styles.input} value={location} onChangeText={setLocation} />

      <Text style={styles.label}>電話番号</Text>
      <TextInput style={styles.input} value={phone} onChangeText={setPhone} keyboardType="phone-pad" />

      <Text style={styles.label}>募集人数</Text>
      <TextInput style={styles.input} value={headcount} onChangeText={setHeadcount} keyboardType="numeric" />

      <Text style={styles.label}>時給</Text>
      <TextInput style={styles.input} value={hourlyWage} onChangeText={setHourlyWage} />

      <Text style={styles.label}>仕事内容</Text>
      <TextInput style={[styles.input, styles.multiline]} value={workContent} onChangeText={setWorkContent} multiline />

      <Text style={styles.label}>備考</Text>
      <TextInput style={[styles.input, styles.multiline]} value={notes} onChangeText={setNotes} multiline />

      <View style={{ flexDirection: 'row', gap: 12, marginTop: 16 }}>
        <TouchableOpacity style={[styles.button, { backgroundColor: '#10b981', flex: 1 }]} onPress={onSave} disabled={saving}>
          <Text style={styles.buttonText}>{saving ? '保存中...' : '保存'}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.button, { backgroundColor: '#ef4444', flex: 1 }]} onPress={onDelete}>
          <Text style={[styles.buttonText, { color: '#fff' }]}>削除</Text>
        </TouchableOpacity>
      </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f8fafc' },
  container: { padding: 16, backgroundColor: '#f8fafc', paddingBottom: 40 },
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 20, fontWeight: 'bold', marginBottom: 12, color: '#1a202c' },
  label: { fontSize: 13, color: '#475569', marginTop: 12, marginBottom: 6 },
  input: { backgroundColor: '#fff', padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#e6eef4' },
  multiline: { minHeight: 80, textAlignVertical: 'top' },
  button: { padding: 14, borderRadius: 10, marginTop: 10, alignItems: 'center' },
  buttonText: { fontWeight: '700', color: '#fff' },
});