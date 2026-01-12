// components/StoreCard.tsx
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Card from './ui/Card';
import type { StoreWithDistance } from '@/types';

interface StoreCardProps {
  store: StoreWithDistance;
  onPress?: () => void;
  onFavoritePress?: () => void;
  isFavorite?: boolean;
  showDistance?: boolean;
}

export default function StoreCard({
  store,
  onPress,
  onFavoritePress,
  isFavorite = false,
  showDistance = true,
}: StoreCardProps) {
  return (
    <Card onPress={onPress} style={styles.card}>
      <View style={styles.content}>
        {/* 店舗画像・アイコン */}
        <View style={styles.imageContainer}>
          <Text style={styles.storeImage}>
            {store.image || '🏪'}
          </Text>
        </View>

        {/* 店舗情報 */}
        <View style={styles.info}>
          <View style={styles.header}>
            <Text style={styles.name} numberOfLines={1}>
              {store.name}
            </Text>
            {onFavoritePress && (
              <TouchableOpacity
                style={styles.favoriteButton}
                onPress={(e) => {
                  e.stopPropagation();
                  onFavoritePress();
                }}
              >
                <Text style={styles.favoriteIcon}>
                  {isFavorite ? '❤️' : '♡'}
                </Text>
              </TouchableOpacity>
            )}
          </View>

          <Text style={styles.category}>{store.category}</Text>

          {showDistance && store.distance !== undefined && (
            <View style={styles.distanceContainer}>
              <Text style={styles.distanceIcon}>📍</Text>
              <Text style={styles.distance}>
                {store.distance.toFixed(1)}km
              </Text>
            </View>
          )}

          <Text style={styles.location} numberOfLines={1}>
            {store.location}
          </Text>

          {/* クーポン情報 */}
          {store.activeCoupons !== undefined && store.activeCoupons > 0 && (
            <View style={styles.couponBadge}>
              <Text style={styles.couponBadgeText}>
                🎫 {store.activeCoupons}件のクーポン
              </Text>
            </View>
          )}
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: 16,
    padding: 0,
  },
  content: {
    flexDirection: 'row',
    padding: 12,
  },
  imageContainer: {
    width: 80,
    height: 80,
    backgroundColor: '#f1f5f9',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  storeImage: {
    fontSize: 40,
  },
  info: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  name: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a202c',
    flex: 1,
  },
  favoriteButton: {
    padding: 4,
  },
  favoriteIcon: {
    fontSize: 20,
  },
  category: {
    fontSize: 13,
    color: '#667eea',
    fontWeight: '600',
    marginBottom: 6,
  },
  distanceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  distanceIcon: {
    fontSize: 14,
    marginRight: 4,
  },
  distance: {
    fontSize: 13,
    color: '#64748b',
    fontWeight: '600',
  },
  location: {
    fontSize: 12,
    color: '#94a3b8',
    marginBottom: 8,
  },
  couponBadge: {
    backgroundColor: '#fef3c7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  couponBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#92400e',
  },
});