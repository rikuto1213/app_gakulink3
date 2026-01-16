import React, { useState } from 'react';
import { SafeAreaView, View, Text, TextInput, StyleSheet, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '@/store/authStore';
import { jobService } from '@/services/jobs';

export default function CreateJobScreen() {
  const router = useRouter();
  const { storeUser } = useAuthStore();

  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [phone, setPhone] = useState('');
  const [headcount, setHeadcount] = useState('1');
  const [hourlyWage, setHourlyWage] = useState('');
  const [workContent, setWorkContent] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    if (!storeUser?.storeId) {
      Alert.alert('エラー', '店舗情報がありません');
      return;
    }
    if (!title || !location || !phone) {
      Alert.alert('入力エラー', '必須項目を入力してください');
      return;
    }

    setLoading(true);
    try {
      await jobService.createJob({
        storeId: storeUser.storeId,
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
      Alert.alert('エラー', '求人の作成に失敗しました');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>求人作成</Text>

      <Text style={styles.label}>タイトル（必須）</Text>
      <TextInput style={styles.input} value={title} onChangeText={setTitle} />

      <Text style={styles.label}>勤務地（必須）</Text>
      <TextInput style={styles.input} value={location} onChangeText={setLocation} />

      <Text style={styles.label}>電話番号（必須）</Text>
      <TextInput style={styles.input} value={phone} onChangeText={setPhone} keyboardType="phone-pad" />

      <Text style={styles.label}>募集人数</Text>
      <TextInput style={styles.input} value={headcount} onChangeText={setHeadcount} keyboardType="numeric" />

      <Text style={styles.label}>時給</Text>
      <TextInput style={styles.input} value={hourlyWage} onChangeText={setHourlyWage} />

      <Text style={styles.label}>仕事内容</Text>
      <TextInput style={[styles.input, styles.multiline]} value={workContent} onChangeText={setWorkContent} multiline />

      <Text style={styles.label}>備考</Text>
      <TextInput style={[styles.input, styles.multiline]} value={notes} onChangeText={setNotes} multiline />

      <TouchableOpacity style={styles.button} onPress={onSubmit} disabled={loading}>
        <Text style={styles.buttonText}>{loading ? '保存中...' : '作成する'}</Text>
      </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f8fafc' },
  container: { padding: 16, backgroundColor: '#f8fafc', paddingBottom: 40 },
  title: { fontSize: 20, fontWeight: 'bold', marginBottom: 12, color: '#1a202c' },
  label: { fontSize: 13, color: '#475569', marginTop: 12, marginBottom: 6 },
  input: { backgroundColor: '#fff', padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#e6eef4' },
  multiline: { minHeight: 80, textAlignVertical: 'top' },
  button: { backgroundColor: '#10b981', padding: 14, borderRadius: 10, marginTop: 20, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: '700' },
});