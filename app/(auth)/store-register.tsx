// app/(auth)/store-register.tsx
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

export default function StoreRegisterScreen() {
  const router = useRouter();
  const { registerStore } = useAuthStore();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    storeName: '',
    address: '',
    phone: '',
    businessHours: '',
    closedDays: '',
  });
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    // バリデーション
    if (!formData.email || !formData.password || !formData.storeName || 
        !formData.address || !formData.phone) {
      Alert.alert('エラー', '必須項目をすべて入力してください');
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
      const response = await fetch(`${API_URL}/api/auth/store/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
          storeName: formData.storeName,
          address: formData.address,
          phone: formData.phone,
          businessHours: formData.businessHours,
          closedDays: formData.closedDays,
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || '登録に失敗しました');
      }
      
      // 登録成功時、authStoreに店舗情報を保存
      await registerStore({
        id: data.store.id,
        email: data.store.email,
        storeName: data.store.storeName,
        address: data.store.address,
        phone: data.store.phone,
        businessHours: data.store.businessHours,
        closedDays: data.store.closedDays,
      });
      
      Alert.alert('成功', '店舗登録が完了しました!', [
        { text: 'OK', onPress: () => router.replace('/(store)/coupons') }
      ]);
    } catch (error) {
      Alert.alert('エラー', error instanceof Error ? error.message : '登録に失敗しました');
    } finally {
      setLoading(false);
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
            
            <View style={styles.iconContainer}>
              <Text style={styles.icon}>🏪</Text>
            </View>
            
            <Text style={styles.title}>店舗新規登録</Text>
            <Text style={styles.subtitle}>gakulinkに店舗を登録しましょう</Text>
          </View>

          {/* アカウント情報 */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>📧 アカウント情報</Text>
            
            <View style={styles.inputGroup}>
              <Text style={styles.label}>メールアドレス *</Text>
              <TextInput
                style={styles.input}
                placeholder="store@example.com"
                value={formData.email}
                onChangeText={(text) => setFormData({ ...formData, email: text })}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>パスワード *</Text>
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
              <Text style={styles.label}>パスワード(確認) *</Text>
              <TextInput
                style={styles.input}
                placeholder="もう一度入力"
                value={formData.confirmPassword}
                onChangeText={(text) => setFormData({ ...formData, confirmPassword: text })}
                secureTextEntry
                autoCapitalize="none"
              />
            </View>
          </View>

          {/* 店舗基本情報 */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🏪 店舗基本情報</Text>
            
            <View style={styles.inputGroup}>
              <Text style={styles.label}>店舗名 *</Text>
              <TextInput
                style={styles.input}
                placeholder="例: カフェ山田"
                value={formData.storeName}
                onChangeText={(text) => setFormData({ ...formData, storeName: text })}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>住所 *</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="例: 東京都渋谷区..."
                value={formData.address}
                onChangeText={(text) => setFormData({ ...formData, address: text })}
                multiline
                numberOfLines={2}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>電話番号 *</Text>
              <TextInput
                style={styles.input}
                placeholder="例: 03-1234-5678"
                value={formData.phone}
                onChangeText={(text) => setFormData({ ...formData, phone: text })}
                keyboardType="phone-pad"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>営業時間</Text>
              <TextInput
                style={styles.input}
                placeholder="例: 10:00-22:00"
                value={formData.businessHours}
                onChangeText={(text) => setFormData({ ...formData, businessHours: text })}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>定休日</Text>
              <TextInput
                style={styles.input}
                placeholder="例: 毎週水曜日"
                value={formData.closedDays}
                onChangeText={(text) => setFormData({ ...formData, closedDays: text })}
              />
            </View>
          </View>

          {/* 登録ボタン */}
          <TouchableOpacity
            style={[styles.registerButton, loading && styles.registerButtonDisabled]}
            onPress={handleRegister}
            disabled={loading}
          >
            <Text style={styles.registerButtonText}>
              {loading ? '登録中...' : '登録する'}
            </Text>
          </TouchableOpacity>

          {/* ログインリンク */}
          <View style={styles.loginLinkContainer}>
            <Text style={styles.loginLinkText}>すでにアカウントをお持ちですか? </Text>
            <TouchableOpacity onPress={() => router.push('/(auth)/store-login')}>
              <Text style={styles.loginLink}>ログイン</Text>
            </TouchableOpacity>
          </View>

          {/* 注意事項 */}
          <View style={styles.noteContainer}>
            <Text style={styles.noteTitle}>📝 登録前にご確認ください</Text>
            <Text style={styles.noteText}>
              • 登録後、クーポンの作成・管理が可能になります{'\n'}
              • 店舗情報は後から変更できます{'\n'}
              • ご不明点はサポートまでお問い合わせください
            </Text>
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
    paddingBottom: 40,
  },
  header: {
    marginBottom: 32,
    alignItems: 'center',
  },
  backButton: {
    alignSelf: 'flex-start',
    marginBottom: 20,
  },
  backButtonText: {
    fontSize: 16,
    color: '#10b981',
    fontWeight: '600',
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#d1fae5',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  icon: {
    fontSize: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1a202c',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#718096',
    textAlign: 'center',
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a202c',
    marginBottom: 16,
  },
  inputGroup: {
    marginBottom: 16,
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
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  registerButton: {
    backgroundColor: '#10b981',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#10b981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    marginBottom: 20,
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
    marginBottom: 24,
  },
  loginLinkText: {
    fontSize: 14,
    color: '#718096',
  },
  loginLink: {
    fontSize: 14,
    color: '#10b981',
    fontWeight: '600',
  },
  noteContainer: {
    backgroundColor: '#fef3c7',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#fcd34d',
  },
  noteTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#92400e',
    marginBottom: 8,
  },
  noteText: {
    fontSize: 13,
    color: '#92400e',
    lineHeight: 20,
  },
});