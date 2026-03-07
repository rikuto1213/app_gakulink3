import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import Footer from '@/components/Footer';

export default function CouponCreateSampleScreen() {
  const router = useRouter();
  const [title, setTitle] = useState('学生限定 ランチ10%OFF');
  const [discountValue, setDiscountValue] = useState('10');
  const [target, setTarget] = useState('全メニュー');
  const [expiresAt, setExpiresAt] = useState('2026-12-31');

  const showSampleAlert = (label: string) => {
    Alert.alert('サンプル画面', `${label}は見本表示です。`);
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.keyboardView}>
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
              <Text style={styles.backButtonText}>← 戻る</Text>
            </TouchableOpacity>
            <Text style={styles.title}>新規クーポン作成（見本）</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>📝 基本情報</Text>
            <Text style={styles.label}>クーポン名</Text>
            <TextInput style={styles.input} value={title} onChangeText={setTitle} />

            <Text style={styles.label}>対象</Text>
            <TextInput style={styles.input} value={target} onChangeText={setTarget} />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>💰 割引内容</Text>
            <Text style={styles.label}>割引率（%）</Text>
            <TextInput style={styles.input} value={discountValue} onChangeText={setDiscountValue} keyboardType="numeric" />

            <Text style={styles.label}>有効期限</Text>
            <TextInput style={styles.input} value={expiresAt} onChangeText={setExpiresAt} placeholder="YYYY-MM-DD" />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>⚙️ 公開設定（見本）</Text>
            <TouchableOpacity style={styles.optionButton} onPress={() => showSampleAlert('公開設定の切り替え')}>
              <Text style={styles.optionButtonText}>現在: 公開中</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.saveButton} onPress={() => showSampleAlert('クーポン保存')}>
            <Text style={styles.saveButtonText}>💾 保存する（サンプル）</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
      <Footer text="サンプル画面（クーポン作成）" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 24,
  },
  header: {
    marginBottom: 12,
  },
  backButton: {
    alignSelf: 'flex-start',
    marginBottom: 10,
  },
  backButtonText: {
    color: '#10b981',
    fontSize: 15,
    fontWeight: '700',
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#111827',
  },
  section: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 14,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1f2937',
    marginBottom: 10,
  },
  label: {
    fontSize: 13,
    color: '#4b5563',
    fontWeight: '700',
    marginBottom: 6,
    marginTop: 2,
  },
  input: {
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    backgroundColor: '#f8fafc',
    color: '#0f172a',
    marginBottom: 10,
  },
  optionButton: {
    backgroundColor: '#ecfdf5',
    borderWidth: 1,
    borderColor: '#bbf7d0',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  optionButtonText: {
    color: '#166534',
    fontSize: 14,
    fontWeight: '700',
  },
  saveButton: {
    backgroundColor: '#10b981',
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '800',
  },
});
