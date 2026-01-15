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
  Modal,
  Pressable,
  Image,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '@/store/authStore';
import type { StoreRegisterRequest } from '@/types';
import * as ImagePicker from 'expo-image-picker';

const CATEGORY_OPTIONS = [
  'カフェ',
  'レストラン',
  '居酒屋',
  'ファストフード',
  'スイーツ',
  'カラオケ',
  '美容',
  'アパレル',
  'コンビニ',
  'その他',
];

export default function StoreRegisterScreen() {
  const router = useRouter();
  const { registerStore } = useAuthStore();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    storeName: '',
    category: '',
    postalCode: '',
    location: '',
    discount: '',
    couponStartTime: '',
    couponEndTime: '',
    image: '',
  });
  const [loading, setLoading] = useState(false);
  const [categoryModalVisible, setCategoryModalVisible] = useState(false);
  const [addressSearching, setAddressSearching] = useState(false);
  const [imagePicking, setImagePicking] = useState(false);

  const normalizePostalCode = (value: string) => value.replace(/[^0-9]/g, '').slice(0, 7);

  const searchAddressByPostalCode = async () => {
    const zipcode = normalizePostalCode(formData.postalCode);
    if (zipcode.length !== 7) {
      Alert.alert('エラー', '郵便番号は7桁で入力してください');
      return;
    }

    setAddressSearching(true);
    try {
      const res = await fetch(`https://zipcloud.ibsnet.co.jp/api/search?zipcode=${zipcode}`);
      const data = await res.json();

      if (!data || typeof data !== 'object') {
        throw new Error('住所検索に失敗しました');
      }

      if (data.status !== 200) {
        throw new Error(data.message || '住所検索に失敗しました');
      }

      const first = Array.isArray(data.results) ? data.results[0] : null;
      if (!first) {
        throw new Error('該当する住所が見つかりませんでした');
      }

      const address = `${first.address1 || ''}${first.address2 || ''}${first.address3 || ''}`.trim();
      if (!address) {
        throw new Error('該当する住所が見つかりませんでした');
      }

      setFormData((prev) => ({ ...prev, location: address }));
    } catch (e) {
      const message = e instanceof Error ? e.message : '住所検索に失敗しました';
      Alert.alert('エラー', message);
    } finally {
      setAddressSearching(false);
    }
  };

  const pickStoreImage = async () => {
    setImagePicking(true);
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('権限が必要です', '店舗画像を選択するには写真へのアクセス許可が必要です');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.85,
        base64: true,
      });

      if (result.canceled) return;

      const asset = result.assets?.[0];
      if (!asset) {
        throw new Error('画像の取得に失敗しました');
      }

      const mimeType = (asset as any).mimeType || 'image/jpeg';
      const imageValue = asset.base64
        ? `data:${mimeType};base64,${asset.base64}`
        : asset.uri;

      setFormData((prev) => ({ ...prev, image: imageValue }));
    } catch (e) {
      const message = e instanceof Error ? e.message : '画像選択に失敗しました';
      Alert.alert('エラー', message);
    } finally {
      setImagePicking(false);
    }
  };

  const handleRegister = async () => {
    // バリデーション（空白だけの入力も未入力扱い）
    const requiredFields: Array<{ key: keyof typeof formData; label: string }> = [
      { key: 'email', label: 'メールアドレス' },
      { key: 'password', label: 'パスワード' },
      { key: 'storeName', label: '店舗名' },
      { key: 'category', label: 'カテゴリ' },
      { key: 'location', label: '住所（location）' },
      { key: 'image', label: '店舗画像' },
    ];

    const missing = requiredFields
      .filter(({ key }) => {
        const value = formData[key];
        return typeof value !== 'string' || value.trim().length === 0;
      })
      .map(({ label }) => label);

    if (missing.length > 0) {
      Alert.alert('エラー', `必須項目が未入力です:\n${missing.join('\n')}`);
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
      const payload: StoreRegisterRequest = {
        email: formData.email.trim(),
        password: formData.password,
        storeName: formData.storeName.trim(),
        category: formData.category.trim(),
        location: formData.location.trim(),
        discount: formData.discount.trim() || undefined,
        couponStartTime: formData.couponStartTime.trim() || undefined,
        couponEndTime: formData.couponEndTime.trim() || undefined,
        image: formData.image || undefined,
      };

      await registerStore(payload);

      Alert.alert('成功', '店舗登録が完了しました!', [
        { text: 'OK', onPress: () => router.replace('/(store)/coupons') },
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
              <Text style={styles.label}>カテゴリ *</Text>
              <TouchableOpacity
                style={styles.selectButton}
                onPress={() => setCategoryModalVisible(true)}
              >
                <Text style={styles.selectButtonText}>
                  {formData.category ? formData.category : '選択してください'}
                </Text>
                <Text style={styles.selectButtonChevron}>▾</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>郵便番号（住所検索）</Text>
              <View style={styles.postalRow}>
                <TextInput
                  style={[styles.input, styles.postalInput]}
                  placeholder="例: 1500001"
                  value={formData.postalCode}
                  onChangeText={(text) =>
                    setFormData((prev) => ({ ...prev, postalCode: normalizePostalCode(text) }))
                  }
                  keyboardType="number-pad"
                />
                <TouchableOpacity
                  style={[styles.postalSearchButton, addressSearching && styles.buttonDisabled]}
                  onPress={searchAddressByPostalCode}
                  disabled={addressSearching}
                >
                  {addressSearching ? (
                    <ActivityIndicator color="#ffffff" />
                  ) : (
                    <Text style={styles.postalSearchButtonText}>住所検索</Text>
                  )}
                </TouchableOpacity>
              </View>
              <Text style={styles.helperText}>ハイフンなし7桁（例: 1500001）</Text>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>住所（location） *</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="例: 東京都渋谷区..."
                value={formData.location}
                onChangeText={(text) => setFormData({ ...formData, location: text })}
                multiline
                numberOfLines={2}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>店舗画像 *</Text>
              <TouchableOpacity
                style={[styles.imagePickButton, imagePicking && styles.buttonDisabled]}
                onPress={pickStoreImage}
                disabled={imagePicking}
              >
                {imagePicking ? (
                  <ActivityIndicator color="#ffffff" />
                ) : (
                  <Text style={styles.imagePickButtonText}>画像を選択</Text>
                )}
              </TouchableOpacity>

              {formData.image ? (
                <View style={styles.imagePreviewWrap}>
                  <Image
                    source={{ uri: formData.image }}
                    style={styles.imagePreview}
                    resizeMode="cover"
                  />
                  <TouchableOpacity
                    style={styles.imageRemoveButton}
                    onPress={() => setFormData((prev) => ({ ...prev, image: '' }))}
                  >
                    <Text style={styles.imageRemoveButtonText}>画像を削除</Text>
                  </TouchableOpacity>
                </View>
              ) : null}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>割引（任意）</Text>
              <TextInput
                style={styles.input}
                placeholder="例: 学割10%OFF"
                value={formData.discount}
                onChangeText={(text) => setFormData({ ...formData, discount: text })}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>クーポン開始時間（任意）</Text>
              <TextInput
                style={styles.input}
                placeholder="例: 10:00"
                value={formData.couponStartTime}
                onChangeText={(text) => setFormData({ ...formData, couponStartTime: text })}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>クーポン終了時間（任意）</Text>
              <TextInput
                style={styles.input}
                placeholder="例: 18:00"
                value={formData.couponEndTime}
                onChangeText={(text) => setFormData({ ...formData, couponEndTime: text })}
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

      <Modal
        visible={categoryModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setCategoryModalVisible(false)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setCategoryModalVisible(false)}
        >
          <Pressable style={styles.modalCard} onPress={() => {}}>
            <Text style={styles.modalTitle}>カテゴリを選択</Text>
            {CATEGORY_OPTIONS.map((opt) => (
              <TouchableOpacity
                key={opt}
                style={styles.modalItem}
                onPress={() => {
                  setFormData((prev) => ({ ...prev, category: opt }));
                  setCategoryModalVisible(false);
                }}
              >
                <Text style={styles.modalItemText}>{opt}</Text>
              </TouchableOpacity>
            ))}
          </Pressable>
        </Pressable>
      </Modal>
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
  selectButton: {
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#f7fafc',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectButtonText: {
    fontSize: 16,
    color: '#1a202c',
  },
  selectButtonChevron: {
    fontSize: 16,
    color: '#718096',
  },
  postalRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
  },
  postalInput: {
    flex: 1,
  },
  postalSearchButton: {
    backgroundColor: '#10b981',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
    minWidth: 96,
    alignItems: 'center',
    justifyContent: 'center',
  },
  postalSearchButtonText: {
    color: '#ffffff',
    fontWeight: '700',
  },
  helperText: {
    marginTop: 8,
    fontSize: 12,
    color: '#718096',
  },
  imagePickButton: {
    backgroundColor: '#10b981',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imagePickButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '800',
  },
  imagePreviewWrap: {
    marginTop: 12,
  },
  imagePreview: {
    width: '100%',
    height: 180,
    borderRadius: 12,
    backgroundColor: '#edf2f7',
  },
  imageRemoveButton: {
    marginTop: 10,
    alignSelf: 'flex-start',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: '#e2e8f0',
  },
  imageRemoveButtonText: {
    color: '#1a202c',
    fontWeight: '700',
  },
  buttonDisabled: {
    opacity: 0.65,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 24,
  },
  modalCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1a202c',
    marginBottom: 12,
  },
  modalItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#edf2f7',
  },
  modalItemText: {
    fontSize: 15,
    color: '#1a202c',
    fontWeight: '600',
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