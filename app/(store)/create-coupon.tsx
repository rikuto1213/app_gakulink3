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
  Modal,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import apiClient from '@/services/api';
import { useAuthStore } from '@/store/authStore';
import { Weekday } from '@/types';
import DateTimePicker from '@react-native-community/datetimepicker';

type DiscountType = 'percentage' | 'fixed' | 'free_item';
type TargetType = 'all' | 'partial';
type UsageLimitType = 'once' | 'daily' | 'unlimited';

type WeeklyRuleEditorRow = {
  enabled: boolean;
  allDay: boolean;
  startTime: string;
  endTime: string;
};

const WEEKDAYS: Array<{ weekday: Weekday; label: string }> = [
  { weekday: Weekday.MON, label: '月' },
  { weekday: Weekday.TUE, label: '火' },
  { weekday: Weekday.WED, label: '水' },
  { weekday: Weekday.THU, label: '木' },
  { weekday: Weekday.FRI, label: '金' },
  { weekday: Weekday.SAT, label: '土' },
  { weekday: Weekday.SUN, label: '日' },
];

function createInitialWeeklyRuleState(): Record<Weekday, WeeklyRuleEditorRow> {
  return Object.fromEntries(
    WEEKDAYS.map(({ weekday }) => [
      weekday,
      { enabled: false, allDay: false, startTime: '', endTime: '' },
    ])
  ) as Record<Weekday, WeeklyRuleEditorRow>;
}

function isValidTimeString(v: string) {
  return /^([01]\d|2[0-3]):([0-5]\d)$/.test(v.trim());
}

function pad2(v: number) {
  return v.toString().padStart(2, '0');
}

