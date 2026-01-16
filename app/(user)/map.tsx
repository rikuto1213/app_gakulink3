// app/(user)/map.tsx (API接続版)
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  ActivityIndicator,
  Alert,
  SafeAreaView,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { useStoreStore } from '@/store/storeStore';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  HEADER_MIN_HEIGHT,
  HEADER_PADDING_BOTTOM,
  HEADER_PADDING_HORIZONTAL,
  HEADER_PADDING_TOP,
} from '@/constants/layout';

const { width, height } = Dimensions.get('window');

const INITIAL_REGION = {
  latitude: 35.6595,
  longitude: 139.7004,
  latitudeDelta: 0.01,
  longitudeDelta: 0.01,
};

export default function MapScreen() {
  const { stores, fetchStores, isLoading } = useStoreStore();
  const [selectedStore, setSelectedStore] = useState<any | null>(null);
  const [showStudentOnly, setShowStudentOnly] = useState(false);
  const insets = useSafeAreaInsets();

  const overlayHeaderHeight = insets.top + HEADER_MIN_HEIGHT;

  useEffect(() => {
    fetchStores();
  }, []);

  const filteredStores = stores.filter(store => {
    if (!store.lat || !store.lng) return false;
    if (showStudentOnly) {
      // 学割があるかチェック（discount または coupons から判定）
      return store.discount?.includes('学割') || store.discount?.includes('学生');
    }
    return true;
  });

  const getMarkerEmoji = (category: string) => {
    const emojiMap: { [key: string]: string } = {
      'カフェ': '☕',
      'ラーメン': '🍜',
      'イタリアン': '🍕',
      'ファストフード': '🍔',
      '和食': '🍣',
    };
    return emojiMap[category] || '🏪';
  };

  if (isLoading && stores.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#667eea" />
        <Text style={styles.loadingText}>地図を読み込み中...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* 地図 */}
      <MapView
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        initialRegion={INITIAL_REGION}
        showsUserLocation
        showsMyLocationButton
      >
        {filteredStores.map((store) => (
          <Marker
            key={store.id}
            coordinate={{
              latitude: store.lat!,
              longitude: store.lng!,
            }}
            onPress={() => setSelectedStore(store)}
          >
            <View style={styles.markerContainer}>
              <View style={[
                styles.marker,
                store.discount?.includes('学割') && styles.markerStudent
              ]}>
                <Text style={styles.markerText}>
                  {getMarkerEmoji(store.category)}
                </Text>
              </View>
                {(store.activeCoupons ?? 0) > 0 && (
                <View style={styles.markerBadge}>
                    <Text style={styles.markerBadgeText}>{store.activeCoupons ?? 0}</Text>
                </View>
              )}
            </View>
          </Marker>
        ))}
      </MapView>

      {/* ヘッダー */}
      <SafeAreaView style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>📍 地図</Text>
          <Text style={styles.headerSubtitle}>
            {filteredStores.length}件の店舗
          </Text>
        </View>
      </SafeAreaView>

      {/* 学割フィルター */}
      <View style={[styles.filterButton, { top: overlayHeaderHeight + 12 }]}>
        <TouchableOpacity
          style={[
            styles.studentFilterButton,
            showStudentOnly && styles.studentFilterButtonActive
          ]}
          onPress={() => {
            setShowStudentOnly(!showStudentOnly);
            setSelectedStore(null);
          }}
        >
          <Text style={[
            styles.studentFilterButtonText,
            showStudentOnly && styles.studentFilterButtonTextActive
          ]}>
            🎓 学割のみ
          </Text>
        </TouchableOpacity>
      </View>

      {/* 店舗情報カード */}
      {selectedStore && (
        <View style={styles.storeInfoCard}>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => setSelectedStore(null)}
          >
            <Text style={styles.closeButtonText}>✕</Text>
          </TouchableOpacity>

          <View style={styles.cardContent}>
            <View style={styles.cardHeader}>
              <View style={styles.cardTitleContainer}>
                <Text style={styles.cardTitle}>{selectedStore.name}</Text>
                {selectedStore.discount?.includes('学割') && (
                  <View style={styles.studentTag}>
                    <Text style={styles.studentTagText}>🎓 学割</Text>
                  </View>
                )}
              </View>
              <Text style={styles.cardCategory}>{selectedStore.category}</Text>
            </View>

            {(selectedStore.activeCoupons ?? 0) > 0 && (
              <View style={styles.cardCoupons}>
                <View style={styles.couponBadge}>
                  <Text style={styles.couponBadgeText}>
                    🎫 {selectedStore.activeCoupons ?? 0}件のクーポン
                  </Text>
                </View>
              </View>
            )}

            <View style={styles.cardActions}>
              <TouchableOpacity
                style={styles.directionButton}
                onPress={() => {
                  // TODO: マップアプリで経路案内
                  Alert.alert('ルート案内', '地図アプリで開きます');
                }}
              >
                <Text style={styles.directionButtonText}>🧭 ルート案内</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.detailButton}
                onPress={() => {
                  // TODO: 店舗詳細画面に遷移
                  console.log('店舗詳細:', selectedStore.id);
                }}
              >
                <Text style={styles.detailButtonText}>詳細を見る</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}

      {/* 凡例 */}
      <View style={[styles.legend, { top: overlayHeaderHeight + 12 }]}> 
        <View style={styles.legendItem}>
          <View style={styles.legendMarker}>
            <Text style={styles.legendIcon}>🏪</Text>
          </View>
          <Text style={styles.legendText}>一般店舗</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendMarker, styles.legendMarkerStudent]}>
            <Text style={styles.legendIcon}>🎓</Text>
          </View>
          <Text style={styles.legendText}>学割あり</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f8fafc' },
  loadingText: { marginTop: 16, fontSize: 16, color: '#64748b' },
  map: { width: width, height: height },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    minHeight: HEADER_MIN_HEIGHT,
    paddingTop: HEADER_PADDING_TOP,
    paddingHorizontal: HEADER_PADDING_HORIZONTAL,
    paddingBottom: HEADER_PADDING_BOTTOM,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  headerContent: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#1a202c' },
  headerSubtitle: { fontSize: 14, color: '#64748b', fontWeight: '600' },
  filterButton: { position: 'absolute', right: 20 },
  studentFilterButton: { backgroundColor: '#ffffff', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.15, shadowRadius: 4, elevation: 3, borderWidth: 2, borderColor: '#e2e8f0' },
  studentFilterButtonActive: { backgroundColor: '#667eea', borderColor: '#667eea' },
  studentFilterButtonText: { fontSize: 14, fontWeight: '600', color: '#475569' },
  studentFilterButtonTextActive: { color: '#ffffff' },
  markerContainer: { alignItems: 'center' },
  marker: { backgroundColor: '#ffffff', borderRadius: 20, padding: 8, borderWidth: 3, borderColor: '#667eea', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.3, shadowRadius: 4, elevation: 5 },
  markerStudent: { borderColor: '#fbbf24', backgroundColor: '#fef3c7' },
  markerText: { fontSize: 20 },
  markerBadge: { position: 'absolute', top: -4, right: -4, backgroundColor: '#ef4444', borderRadius: 10, width: 20, height: 20, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#ffffff' },
  markerBadgeText: { color: '#ffffff', fontSize: 10, fontWeight: 'bold' },
  storeInfoCard: { position: 'absolute', bottom: 20, left: 20, right: 20, backgroundColor: '#ffffff', borderRadius: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 12, elevation: 8 },
  closeButton: { position: 'absolute', top: 12, right: 12, zIndex: 1, width: 28, height: 28, borderRadius: 14, backgroundColor: '#f1f5f9', justifyContent: 'center', alignItems: 'center' },
  closeButtonText: { fontSize: 16, color: '#64748b', fontWeight: 'bold' },
  cardContent: { padding: 16 },
  cardHeader: { marginBottom: 12 },
  cardTitleContainer: { flexDirection: 'row', alignItems: 'center', marginBottom: 4, flexWrap: 'wrap', gap: 8 },
  cardTitle: { fontSize: 20, fontWeight: 'bold', color: '#1a202c' },
  studentTag: { backgroundColor: '#fef3c7', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 },
  studentTagText: { fontSize: 12, fontWeight: 'bold', color: '#92400e' },
  cardCategory: { fontSize: 14, color: '#667eea', fontWeight: '600' },
  cardCoupons: { marginBottom: 16 },
  couponBadge: { backgroundColor: '#fef3c7', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, alignSelf: 'flex-start' },
  couponBadgeText: { fontSize: 13, fontWeight: '600', color: '#92400e' },
  cardActions: { flexDirection: 'row', gap: 8 },
  directionButton: { flex: 1, backgroundColor: '#667eea', paddingVertical: 12, borderRadius: 10, alignItems: 'center' },
  directionButtonText: { color: '#ffffff', fontSize: 14, fontWeight: 'bold' },
  detailButton: { flex: 1, backgroundColor: '#f1f5f9', paddingVertical: 12, borderRadius: 10, alignItems: 'center' },
  detailButtonText: { color: '#475569', fontSize: 14, fontWeight: 'bold' },
  legend: { position: 'absolute', left: 20, backgroundColor: 'rgba(255, 255, 255, 0.95)', borderRadius: 12, padding: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.15, shadowRadius: 4, elevation: 3 },
  legendItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  legendMarker: { backgroundColor: '#ffffff', borderRadius: 12, padding: 4, borderWidth: 2, borderColor: '#7087ed', marginRight: 8 },
  legendMarkerStudent: { borderColor: '#fbbf24', backgroundColor: '#fef3c7' },
  legendIcon: { fontSize: 12 },
  legendText: { fontSize: 12, color: '#475569', fontWeight: '600' },
});