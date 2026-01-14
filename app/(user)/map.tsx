// app/(user)/map.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Dimensions,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
// import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import * as Location from 'expo-location';
import { useStoreStore } from '@/store/storeStore';
import type { StoreWithDistance } from '@/types';

// 一時的なプレースホルダー - 開発ビルドが必要
const MapPlaceholder = () => (
  <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 }}>
    <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 10 }}>
      🗺️ マップ機能
    </Text>
    <Text style={{ textAlign: 'center', color: '#666' }}>
      マップ機能を使用するには開発ビルドが必要です。{'\n'}
      EAS Buildでビルドしてください。
    </Text>
  </View>
);

const { width, height } = Dimensions.get('window');

// 初期位置(渋谷駅周辺)
const INITIAL_REGION = {
  latitude: 35.6595,
  longitude: 139.7004,
  latitudeDelta: 0.01,
  longitudeDelta: 0.01,
};

export default function MapScreen() {
  const [selectedStore, setSelectedStore] = useState<StoreWithDistance | null>(null);
  const [showStudentOnly, setShowStudentOnly] = useState(false);
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  
  // storeStoreから店舗データを取得
  const { stores, isLoading, fetchStores } = useStoreStore();

  useEffect(() => {
    // 位置情報とストアデータを取得
    initializeMap();
  }, []);

  const initializeMap = async () => {
    try {
      // 位置情報の取得
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('権限エラー', '位置情報の権限が必要です');
        // 権限がなくても店舗は表示
        await fetchStores();
        return;
      }

      const currentLocation = await Location.getCurrentPositionAsync({});
      setLocation(currentLocation);

      // 位置情報付きで店舗を取得
      await fetchStores({
        latitude: currentLocation.coords.latitude,
        longitude: currentLocation.coords.longitude,
        radiusKm: 5,
      });
    } catch (error) {
      console.error('マップ初期化エラー:', error);
      // エラーでも店舗は表示
      await fetchStores();
    }
  };

  const filteredStores = stores.filter(store => 
    !showStudentOnly || store.hasStudentDiscount
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* 地図プレースホルダー */}
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#667eea" />
          <Text style={styles.loadingText}>店舗を読み込み中...</Text>
        </View>
      ) : (
        <MapPlaceholder />
      )}
      {/* 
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
              latitude: store.lat || INITIAL_REGION.latitude,
              longitude: store.lng || INITIAL_REGION.longitude,
            }}
            onPress={() => setSelectedStore(store)}
          >
            <View style={styles.markerContainer}>
              <View style={[
                styles.marker,
                store.hasStudentDiscount && styles.markerStudent
              ]}>
                <Text style={styles.markerText}>
                  {store.hasStudentDiscount ? '🎓' : '🏪'}
                </Text>
              </View>
              {store.hasStudentDiscount && store.activeCoupons && (
                <View style={styles.markerBadge}>
                  <Text style={styles.markerBadgeText}>{store.activeCoupons}</Text>
                </View>
              )}
            </View>
          </Marker>
        ))}
      </MapView>
      */}

      {/* ヘッダー */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>📍 地図</Text>
          <Text style={styles.headerSubtitle}>
            {filteredStores.length}件の店舗
          </Text>
        </View>
      </View>

      {/* 学割フィルター */}
      <View style={styles.filterButton}>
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
                {selectedStore.hasStudentDiscount && (
                  <View style={styles.studentTag}>
                    <Text style={styles.studentTagText}>🎓 学割</Text>
                  </View>
                )}
              </View>
              <Text style={styles.cardCategory}>{selectedStore.category}</Text>
            </View>

            {selectedStore.activeCoupons && selectedStore.activeCoupons > 0 && (
              <View style={styles.cardCoupons}>
                <View style={styles.couponBadge}>
                  <Text style={styles.couponBadgeText}>
                    🎫 {selectedStore.activeCoupons}件のクーポン
                  </Text>
                </View>
              </View>
            )}

            <View style={styles.cardActions}>
              <TouchableOpacity style={styles.directionButton}>
                <Text style={styles.directionButtonText}>🧭 ルート案内</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.detailButton}>
                <Text style={styles.detailButtonText}>詳細を見る</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}

      {/* 凡例 */}
      <View style={styles.legend}>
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
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    width: width,
    height: height,
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1a202c',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#64748b',
    fontWeight: '600',
  },
  filterButton: {
    position: 'absolute',
    top: 140,
    right: 20,
  },
  studentFilterButton: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 2,
    borderColor: '#e2e8f0',
  },
  studentFilterButtonActive: {
    backgroundColor: '#667eea',
    borderColor: '#667eea',
  },
  studentFilterButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#475569',
  },
  studentFilterButtonTextActive: {
    color: '#ffffff',
  },
  markerContainer: {
    alignItems: 'center',
  },
  marker: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 8,
    borderWidth: 3,
    borderColor: '#667eea',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  markerStudent: {
    borderColor: '#fbbf24',
    backgroundColor: '#fef3c7',
  },
  markerText: {
    fontSize: 20,
  },
  markerBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#ef4444',
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#ffffff',
  },
  markerBadgeText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  storeInfoCard: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    backgroundColor: '#ffffff',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
  closeButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    zIndex: 1,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#f1f5f9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 16,
    color: '#64748b',
    fontWeight: 'bold',
  },
  cardContent: {
    padding: 16,
  },
  cardHeader: {
    marginBottom: 12,
  },
  cardTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
    flexWrap: 'wrap',
    gap: 8,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1a202c',
  },
  studentTag: {
    backgroundColor: '#fef3c7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  studentTagText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#92400e',
  },
  cardCategory: {
    fontSize: 14,
    color: '#667eea',
    fontWeight: '600',
  },
  cardCoupons: {
    marginBottom: 16,
  },
  couponBadge: {
    backgroundColor: '#fef3c7',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  couponBadgeText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#92400e',
  },
  cardActions: {
    flexDirection: 'row',
    gap: 8,
  },
  directionButton: {
    flex: 1,
    backgroundColor: '#667eea',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  directionButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  detailButton: {
    flex: 1,
    backgroundColor: '#f1f5f9',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  detailButtonText: {
    color: '#475569',
    fontSize: 14,
    fontWeight: 'bold',
  },
  legend: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 12,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  legendMarker: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 4,
    borderWidth: 2,
    borderColor: '#667eea',
    marginRight: 8,
  },
  legendMarkerStudent: {
    borderColor: '#fbbf24',
    backgroundColor: '#fef3c7',
  },
  legendIcon: {
    fontSize: 12,
  },
  legendText: {
    fontSize: 12,
    color: '#475569',
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#64748b',
  },
});