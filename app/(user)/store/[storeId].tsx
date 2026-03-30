// app/(user)/store/[storeId].tsx
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
  Modal,
  Pressable,
  TextInput,
  Animated,
  Easing,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useStoreStore } from '@/store/storeStore';
import { useAuthStore } from '@/store/authStore';
import apiClient from '@/services/api';
import {
  HEADER_CONTENT_MAX_WIDTH,
  HEADER_MIN_HEIGHT,
  HEADER_PADDING_BOTTOM,
  HEADER_PADDING_HORIZONTAL,
  HEADER_PADDING_TOP,
} from '@/constants/layout';
import { getCouponAvailability, getCouponAvailabilityWindowForToday } from '@/utils/couponAvailability';

const DISCOVERY_SOURCE_OTHER = 'その他';

const SURVEY_QUESTIONS = [
  {
    key: 'appVisitTrigger',
    title: '1 今回の来店はこの学割アプリがきっかけでしたか？',
    subtitle: '当てはまるものを1つ選んでください',
    options: [
      'はい、このアプリを見て初めて来店した。',
      '以前から知っていたが、このアプリが後押しになった',
      'たまたま来店し、ついでにクーポンを使った',
      'アプリは関係なく来店した。',
    ],
  },
  {
    key: 'storeVisitCount',
    title: '2 この店舗への来店は何回目ですか？',
    subtitle: '当てはまるものを1つ選んでください',
    options: ['初めて', '2回目', '3回目'],
  },
  {
    key: 'noAppVisitLikelihood',
    title: '3 もしこのアプリがなかった場合、今回このお店に来ていたと思いますか？',
    subtitle: '当てはまるものを1つ選んでください',
    options: ['来なかったと思う。', 'たぶん来なかった', 'たぶん来ていた', '来ていたと思う。'],
  },
  {
    key: 'storeDiscoverySource',
    title: '4 この店舗を知ったきっかけは何ですか？',
    subtitle: '当てはまるものを1つ選んでください',
    options: ['GakuLink', 'Google マップ', 'SNS( instagram / TikTok)', '友人/知人', '通りがかり', DISCOVERY_SOURCE_OTHER],
  },
] as const;

type SurveyFormState = {
  appVisitTrigger: string;
  storeVisitCount: string;
  noAppVisitLikelihood: string;
  storeDiscoverySource: string;
  storeDiscoverySourceOtherText: string;
};

type StoreCoupon = {
  id: number;
  title?: string;
  description?: string;
  validUntil?: string | null;
  maxUsesPerUser?: number | null;
  weeklyRules?: Array<{ weekday: string; startTime?: string | null; endTime?: string | null }>;
  usedByUsers?: Array<{ usedCount: number; status?: string; usedAt?: string | null }>;
  store?: {
    id: string;
    name: string;
    couponStartTime?: string | null;
    couponEndTime?: string | null;
    couponWeeklyRules?: Array<{ weekday: string; startTime?: string | null; endTime?: string | null }>;
    couponSpecialDates?: Array<{ date: string; startTime?: string | null; endTime?: string | null }>;
    [key: string]: any;
  };
  [key: string]: any;
};

const INITIAL_SURVEY_FORM: SurveyFormState = {
  appVisitTrigger: '',
  storeVisitCount: '',
  noAppVisitLikelihood: '',
  storeDiscoverySource: '',
  storeDiscoverySourceOtherText: '',
};

