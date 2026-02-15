// app/(auth)/welcome.tsx
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.gradient}>
        <View style={styles.content}>
          {/* ロゴエリア */}
          <View style={styles.logoContainer}>
            <Text style={styles.logo}>🎓</Text>
            <Text style={styles.appName}>gakulink</Text>
            <Text style={styles.tagline}>学生とお店をつなぐクーポンアプリ</Text>
          </View>

          {/* ボタンエリア */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={styles.primaryButton}
              onPress={() => router.push('/(auth)/user-register')}
            >
              <Text style={styles.primaryButtonText}>新規登録</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={() => router.push('/(auth)/user-login')}
            >
              <Text style={styles.secondaryButtonText}>ログイン</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.storeButton}
              onPress={() => router.push('/(auth)/store-login')}
            >
              <Text style={styles.storeButtonText}>🏪 店舗様用ページ</Text>
            </TouchableOpacity>
          </View>

          {/* フッターはダッシュボード／クーポン／求人のみ表示するため削除 */}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
    backgroundColor: '#43a047', // 緑系
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 30,
    paddingVertical: 60,
  },
  logoContainer: {
    alignItems: 'center',
    marginTop: 80,
  },
  logo: {
    fontSize: 80,
    marginBottom: 20,
  },
  appName: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#e8f5e9', // 明るい緑系
    marginBottom: 10,
  },
  tagline: {
    fontSize: 16,
    color: '#e8f5e9',
    opacity: 0.9,
    textAlign: 'center',
  },
  buttonContainer: {
    gap: 16,
  },
  primaryButton: {
    backgroundColor: '#66bb6a', // 緑系
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#a5d6a7', // 緑系
  },
  secondaryButtonText: {
    color: '#a5d6a7',
    fontSize: 18,
    fontWeight: '600',
  },
  storeButton: {
    backgroundColor: 'rgba(56, 142, 60, 0.15)', // 緑系
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
  },
  storeButtonText: {
    color: '#c8e6c9',
    fontSize: 16,
    fontWeight: '600',
  },
  // footer: removed — displayed only on dashboard/coupons/jobs
});