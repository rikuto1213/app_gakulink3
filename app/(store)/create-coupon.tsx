// app/(store)/create-coupon.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import apiClient from '@/services/api';
import { useAuthStore } from '@/store/authStore';

type DiscountType = 'percentage' | 'fixed' | 'free_item';
type TargetType = 'all' | 'partial';
type UsageLimitType = 'once' | 'daily' | 'unlimited';

export default function CreateCouponScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { storeUser } = useAuthStore();
  const isEditing = !!params.couponId;

  const [formData, setFormData] = useState({
    title: '',
    discountType: 'percentage' as DiscountType,
    discountValue: '',
    targetType: 'all' as TargetType,
    targetDetails: '',
    requiresStudentId: false,
    usageLimit: 'once' as UsageLimitType,
    expiresAt: '',
    isActive: true,
  });

  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!storeUser?.storeId) {
      Alert.alert('エラー', '店舗情報が見つかりません');
      return;
    }

    if (!formData.title || !formData.discountValue) {
      Alert.alert('エラー', 'クーポン名と割引内容を入力してください');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        title: formData.title,
        description: '',
        discountType: formData.discountType,
        discountValue: formData.discountValue,
        targetType: formData.targetType,
        targetDetails: formData.targetDetails,
        requiresStudentId: formData.requiresStudentId,
        maxUsesPerUser: formData.usageLimit === 'once' ? 1 : formData.usageLimit === 'daily' ? 999 : -1,
        expiresAt: formData.expiresAt || null,
        isActive: formData.isActive,
      };

      let response;
      if (isEditing) {
        response = await apiClient.put(
          `/api/admin/stores/${storeUser.storeId}/coupons/${params.couponId}`,
          payload
        );
      } else {
        response = await apiClient.post(
          `/api/admin/stores/${storeUser.storeId}/coupons`,
          payload
        );
      }

      if (response.success) {
        Alert.alert(
          '成功',
          isEditing ? 'クーポンを更新しました' : 'クーポンを作成しました',
          [
            {
              text: 'OK',
              onPress: () =>
                router.replace({
                  pathname: '/(store)/coupons',
                  params: { refreshedAt: Date.now().toString() },
                }),
            },
          ]
        );
      } else {
        Alert.alert('エラー', response.error || '保存に失敗しました');
      }
    } catch (error) {
      console.error('Save error:', error);
      Alert.alert('エラー', '保存に失敗しました');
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
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* ヘッダー */}
          <View style={styles.header}>
            <TouchableOpacity
              onPress={() => router.back()}
              style={styles.backButton}
            >
              <Text style={styles.backButtonText}>← 戻る</Text>
            </TouchableOpacity>
            <Text style={styles.title}>
              {isEditing ? 'クーポン編集' : '新規クーポン作成'}
            </Text>
          </View>

          {/* 基本情報 */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>📝 基本情報</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>クーポン名 *</Text>
              <TextInput
                style={styles.input}
                placeholder="例: ランチ10%OFF"
                value={formData.title}
                onChangeText={(text) => setFormData({ ...formData, title: text })}
              />
            </View>
          </View>

          {/* 割引内容 */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>💰 割引内容</Text>

            <Text style={styles.label}>割引タイプ</Text>
            <View style={styles.optionGroup}>
              <TouchableOpacity
                style={[
                  styles.optionButton,
                  formData.discountType === 'percentage' && styles.optionButtonActive
                ]}
                onPress={() => setFormData({ ...formData, discountType: 'percentage' })}
              >
                <Text style={[
                  styles.optionButtonText,
                  formData.discountType === 'percentage' && styles.optionButtonTextActive
                ]}>
                  パーセント割引
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.optionButton,
                  formData.discountType === 'fixed' && styles.optionButtonActive
                ]}
                onPress={() => setFormData({ ...formData, discountType: 'fixed' })}
              >
                <Text style={[
                  styles.optionButtonText,
                  formData.discountType === 'fixed' && styles.optionButtonTextActive
                ]}>
                  金額割引
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.optionButton,
                  formData.discountType === 'free_item' && styles.optionButtonActive
                ]}
                onPress={() => setFormData({ ...formData, discountType: 'free_item' })}
              >
                <Text style={[
                  styles.optionButtonText,
                  formData.discountType === 'free_item' && styles.optionButtonTextActive
                ]}>
                  商品無料
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>
                {formData.discountType === 'percentage' && '割引率 (%) *'}
                {formData.discountType === 'fixed' && '割引金額 (円) *'}
                {formData.discountType === 'free_item' && '無料商品名 *'}
              </Text>
              <TextInput
                style={styles.input}
                placeholder={
                  formData.discountType === 'percentage' ? '10' :
                  formData.discountType === 'fixed' ? '500' :
                  'ドリンク1杯'
                }
                value={formData.discountValue}
                onChangeText={(text) => setFormData({ ...formData, discountValue: text })}
                keyboardType={formData.discountType !== 'free_item' ? 'numeric' : 'default'}
              />
            </View>
          </View>

          {/* 対象 */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🎯 対象</Text>

            <View style={styles.optionGroup}>
              <TouchableOpacity
                style={[
                  styles.optionButton,
                  formData.targetType === 'all' && styles.optionButtonActive
                ]}
                onPress={() => setFormData({ ...formData, targetType: 'all' })}
              >
                <Text style={[
                  styles.optionButtonText,
                  formData.targetType === 'all' && styles.optionButtonTextActive
                ]}>
                  全メニュー
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.optionButton,
                  formData.targetType === 'partial' && styles.optionButtonActive
                ]}
                onPress={() => setFormData({ ...formData, targetType: 'partial' })}
              >
                <Text style={[
                  styles.optionButtonText,
                  formData.targetType === 'partial' && styles.optionButtonTextActive
                ]}>
                  一部メニュー
                </Text>
              </TouchableOpacity>
            </View>

            {formData.targetType === 'partial' && (
              <View style={styles.inputGroup}>
                <Text style={styles.label}>対象メニュー詳細</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="例: ランチメニュー、テイクアウトのみ"
                  value={formData.targetDetails}
                  onChangeText={(text) => setFormData({ ...formData, targetDetails: text })}
                  multiline
                  numberOfLines={2}
                />
              </View>
            )}

            <TouchableOpacity
              style={styles.checkboxContainer}
              onPress={() => setFormData({ 
                ...formData, 
                requiresStudentId: !formData.requiresStudentId 
              })}
            >
              <View style={[
                styles.checkbox, 
                formData.requiresStudentId && styles.checkboxChecked
              ]}>
                {formData.requiresStudentId && <Text style={styles.checkmark}>✓</Text>}
              </View>
              <Text style={styles.checkboxLabel}>学生証必須(学割クーポン)</Text>
            </TouchableOpacity>
          </View>

          {/* 利用制限 */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>⚙️ 利用制限</Text>

            <View style={styles.optionGroup}>
              <TouchableOpacity
                style={[
                  styles.optionButton,
                  formData.usageLimit === 'once' && styles.optionButtonActive
                ]}
                onPress={() => setFormData({ ...formData, usageLimit: 'once' })}
              >
                <Text style={[
                  styles.optionButtonText,
                  formData.usageLimit === 'once' && styles.optionButtonTextActive
                ]}>
                  1人1回まで
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.optionButton,
                  formData.usageLimit === 'daily' && styles.optionButtonActive
                ]}
                onPress={() => setFormData({ ...formData, usageLimit: 'daily' })}
              >
                <Text style={[
                  styles.optionButtonText,
                  formData.usageLimit === 'daily' && styles.optionButtonTextActive
                ]}>
                  毎日OK
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.optionButton,
                  formData.usageLimit === 'unlimited' && styles.optionButtonActive
                ]}
                onPress={() => setFormData({ ...formData, usageLimit: 'unlimited' })}
              >
                <Text style={[
                  styles.optionButtonText,
                  formData.usageLimit === 'unlimited' && styles.optionButtonTextActive
                ]}>
                  制限なし
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>有効期限</Text>
              <TextInput
                style={styles.input}
                placeholder="YYYY-MM-DD (例: 2026-12-31)"
                value={formData.expiresAt}
                onChangeText={(text) => setFormData({ ...formData, expiresAt: text })}
              />
            </View>
          </View>

          {/* 公開設定 */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>👁️ 公開設定</Text>

            <TouchableOpacity
              style={styles.checkboxContainer}
              onPress={() => setFormData({ 
                ...formData, 
                isActive: !formData.isActive 
              })}
            >
              <View style={[
                styles.checkbox, 
                formData.isActive && styles.checkboxChecked
              ]}>
                {formData.isActive && <Text style={styles.checkmark}>✓</Text>}
              </View>
              <Text style={styles.checkboxLabel}>
                このクーポンを公開する
              </Text>
            </TouchableOpacity>

            {!formData.isActive && (
              <Text style={styles.helperText}>
                ※ 非公開のクーポンはユーザーに表示されません
              </Text>
            )}
          </View>

          {/* 保存ボタン */}
          <TouchableOpacity
            style={[styles.saveButton, loading && styles.saveButtonDisabled]}
            onPress={handleSave}
            disabled={loading}
          >
            <Text style={styles.saveButtonText}>
              {loading ? '保存中...' : isEditing ? '更新する' : '作成する'}
            </Text>
          </TouchableOpacity>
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
    marginBottom: 24,
  },
  backButton: {
    marginBottom: 16,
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
  optionGroup: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
    flexWrap: 'wrap',
  },
  optionButton: {
    flex: 1,
    minWidth: 100,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#e2e8f0',
    backgroundColor: '#ffffff',
    alignItems: 'center',
  },
  optionButtonActive: {
    borderColor: '#10b981',
    backgroundColor: '#d1fae5',
  },
  optionButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748b',
  },
  optionButtonTextActive: {
    color: '#047857',
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderWidth: 2,
    borderColor: '#cbd5e0',
    borderRadius: 6,
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#10b981',
    borderColor: '#10b981',
  },
  checkmark: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  checkboxLabel: {
    fontSize: 14,
    color: '#4a5568',
    flex: 1,
  },
  helperText: {
    fontSize: 13,
    color: '#94a3b8',
    marginTop: 8,
  },
  saveButton: {
    backgroundColor: '#10b981',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#10b981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    marginTop: 8,
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});