export default function StoreDetailScreen() {
  const router = useRouter();
  const { storeId } = useLocalSearchParams();
  const { stores } = useStoreStore();
  const { user } = useAuthStore();
  const [coupons, setCoupons] = React.useState<StoreCoupon[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [usingCouponId, setUsingCouponId] = React.useState<number | null>(null);
  const [selectedCoupon, setSelectedCoupon] = React.useState<StoreCoupon | null>(null);
  const [isSurveyVisible, setIsSurveyVisible] = React.useState(false);
  const [surveyStep, setSurveyStep] = React.useState(0);
  const [surveyForm, setSurveyForm] = React.useState<SurveyFormState>(INITIAL_SURVEY_FORM);
  const [isSubmittingSurvey, setIsSubmittingSurvey] = React.useState(false);
  const surveySlideAnim = React.useRef(new Animated.Value(0)).current;

  const normalizedStoreId = Array.isArray(storeId) ? storeId[0] : storeId;

  const store = stores.find((s: any) => String(s.id) === String(normalizedStoreId));
  const currentSurveyQuestion = SURVEY_QUESTIONS[surveyStep];
  const isLastSurveyStep = surveyStep === SURVEY_QUESTIONS.length - 1;
  const requiresOtherText = surveyForm.storeDiscoverySource === DISCOVERY_SOURCE_OTHER;
  const canSubmitSurvey = Boolean(
    surveyForm.appVisitTrigger &&
      surveyForm.storeVisitCount &&
      surveyForm.noAppVisitLikelihood &&
      surveyForm.storeDiscoverySource &&
      (!requiresOtherText || surveyForm.storeDiscoverySourceOtherText.trim())
  );
  const surveyCardAnimatedStyle = {
    opacity: surveySlideAnim.interpolate({
      inputRange: [0, 1],
      outputRange: [1, 0],
    }),
    transform: [
      {
        translateX: surveySlideAnim.interpolate({
          inputRange: [0, 1],
          outputRange: [0, 28],
        }),
      },
    ],
  };

  const animateSurveyStep = React.useCallback((nextStep: number) => {
    surveySlideAnim.setValue(1);
    setSurveyStep(nextStep);
    Animated.timing(surveySlideAnim, {
      toValue: 0,
      duration: 220,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [surveySlideAnim]);

  const resetSurveyState = React.useCallback(() => {
    setSurveyForm(INITIAL_SURVEY_FORM);
    setSurveyStep(0);
    setSelectedCoupon(null);
    setIsSurveyVisible(false);
    setIsSubmittingSurvey(false);
    surveySlideAnim.setValue(0);
  }, [surveySlideAnim]);

  const fetchCoupons = React.useCallback(async () => {
    if (!normalizedStoreId) {
      setIsLoading(false);
      setError('店舗IDが不正です');
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      const qs = new URLSearchParams();
      qs.append('storeId', String(normalizedStoreId));
      qs.append('isValid', 'true');
      qs.append('includeStore', 'true');
      qs.append('includeTimeConfig', 'true');
      if (user?.id) {
        qs.append('includeUsage', 'true');
        qs.append('userId', user.id);
      }

      const response = await apiClient.get<any>(`/api/coupons?${qs.toString()}`);

      if (!response.success) {
        setError(response.error || 'クーポンの取得に失敗しました');
        setCoupons([]);
        return;
      }

      const data = response.data as any;
      const list = Array.isArray(data) ? data : Array.isArray(data?.coupons) ? data.coupons : [];
      setCoupons(list);
    } catch (e: any) {
      setError(e?.message || 'クーポンの取得に失敗しました');
    } finally {
      setIsLoading(false);
    }
  }, [normalizedStoreId]);

  React.useEffect(() => {
    void fetchCoupons();
  }, [fetchCoupons]);

  const executeCouponUse = React.useCallback(async (coupon: StoreCoupon) => {
    if (!user?.id) {
      Alert.alert('ログインが必要です', 'クーポンを使用するにはログインしてください');
      return false;
    }

    try {
      setUsingCouponId(coupon.id);
      const res = await apiClient.post<any>(`/api/coupons/${coupon.id}/use`, {
        userId: user.id,
      });

      if (!res.success) {
        Alert.alert('エラー', res.error || 'クーポンの使用に失敗しました');
        return false;
      }

      if (res.data?.success) {
        Alert.alert('成功', res.data?.message || 'クーポンを使用しました');
        await fetchCoupons();
        return true;
      }

      Alert.alert('エラー', res.data?.error || 'クーポンの使用に失敗しました');
      return false;
    } finally {
      setUsingCouponId(null);
    }
  }, [fetchCoupons, user?.id]);

  const getCouponUnavailableReasons = React.useCallback((coupon: StoreCoupon) => {
    const reasons: string[] = [];

    if (!user?.id) {
      reasons.push('このクーポンを使うにはログインが必要です。');
    }

    const availability = getCouponAvailability({
      couponWeeklyRules: (coupon.weeklyRules as any) ?? [],
      storeWeeklyRules: (coupon.store?.couponWeeklyRules as any) ?? [],
      storeSpecialDates: (coupon.store?.couponSpecialDates as any) ?? [],
      storeDefaultStartTime: coupon.store?.couponStartTime ?? null,
      storeDefaultEndTime: coupon.store?.couponEndTime ?? null,
    });

    if (!availability.isAvailable) {
      reasons.push(availability.message ? `このクーポンは${availability.message}。` : 'このクーポンは現在利用できません。');
    }

    const usedCount = Array.isArray(coupon.usedByUsers) && coupon.usedByUsers.length > 0
      ? coupon.usedByUsers[0].usedCount
      : 0;
    const maxUsesPerUser = typeof coupon.maxUsesPerUser === 'number' ? coupon.maxUsesPerUser : null;
    const isUnlimited = maxUsesPerUser === -1;
    const remainingUses = maxUsesPerUser === null || isUnlimited ? null : Math.max(0, maxUsesPerUser - usedCount);

    if (remainingUses !== null && remainingUses <= 0) {
      reasons.push('このクーポンは使用回数制限を超えました。');
    }

    if (coupon.validUntil) {
      const validUntilDate = new Date(coupon.validUntil);
      if (!Number.isNaN(validUntilDate.getTime()) && validUntilDate.getTime() < Date.now()) {
        reasons.push('このクーポンは有効期限が切れています。');
      }
    }

    return { reasons, remainingUses };
  }, [user?.id]);

  const openSurveyForCoupon = React.useCallback((coupon: StoreCoupon) => {
    if (!user?.id) {
      Alert.alert('ログインが必要です', 'クーポンを使用するにはログインしてください');
      return;
    }

    setSelectedCoupon(coupon);
    setSurveyForm(INITIAL_SURVEY_FORM);
    setSurveyStep(0);
    surveySlideAnim.setValue(0);
    setIsSurveyVisible(true);
  }, [surveySlideAnim, user?.id]);

  const handleSurveySelect = React.useCallback((value: string) => {
    const fieldKey = currentSurveyQuestion.key;

    setSurveyForm((prev: SurveyFormState) => ({
      ...prev,
      [fieldKey]: value,
      ...(fieldKey === 'storeDiscoverySource' && value !== DISCOVERY_SOURCE_OTHER
        ? { storeDiscoverySourceOtherText: '' }
        : {}),
    }));

    if (!isLastSurveyStep) {
      animateSurveyStep(surveyStep + 1);
    }
  }, [animateSurveyStep, currentSurveyQuestion.key, isLastSurveyStep, surveyStep]);

  const handleSurveyBack = React.useCallback(() => {
    if (surveyStep === 0 || isSubmittingSurvey) {
      return;
    }

    animateSurveyStep(surveyStep - 1);
  }, [animateSurveyStep, isSubmittingSurvey, surveyStep]);

  const handleSurveySubmit = React.useCallback(() => {
    if (!user?.id || !normalizedStoreId || !selectedCoupon) {
      Alert.alert('エラー', 'アンケート送信に必要な情報が不足しています');
      return;
    }

    if (!canSubmitSurvey) {
      Alert.alert('未入力があります', 'すべての設問に回答してください');
      return;
    }

    void (async () => {
      try {
        setIsSubmittingSurvey(true);

        const surveyResponse = await apiClient.post<any>('/api/store-surveys', {
          userId: user.id,
          storeId: String(normalizedStoreId),
          couponId: selectedCoupon.id,
          appVisitTrigger: surveyForm.appVisitTrigger,
          storeVisitCount: surveyForm.storeVisitCount,
          noAppVisitLikelihood: surveyForm.noAppVisitLikelihood,
          storeDiscoverySource: surveyForm.storeDiscoverySource,
          storeDiscoverySourceOtherText: requiresOtherText ? surveyForm.storeDiscoverySourceOtherText.trim() : undefined,
        });

        if (!surveyResponse.success) {
          Alert.alert('エラー', surveyResponse.error || 'アンケートの送信に失敗しました');
          return;
        }

        const couponToUse = selectedCoupon;
        resetSurveyState();
        await executeCouponUse(couponToUse);
      } finally {
        setIsSubmittingSurvey(false);
      }
    })();
  }, [canSubmitSurvey, executeCouponUse, normalizedStoreId, requiresOtherText, resetSurveyState, selectedCoupon, surveyForm, user?.id]);

  if (!store) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.notFound}>店舗情報が見つかりません</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* ヘッダー: 店舗名 */}
      <View style={styles.header}>
        <View style={styles.headerInner}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
            activeOpacity={0.8}
          >
            <Text style={styles.backButtonText}>← 戻る</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{store.name}</Text>
        </View>
      </View>
      {/* 住所 */}
      <View style={styles.body}>
        <Text style={styles.addressLabel}>住所</Text>
        <Text style={styles.address}>{store.location}</Text>
      </View>
      {/* クーポン一覧 */}
      <View style={styles.couponSection}>
        <Text style={styles.couponTitle}>店舗のクーポン一覧</Text>
        {isLoading ? (
          <View style={styles.loadingWrap}>
            <ActivityIndicator size="small" color="#16a34a" />
            <Text style={styles.loadingText}>クーポンを読み込み中...</Text>
          </View>
        ) : error ? (
          <Text style={styles.errorText}>{error}</Text>
        ) : (
        <FlatList<StoreCoupon>
          data={coupons}
          keyExtractor={(item: StoreCoupon, index) => String(item?.id ?? `coupon_${index}`)}
          renderItem={({ item }: { item: StoreCoupon }) => {
            const window = getCouponAvailabilityWindowForToday({
              couponWeeklyRules: (item.weeklyRules as any) ?? [],
              storeWeeklyRules: (item.store?.couponWeeklyRules as any) ?? [],
              storeSpecialDates: (item.store?.couponSpecialDates as any) ?? [],
              storeDefaultStartTime: item.store?.couponStartTime ?? null,
              storeDefaultEndTime: item.store?.couponEndTime ?? null,
            });
            const { reasons, remainingUses } = getCouponUnavailableReasons(item);
            const canUse = reasons.length === 0;

            return (
              <View style={styles.couponCard}>
                <Text style={styles.couponName}>{item.title}</Text>
                {!!item.description && <Text style={styles.couponDesc}>{item.description}</Text>}

                <View style={styles.couponInfoBox}>
                  <Text style={styles.couponInfoText}>⏰ 利用時間: {window.windowText}</Text>
                  <Text style={styles.couponInfoText}>🔁 利用回数: {remainingUses === null ? '無制限' : `残り${remainingUses}回`}</Text>
                  {item.validUntil ? (
                    <Text style={styles.couponInfoText}>📅 期限: {new Date(item.validUntil).toLocaleDateString()}</Text>
                  ) : (
                    <Text style={styles.couponInfoText}>📅 期限なし</Text>
                  )}
                </View>

                {canUse ? (
                  <TouchableOpacity
                    style={[styles.useButton, usingCouponId === item.id && styles.useButtonDisabled]}
                    disabled={usingCouponId === item.id || isSubmittingSurvey}
                    onPress={() => openSurveyForCoupon(item)}
                  >
                    <Text style={styles.useButtonText}>
                      {usingCouponId === item.id ? '使用中...' : '🎫 このクーポンを使用する'}
                    </Text>
                  </TouchableOpacity>
                ) : (
                  <View style={styles.couponUnavailableBox}>
                    <Text style={styles.couponUnavailableText}>{reasons.join('\n')}</Text>
                  </View>
                )}
              </View>
            );
          }}
          ListEmptyComponent={<Text style={styles.emptyCoupon}>クーポンはありません</Text>}
        />
        )}
      </View>

      <Modal
        visible={isSurveyVisible}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (!isSubmittingSurvey) {
            resetSurveyState();
          }
        }}
      >
        <View style={styles.modalOverlay}>
          <Pressable
            style={styles.modalBackdrop}
            onPress={() => {
              if (!isSubmittingSurvey) {
                resetSurveyState();
              }
            }}
          />
          <Animated.View style={[styles.surveyCard, surveyCardAnimatedStyle]}>
            <View style={styles.surveyHeader}>
              <View>
                <Text style={styles.surveyEyebrow}>クーポン利用前アンケート</Text>
                <Text style={styles.surveyProgress}>{surveyStep + 1} / {SURVEY_QUESTIONS.length}</Text>
              </View>
              <TouchableOpacity
                style={styles.surveyCloseButton}
                onPress={resetSurveyState}
                disabled={isSubmittingSurvey}
              >
                <Text style={styles.surveyCloseText}>閉じる</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.surveyProgressTrack}>
              <View style={[styles.surveyProgressFill, { width: `${((surveyStep + 1) / SURVEY_QUESTIONS.length) * 100}%` }]} />
            </View>

            <Text style={styles.surveyTitle}>{currentSurveyQuestion.title}</Text>
            <Text style={styles.surveySubtitle}>{currentSurveyQuestion.subtitle}</Text>

            <View style={styles.surveyOptions}>
              {currentSurveyQuestion.options.map((option) => {
                const isSelected = surveyForm[currentSurveyQuestion.key] === option;
                return (
                  <TouchableOpacity
                    key={option}
                    style={[styles.surveyOptionButton, isSelected && styles.surveyOptionButtonSelected]}
                    activeOpacity={0.9}
                    onPress={() => handleSurveySelect(option)}
                    disabled={isSubmittingSurvey}
                  >
                    <View style={[styles.surveyOptionMarker, isSelected && styles.surveyOptionMarkerSelected]}>
                      {isSelected ? <View style={styles.surveyOptionMarkerInner} /> : null}
                    </View>
                    <Text style={[styles.surveyOptionText, isSelected && styles.surveyOptionTextSelected]}>{option}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {isLastSurveyStep && requiresOtherText ? (
              <View style={styles.otherInputSection}>
                <Text style={styles.otherInputLabel}>その他の内容</Text>
                <TextInput
                  value={surveyForm.storeDiscoverySourceOtherText}
                  onChangeText={(text) => setSurveyForm((prev) => ({ ...prev, storeDiscoverySourceOtherText: text }))}
                  placeholder="きっかけを入力してください"
                  placeholderTextColor="#94a3b8"
                  style={styles.otherInput}
                  editable={!isSubmittingSurvey}
                />
              </View>
            ) : null}

            <View style={styles.surveyFooter}>
              <TouchableOpacity
                style={[styles.surveyBackButton, surveyStep === 0 && styles.surveyBackButtonDisabled]}
                onPress={handleSurveyBack}
                disabled={surveyStep === 0 || isSubmittingSurvey}
              >
                <Text style={[styles.surveyBackButtonText, surveyStep === 0 && styles.surveyBackButtonTextDisabled]}>前の質問</Text>
              </TouchableOpacity>

              {isLastSurveyStep ? (
                <TouchableOpacity
                  style={[styles.surveySubmitButton, (!canSubmitSurvey || isSubmittingSurvey) && styles.surveySubmitButtonDisabled]}
                  onPress={handleSurveySubmit}
                  disabled={!canSubmitSurvey || isSubmittingSurvey}
                >
                  <Text style={styles.surveySubmitButtonText}>
                    {isSubmittingSurvey ? '送信中...' : '送信してクーポンを使用'}
                  </Text>
                </TouchableOpacity>
              ) : (
                <View style={styles.surveyFooterHintWrap}>
                  <Text style={styles.surveyFooterHint}>選択すると次の質問へ進みます</Text>
                </View>
              )}
            </View>
          </Animated.View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    backgroundColor: '#e6f7e6',
    minHeight: HEADER_MIN_HEIGHT,
    paddingHorizontal: 0,
    paddingTop: HEADER_PADDING_TOP,
    paddingBottom: HEADER_PADDING_BOTTOM,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    alignItems: 'center',
  },
  headerInner: {
    width: '100%',
    maxWidth: HEADER_CONTENT_MAX_WIDTH,
    paddingHorizontal: HEADER_PADDING_HORIZONTAL,
  },
  backButton: {
    alignSelf: 'flex-start',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    marginBottom: 8,
  },
  backButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#334155',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1a202c',
  },
  body: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  addressLabel: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 4,
  },
  address: {
    fontSize: 16,
    color: '#334155',
    marginBottom: 8,
  },
  couponSection: {
    padding: 20,
    flex: 1,
  },
  couponTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e40af',
    marginBottom: 12,
  },
  couponCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  couponName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1a202c',
    marginBottom: 4,
  },
  couponDesc: {
    fontSize: 13,
    color: '#64748b',
  },
  useButton: {
    marginTop: 10,
    backgroundColor: '#16a34a',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  useButtonDisabled: {
    opacity: 0.7,
  },
  useButtonText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
  couponInfoBox: {
    backgroundColor: '#f8fafc',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginTop: 10,
    marginBottom: 10,
  },
  couponInfoText: {
    fontSize: 12,
    color: '#475569',
    fontWeight: '700',
    lineHeight: 18,
  },
  couponUnavailableBox: {
    backgroundColor: '#fef2f2',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#fecaca',
  },
  couponUnavailableText: {
    fontSize: 13,
    color: '#b91c1c',
    fontWeight: '700',
    lineHeight: 18,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
  },
  surveyCard: {
    backgroundColor: '#ffffff',
    borderRadius: 24,
    padding: 20,
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.18,
    shadowRadius: 22,
    elevation: 8,
  },
  surveyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  surveyEyebrow: {
    fontSize: 12,
    fontWeight: '700',
    color: '#16a34a',
    letterSpacing: 0.4,
  },
  surveyProgress: {
    marginTop: 4,
    fontSize: 13,
    fontWeight: '600',
    color: '#475569',
  },
  surveyCloseButton: {
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  surveyCloseText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#64748b',
  },
  surveyProgressTrack: {
    height: 6,
    backgroundColor: '#e2e8f0',
    borderRadius: 999,
    overflow: 'hidden',
    marginTop: 16,
  },
  surveyProgressFill: {
    height: '100%',
    backgroundColor: '#22c55e',
    borderRadius: 999,
  },
  surveyTitle: {
    marginTop: 18,
    fontSize: 21,
    lineHeight: 30,
    fontWeight: '800',
    color: '#0f172a',
  },
  surveySubtitle: {
    marginTop: 8,
    fontSize: 13,
    lineHeight: 20,
    color: '#64748b',
  },
  surveyOptions: {
    marginTop: 18,
    gap: 12,
  },
  surveyOptionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 18,
    paddingVertical: 14,
    paddingHorizontal: 14,
    backgroundColor: '#f8fafc',
  },
  surveyOptionButtonSelected: {
    borderColor: '#16a34a',
    backgroundColor: '#f0fdf4',
  },
  surveyOptionMarker: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#94a3b8',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
  },
  surveyOptionMarkerSelected: {
    borderColor: '#16a34a',
  },
  surveyOptionMarkerInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#16a34a',
  },
  surveyOptionText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '600',
    color: '#334155',
  },
  surveyOptionTextSelected: {
    color: '#166534',
  },
  otherInputSection: {
    marginTop: 16,
    gap: 8,
  },
  otherInputLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#334155',
  },
  otherInput: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: '#0f172a',
    backgroundColor: '#ffffff',
  },
  surveyFooter: {
    marginTop: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  surveyBackButton: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#ffffff',
  },
  surveyBackButtonDisabled: {
    opacity: 0.45,
  },
  surveyBackButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#334155',
  },
  surveyBackButtonTextDisabled: {
    color: '#94a3b8',
  },
  surveyFooterHintWrap: {
    flex: 1,
    alignItems: 'flex-end',
  },
  surveyFooterHint: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748b',
  },
  surveySubmitButton: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 16,
    backgroundColor: '#16a34a',
    alignItems: 'center',
  },
  surveySubmitButtonDisabled: {
    opacity: 0.55,
  },
  surveySubmitButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '800',
  },
  emptyCoupon: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
    marginTop: 20,
  },
  loadingWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 12,
  },
  loadingText: {
    fontSize: 13,
    color: '#64748b',
    fontWeight: '600',
  },
  errorText: {
    fontSize: 13,
    color: '#b91c1c',
    fontWeight: '700',
    marginTop: 8,
  },
  notFound: {
    fontSize: 18,
    color: '#dc2626',
    textAlign: 'center',
    marginTop: 40,
  },
});
