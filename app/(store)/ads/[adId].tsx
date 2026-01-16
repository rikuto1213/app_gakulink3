import React from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import apiClient from '@/services/api';
import { useAuthStore } from '@/store/authStore';

type StoreAd = {
  id: number;
  storeId: string;
  title: string;
  description: string | null;
  imageUrl: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

type PickedImage = {
  uri: string;
  name: string;
  type: string;
  size?: number;
};

const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;

export default function EditStoreAdScreen() {
  const router = useRouter();
  const { adId } = useLocalSearchParams<{ adId: string }>();
  const { storeUser } = useAuthStore();

  const storeId = storeUser?.storeId;
  const adIdNum = Number(adId);

  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);

  const [form, setForm] = React.useState({
    title: '',
    description: '',
    isActive: true,
  });
  const [currentImageUrl, setCurrentImageUrl] = React.useState<string>('');
  const [pickedImage, setPickedImage] = React.useState<PickedImage | null>(null);

  const fetchAd = React.useCallback(async () => {
    if (!storeId || !adId || Number.isNaN(adIdNum)) {
      throw new Error('広告IDが不正です');
    }

    const res = await apiClient.get<{ ad: StoreAd }>(`/api/admin/stores/${storeId}/ads/${adIdNum}`);
    if (!res.success) {
      throw new Error(res.error || '広告の取得に失敗しました');
    }

    const ad = (res.data as any)?.ad as StoreAd | undefined;
    if (!ad) {
      throw new Error('広告データが取得できません');
    }

    setForm({
      title: ad.title || '',
      description: ad.description || '',
      isActive: !!ad.isActive,
    });
    setCurrentImageUrl(ad.imageUrl || '');
    setPickedImage(null);
  }, [storeId, adId, adIdNum]);

  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        await fetchAd();
      } catch (e) {
        if (!cancelled) {
          Alert.alert('エラー', e instanceof Error ? e.message : '広告の取得に失敗しました', [
            { text: 'OK', onPress: () => router.back() },
          ]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [fetchAd, router]);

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
        (asset as any).fileName || `ad-${Date.now()}.${type === 'image/png' ? 'png' : 'jpg'}`;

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

  const save = async () => {
    if (!storeId || !adId || Number.isNaN(adIdNum)) {
      Alert.alert('エラー', '広告IDが不正です');
      return;
    }

    if (!form.title.trim()) {
      Alert.alert('入力エラー', 'タイトルは必須です');
      return;
    }

    setSaving(true);
    try {
      const body = new FormData();
      body.append('title', form.title.trim());
      body.append('description', form.description.trim());
      body.append('isActive', String(form.isActive));

      if (pickedImage) {
        body.append(
          'image',
          {
            uri: pickedImage.uri,
            name: pickedImage.name,
            type: pickedImage.type,
          } as any
        );
      }

      const res = await apiClient.put(`/api/admin/stores/${storeId}/ads/${adIdNum}`, body, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (!res.success) {
        throw new Error(res.error || '広告の更新に失敗しました');
      }

      Alert.alert('成功', '広告を更新しました', [{ text: 'OK', onPress: () => router.back() }]);
    } catch (e) {
      Alert.alert('エラー', e instanceof Error ? e.message : '広告の更新に失敗しました');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="large" color="#10b981" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.backText}>← 戻る</Text>
          </TouchableOpacity>
          <Text style={styles.title}>🛠️ 広告編集</Text>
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
          <Text style={styles.label}>画像（任意）</Text>

          <View style={styles.imageButtonsRow}>
            <TouchableOpacity style={styles.secondaryButton} onPress={pickImage}>
              <Text style={styles.secondaryButtonText}>画像を差し替える</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.secondaryButton} onPress={() => setPickedImage(null)}>
              <Text style={styles.secondaryButtonText}>選択をクリア</Text>
            </TouchableOpacity>
          </View>

          {!!pickedImage ? (
            <View style={styles.previewWrap}>
              <Image source={{ uri: pickedImage.uri }} style={styles.previewImage} />
            </View>
          ) : !!currentImageUrl ? (
            <View style={styles.previewWrap}>
              <Image source={{ uri: currentImageUrl }} style={styles.previewImage} />
            </View>
          ) : null}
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

          {!form.isActive && <Text style={styles.helperText}>※ 非公開の広告はユーザーに表示されません</Text>}
        </View>

        <TouchableOpacity
          style={[styles.primaryButton, saving && styles.primaryButtonDisabled]}
          onPress={save}
          disabled={saving}
        >
          {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryButtonText}>更新</Text>}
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
  loadingWrap: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
