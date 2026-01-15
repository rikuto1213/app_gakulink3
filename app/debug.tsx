// app/debug.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Alert,
} from 'react-native';
import {
  HEADER_MIN_HEIGHT,
  HEADER_PADDING_BOTTOM,
  HEADER_PADDING_HORIZONTAL,
  HEADER_PADDING_TOP,
} from '@/constants/layout';
import * as SecureStore from 'expo-secure-store';
import { useAuthStore } from '@/store/authStore';
import { useStoreStore } from '@/store/storeStore';
import { useCouponStore } from '@/store/couponStore';
import { authService, storeService, couponService } from '@/services';
import { logger, testNetworkConnection, checkAuthToken, showDebugInfo } from '@/utils/debug';

export default function DebugScreen() {
  const [logs, setLogs] = useState<string[]>([]);
  const authStore = useAuthStore();
  const storeStore = useStoreStore();
  const couponStore = useCouponStore();

  const addLog = (message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs((prev) => [`[${timestamp}] ${message}`, ...prev]);
  };

  // API接続テスト
  const handleTestConnection = async () => {
    addLog('🔍 API接続テスト開始...');
    const result = await testNetworkConnection();
    
    if (result) {
      addLog('✅ API接続成功!');
      Alert.alert('成功', 'APIサーバーに接続できました!');
    } else {
      addLog('❌ API接続失敗');
      Alert.alert('エラー', 'APIサーバーに接続できませんでした');
    }
  };

  // トークン確認
  const handleCheckToken = async () => {
    addLog('🔍 トークン確認中...');
    await checkAuthToken();
    
    const token = await SecureStore.getItemAsync('authToken');
    if (token) {
      addLog(`✅ トークン: ${token.substring(0, 20)}...`);
    } else {
      addLog('❌ トークンなし');
    }
  };

  // トークンクリア
  const handleClearToken = async () => {
    Alert.alert(
      '確認',
      'トークンをクリアしますか?（ログアウトされます）',
      [
        { text: 'キャンセル', style: 'cancel' },
        {
          text: 'クリア',
          style: 'destructive',
          onPress: async () => {
            await SecureStore.deleteItemAsync('authToken');
            await SecureStore.deleteItemAsync('userType');
            addLog('✅ トークンをクリアしました');
            Alert.alert('完了', 'トークンをクリアしました');
          },
        },
      ]
    );
  };

  // テストユーザー登録
  const handleTestRegister = async () => {
    addLog('🔍 テストユーザー登録開始...');
    try {
      const testEmail = `test${Date.now()}@example.com`;
      const result = await authService.registerUser({
        email: testEmail,
        password: 'password123',
      });
      
      addLog(`✅ 登録成功: ${testEmail}`);
      Alert.alert('成功', `登録できました!\nEmail: ${testEmail}`);
    } catch (error: any) {
      addLog(`❌ 登録失敗: ${error.message}`);
      Alert.alert('エラー', error.message);
    }
  };

  // 店舗一覧取得テスト
  const handleTestGetStores = async () => {
    addLog('🔍 店舗一覧取得開始...');
    try {
      const stores = await storeService.getStores();
      addLog(`✅ ${stores.length}件の店舗を取得`);
      Alert.alert('成功', `${stores.length}件の店舗を取得しました`);
    } catch (error: any) {
      addLog(`❌ 取得失敗: ${error.message}`);
      Alert.alert('エラー', error.message);
    }
  };

  // 環境変数表示
  const handleShowEnv = () => {
    const apiUrl = process.env.EXPO_PUBLIC_API_URL;
    addLog(`📝 API_URL: ${apiUrl || '未設定'}`);
    Alert.alert('環境変数', `API URL: ${apiUrl || '未設定'}`);
  };

  // 状態表示
  const handleShowState = () => {
    addLog('📦 認証状態:');
    addLog(`  - isAuthenticated: ${authStore.isAuthenticated}`);
    addLog(`  - userType: ${authStore.userType}`);
    addLog(`  - user: ${authStore.user?.email || 'なし'}`);
    addLog('📦 店舗状態:');
    addLog(`  - stores: ${storeStore.stores.length}件`);
    addLog('📦 クーポン状態:');
    addLog(`  - coupons: ${couponStore.coupons.length}件`);
  };

  // 全デバッグ情報表示
  const handleShowAllDebug = async () => {
    addLog('🔍 全デバッグ情報取得中...');
    await showDebugInfo();
    addLog('✅ デバッグ情報をコンソールに出力しました');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🐛 デバッグツール</Text>
        <Text style={styles.headerSubtitle}>開発者用ツール</Text>
      </View>

      <ScrollView style={styles.content}>
        {/* 接続テスト */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🌐 ネットワーク</Text>
          
          <TouchableOpacity style={styles.button} onPress={handleTestConnection}>
            <Text style={styles.buttonText}>API接続テスト</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.button} onPress={handleShowEnv}>
            <Text style={styles.buttonText}>環境変数表示</Text>
          </TouchableOpacity>
        </View>

        {/* 認証テスト */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🔐 認証</Text>
          
          <TouchableOpacity style={styles.button} onPress={handleCheckToken}>
            <Text style={styles.buttonText}>トークン確認</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.dangerButton} onPress={handleClearToken}>
            <Text style={styles.buttonText}>トークンクリア</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.button} onPress={handleTestRegister}>
            <Text style={styles.buttonText}>テストユーザー登録</Text>
          </TouchableOpacity>
        </View>

        {/* API テスト */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🚀 API</Text>
          
          <TouchableOpacity style={styles.button} onPress={handleTestGetStores}>
            <Text style={styles.buttonText}>店舗一覧取得</Text>
          </TouchableOpacity>
        </View>

        {/* 状態確認 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📦 状態</Text>
          
          <TouchableOpacity style={styles.button} onPress={handleShowState}>
            <Text style={styles.buttonText}>状態表示</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.button} onPress={handleShowAllDebug}>
            <Text style={styles.buttonText}>全デバッグ情報</Text>
          </TouchableOpacity>
        </View>

        {/* ログ表示 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📜 ログ</Text>
          <TouchableOpacity
            style={styles.clearButton}
            onPress={() => setLogs([])}
          >
            <Text style={styles.clearButtonText}>クリア</Text>
          </TouchableOpacity>
          
          <View style={styles.logContainer}>
            {logs.length === 0 ? (
              <Text style={styles.emptyLog}>ログがありません</Text>
            ) : (
              logs.map((log, index) => (
                <Text key={index} style={styles.logText}>
                  {log}
                </Text>
              ))
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    backgroundColor: '#1e293b',
    minHeight: HEADER_MIN_HEIGHT,
    paddingHorizontal: HEADER_PADDING_HORIZONTAL,
    paddingTop: HEADER_PADDING_TOP,
    paddingBottom: HEADER_PADDING_BOTTOM,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#94a3b8',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a202c',
    marginBottom: 12,
  },
  button: {
    backgroundColor: '#667eea',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 10,
    marginBottom: 8,
  },
  dangerButton: {
    backgroundColor: '#ef4444',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 10,
    marginBottom: 8,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  clearButton: {
    alignSelf: 'flex-end',
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: '#94a3b8',
    borderRadius: 6,
    marginBottom: 8,
  },
  clearButtonText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
  logContainer: {
    backgroundColor: '#1e293b',
    borderRadius: 10,
    padding: 12,
    maxHeight: 300,
  },
  emptyLog: {
    color: '#64748b',
    fontSize: 14,
    textAlign: 'center',
    paddingVertical: 20,
  },
  logText: {
    color: '#e2e8f0',
    fontSize: 12,
    fontFamily: 'monospace',
    marginBottom: 4,
  },
});