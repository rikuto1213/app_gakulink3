// app/(user)/stores.tsx
import React, { useState, useEffect } from 'react';
import { Vibration } from 'react-native';
import { Audio } from 'expo-av';
import * as SecureStore from 'expo-secure-store';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  Alert,
  Image,
  Modal,
  Animated,
  Pressable,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useStoreStore } from '@/store/storeStore';
import { useFavoriteStore } from '@/store/favoriteStore';
import { useAuthStore } from '@/store/authStore';
import { authService, apiClient } from '@/services';
import { getCouponAvailability, getCouponAvailabilityWindowForToday } from '@/utils/couponAvailability';
import { Colors } from '@/constants/colors';
import {
  HEADER_CONTENT_MAX_WIDTH,
  HEADER_MIN_HEIGHT,
  HEADER_PADDING_BOTTOM,
  HEADER_PADDING_HORIZONTAL,
  HEADER_PADDING_TOP,
} from '@/constants/layout';

const ACCENT_COLOR = Colors.success;
const ACCENT_SOFT_BG = '#dcfce7';
const ACCENT_DARK_TEXT = '#166534';

const CATEGORIES = ['すべて', 'カフェ', 'ラーメン', 'イタリアン', 'ファストフード', '和食'];

type StoreCouponListItem = {
  id: number;
  title: string;
  description?: string | null;
  validUntil?: string | Date | null;
  maxUsesPerUser?: number;
  weeklyRules?: Array<{ weekday: string; startTime?: string | null; endTime?: string | null }>;
  usedByUsers?: Array<{ usedCount: number; status?: string; usedAt?: string | Date | null }>;
  store?: {
    id: string;
    couponStartTime?: string | null;
    couponEndTime?: string | null;
    couponWeeklyRules?: Array<{ weekday: string; startTime?: string | null; endTime?: string | null }>;
    couponSpecialDates?: Array<{ date: string | Date; startTime?: string | null; endTime?: string | null }>;
  };
};

type CouponsApiResponse = {
  success?: boolean;
  coupons?: StoreCouponListItem[];
};

