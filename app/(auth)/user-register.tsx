// app/(auth)/user-register.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import Constants from 'expo-constants';
import { useAuthStore } from '@/store/authStore';

const API_URL = Constants.expoConfig?.extra?.apiUrl || process.env.EXPO_PUBLIC_API_URL || 'https://gakulink-backend.vercel.app';

console.log('🔧 環境変数チェック:');
console.log('- process.env.EXPO_PUBLIC_API_URL:', process.env.EXPO_PUBLIC_API_URL);
console.log('- 最終的なAPI_URL:', API_URL);

export default function UserRegisterScreen() {
  const router = useRouter();
  const { registerUser } = useAuthStore();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    gender: '',
    birthDate: '',
    university: '',
    faculty: '',
    grade: '',
    city: '',
    isStudent: false,
  });
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    // デバッグログ追加
    console.log('=== 📝 ユーザー登録開始 ===');
    console.log('API URL:', API_URL);
    console.log('Name:', formData.name);
    console.log('Email:', formData.email);
    console.log('isStudent:', formData.isStudent);
    
    if (!formData.name || !formData.email || !formData.password) {
      Alert.alert('エラー', 'すべての項目を入力してください');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      Alert.alert('エラー', 'パスワードが一致しません');
      return;
    }

    if (formData.password.length < 8) {
      Alert.alert('エラー', 'パスワードは8文字以上で入力してください');
      return;
    }

    setLoading(true);
    try {
      const requestBody = {
        email: formData.email,
        password: formData.password,
        name: formData.name,
        gender: formData.gender || undefined,
        birthDate: formData.birthDate || undefined,
        university: formData.university || undefined,
        faculty: formData.faculty || undefined,
        grade: formData.grade || undefined,
        city: formData.city || undefined,
        isStudent: formData.isStudent
      };

      console.log('🚀 API呼び出し開始...');
      console.log('リクエストURL:', `${API_URL}/api/auth/user/register`);
      console.log('リクエストボディ:', JSON.stringify({ ...requestBody, password: '***' }));

      const response = await fetch(`${API_URL}/api/auth/user/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody)
      });

      console.log('📡 レスポンスステータス:', response.status);
      console.log('📡 レスポンスOK:', response.ok);

      const data = await response.json();
      console.log('📦 レスポンスデータ:', JSON.stringify(data, null, 2));

      if (!response.ok) {
        throw new Error(data.error || '登録に失敗しました');
      }
      
      console.log('✅ 登録成功!');
      
      // 登録成功時、authStoreにユーザー情報を保存
      await registerUser({
        id: data.user.id,
        email: data.user.email,
        name: data.user.name,
        gender: data.user.gender,
        birthDate: data.user.birthDate,
        university: data.user.university,
        faculty: data.user.faculty,
        grade: data.user.grade,
        city: data.user.city,
        isStudent: data.user.isStudent,
      });
      
      Alert.alert('成功', '登録が完了しました!', [
        { text: 'OK', onPress: () => router.replace('/(user)/stores') }
      ]);
    } catch (error) {
      console.error('=== ❌ 登録エラー ===');
      console.error('エラー詳細:', error);
      console.error('エラーメッセージ:', error instanceof Error ? error.message : String(error));
      Alert.alert('エラー', error instanceof Error ? error.message : '登録に失敗しました');
    } finally {
      setLoading(false);
      console.log('=== 登録処理終了 ===');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* ヘッダー */}
          <View style={styles.header}>
            <TouchableOpacity
              onPress={() => router.back()}
              style={styles.backButton}
            >
              <Text style={styles.backButtonText}>← 戻る</Text>
            </TouchableOpacity>
            <Text style={styles.title}>新規登録</Text>
            <Text style={styles.subtitle}>アカウントを作成しましょう</Text>
          </View>

          {/* フォーム */}
          <View style={styles.form}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>お名前</Text>
              <TextInput
                style={styles.input}
                placeholder="山田太郎"
                value={formData.name}
                onChangeText={(text) => setFormData({ ...formData, name: text })}
                autoComplete="name"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>メールアドレス</Text>
              <TextInput
                style={styles.input}
                placeholder="example@email.com"
                value={formData.email}
                onChangeText={(text) => setFormData({ ...formData, email: text })}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>パスワード</Text>
              <TextInput
                style={styles.input}
                placeholder="8文字以上"
                value={formData.password}
                onChangeText={(text) => setFormData({ ...formData, password: text })}
                secureTextEntry
                autoCapitalize="none"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>パスワード(確認)</Text>
              <TextInput
                style={styles.input}
                placeholder="もう一度入力"
                value={formData.confirmPassword}
                onChangeText={(text) => setFormData({ ...formData, confirmPassword: text })}
                secureTextEntry
                autoCapitalize="none"
              />
            </View>

            {/* 性別 */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>性別（任意）</Text>
              <View style={styles.genderContainer}>
                <TouchableOpacity
                  style={[styles.genderButton, formData.gender === '男性' && styles.genderButtonActive]}
                  onPress={() => setFormData({ ...formData, gender: '男性' })}
                >
                  <Text style={[styles.genderButtonText, formData.gender === '男性' && styles.genderButtonTextActive]}>
                    男性
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.genderButton, formData.gender === '女性' && styles.genderButtonActive]}
                  onPress={() => setFormData({ ...formData, gender: '女性' })}
                >
                  <Text style={[styles.genderButtonText, formData.gender === '女性' && styles.genderButtonTextActive]}>
                    女性
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.genderButton, formData.gender === 'その他' && styles.genderButtonActive]}
                  onPress={() => setFormData({ ...formData, gender: 'その他' })}
                >
                  <Text style={[styles.genderButtonText, formData.gender === 'その他' && styles.genderButtonTextActive]}>
                    その他
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* 生年月日 */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>生年月日（任意）</Text>
              <TextInput
                style={styles.input}
                placeholder="2000-01-01"
                value={formData.birthDate}
                onChangeText={(text) => setFormData({ ...formData, birthDate: text })}
                keyboardType="default"
              />
            </View>

            {/* 大学 */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>大学（任意）</Text>
              <TextInput
                style={styles.input}
                placeholder="東京大学"
                value={formData.university}
                onChangeText={(text) => setFormData({ ...formData, university: text })}
              />
            </View>

            {/* 学部 */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>学部（任意）</Text>
              <TextInput
                style={styles.input}
                placeholder="経済学部"
                value={formData.faculty}
                onChangeText={(text) => setFormData({ ...formData, faculty: text })}
              />
            </View>

            {/* 学年 */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>学年（任意）</Text>
              <View style={styles.gradeContainer}>
                {['1年', '2年', '3年', '4年', '大学院'].map((grade) => (
                  <TouchableOpacity
                    key={grade}
                    style={[styles.gradeButton, formData.grade === grade && styles.gradeButtonActive]}
                    onPress={() => setFormData({ ...formData, grade })}
                  >
                    <Text style={[styles.gradeButtonText, formData.grade === grade && styles.gradeButtonTextActive]}>
                      {grade}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* 市 */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>お住まいの市（任意）</Text>
              <TextInput
                style={styles.input}
                placeholder="渋谷区"
                value={formData.city}
                onChangeText={(text) => setFormData({ ...formData, city: text })}
              />
            </View>

            {/* 学生チェックボックス */}
            <TouchableOpacity
              style={styles.checkboxContainer}
              onPress={() => setFormData({ ...formData, isStudent: !formData.isStudent })}
            >
              <View style={[styles.checkbox, formData.isStudent && styles.checkboxChecked]}>
                {formData.isStudent && <Text style={styles.checkmark}>✓</Text>}
              </View>
              <Text style={styles.checkboxLabel}>学生です(学割クーポンが利用できます)</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.registerButton, loading && styles.registerButtonDisabled]}
              onPress={handleRegister}
              disabled={loading}
            >
              <Text style={styles.registerButtonText}>
                {loading ? '登録中...' : '登録する'}
              </Text>
            </TouchableOpacity>

            <View style={styles.loginLinkContainer}>
              <Text style={styles.loginLinkText}>すでにアカウントをお持ちですか? </Text>
              <TouchableOpacity onPress={() => router.push('/(auth)/user-login')}>
                <Text style={styles.loginLink}>ログイン</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
  },
  header: {
    marginBottom: 32,
  },
  backButton: {
    marginBottom: 20,
  },
  backButtonText: {
    fontSize: 16,
    color: '#667eea',
    fontWeight: '600',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1a202c',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#718096',
  },
  form: {
    marginBottom: 40,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4a5568',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    backgroundColor: '#f7fafc',
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderWidth: 2,
    borderColor: '#cbd5e0',
    borderRadius: 6,
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#667eea',
    borderColor: '#667eea',
  },
  checkmark: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  checkboxLabel: {
    fontSize: 14,
    color: '#4a5568',
    flex: 1,
  },
  registerButton: {
    backgroundColor: '#667eea',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#667eea',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    marginBottom: 24,
  },
  registerButtonDisabled: {
    opacity: 0.6,
  },
  registerButtonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  loginLinkContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loginLinkText: {
    fontSize: 14,
    color: '#718096',
  },
  loginLink: {
    fontSize: 14,
    color: '#667eea',
    fontWeight: '600',
  },
  genderContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  genderButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: '#f7fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    alignItems: 'center',
  },
  genderButtonActive: {
    backgroundColor: '#667eea',
    borderColor: '#667eea',
  },
  genderButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748b',
  },
  genderButtonTextActive: {
    color: '#ffffff',
  },
  gradeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  gradeButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: '#f7fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    alignItems: 'center',
  },
  gradeButtonActive: {
    backgroundColor: '#667eea',
    borderColor: '#667eea',
  },
  gradeButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748b',
  },
  gradeButtonTextActive: {
    color: '#ffffff',
  },
});