function formatTime(date: Date) {
  return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

function timeStringToDate(time: string, fallback: Date) {
  if (!isValidTimeString(time)) return fallback;
  const [h, m] = time.split(':').map((v) => parseInt(v, 10));
  const d = new Date(fallback);
  d.setHours(h, m, 0, 0);
  return d;
}

export default function CreateCouponScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { storeUser, userType } = useAuthStore();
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
  const [isLoadingCoupon, setIsLoadingCoupon] = useState(false);

  const [useWeeklyRules, setUseWeeklyRules] = useState(false);
  const [weeklyRuleState, setWeeklyRuleState] = useState<Record<Weekday, WeeklyRuleEditorRow>>(
    createInitialWeeklyRuleState()
  );

  const [timePickerOpen, setTimePickerOpen] = useState(false);
  const [timePickerWeekday, setTimePickerWeekday] = useState<Weekday | null>(null);
  const [timePickerField, setTimePickerField] = useState<'start' | 'end' | null>(null);
  const [timePickerValue, setTimePickerValue] = useState<Date>(new Date());

  const openTimePicker = (weekday: Weekday, field: 'start' | 'end') => {
    const row = weeklyRuleState[weekday];
    const now = new Date();
    const fallback = new Date(now);
    fallback.setHours(field === 'start' ? 10 : 18, 0, 0, 0);

    const current = row?.[field === 'start' ? 'startTime' : 'endTime'] || '';
    setTimePickerValue(timeStringToDate(current, fallback));
    setTimePickerWeekday(weekday);
    setTimePickerField(field);
    setTimePickerOpen(true);
  };

  const closeTimePicker = () => {
    setTimePickerOpen(false);
    setTimePickerWeekday(null);
    setTimePickerField(null);
  };

  const commitPickedTime = (picked: Date) => {
    if (!timePickerWeekday || !timePickerField) return;
    const value = formatTime(picked);
    setWeeklyRuleState((prev) => ({
      ...prev,
      [timePickerWeekday]: {
        ...prev[timePickerWeekday],
        [timePickerField === 'start' ? 'startTime' : 'endTime']: value,
      },
    }));
  };

  useEffect(() => {
    if (!isEditing) return;
    if (!storeUser?.storeId) return;
    if (!params.couponId) return;

    void (async () => {
      try {
        setIsLoadingCoupon(true);
        const res = await apiClient.get<any>(
          `/api/admin/stores/${storeUser.storeId}/coupons/${params.couponId}`
        );

        if (!res.success) {
          Alert.alert('エラー', res.error || 'クーポン情報の取得に失敗しました');
          return;
        }

        const coupon = (res.data as any)?.coupon ?? res.data;
        if (!coupon) {
          Alert.alert('エラー', 'クーポン情報の取得に失敗しました');
          return;
        }

        setFormData((prev) => ({
          ...prev,
          title: coupon.title ?? '',
          discountType: (coupon.discountType ?? prev.discountType) as DiscountType,
          discountValue: coupon.discountValue ? String(coupon.discountValue) : prev.discountValue,
          targetType: (coupon.targetType ?? prev.targetType) as TargetType,
          targetDetails: coupon.targetDetails ?? '',
          requiresStudentId: !!coupon.requiresStudentId,
          usageLimit:
            coupon.maxUsesPerUser === -1
              ? 'unlimited'
              : coupon.maxUsesPerUser === 1
                ? 'once'
                : 'daily',
          expiresAt: coupon.validUntil ? String(coupon.validUntil).slice(0, 10) : '',
          isActive: coupon.isActive !== undefined ? !!coupon.isActive : prev.isActive,
        }));

        const rules: any[] = Array.isArray(coupon.weeklyRules) ? coupon.weeklyRules : [];
        if (rules.length > 0) {
          setUseWeeklyRules(true);
          const nextState = createInitialWeeklyRuleState();
          for (const r of rules) {
            const weekday = r.weekday as Weekday;
            if (!weekday) continue;
            if (!(weekday in nextState)) continue;

            const startTime = r.startTime ?? '';
            const endTime = r.endTime ?? '';
            const isAllDay = r.startTime === null && r.endTime === null;

            nextState[weekday] = {
              enabled: true,
              allDay: isAllDay,
              startTime: isAllDay ? '' : String(startTime),
              endTime: isAllDay ? '' : String(endTime),
            };
          }
          setWeeklyRuleState(nextState);
        } else {
          setUseWeeklyRules(false);
          setWeeklyRuleState(createInitialWeeklyRuleState());
        }
      } catch (e: any) {
        console.error('Load coupon error:', e);
        Alert.alert('エラー', e?.message || 'クーポン情報の取得に失敗しました');
      } finally {
        setIsLoadingCoupon(false);
      }
    })();
  }, [isEditing, params.couponId, storeUser?.storeId]);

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
      const weeklyRulesPayload: Array<{
        weekday: Weekday;
        startTime: string | null;
        endTime: string | null;
      }> = [];

      if (useWeeklyRules) {
        for (const { weekday } of WEEKDAYS) {
          const row = weeklyRuleState[weekday];
          if (!row?.enabled) continue;

          if (row.allDay) {
            weeklyRulesPayload.push({ weekday, startTime: null, endTime: null });
            continue;
          }

          if (!isValidTimeString(row.startTime) || !isValidTimeString(row.endTime)) {
            throw new Error('利用可能時間は HH:MM 形式で入力してください');
          }

          weeklyRulesPayload.push({
            weekday,
            startTime: row.startTime.trim(),
            endTime: row.endTime.trim(),
          });
        }
      }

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
        weeklyRules: weeklyRulesPayload,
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
      Alert.alert('エラー', (error as any)?.message || '保存に失敗しました');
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

          {/* 利用可能時間（曜日別） */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>⏰ 利用可能時間（曜日別）</Text>

            <TouchableOpacity
              style={styles.checkboxContainer}
              onPress={() => setUseWeeklyRules((v) => !v)}
            >
              <View style={[styles.checkbox, useWeeklyRules && styles.checkboxChecked]}>
                {useWeeklyRules && <Text style={styles.checkmark}>✓</Text>}
              </View>
              <Text style={styles.checkboxLabel}>このクーポン専用の時間設定を使う</Text>
            </TouchableOpacity>

            <Text style={styles.helperText}>
              ※ ここで設定しない場合は、店舗の時間設定が適用されます（ある場合）。
            </Text>

            {useWeeklyRules && (
              <View style={styles.weeklyRulesContainer}>
                {WEEKDAYS.map(({ weekday, label }) => {
                  const row = weeklyRuleState[weekday];
                  return (
                    <View key={weekday} style={styles.weekdayRow}>
                      <View style={styles.weekdayHeaderRow}>
                        <Text style={styles.weekdayLabel}>{label}</Text>
                        <TouchableOpacity
                          style={styles.weekdayToggle}
                          onPress={() =>
                            setWeeklyRuleState((prev) => ({
                              ...prev,
                              [weekday]: {
                                ...prev[weekday],
                                enabled: !prev[weekday].enabled,
                                // 有効化した直後に空だと保存で弾かれるので、デフォルトを入れる
                                startTime:
                                  !prev[weekday].enabled && !prev[weekday].allDay && !prev[weekday].startTime
                                    ? '10:00'
                                    : prev[weekday].startTime,
                                endTime:
                                  !prev[weekday].enabled && !prev[weekday].allDay && !prev[weekday].endTime
                                    ? '18:00'
                                    : prev[weekday].endTime,
                              },
                            }))
                          }
                        >
                          <Text style={styles.weekdayToggleText}>
                            {row.enabled ? '設定する' : '未設定'}
                          </Text>
                        </TouchableOpacity>
                      </View>

                      {row.enabled && (
                        <View style={styles.weekdayBody}>
                          <TouchableOpacity
                            style={styles.checkboxContainer}
                            onPress={() =>
                              setWeeklyRuleState((prev) => ({
                                ...prev,
                                [weekday]: {
                                  ...prev[weekday],
                                  allDay: !prev[weekday].allDay,
                                },
                              }))
                            }
                          >
                            <View style={[styles.checkbox, row.allDay && styles.checkboxChecked]}>
                              {row.allDay && <Text style={styles.checkmark}>✓</Text>}
                            </View>
                            <Text style={styles.checkboxLabel}>終日利用可</Text>
                          </TouchableOpacity>

                          {!row.allDay && (
                            <View style={styles.timeRow}>
                              <View style={styles.timeInputGroup}>
                                <Text style={styles.timeLabel}>開始</Text>
                                <TouchableOpacity
                                  style={styles.timePickerButton}
                                  onPress={() => openTimePicker(weekday, 'start')}
                                >
                                  <Text style={styles.timePickerButtonText}>{row.startTime || '10:00'}</Text>
                                </TouchableOpacity>
                              </View>
                              <Text style={styles.timeSeparator}>〜</Text>
                              <View style={styles.timeInputGroup}>
                                <Text style={styles.timeLabel}>終了</Text>
                                <TouchableOpacity
                                  style={styles.timePickerButton}
                                  onPress={() => openTimePicker(weekday, 'end')}
                                >
                                  <Text style={styles.timePickerButtonText}>{row.endTime || '18:00'}</Text>
                                </TouchableOpacity>
                              </View>
                            </View>
                          )}

                          <Text style={styles.helperText}>
                            ※ 日跨ぎ（例: 22:00〜02:00）も設定できます。
                          </Text>
                        </View>
                      )}
                    </View>
                  );
                })}
              </View>
            )}
          </View>

          {/* 保存ボタン */}
          <TouchableOpacity
            style={[styles.saveButton, (loading || isLoadingCoupon || userType === 'guest') && styles.saveButtonDisabled]}
            onPress={() => {
              if (userType === 'guest') {
                Alert.alert('ゲストモードでは利用できません', 'クーポンの作成・編集はログイン後にご利用ください');
                return;
              }
              handleSave();
            }}
            disabled={loading || isLoadingCoupon || userType === 'guest'}
          >
            <Text style={styles.saveButtonText}>
              {userType === 'guest' ? 'ゲストは作成不可' : isLoadingCoupon ? '読み込み中...' : loading ? '保存中...' : isEditing ? '更新する' : '作成する'}
            </Text>
          </TouchableOpacity>

          {/* TimePicker */}
          {timePickerOpen && Platform.OS === 'android' && (
            <DateTimePicker
              mode="time"
              value={timePickerValue}
              is24Hour
              onChange={(event, selectedDate) => {
                // Android はダイアログを閉じるために必ず一度閉じる
                setTimePickerOpen(false);

                // event.type === 'dismissed' の時は selectedDate が undefined
                if (!selectedDate) return;
                commitPickedTime(selectedDate);
              }}
            />
          )}

          <Modal
            visible={timePickerOpen && Platform.OS === 'ios'}
            transparent
            animationType="fade"
            onRequestClose={closeTimePicker}
          >
            <View style={styles.timePickerOverlay}>
              <View style={styles.timePickerModal}>
                <View style={styles.timePickerModalHeader}>
                  <TouchableOpacity onPress={closeTimePicker}>
                    <Text style={styles.timePickerModalCancel}>キャンセル</Text>
                  </TouchableOpacity>
                  <Text style={styles.timePickerModalTitle}>時間を選択</Text>
                  <TouchableOpacity
                    onPress={() => {
                      commitPickedTime(timePickerValue);
                      closeTimePicker();
                    }}
                  >
                    <Text style={styles.timePickerModalOk}>OK</Text>
                  </TouchableOpacity>
                </View>

                <DateTimePicker
                  mode="time"
                  display="spinner"
                  value={timePickerValue}
                  is24Hour
                  onChange={(_, selectedDate) => {
                    if (selectedDate) setTimePickerValue(selectedDate);
                  }}
                />
              </View>
            </View>
          </Modal>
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
  weeklyRulesContainer: {
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    backgroundColor: '#ffffff',
    overflow: 'hidden',
  },
  weekdayRow: {
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  weekdayHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#f8fafc',
  },
  weekdayLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1a202c',
  },
  weekdayToggle: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    backgroundColor: '#ffffff',
  },
  weekdayToggleText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0f766e',
  },
  weekdayBody: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#ffffff',
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
    marginTop: 8,
  },
  timeInputGroup: {
    flex: 1,
  },
  timeLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748b',
    marginBottom: 6,
  },
  timeInput: {
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    backgroundColor: '#f7fafc',
  },
  timePickerButton: {
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#f7fafc',
  },
  timePickerButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0f172a',
  },
  timeSeparator: {
    fontSize: 14,
    fontWeight: '700',
    color: '#334155',
    paddingBottom: 10,
  },
  timePickerOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'flex-end',
  },
  timePickerModal: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingTop: 8,
    paddingBottom: 20,
  },
  timePickerModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  timePickerModalTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0f172a',
  },
  timePickerModalCancel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#64748b',
  },
  timePickerModalOk: {
    fontSize: 14,
    fontWeight: '800',
    color: '#10b981',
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