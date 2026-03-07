// app/(user)/map.tsx (API接続版)

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  ActivityIndicator,
  SafeAreaView,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { Image } from 'react-native';
import { useStoreStore } from '@/store/storeStore';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  HEADER_CONTENT_MAX_WIDTH,
  HEADER_MIN_HEIGHT,
  HEADER_PADDING_BOTTOM,
  HEADER_PADDING_HORIZONTAL,
  HEADER_PADDING_TOP,
} from '@/constants/layout';

const { width, height } = Dimensions.get('window');

const INITIAL_REGION = {
  latitude: 35.0214,
  longitude: 135.9605,
  latitudeDelta: 0.01,
  longitudeDelta: 0.01,
};

export default function MapScreen() {
  const { stores, fetchStores, isLoading } = useStoreStore();
  const [selectedStore, setSelectedStore] = useState<any | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('すべて');
  const [showCategoryFilter, setShowCategoryFilter] = useState(false);
  const [currentLocation, setCurrentLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const mapRef = useRef<MapView>(null);
  const insets = useSafeAreaInsets();

  const overlayHeaderHeight = insets.top + HEADER_MIN_HEIGHT;

  useEffect(() => {
    fetchStores();
  }, []);

  useEffect(() => {
    if (selectedStore && mapRef.current) {
      mapRef.current.animateToRegion({
        latitude: Number(selectedStore.lat),
        longitude: Number(selectedStore.lng),
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      }, 350);
    }
  }, [selectedStore]);

  const storesWithCoords = stores.filter(store => {
    if (!store.lat || !store.lng) return false;
    return true;
  });

  const categories = ['すべて', ...Array.from(new Set(storesWithCoords.map((store) => store.category)))];

  const filteredStores = storesWithCoords.filter((store) => {
    if (selectedCategory === 'すべて') return true;
    return store.category === selectedCategory;
  });

  useEffect(() => {
    if (!selectedStore) return;
    const exists = filteredStores.some((store) => store.id === selectedStore.id);
    if (!exists) {
      setSelectedStore(null);
    }
  }, [filteredStores, selectedStore]);

  const moveToCurrentLocation = () => {
    const target = currentLocation;
    if (!target || !mapRef.current) return;

    mapRef.current.animateToRegion(
      {
        latitude: target.latitude,
        longitude: target.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      },
      350
    );
  };

  // カテゴリごとにピン画像を返す
  const getPinImage = (category: string) => {
    switch (category) {
      case 'カフェ':
        return require('@/assets/pins/cafe.png');
      case '寿司':
        return require('@/assets/pins/sushi.png');
      case '飲み屋':
        return require('@/assets/pins/nomiya.png');
      case 'ラーメン':
        return require('@/assets/pins/ra-men.png');
      case '定食':
        return require('@/assets/pins/teishoku.png');
      default:
        return require('@/assets/pins/cafe.png'); // デフォルト
    }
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
        ref={mapRef}
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        initialRegion={INITIAL_REGION}
        showsUserLocation
        showsMyLocationButton={false}
        onUserLocationChange={(event) => {
          const coord = event.nativeEvent.coordinate;
          if (!coord) return;
          setCurrentLocation({ latitude: coord.latitude, longitude: coord.longitude });
        }}
      >
        {filteredStores.map((store) => (
          <Marker
            key={store.id}
            coordinate={{
              latitude: store.lat!,
              longitude: store.lng!,
            }}
            onPress={() => {
              setSelectedStore(store);
            }}
          >
            <View style={styles.markerContainer}>
              <Image
                source={getPinImage(store.category)}
                style={selectedStore && selectedStore.id === store.id ? { width: 54, height: 54 } : { width: 40, height: 40 }}
                resizeMode="contain"
              />
              {/* クーポン件数バッジは非表示 */}
            </View>
          </Marker>
        ))}
      </MapView>

      {/* ヘッダー */}
      <SafeAreaView style={styles.header}>
        <View style={styles.headerInner}>
          <View style={styles.headerContent}>
            <View>
              <Text style={styles.headerTitle}>📍 地図</Text>
              <Text style={styles.headerSubtitle}>近くのお店を検索</Text>
            </View>
            <Text style={styles.storeCountText}>{filteredStores.length}件</Text>
          </View>
        </View>
      </SafeAreaView>

      {showCategoryFilter && (
        <View style={[styles.filterPanel, { bottom: 90 + insets.bottom }]}> 
          {categories.map((category) => (
            <TouchableOpacity
              key={category}
              style={[styles.filterChip, selectedCategory === category && styles.filterChipActive]}
              onPress={() => {
                setSelectedCategory(category);
                setShowCategoryFilter(false);
              }}
            >
              <Text style={[styles.filterChipText, selectedCategory === category && styles.filterChipTextActive]}>
                {category}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      <TouchableOpacity
        style={[styles.floatingButton, styles.filterFab, { bottom: 20 + insets.bottom }]}
        onPress={() => setShowCategoryFilter((prev) => !prev)}
        activeOpacity={0.85}
      >
        <Text style={styles.fabIcon}>☰</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[
          styles.floatingButton,
          styles.currentLocationFab,
          { bottom: 20 + insets.bottom },
          !currentLocation && styles.floatingButtonDisabled,
        ]}
        onPress={moveToCurrentLocation}
        activeOpacity={0.85}
      >
        <Text style={styles.fabIcon}>◎</Text>
      </TouchableOpacity>

      {/* 店舗画像＆クーポン情報（左上表示） */}
      {selectedStore && (
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => setSelectedStore(null)}
          style={[styles.selectedStorePanel, { top: overlayHeaderHeight + 8 }]}
        >
          {/* 店舗画像 */}
          <View style={styles.selectedStoreImageWrap}>
            {selectedStore.image && typeof selectedStore.image === 'string' && selectedStore.image.startsWith('http') ? (
              <Image source={{ uri: selectedStore.image }} style={styles.selectedStoreImage} resizeMode="contain" />
            ) : (
              <View style={[styles.selectedStoreImage, {backgroundColor:'#f1f5f9',justifyContent:'center',alignItems:'center'}]}>
                <Text style={{fontSize:32}}>🏪</Text>
              </View>
            )}
          </View>
          {/* 店舗名 */}
          <Text style={styles.selectedStoreName} numberOfLines={2} ellipsizeMode="tail">
            {selectedStore.name}
          </Text>
        </TouchableOpacity>

      )}
    </View>
  );
}

const styles = StyleSheet.create({
    filterPanel: {
      position: 'absolute',
      left: 20,
      maxWidth: width - 40,
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
      backgroundColor: 'rgba(255,255,255,0.96)',
      borderRadius: 14,
      padding: 10,
      zIndex: 30,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.12,
      shadowRadius: 5,
      elevation: 4,
    },
    filterChip: {
      backgroundColor: '#f1f5f9',
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 14,
    },
    filterChipActive: {
      backgroundColor: '#16a34a',
    },
    filterChipText: {
      fontSize: 12,
      fontWeight: '700',
      color: '#334155',
    },
    filterChipTextActive: {
      color: '#ffffff',
    },
    selectedStorePanel: {
      position: 'absolute',
      top: 12,
      left: 12,
      backgroundColor: '#fff',
      borderRadius: 12,
      padding: 6,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      maxWidth: 280,
      zIndex: 20,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.12,
      shadowRadius: 6,
      elevation: 6,
    },
    selectedStoreImageWrap: {
      width: 92,
      height: 70,
      borderRadius: 8,
      overflow: 'hidden',
      backgroundColor: '#f1f5f9',
      justifyContent: 'center',
      alignItems: 'center',
    },
    selectedStoreImage: {
      width: '100%',
      height: '100%',
      // borderRadiusはwrapで制御
      resizeMode: 'contain',
    },
    selectedStoreName: {
      flexShrink: 1,
      fontSize: 13,
      fontWeight: 'bold',
      color: '#1a202c',
      lineHeight: 16,
    },
  container: { flex: 1 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f8fafc' },
  loadingText: { marginTop: 16, fontSize: 16, color: '#64748b' },
  map: { width: width, height: height },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: '#e6f7e6',
    minHeight: HEADER_MIN_HEIGHT,
    paddingTop: HEADER_PADDING_TOP,
    paddingHorizontal: 0,
    paddingBottom: HEADER_PADDING_BOTTOM,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
    alignItems: 'center',
  },
  headerInner: {
    width: '100%',
    maxWidth: HEADER_CONTENT_MAX_WIDTH,
    paddingHorizontal: HEADER_PADDING_HORIZONTAL,
  },
  headerContent: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#1a202c' },
  headerSubtitle: { fontSize: 14, color: '#64748b', fontWeight: '600' },
  storeCountText: { fontSize: 14, color: '#166534', fontWeight: '700' },
  floatingButton: {
    position: 'absolute',
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.16,
    shadowRadius: 5,
    elevation: 5,
    zIndex: 40,
  },
  floatingButtonDisabled: {
    opacity: 0.5,
  },
  filterFab: {
    left: 20,
  },
  currentLocationFab: {
    right: 20,
  },
  fabIcon: {
    fontSize: 22,
    color: '#166534',
    fontWeight: '900',
  },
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
