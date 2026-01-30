// app/(user)/map.tsx (API接続版)

import React, { useState, useEffect, useRef } from 'react';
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
import { Image } from 'react-native';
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
  latitude: 35.0214,
  longitude: 135.9605,
  latitudeDelta: 0.01,
  longitudeDelta: 0.01,
};

export default function MapScreen() {
  const { stores, fetchStores, isLoading } = useStoreStore();
  const [selectedStore, setSelectedStore] = useState<any | null>(null);
  const mapRef = useRef<MapView>(null);
  const insets = useSafeAreaInsets();

  const overlayHeaderHeight = insets.top + HEADER_MIN_HEIGHT;

  useEffect(() => {
    fetchStores();
  }, []);

  useEffect(() => {
    if (selectedStore && mapRef.current) {
      mapRef.current.animateToRegion({
        latitude: selectedStore.lat,
        longitude: selectedStore.lng,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      }, 350);
    }
  }, [selectedStore]);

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


  const overlayHeaderHeight = insets.top + HEADER_MIN_HEIGHT;
  useEffect(() => {
    fetchStores();
  }, []);

  const filteredStores = stores.filter(store => {
    if (!store.lat || !store.lng) return false;
    return true;
  });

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
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>📍 地図</Text>
          <Text style={styles.headerSubtitle}>
            {filteredStores.length}件の店舗
          </Text>
        </View>
      </SafeAreaView>

      {/* カテゴリバッジ */}
      <View style={[styles.categoryBadgeContainer, { marginTop: overlayHeaderHeight + 8 }]}> 
        {Array.from(new Set(filteredStores.map(store => store.category))).map((category, idx) => (
          <View key={category} style={styles.categoryBadge}>
            <Text style={styles.categoryBadgeText}>{category}</Text>
          </View>
        ))}
      </View>

      {/* 店舗画像＆クーポン情報（左上表示） */}
      {selectedStore && (
          <View style={[styles.selectedStorePanel, { top: overlayHeaderHeight + 8 }]}>
          <TouchableOpacity
            style={styles.closeButtonSmall}
            onPress={() => setSelectedStore(null)}
          >
            <Text style={styles.closeButtonText}>✕</Text>
          </TouchableOpacity>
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
          <Text style={styles.selectedStoreName}>{selectedStore.name}</Text>
          {/* クーポン一覧 */}
          {Array.isArray(selectedStore.coupons) && selectedStore.coupons.length > 0 ? (
            <View style={styles.selectedStoreCoupons}>
              {selectedStore.coupons.map((coupon:any) => (
                <View key={coupon.id} style={styles.selectedStoreCouponCard}>
                  <Text style={styles.selectedStoreCouponName}>{coupon.name}</Text>
                  <Text style={styles.selectedStoreCouponDesc}>{coupon.description}</Text>
                </View>
              ))}
            </View>
          ) : (
            <Text style={styles.selectedStoreNoCoupon}>クーポンはありません</Text>
          )}
        </View>

      )}
    </View>
  );
}

const styles = StyleSheet.create({
    categoryBadgeContainer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
      paddingHorizontal: 20,
      marginBottom: 8,
    },
    categoryBadge: {
      backgroundColor: '#bbf7d0',
      paddingHorizontal: 14,
      paddingVertical: 6,
      borderRadius: 16,
      marginRight: 8,
      marginBottom: 8,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 4,
      elevation: 2,
    },
    categoryBadgeText: {
      fontSize: 13,
      fontWeight: 'bold',
      color: '#166534',
    },
    selectedStorePanel: {
      position: 'absolute',
      top: 12,
      left: 12,
      backgroundColor: '#fff',
      borderRadius: 12,
      padding: 10,
      minWidth: 140,
      maxWidth: 200,
      zIndex: 20,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.12,
      shadowRadius: 6,
      elevation: 6,
    },
    closeButtonSmall: {
      position: 'absolute',
      top: 4,
      right: 4,
      zIndex: 2,
      width: 18,
      height: 18,
      borderRadius: 9,
      backgroundColor: '#f1f5f9',
      justifyContent: 'center',
      alignItems: 'center',
    },
    selectedStoreImageWrap: {
      width: 60,
      height: 48,
      borderRadius: 8,
      overflow: 'hidden',
      marginBottom: 4,
      backgroundColor: '#f1f5f9',
      alignSelf: 'center',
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
      fontSize: 13,
      fontWeight: 'bold',
      color: '#1a202c',
      marginBottom: 4,
      textAlign: 'center',
    },
    selectedStoreCoupons: {
      marginTop: 2,
      marginBottom: 2,
    },
    selectedStoreCouponCard: {
      backgroundColor: '#fef3c7',
      borderRadius: 6,
      padding: 5,
      marginBottom: 3,
    },
    selectedStoreCouponName: {
      fontSize: 11,
      fontWeight: 'bold',
      color: '#92400e',
    },
    selectedStoreCouponDesc: {
      fontSize: 10,
      color: '#92400e',
    },
    selectedStoreNoCoupon: {
      fontSize: 10,
      color: '#64748b',
      textAlign: 'center',
      marginTop: 4,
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