// app/(auth)/store-login.tsx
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
  Alert,
  ScrollView,
} from 'react-native';
import { useAuthStore } from '../../store/authStore';
import { useRouter } from 'expo-router';
export default function StoreLoginScreen() {
  const router = useRouter();
  const { loginStore, loginGuest } = useAuthStore();
<<<<<<< HEAD
  const handleGuest = async () => {
    try {
      await loginGuest();
      Alert.alert('ゲストモード', 'ゲストとしてダッシュボードに移動します', [
        { text: 'OK', onPress: () => router.replace('/(store)/dashboard') }
      ]);
    } catch (e) {
      Alert.alert('エラー', 'ゲストモードでのログインに失敗しました');
    }
  };
=======
>>>>>>> 733e356a499a8fe7b99d1aa97f3570d8a246cdae
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('エラー', 'メールアドレスとパスワードを入力してください');
      return;
    }

    setLoading(true);
    try {
      await loginStore(email, password);
      Alert.alert('成功', 'ログインしました!', [
        { text: 'OK', onPress: () => router.replace('/(store)/dashboard') }
      ]);
    } catch (error: any) {
      Alert.alert('エラー', 'メールアドレスまたはパスワードが正しくありません');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
        keyboardVerticalOffset={24}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.content}>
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
              <Text style={styles.title}>店舗様ログイン</Text>
              <Text style={styles.subtitle}>クーポン管理画面へアクセス</Text>
            </View>

            {/* フォーム */}
            <View style={styles.form}>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>店舗メールアドレス</Text>
                <TextInput
                  style={styles.input}
                  placeholder="store@example.com"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>パスワード</Text>
                <TextInput
                  style={styles.input}
                  placeholder="パスワードを入力"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                  autoCapitalize="none"
                  autoComplete="off"
                />
              </View>

              <TouchableOpacity style={styles.forgotPassword}>
                <Text style={styles.forgotPasswordText}>
                  パスワードをお忘れですか?
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.loginButton, loading && styles.loginButtonDisabled]}
                onPress={handleLogin}
                disabled={loading}
              >
                <Text style={styles.loginButtonText}>
                  {loading ? 'ログイン中...' : 'ログイン'}
                </Text>
              </TouchableOpacity>

              <View style={styles.divider}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>または</Text>
                <View style={styles.dividerLine} />
              </View>


              <TouchableOpacity
                style={styles.registerButton}
                onPress={() => router.push('/(auth)/store-register')}
              >
                <Text style={styles.registerButtonText}>
                  店舗の新規登録はこちら
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.registerButton, styles.guestButton]}
                onPress={() => {
                  loginGuest();
                  router.replace('/(store)/guest');
                }}
              >
                <Text style={[styles.registerButtonText, styles.guestButtonText]}>
                  ゲストで使う
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.registerButton, { marginTop: 8, backgroundColor: '#e0e7ef', borderColor: '#64748b' }]}
                onPress={handleGuest}
              >
                <Text style={[styles.registerButtonText, { color: '#334155' }]}>ゲストで使う（機能制限あり）</Text>
              </TouchableOpacity>

              {/* 店舗向けメリット表示 */}
              <View style={styles.benefitsContainer}>
                <Text style={styles.benefitsTitle}>gakulinkで集客アップ!</Text>
                <View style={styles.benefit}>
                  <Text style={styles.benefitIcon}>📈</Text>
                  <Text style={styles.benefitText}>学生をターゲットに集客</Text>
                </View>
                <View style={styles.benefit}>
                  <Text style={styles.benefitIcon}>🎫</Text>
                  <Text style={styles.benefitText}>簡単クーポン作成・管理</Text>
                </View>
                <View style={styles.benefit}>
                  <Text style={styles.benefitIcon}>📊</Text>
                  <Text style={styles.benefitText}>利用状況を分析</Text>
                </View>
              </View>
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
  content: {
    flex: 1,
    padding: 24,
  },
  header: {
    marginBottom: 40,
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
  },
  form: {
    flex: 1,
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
  forgotPassword: {
    alignSelf: 'flex-end',
    marginBottom: 24,
  },
  forgotPasswordText: {
    color: '#10b981',
    fontSize: 14,
    fontWeight: '600',
  },
  loginButton: {
    backgroundColor: '#10b981',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#10b981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  loginButtonDisabled: {
    opacity: 0.6,
  },
  loginButtonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 24,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#e2e8f0',
  },
  dividerText: {
    marginHorizontal: 16,
    color: '#a0aec0',
    fontSize: 14,
  },
  registerButton: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#10b981',
    marginBottom: 24,
  },
  guestButton: {
    borderColor: '#94a3b8',
    marginBottom: 32,
  },
  registerButtonText: {
    color: '#10b981',
    fontSize: 16,
    fontWeight: '600',
  },
  guestButtonText: {
    color: '#94a3b8',
  },
  benefitsContainer: {
    backgroundColor: '#f0fdf4',
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    borderColor: '#d1fae5',
  },
  benefitsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#047857',
    marginBottom: 12,
  },
  benefit: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  benefitIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  benefitText: {
    fontSize: 14,
    color: '#065f46',
  },
});
