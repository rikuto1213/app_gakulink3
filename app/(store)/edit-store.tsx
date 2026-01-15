import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Alert,
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
} from 'react-native';
import { useRouter } from 'expo-router';
import apiClient from '@/services/api';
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

export default function EditStoreScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [categoryModalVisible, setCategoryModalVisible] = useState(false);

  const [form, setForm] = useState({
    name: '',
    category: '',
    location: '',
    discount: '',
    couponStartTime: '',
    couponEndTime: '',
    image: '',
  });

  const fetchMe = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get<{ store: any; storeUser: any }>('/api/store/me');
      if (!res.success || !res.data) {
        if (res.statusCode === 404) {
          throw new Error('バックエンドに /api/store/me がまだ反映されていません（Vercelデプロイが必要です）');
        }
        throw new Error(res.error || '店舗情報の取得に失敗しました');
      }

      const store = (res.data as any).store;
      if (!store) {
        throw new Error('店舗情報が見つかりません');
      }

      setForm({
        name: store.name || '',
        category: store.category || '',
        location: store.location || '',
        discount: store.discount || '',
        couponStartTime: store.couponStartTime || '',
        couponEndTime: store.couponEndTime || '',
        image: store.image || '',
      });
    } catch (e) {
      Alert.alert('エラー', e instanceof Error ? e.message : '店舗情報の取得に失敗しました');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pickImage = async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('権限が必要です', '画像を選択するには写真へのアクセス許可が必要です');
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
      if (!asset) return;

      const mimeType = (asset as any).mimeType || 'image/jpeg';
      const imageValue = asset.base64
        ? `data:${mimeType};base64,${asset.base64}`
        : asset.uri;

      setForm((prev) => ({ ...prev, image: imageValue }));
    } catch (e) {
      Alert.alert('エラー', e instanceof Error ? e.message : '画像選択に失敗しました');
    }
  };

  const save = async () => {
    setSaving(true);
    try {
      const res = await apiClient.put<{ store: any }>('/api/store/me', {
        name: form.name.trim(),
        category: form.category.trim(),
        location: form.location.trim(),
        discount: form.discount.trim() || undefined,
        couponStartTime: form.couponStartTime.trim() || undefined,
        couponEndTime: form.couponEndTime.trim() || undefined,
        image: form.image || undefined,
      });

      if (!res.success) {
        throw new Error(res.error || '更新に失敗しました');
      }

      Alert.alert('成功', '店舗情報を更新しました', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (e) {
      Alert.alert('エラー', e instanceof Error ? e.message : '更新に失敗しました');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#10b981" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.backText}>← 戻る</Text>
          </TouchableOpacity>
          <Text style={styles.title}>⚙️ 店舗情報編集</Text>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>店舗名</Text>
          <TextInput
            style={styles.input}
            value={form.name}
            onChangeText={(text) => setForm((p) => ({ ...p, name: text }))}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>カテゴリ</Text>
          <TouchableOpacity
            style={styles.selectButton}
            onPress={() => setCategoryModalVisible(true)}
          >
            <Text style={styles.selectButtonText}>
              {form.category ? form.category : '選択してください'}
            </Text>
            <Text style={styles.selectButtonChevron}>▾</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>住所（location）</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={form.location}
            onChangeText={(text) => setForm((p) => ({ ...p, location: text }))}
            multiline
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>割引</Text>
          <TextInput
            style={styles.input}
            value={form.discount}
            onChangeText={(text) => setForm((p) => ({ ...p, discount: text }))}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>クーポン開始時間</Text>
          <TextInput
            style={styles.input}
            value={form.couponStartTime}
            onChangeText={(text) => setForm((p) => ({ ...p, couponStartTime: text }))}
            placeholder="例: 10:00"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>クーポン終了時間</Text>
          <TextInput
            style={styles.input}
            value={form.couponEndTime}
            onChangeText={(text) => setForm((p) => ({ ...p, couponEndTime: text }))}
            placeholder="例: 18:00"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>店舗画像</Text>
          <TouchableOpacity style={styles.imagePickButton} onPress={pickImage}>
            <Text style={styles.imagePickButtonText}>画像を選択</Text>
          </TouchableOpacity>

          {form.image ? (
            <View style={styles.imagePreviewWrap}>
              <Image source={{ uri: form.image }} style={styles.imagePreview} resizeMode="cover" />
              <TouchableOpacity
                style={styles.imageRemoveButton}
                onPress={() => setForm((p) => ({ ...p, image: '' }))}
              >
                <Text style={styles.imageRemoveButtonText}>画像を削除</Text>
              </TouchableOpacity>
            </View>
          ) : null}
        </View>

        <TouchableOpacity
          style={[styles.saveButton, saving && styles.buttonDisabled]}
          onPress={save}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text style={styles.saveButtonText}>保存する</Text>
          )}
        </TouchableOpacity>
      </ScrollView>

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
                  setForm((prev) => ({ ...prev, category: opt }));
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
  container: { flex: 1, backgroundColor: '#ffffff' },
  content: { padding: 16, paddingBottom: 40 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  headerRow: { marginBottom: 18 },
  backText: { fontSize: 16, color: '#10b981', fontWeight: '700', marginBottom: 10 },
  title: { fontSize: 22, fontWeight: '800', color: '#1a202c' },
  inputGroup: { marginBottom: 16 },
  label: { fontSize: 14, fontWeight: '700', color: '#4a5568', marginBottom: 8 },
  input: {
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    backgroundColor: '#f7fafc',
  },
  textArea: { height: 90, textAlignVertical: 'top' },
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
  selectButtonText: { fontSize: 16, color: '#1a202c' },
  selectButtonChevron: { fontSize: 16, color: '#718096' },
  imagePickButton: {
    backgroundColor: '#10b981',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imagePickButtonText: { color: '#ffffff', fontSize: 14, fontWeight: '800' },
  imagePreviewWrap: { marginTop: 12 },
  imagePreview: { width: '100%', height: 180, borderRadius: 12, backgroundColor: '#edf2f7' },
  imageRemoveButton: {
    marginTop: 10,
    alignSelf: 'flex-start',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: '#e2e8f0',
  },
  imageRemoveButtonText: { color: '#1a202c', fontWeight: '700' },
  saveButton: {
    marginTop: 8,
    backgroundColor: '#10b981',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  saveButtonText: { color: '#ffffff', fontSize: 16, fontWeight: '900' },
  buttonDisabled: { opacity: 0.65 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 24,
  },
  modalCard: { backgroundColor: '#ffffff', borderRadius: 16, padding: 16 },
  modalTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1a202c',
    marginBottom: 12,
  },
  modalItem: { paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#edf2f7' },
  modalItemText: { fontSize: 15, color: '#1a202c', fontWeight: '600' },
});
