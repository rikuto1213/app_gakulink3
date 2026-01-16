import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Alert,
  ActivityIndicator,
  Image,
  TextInput,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import apiClient from '@/services/api';
import { useAuthStore } from '@/store/authStore';

type PickedImage = {
  uri: string;
  name: string;
  type: string;
  size?: number;
};

const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;

export default function CreateAdvertisementScreen() {
  const router = useRouter();
  const { storeUser } = useAuthStore();

  const [saving, setSaving] = useState(false);
  const [pickedImage, setPickedImage] = useState<PickedImage | null>(null);
  const [form, setForm] = useState({
    title: '',
    description: '',
    isActive: true,
  });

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
      });

      if (result.canceled) return;
      const asset = result.assets?.[0];
      if (!asset) return;

      const size = (asset as any).fileSize as number | undefined;
      if (typeof size === 'number' && size > MAX_IMAGE_SIZE_BYTES) {
        Alert.alert('サイズ超過', '画像サイズは5MB以下にしてください');
        return;
      }

      const type = (asset as any).mimeType || 'image/jpeg';
      const fileNameRaw =
        (asset as any).fileName ||
        `ad-${Date.now()}.${type === 'image/png' ? 'png' : 'jpg'}`;

      setPickedImage({
        uri: asset.uri,
        name: String(fileNameRaw),
        type: String(type),
        size,
      });
    } catch (e) {
      Alert.alert('エラー', e instanceof Error ? e.message : '画像選択に失敗しました');
    }
  };

  const createAd = async () => {
    const storeId = storeUser?.storeId;
    if (!storeId) {
      Alert.alert('エラー', '店舗情報が取得できません。再ログインして下さい。');
      return;
    }

    if (!form.title.trim()) {
      Alert.alert('入力エラー', 'タイトルは必須です');
      return;
    }

    if (!pickedImage) {
      Alert.alert('入力エラー', '画像は必須です');
      return;
    }

    setSaving(true);
    try {
      const body = new FormData();
      body.append('title', form.title.trim());
      if (form.description.trim()) {
        body.append('description', form.description.trim());
      }
      body.append('isActive', String(form.isActive));

      body.append(
        'image',
        {
          uri: pickedImage.uri,
          name: pickedImage.name,
          type: pickedImage.type,
        } as any
      );

      const res = await apiClient.post(`/api/admin/stores/${storeId}/store-ad`, body, {
        headers: {
          // RN の FormData は boundary を自動付与するため、指定しても動くが、
          // ここでは明示して json を上書きする。
          'Content-Type': 'multipart/form-data',
        },
      });

      if (!res.success) {
        throw new Error(res.error || '広告の作成に失敗しました');
      }

      Alert.alert('成功', '広告を作成しました', [{ text: 'OK', onPress: () => router.back() }]);
    } catch (e) {
      Alert.alert('エラー', e instanceof Error ? e.message : '広告の作成に失敗しました');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.backText}>← 戻る</Text>
          </TouchableOpacity>
          <Text style={styles.title}>📣 広告作成</Text>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>タイトル（必須）</Text>
          <TextInput
            style={styles.input}
            value={form.title}
            onChangeText={(text) => setForm((p) => ({ ...p, title: text }))}
            placeholder="例: 学割キャンペーン開催中"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>説明（任意）</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={form.description}
            onChangeText={(text) => setForm((p) => ({ ...p, description: text }))}
            placeholder="内容を入力"
            multiline
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>画像（必須）</Text>
          <View style={styles.imageButtonsRow}>
            <TouchableOpacity style={styles.secondaryButton} onPress={pickImage}>
              <Text style={styles.secondaryButtonText}>画像を選ぶ</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={() => setPickedImage(null)}
            >
              <Text style={styles.secondaryButtonText}>クリア</Text>
            </TouchableOpacity>
          </View>

          {!!pickedImage && (
            <View style={styles.previewWrap}>
              <Image source={{ uri: pickedImage.uri }} style={styles.previewImage} />
            </View>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>👁️ 公開設定</Text>
          <TouchableOpacity
            style={styles.checkboxContainer}
            onPress={() => setForm((p) => ({ ...p, isActive: !p.isActive }))}
          >
            <View style={[styles.checkbox, form.isActive && styles.checkboxChecked]}>
              {form.isActive && <Text style={styles.checkmark}>✓</Text>}
            </View>
            <Text style={styles.checkboxLabel}>この広告を公開する</Text>
          </TouchableOpacity>

          {!form.isActive && (
            <Text style={styles.helperText}>※ 非公開の広告はユーザーに表示されません</Text>
          )}
        </View>

        <TouchableOpacity
          style={[styles.primaryButton, saving && styles.primaryButtonDisabled]}
          onPress={createAd}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.primaryButtonText}>広告を作成</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  backText: {
    fontSize: 14,
    color: '#10b981',
    fontWeight: '700',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a202c',
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 14,
    color: '#0f172a',
  },
  textArea: {
    minHeight: 96,
    textAlignVertical: 'top',
  },
  imageButtonsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
  },
  secondaryButton: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#0f172a',
    fontWeight: '700',
  },
  previewWrap: {
    marginTop: 12,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    backgroundColor: '#ffffff',
  },
  previewImage: {
    width: '100%',
    height: 180,
    resizeMode: 'cover',
  },
  section: {
    marginTop: 6,
    marginBottom: 20,
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1a202c',
    marginBottom: 10,
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#cbd5e1',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffffff',
  },
  checkboxChecked: {
    backgroundColor: '#10b981',
    borderColor: '#10b981',
  },
  checkmark: {
    color: '#ffffff',
    fontWeight: '900',
  },
  checkboxLabel: {
    fontSize: 14,
    color: '#0f172a',
    fontWeight: '700',
  },
  helperText: {
    marginTop: 8,
    fontSize: 12,
    color: '#64748b',
  },
  primaryButton: {
    backgroundColor: '#10b981',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  primaryButtonDisabled: {
    opacity: 0.7,
  },
  primaryButtonText: {
    color: '#ffffff',
    fontWeight: '800',
    fontSize: 15,
  },
});
