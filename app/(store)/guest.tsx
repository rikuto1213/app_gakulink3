// app/(store)/guest.tsx
import React from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';

export default function StoreGuestScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>ゲスト閲覧モード</Text>
        <Text style={styles.subtitle}>
          店舗管理機能はログイン後にご利用いただけます。
        </Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>ご利用いただけない機能</Text>
          <Text style={styles.cardItem}>• クーポンの作成・編集</Text>
          <Text style={styles.cardItem}>• 広告/求人の管理</Text>
          <Text style={styles.cardItem}>• 店舗情報の編集</Text>
          <Text style={styles.cardItem}>• 利用状況の詳細閲覧</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>サンプル画面（見本）</Text>
          <TouchableOpacity
            style={styles.sampleButton}
            onPress={() => router.push('/(store)/admin-sample' as never)}
          >
            <Text style={styles.sampleButtonText}>📊 管理画面のサンプル</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.sampleButton}
            onPress={() => router.push('/(store)/coupon-create-sample' as never)}
          >
            <Text style={styles.sampleButtonText}>➕ クーポン作成画面の見本</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.sampleButton}
            onPress={() => router.push('/(store)/coupon-manage-sample' as never)}
          >
            <Text style={styles.sampleButtonText}>📋 クーポン管理画面のサンプル</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.loginButton}
          onPress={() => router.replace('/(auth)/store-login')}
        >
          <Text style={styles.loginButtonText}>店舗ログインへ</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={() => router.replace('/(auth)/welcome')}
        >
          <Text style={styles.secondaryButtonText}>トップへ戻る</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 15,
    color: '#64748b',
    marginBottom: 24,
    lineHeight: 22,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 24,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  cardItem: {
    fontSize: 14,
    color: '#475569',
    marginBottom: 6,
  },
  sampleButton: {
    backgroundColor: '#ecfdf5',
    borderWidth: 1,
    borderColor: '#bbf7d0',
    borderRadius: 10,
    paddingVertical: 11,
    paddingHorizontal: 12,
    marginBottom: 8,
  },
  sampleButtonText: {
    color: '#166534',
    fontSize: 14,
    fontWeight: '700',
  },
  loginButton: {
    backgroundColor: '#10b981',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  loginButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryButton: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#475569',
    fontSize: 14,
    fontWeight: '600',
  },
});
