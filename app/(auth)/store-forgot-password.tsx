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
import { authService } from '@/services';

export default function StoreForgotPasswordScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newPasswordConfirm, setNewPasswordConfirm] = useState('');
  const [requesting, setRequesting] = useState(false);
  const [resetting, setResetting] = useState(false);

  const handleRequestReset = async () => {
    const emailTrimmed = email.trim();
    if (!emailTrimmed) {
      Alert.alert('確認', 'メールアドレスを入力してください');
      return;
    }

    setRequesting(true);
    try {
      const result = await authService.requestStorePasswordReset(emailTrimmed);
      Alert.alert('送信完了', 'リセット手順を受け付けました。届いたトークンを入力してください。');
      if (result.resetToken) {
        setToken(result.resetToken);
      }
    } catch (error: any) {
      Alert.alert('エラー', error?.message || 'リセット受付に失敗しました');
    } finally {
      setRequesting(false);
    }
  };

  const handleResetPassword = async () => {
    const tokenTrimmed = token.trim();

    if (!tokenTrimmed) {
      Alert.alert('確認', 'リセットトークンを入力してください');
      return;
    }

    if (!newPassword || newPassword.length < 8) {
      Alert.alert('確認', '新しいパスワードは8文字以上で入力してください');
      return;
    }

    if (newPassword !== newPasswordConfirm) {
      Alert.alert('確認', '確認用パスワードが一致しません');
      return;
    }

    setResetting(true);
    try {
      await authService.resetStorePassword(tokenTrimmed, newPassword);
      Alert.alert('完了', 'パスワードを更新しました', [
        {
          text: 'ログインへ',
          onPress: () => router.replace('/(auth)/store-login'),
        },
      ]);
    } catch (error: any) {
      Alert.alert('エラー', error?.message || 'パスワード更新に失敗しました');
    } finally {
      setResetting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
        keyboardVerticalOffset={24}
      >
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Text style={styles.backButtonText}>← 戻る</Text>
          </TouchableOpacity>

          <Text style={styles.title}>パスワード再設定</Text>
          <Text style={styles.subtitle}>店舗アカウントの再設定を行います</Text>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>1. メールアドレスを入力</Text>
            <TextInput
              style={styles.input}
              placeholder="store@example.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
            />
            <TouchableOpacity
              style={[styles.primaryButton, requesting && styles.buttonDisabled]}
              onPress={handleRequestReset}
              disabled={requesting}
            >
              <Text style={styles.primaryButtonText}>{requesting ? '送信中...' : 'リセット手順を受け取る'}</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>2. トークンと新しいパスワードを入力</Text>
            <TextInput
              style={styles.input}
              placeholder="リセットトークン"
              value={token}
              onChangeText={setToken}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <TextInput
              style={styles.input}
              placeholder="新しいパスワード（8文字以上）"
              value={newPassword}
              onChangeText={setNewPassword}
              secureTextEntry
              autoCapitalize="none"
              autoComplete="off"
            />
            <TextInput
              style={styles.input}
              placeholder="新しいパスワード（確認）"
              value={newPasswordConfirm}
              onChangeText={setNewPasswordConfirm}
              secureTextEntry
              autoCapitalize="none"
              autoComplete="off"
            />
            <TouchableOpacity
              style={[styles.primaryButton, resetting && styles.buttonDisabled]}
              onPress={handleResetPassword}
              disabled={resetting}
            >
              <Text style={styles.primaryButtonText}>{resetting ? '更新中...' : 'パスワードを更新する'}</Text>
            </TouchableOpacity>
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
    flexGrow: 1,
    padding: 24,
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
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1a202c',
  },
  subtitle: {
    fontSize: 14,
    color: '#718096',
    marginTop: 6,
    marginBottom: 24,
  },
  section: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    backgroundColor: '#ffffff',
    marginBottom: 10,
  },
  primaryButton: {
    backgroundColor: '#10b981',
    borderRadius: 10,
    paddingVertical: 13,
    alignItems: 'center',
    marginTop: 2,
  },
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
});