export default function StoresScreen() {
  const { stores, isLoading, fetchStores } = useStoreStore();
  const { favorites, toggleFavorite, isFavorite, fetchFavorites } = useFavoriteStore();
  const { user, storeUser, userType, isAuthenticated, logout } = useAuthStore();
  const router = useRouter();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('すべて');
  const [refreshing, setRefreshing] = useState(false);
  const [isFavoriteUpdating, setIsFavoriteUpdating] = useState(false);
  const [favoriteUpdatingName, setFavoriteUpdatingName] = useState<string>('');
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const [showUsageGuide, setShowUsageGuide] = useState(false);

  // expandedStoreIdは不要になる
  const [couponsByStoreId, setCouponsByStoreId] = useState<Record<string, StoreCouponListItem[]>>({});
  const [couponsLoadingByStoreId, setCouponsLoadingByStoreId] = useState<Record<string, boolean>>({});
  const [couponsErrorByStoreId, setCouponsErrorByStoreId] = useState<Record<string, string | null>>({});

  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const accountAnim = React.useRef(new Animated.Value(0)).current;

  const screenWidth = Dimensions.get('window').width;
  const accountPanelWidth = Math.min(320, Math.round(screenWidth * 0.85));

  useEffect(() => {
    loadStores();
    loadFavorites();
  }, []);

  const loadStores = async () => {
    await fetchStores();
  };

  const loadFavorites = async () => {
    if (user?.id) {
      await fetchFavorites(user.id);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadStores();
    await loadFavorites();
    setRefreshing(false);
  };

  useEffect(() => {
    const checkUsageGuide = async () => {
      if (
        userType !== 'user' ||
        !user?.id ||
        typeof user.id !== 'string' ||
        !/^[a-zA-Z0-9._-]+$/.test(user.id)
      ) {
        setShowUsageGuide(false);
        return;
      }
      try {
        const guideKey = `usageGuideShown_${user.id}`;
        const hasShown = await SecureStore.getItemAsync(guideKey);
        if (!hasShown) {
          setShowUsageGuide(true);
        }
      } catch (error) {
        console.error('Failed to check usage guide flag:', error);
      }
    };

    checkUsageGuide();
  }, [userType, user?.id]);

  const closeUsageGuide = async () => {
    setShowUsageGuide(false);
    if (!user?.id || typeof user.id !== 'string' || !/^[a-zA-Z0-9._-]+$/.test(user.id)) return;
    try {
      const guideKey = `usageGuideShown_${user.id}`;
      await SecureStore.setItemAsync(guideKey, 'true');
    } catch (error) {
      console.error('Failed to save usage guide flag:', error);
    }
  };

  const openAccount = () => setIsAccountOpen(true);
  const closeAccount = () => setIsAccountOpen(false);

  useEffect(() => {
    Animated.timing(accountAnim, {
      toValue: isAccountOpen ? 1 : 0,
      duration: 220,
      useNativeDriver: true,
    }).start();
  }, [isAccountOpen, accountAnim]);

  const handleToggleFavorite = async (storeId: string, storeName: string) => {
    if (userType === 'guest') {
      Alert.alert('ゲストモードでは利用できません', 'お気に入り登録はログイン後にご利用ください');
      return;
    }
    if (!user?.id) {
      Alert.alert('ログインが必要です', 'お気に入りに追加するにはログインしてください');
      return;
    }
    try {
      const wasFavorite = isFavorite(storeId);
      setFavoriteUpdatingName(storeName);
      setIsFavoriteUpdating(true);
      await toggleFavorite(user.id, storeId);
      Alert.alert(
        wasFavorite ? 'お気に入りから削除しました' : 'お気に入りに追加しました',
        wasFavorite ? `「${storeName}」をお気に入りから削除しました` : `「${storeName}」をお気に入りに追加しました`,
        [{ text: 'OK' }],
        { cancelable: true }
      );
    } catch (error) {
      Alert.alert('エラー', 'お気に入りの更新に失敗しました');
    } finally {
      setIsFavoriteUpdating(false);
      setFavoriteUpdatingName('');
    }
  };

  const fetchStoreCoupons = async (storeId: string) => {
    setCouponsLoadingByStoreId((prev) => ({ ...prev, [storeId]: true }));
    setCouponsErrorByStoreId((prev) => ({ ...prev, [storeId]: null }));

    try {
      const qs = new URLSearchParams();
      qs.append('storeId', storeId);
      qs.append('isValid', 'true');
      qs.append('includeStore', 'true');
      qs.append('includeTimeConfig', 'true');
      if (user?.id) {
        qs.append('includeUsage', 'true');
        qs.append('userId', user.id);
      }

      const response = await apiClient.get<CouponsApiResponse | StoreCouponListItem[]>(`/api/coupons?${qs.toString()}`);

      if (!response.success) {
        setCouponsErrorByStoreId((prev) => ({ ...prev, [storeId]: response.error || 'クーポンの取得に失敗しました' }));
        return;
      }

      const data: any = response.data;
      const list: StoreCouponListItem[] = Array.isArray(data)
        ? data
        : Array.isArray(data?.coupons)
          ? data.coupons
          : [];

      setCouponsByStoreId((prev) => ({ ...prev, [storeId]: list }));
    } catch (e: any) {
      setCouponsErrorByStoreId((prev) => ({ ...prev, [storeId]: e?.message || 'クーポンの取得に失敗しました' }));
    } finally {
      setCouponsLoadingByStoreId((prev) => ({ ...prev, [storeId]: false }));
    }
  };

  const handleUseInlineCoupon = (storeId: string, coupon: StoreCouponListItem) => {
    if (!user?.id) {
      Alert.alert('ログインが必要です', 'クーポンを利用するにはログインしてください');
      return;
    }

    const availability = getCouponAvailability({
      couponWeeklyRules: (coupon.weeklyRules as any) ?? [],
      storeWeeklyRules: (coupon.store?.couponWeeklyRules as any) ?? [],
      storeSpecialDates: (coupon.store?.couponSpecialDates as any) ?? [],
      storeDefaultStartTime: coupon.store?.couponStartTime ?? null,
      storeDefaultEndTime: coupon.store?.couponEndTime ?? null,
    });

    const usedCount = Array.isArray(coupon.usedByUsers) && coupon.usedByUsers.length > 0 ? coupon.usedByUsers[0].usedCount : 0;
    const maxUsesPerUser = typeof coupon.maxUsesPerUser === 'number' ? coupon.maxUsesPerUser : null;
    const isUnlimited = maxUsesPerUser === -1;
    const remainingUses = maxUsesPerUser === null || isUnlimited ? null : Math.max(0, maxUsesPerUser - usedCount);

    if (remainingUses !== null && remainingUses <= 0) {
      Alert.alert('利用できません', 'このクーポンは利用可能回数の上限に達しています');
      return;
    }

    if (!availability.isAvailable) {
      Alert.alert('利用できません', availability.message || '現在は利用できません');
      return;
    }

    // 1段階目の確認
    Alert.alert(
      'クーポンを使用',
      `「${coupon.title}」を使用しますか?\n\n店舗で学生証を提示してください。`,
      [
        { text: 'キャンセル', style: 'cancel' },
        {
          text: '使用する',
          style: 'destructive',
          onPress: () => {
            // 2段階目の確認
            Alert.alert(
              '最終確認',
              `本当に「${coupon.title}」のクーポンを使用しますか？\n\n※使用後は元に戻せません。`,
              [
                { text: 'キャンセル', style: 'cancel' },
                {
                  text: 'はい',
                  style: 'destructive',
                  onPress: () => {
                    void (async () => {
                      const res = await apiClient.post<any>(`/api/coupons/${coupon.id}/use`, {
                        userId: user.id,
                      });

                      if (!res.success) {
                        Alert.alert('エラー', res.error || 'クーポンの使用に失敗しました');
                        return;
                      }

                      if (res.data?.success) {
                        console.log('✅ クーポンを使用しました', { couponId: coupon.id, title: coupon.title });
                        Alert.alert('成功', res.data?.message || 'クーポンを使用しました');
                        await fetchStoreCoupons(storeId);
                        return;
                      }

                      Alert.alert('エラー', res.data?.error || 'クーポンの使用に失敗しました');
                    })();
                  },
                },
              ]
            );
          },
        },
      ]
    );
  };

  // toggleStoreCouponsは不要になる

  const handleDeleteAccount = () => {
    if (!isAuthenticated || userType !== 'user' || !user?.id) {
      return;
    }

    Alert.alert(
      'アカウント削除',
      'アカウントを削除すると、元に戻せません。\n本当に削除しますか？',
      [
        { text: 'キャンセル', style: 'cancel' },
        {
          text: '削除する',
          style: 'destructive',
          onPress: () => {
            void (async () => {
              try {
                closeAccount();
                setIsDeletingAccount(true);

                await authService.deleteUserAccount(user.id);
                await logout();

                // 体験を明確にするため、ウェルカムへ戻す
                router.replace('/(auth)/welcome');
              } catch (e: any) {
                Alert.alert('エラー', e?.message || 'アカウント削除に失敗しました');
              } finally {
                setIsDeletingAccount(false);
              }
            })();
          },
        },
      ]
    );
  };

  const filteredStores = stores
    .filter((store) => {
      const matchesSearch = searchQuery
        ? store.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          store.category.toLowerCase().includes(searchQuery.toLowerCase())
        : true;
      const matchesCategory = selectedCategory === 'すべて' || store.category === selectedCategory;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => (b.favoriteCount || 0) - (a.favoriteCount || 0));

  // 店舗一覧が更新されたら、未取得の店舗クーポンを自動取得（再読み込み不要）
  useEffect(() => {
    if (!filteredStores || filteredStores.length === 0) return;

    for (const store of filteredStores) {
      const storeId = String(store.id);
      const alreadyLoaded = Object.prototype.hasOwnProperty.call(couponsByStoreId, storeId);
      const isLoadingNow = !!couponsLoadingByStoreId[storeId];

      if (alreadyLoaded || isLoadingNow) continue;

      void fetchStoreCoupons(storeId);
    }
  }, [filteredStores, couponsByStoreId, couponsLoadingByStoreId, user?.id]);

  const renderStoreCard = ({ item }: { item: any }) => {
    const storeId = String(item.id);
    // クーポン取得
    const coupons = couponsByStoreId[storeId] || [];
    const isCouponsLoading = !!couponsLoadingByStoreId[storeId];
    const couponsError = couponsErrorByStoreId[storeId];

    return (
      <View style={styles.storeCard}>
        {/* 店舗画像・アイコン */}
        <View style={styles.storeImageContainer}>
          {item.imageUrl || item.image ? (
            <Image 
              source={{ uri: item.imageUrl || item.image }} 
              style={styles.storeImagePhoto}
              resizeMode="cover"
            />
          ) : (
            <Text style={styles.storeImage}>🏪</Text>
          )}
          {item.hasStudentDiscount && (
            <View style={styles.studentBadge}>
              <Text style={styles.studentBadgeText}>🎓</Text>
            </View>
          )}
        </View>

        {/* 店舗情報 */}
        <View style={styles.storeInfo}>
          <View style={styles.storeHeader}>
            <Text style={styles.storeName} numberOfLines={1} ellipsizeMode="tail">
              {item.name}
            </Text>
            <TouchableOpacity 
              style={styles.favoriteButton}
              onPress={(e) => {
                (e as any)?.stopPropagation?.();
                void handleToggleFavorite(item.id, item.name);
              }}
            >
              <Text style={styles.favoriteIcon}>
                {isFavorite(item.id) ? '❤️' : '♡'}
              </Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.storeCategory} numberOfLines={1} ellipsizeMode="tail">
            {item.category}
          </Text>

          <View style={styles.storeDetails}>
            {item.rating && (
              <View style={styles.ratingContainer}>
                <Text style={styles.ratingStar}>⭐</Text>
                <Text style={styles.ratingText}>{item.rating.toFixed(1)}</Text>
                {item.reviewCount && (
                  <Text style={styles.reviewCount}>({item.reviewCount})</Text>
                )}
              </View>
            )}
            {item.distance !== undefined && (
              <Text style={styles.distance}>📍 {item.distance.toFixed(1)}km</Text>
            )}
          </View>

          <Text style={styles.address} numberOfLines={1} ellipsizeMode="tail">
            {item.location}
          </Text>

          {/* クーポン情報 */}
          {item.activeCoupons !== undefined && item.activeCoupons > 0 && (
            <View style={styles.couponInfo}>
              <View style={styles.couponBadge}>
                <Text style={styles.couponBadgeText}>
                  🎫 {item.activeCoupons}件のクーポン
                </Text>
              </View>
            </View>
          )}
        </View>

        {/* 店舗クーポン一覧（常に表示） */}
        <View style={styles.inlineCouponsContainer}>
          <View style={styles.inlineCouponsHeaderRow}>
            <Text style={styles.inlineCouponsTitle}>この店舗のクーポン</Text>
          </View>

          {isCouponsLoading ? (
            <View style={styles.inlineCouponsLoadingRow}>
              <ActivityIndicator size="small" color={ACCENT_COLOR} />
              <Text style={styles.inlineCouponsLoadingText}>読み込み中...</Text>
            </View>
          ) : couponsError ? (
            <Text style={styles.inlineCouponsErrorText}>{couponsError}</Text>
          ) : coupons.length === 0 ? (
            <Text style={styles.inlineCouponsEmptyText}>有効なクーポンがありません</Text>
          ) : (
            coupons.map((c) => {
              const availability = getCouponAvailability({
                couponWeeklyRules: (c.weeklyRules as any) ?? [],
                storeWeeklyRules: (c.store?.couponWeeklyRules as any) ?? [],
                storeSpecialDates: (c.store?.couponSpecialDates as any) ?? [],
                storeDefaultStartTime: c.store?.couponStartTime ?? null,
                storeDefaultEndTime: c.store?.couponEndTime ?? null,
              });

              const windowInfo = getCouponAvailabilityWindowForToday({
                couponWeeklyRules: (c.weeklyRules as any) ?? [],
                storeWeeklyRules: (c.store?.couponWeeklyRules as any) ?? [],
                storeSpecialDates: (c.store?.couponSpecialDates as any) ?? [],
                storeDefaultStartTime: c.store?.couponStartTime ?? null,
                storeDefaultEndTime: c.store?.couponEndTime ?? null,
              });

              const usedCount = Array.isArray(c.usedByUsers) && c.usedByUsers.length > 0 ? c.usedByUsers[0].usedCount : 0;
              const maxUsesPerUser = typeof c.maxUsesPerUser === 'number' ? c.maxUsesPerUser : null;
              const isUnlimited = maxUsesPerUser === -1;
              const remainingUses = maxUsesPerUser === null || isUnlimited ? null : Math.max(0, maxUsesPerUser - usedCount);
              const canUse = !!user?.id && availability.isAvailable && (remainingUses === null || remainingUses > 0);

              return (
                <Pressable
                  key={String(c.id)}
                  style={[styles.inlineCouponItem, !canUse && styles.inlineCouponItemDisabled]}
                  onPress={() => handleUseInlineCoupon(storeId, c)}
                >
                  <Text style={styles.inlineCouponTitleText} numberOfLines={1} ellipsizeMode="tail">
                    🎫 {c.title}
                  </Text>
                  {!!c.description && (
                    <Text style={styles.inlineCouponDescText} numberOfLines={2} ellipsizeMode="tail">
                      {c.description}
                    </Text>
                  )}
                  <Text style={styles.inlineCouponMetaText}>
                    期限: {c.validUntil ? new Date(c.validUntil).toLocaleDateString('ja-JP') : '無期限'}
                  </Text>
                  <Text style={styles.inlineCouponMetaText}>利用可能時間: {windowInfo.windowText}</Text>
                  <Text style={styles.inlineCouponMetaText}>
                    {isUnlimited
                      ? '利用回数: 制限なし'
                      : maxUsesPerUser === null
                        ? ''
                        : `残り利用回数: ${remainingUses ?? 0}回`}
                  </Text>
                  {!availability.isAvailable && (
                    <Text style={styles.inlineCouponsErrorText}>{availability.message || '利用可能時間外'}</Text>
                  )}
                </Pressable>
              );
            })
          )}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* ゲストモード案内 */}
      {userType === 'guest' && (
        <View style={{ backgroundColor: '#fef3c7', padding: 16, alignItems: 'center' }}>
          <Text style={{ color: '#92400e', fontWeight: 'bold', fontSize: 16, marginBottom: 8 }}>ゲストモードで利用中です</Text>
          <Text style={{ color: '#92400e', fontSize: 13, marginBottom: 8 }}>
            お気に入り登録やクーポン利用など一部機能は制限されています。
          </Text>
          <TouchableOpacity
            style={{ backgroundColor: '#10b981', paddingVertical: 8, paddingHorizontal: 24, borderRadius: 8 }}
            onPress={() => router.replace('/(auth)/user-login')}
          >
            <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 15 }}>ログインして全機能を使う</Text>
          </TouchableOpacity>
        </View>
      )}
      <Modal
        transparent
        visible={showUsageGuide}
        animationType="fade"
        onRequestClose={closeUsageGuide}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.usageGuideCard}>
            <Text style={styles.usageGuideTitle}>gakulinkの使い方</Text>
            <Text style={styles.usageGuideSubtitle}>まずはここからチェックしましょう</Text>
            <View style={styles.usageGuideList}>
              <Text style={styles.usageGuideItem}>1. 検索やカテゴリでお店を探す</Text>
              <Text style={styles.usageGuideItem}>2. 気になるお店は♡でお気に入り登録</Text>
              <Text style={styles.usageGuideItem}>3. クーポンをタップしてその場で利用</Text>
              <Text style={styles.usageGuideItem}>4. 学割情報タブでお得情報を確認</Text>
            </View>
            <TouchableOpacity style={styles.usageGuideButton} onPress={closeUsageGuide}>
              <Text style={styles.usageGuideButtonText}>はじめる</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
      <Modal
        transparent
        visible={isFavoriteUpdating}
        animationType="fade"
        onRequestClose={() => {
          // 処理中は閉じさせない
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <ActivityIndicator size="large" color={ACCENT_COLOR} />
            <Text style={styles.modalTitle}>お気に入り更新中...</Text>
            {!!favoriteUpdatingName && (
              <Text style={styles.modalSubtitle} numberOfLines={1} ellipsizeMode="tail">
                {favoriteUpdatingName}
              </Text>
            )}
          </View>
        </View>
      </Modal>

      <Modal
        transparent
        visible={isDeletingAccount}
        animationType="fade"
        onRequestClose={() => {
          // 処理中は閉じさせない
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <ActivityIndicator size="large" color="#ef4444" />
            <Text style={styles.modalTitle}>アカウント削除中...</Text>
            <Text style={styles.modalSubtitle}>しばらくお待ちください</Text>
          </View>
        </View>
      </Modal>

      <Modal
        transparent
        visible={isAccountOpen}
        animationType="none"
        onRequestClose={closeAccount}
      >
        <View style={styles.accountOverlay}>
          <Pressable style={styles.accountBackdrop} onPress={closeAccount} />

          <Animated.View
            style={[
              styles.accountPanel,
              {
                width: accountPanelWidth,
                transform: [
                  {
                    translateX: accountAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [accountPanelWidth, 0],
                    }),
                  },
                ],
              },
            ]}
          >
            <View style={styles.accountHeader}>
              <Text style={styles.accountTitle}>アカウント</Text>
              <TouchableOpacity onPress={closeAccount} style={styles.accountCloseButton}>
                <Text style={styles.accountCloseText}>✕</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.accountSection}>
              <Text style={styles.accountSectionTitle}>ログイン状態</Text>
              <Text style={styles.accountValue}>{isAuthenticated ? 'ログイン中' : '未ログイン'}</Text>
              {isAuthenticated && (
                <Text style={styles.accountSubValue}>
                  種別: {userType === 'store' ? '店舗' : 'ユーザー'}
                </Text>
              )}
            </View>

            {isAuthenticated ? (
              <View style={styles.accountSection}>
                <Text style={styles.accountSectionTitle}>アカウント情報</Text>

                {userType === 'user' ? (
                  <>
                    <Text style={styles.accountRow}><Text style={styles.accountKey}>メール: </Text>{user?.email ?? '-'}</Text>
                    <Text style={styles.accountRow}><Text style={styles.accountKey}>ユーザーID: </Text>{user?.id ?? '-'}</Text>
                    <Text style={styles.accountRow}><Text style={styles.accountKey}>メール認証: </Text>{user?.emailVerified ? '済' : '未'}</Text>
                    {!!user?.university && (
                      <Text style={styles.accountRow}><Text style={styles.accountKey}>大学: </Text>{user.university}</Text>
                    )}
                    {!!user?.faculty && (
                      <Text style={styles.accountRow}><Text style={styles.accountKey}>学部: </Text>{user.faculty}</Text>
                    )}
                    {!!user?.grade && (
                      <Text style={styles.accountRow}><Text style={styles.accountKey}>学年: </Text>{user.grade}</Text>
                    )}
                    {!!user?.city && (
                      <Text style={styles.accountRow}><Text style={styles.accountKey}>居住地: </Text>{user.city}</Text>
                    )}
                  </>
                ) : (
                  <>
                    <Text style={styles.accountRow}><Text style={styles.accountKey}>メール: </Text>{storeUser?.email ?? '-'}</Text>
                    <Text style={styles.accountRow}><Text style={styles.accountKey}>店舗ユーザーID: </Text>{storeUser?.id ?? '-'}</Text>
                    <Text style={styles.accountRow}><Text style={styles.accountKey}>店舗ID: </Text>{(storeUser as any)?.storeId ?? '-'}</Text>
                    {!!(storeUser as any)?.store?.name && (
                      <Text style={styles.accountRow}><Text style={styles.accountKey}>店舗名: </Text>{(storeUser as any).store.name}</Text>
                    )}
                  </>
                )}
              </View>
            ) : (
              <View style={styles.accountSection}>
                <Text style={styles.accountSectionTitle}>ログイン</Text>
                <TouchableOpacity
                  style={[styles.accountActionButton, styles.accountPrimaryButton]}
                  onPress={() => {
                    closeAccount();
                    router.push('/(auth)/user-register');
                  }}
                >
                  <Text style={[styles.accountActionText, styles.accountPrimaryText]}>新規登録</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.accountActionButton}
                  onPress={() => {
                    closeAccount();
                    router.push('/(auth)/user-login');
                  }}
                >
                  <Text style={styles.accountActionText}>ユーザーログイン</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.accountActionButton}
                  onPress={() => {
                    closeAccount();
                    router.push('/(auth)/store-login');
                  }}
                >
                  <Text style={styles.accountActionText}>店舗ログイン</Text>
                </TouchableOpacity>
              </View>
            )}

            {isAuthenticated && (
              <View style={styles.accountSection}>
                <Text style={styles.accountSectionTitle}>操作</Text>
                {userType === 'user' ? (
                  <TouchableOpacity
                    style={[styles.accountActionButton, styles.accountLogoutButton]}
                    onPress={handleDeleteAccount}
                  >
                    <Text style={[styles.accountActionText, styles.accountLogoutText]}>アカウントを削除する</Text>
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity
                    style={styles.accountActionButton}
                    onPress={() => {
                      closeAccount();
                      router.push('/(store)/dashboard');
                    }}
                  >
                    <Text style={styles.accountActionText}>店舗ダッシュボード</Text>
                  </TouchableOpacity>
                )}

                <TouchableOpacity
                  style={[styles.accountActionButton, styles.accountLogoutButton]}
                  onPress={async () => {
                    await logout();
                    closeAccount();
                    router.replace('/(auth)/welcome');
                  }}
                >
                  <Text style={[styles.accountActionText, styles.accountLogoutText]}>ログアウト</Text>
                </TouchableOpacity>
              </View>
            )}
          </Animated.View>
        </View>
      </Modal>

      {/* ヘッダー */}
      <View style={styles.header}>
        <View style={styles.headerInner}>
          <View style={styles.headerRow}>
            <View style={styles.headerText}>
              <Text style={styles.headerTitle}>店舗を探す</Text>
              <Text style={styles.headerSubtitle}>近くのお得な店舗</Text>
            </View>

            <TouchableOpacity
              style={styles.accountButton}
              onPress={openAccount}
              accessibilityRole="button"
              accessibilityLabel="アカウント"
            >
              <Text style={styles.accountIcon}>👤</Text>
              {isAuthenticated && <View style={styles.accountBadge} />}
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* 検索バー */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="店舗名・カテゴリで検索"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Text style={styles.clearIcon}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* カテゴリフィルター */}
      <View style={styles.categoryContainer}>
        <FlatList
          horizontal
          data={CATEGORIES}
          keyExtractor={(item) => item}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryList}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.categoryChip,
                selectedCategory === item && styles.categoryChipActive
              ]}
              onPress={() => setSelectedCategory(item)}
            >
              <Text style={[
                styles.categoryChipText,
                selectedCategory === item && styles.categoryChipTextActive
              ]}>
                {item}
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>

      {/* 学割フィルター削除済み */}

      {/* 店舗リスト */}
      {isLoading && stores.length === 0 ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={ACCENT_COLOR} />
          <Text style={styles.loadingText}>読み込み中...</Text>
        </View>
      ) : (
        <FlatList
          data={filteredStores}
          renderItem={renderStoreCard}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[ACCENT_COLOR]}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyIcon}>🔍</Text>
              <Text style={styles.emptyText}>店舗が見つかりませんでした</Text>
              <Text style={styles.emptySubtext}>検索条件を変更してみてください</Text>
            </View>
          }
        />
      )}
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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  headerText: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1a202c',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#64748b',
  },
  accountButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f1f5f9',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  accountIcon: {
    fontSize: 18,
  },
  accountBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#22c55e',
    borderWidth: 1,
    borderColor: '#ffffff',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  modalCard: {
    width: '100%',
    maxWidth: 320,
    backgroundColor: '#ffffff',
    borderRadius: 16,
    paddingVertical: 18,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  modalTitle: {
    marginTop: 12,
    fontSize: 16,
    fontWeight: '700',
    color: '#1a202c',
  },
  modalSubtitle: {
    marginTop: 6,
    fontSize: 12,
    color: '#64748b',
  },
  usageGuideCard: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: '#ffffff',
    borderRadius: 20,
    paddingVertical: 24,
    paddingHorizontal: 20,
    alignItems: 'stretch',
  },
  usageGuideTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1a202c',
    textAlign: 'center',
  },
  usageGuideSubtitle: {
    marginTop: 6,
    fontSize: 13,
    color: '#64748b',
    textAlign: 'center',
  },
  usageGuideList: {
    marginTop: 16,
    gap: 10,
  },
  usageGuideItem: {
    fontSize: 14,
    color: '#334155',
    lineHeight: 20,
  },
  usageGuideButton: {
    marginTop: 20,
    backgroundColor: ACCENT_COLOR,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  usageGuideButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },

  accountOverlay: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  accountBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  accountPanel: {
    height: '100%',
    backgroundColor: '#ffffff',
    paddingTop: 44,
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  accountHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  accountTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1a202c',
  },
  accountCloseButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#f1f5f9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  accountCloseText: {
    fontSize: 16,
    color: '#64748b',
    fontWeight: '700',
  },
  accountSection: {
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
  accountSectionTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#64748b',
    marginBottom: 8,
  },
  accountValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1a202c',
  },
  accountSubValue: {
    marginTop: 4,
    fontSize: 12,
    color: '#64748b',
  },
  accountRow: {
    fontSize: 13,
    color: '#1a202c',
    marginBottom: 6,
  },
  accountKey: {
    color: '#64748b',
    fontWeight: '700',
  },
  accountActionButton: {
    backgroundColor: '#f1f5f9',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginBottom: 10,
  },
  accountActionText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1a202c',
    textAlign: 'center',
  },
  accountLogoutButton: {
    backgroundColor: '#fee2e2',
  },
  accountLogoutText: {
    color: '#b91c1c',
  },
  accountPrimaryButton: {
    backgroundColor: ACCENT_SOFT_BG,
  },
  accountPrimaryText: {
    color: ACCENT_DARK_TEXT,
  },
  searchContainer: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f1f5f9',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  searchIcon: {
    fontSize: 18,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#1a202c',
  },
  clearIcon: {
    fontSize: 18,
    color: '#94a3b8',
    padding: 4,
  },
  categoryContainer: {
    backgroundColor: '#ffffff',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  categoryList: {
    paddingHorizontal: 16,
    gap: 8,
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f1f5f9',
    marginRight: 8,
  },
  categoryChipActive: {
    backgroundColor: ACCENT_COLOR,
  },
  categoryChipText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#475569',
  },
  categoryChipTextActive: {
    color: '#ffffff',
  },
  filterContainer: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  studentFilter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 2,
    borderColor: '#cbd5e0',
    borderRadius: 4,
    marginRight: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: ACCENT_COLOR,
    borderColor: ACCENT_COLOR,
  },
  checkmark: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  studentFilterText: {
    fontSize: 14,
    color: '#334155',
    fontWeight: '500',
  },
  listContent: {
    padding: 12,
  },
  storeCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    flexDirection: 'column',
    overflow: 'hidden',
  },
  storeImageContainer: {
    width: '100%',
    height: 140,
    backgroundColor: '#f1f5f9',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  storeImage: {
    fontSize: 48,
  },
  storeImagePhoto: {
    width: '100%',
    height: '100%',
  },
  studentBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#fef3c7',
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  studentBadgeText: {
    fontSize: 16,
  },
  storeInfo: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  storeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 2,
  },
  storeName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1a202c',
    flex: 1,
  },
  favoriteButton: {
    padding: 4,
  },
  favoriteIcon: {
    fontSize: 20,
    color: '#ef4444',
  },
  storeCategory: {
    fontSize: 12,
    color: ACCENT_COLOR,
    fontWeight: '600',
    marginBottom: 4,
  },
  storeDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 12,
  },
  ratingStar: {
    fontSize: 14,
    marginRight: 2,
  },
  ratingText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1a202c',
    marginRight: 2,
  },
  reviewCount: {
    fontSize: 12,
    color: '#64748b',
  },
  distance: {
    fontSize: 12,
    color: '#64748b',
  },
  address: {
    fontSize: 12,
    color: '#94a3b8',
    marginBottom: 6,
  },
  couponInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 3,
  },
  couponBadge: {
    backgroundColor: '#fef3c7',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
  },
  couponBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#92400e',
  },
  inlineCouponsContainer: {
    backgroundColor: '#f8fafc',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 14,
  },
  inlineCouponsHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  inlineCouponsTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0f172a',
  },
  inlineCouponsReload: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: ACCENT_SOFT_BG,
  },
  inlineCouponsReloadText: {
    fontSize: 12,
    fontWeight: '800',
    color: ACCENT_DARK_TEXT,
  },
  inlineCouponsLoadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
  },
  inlineCouponsLoadingText: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '700',
  },
  inlineCouponsErrorText: {
    fontSize: 12,
    color: '#b91c1c',
    fontWeight: '700',
    paddingVertical: 8,
  },
  inlineCouponsEmptyText: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '700',
    paddingVertical: 8,
  },
  inlineCouponItem: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 10,
  },
  inlineCouponItemDisabled: {
    opacity: 0.7,
  },
  inlineCouponTitleText: {
    fontSize: 14,
    fontWeight: '900',
    color: '#0f172a',
  },
  inlineCouponDescText: {
    marginTop: 6,
    fontSize: 12,
    color: '#475569',
    lineHeight: 16,
    fontWeight: '600',
  },
  inlineCouponMetaText: {
    marginTop: 8,
    fontSize: 11,
    color: '#64748b',
    fontWeight: '700',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#64748b',
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#334155',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#64748b',
  },
});
