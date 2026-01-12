// components/CouponCard.tsx
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Card from './ui/Card';
import type { CouponWithStore } from '@/types';

interface CouponCardProps {
  coupon: CouponWithStore;
  onPress?: () => void;
  onUse?: () => void;
  isUsed?: boolean;
}

export default function CouponCard({
  coupon,
  onPress,
  onUse,
  isUsed = false,
}: CouponCardProps) {
  return (
    <Card
      style={[styles.card, isUsed && styles.usedCard]}
      onPress={onPress}
    >
      {isUsed && (
        <View style={styles.usedBadge}>
          <Text style={styles.usedBadgeText}>使用済み</Text>
        </View>
      )}

      {/* 店舗情報 */}
      {coupon.store && (
        <View style={styles.storeInfo}>
          <Text style={styles.storeName}>{coupon.store.name}</Text>
          <Text style={styles.storeCategory}>{coupon.store.category}</Text>
        </View>
      )}

      {/* クーポン情報 */}
      <View style={styles.couponContent}>
        <View style={styles.discountBadge}>
          <Text style={styles.discountIcon}>🎫</Text>
          <Text style={styles.discountText}>{coupon.title}</Text>
        </View>

        {coupon.description && (
          <Text style={styles.description}>{coupon.description}</Text>
        )}

        {/* 詳細情報 */}
        <View style={styles.details}>
          {coupon.validUntil && (
            <View style={styles.detailItem}>
              <Text style={styles.detailIcon}>📅</Text>
              <Text style={styles.detailText}>
                {new Date(coupon.validUntil).toLocaleDateString()}まで
              </Text>
            </View>
          )}
          <View style={styles.detailItem}>
            <Text style={styles.detailIcon}>🔁</Text>
            <Text style={styles.detailText}>
              1人{coupon.maxUsesPerUser}回まで
            </Text>
          </View>
        </View>
      </View>

      {/* アクションボタン */}
      {!isUsed && onUse && (
        <TouchableOpacity
          style={styles.useButton}
          onPress={(e) => {
            e.stopPropagation();
            onUse();
          }}
        >
          <Text style={styles.useButtonText}>🎫 このクーポンを使う</Text>
        </TouchableOpacity>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: 16,
    overflow: 'visible',
  },
  usedCard: {
    opacity: 0.6,
  },
  usedBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: '#94a3b8',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    zIndex: 1,
  },
  usedBadgeText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  storeInfo: {
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  storeName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1a202c',
    marginBottom: 4,
  },
  storeCategory: {
    fontSize: 13,
    color: '#667eea',
    fontWeight: '600',
  },
  couponContent: {
    marginBottom: 12,
  },
  discountBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fef3c7',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    alignSelf: 'flex-start',
    marginBottom: 12,
  },
  discountIcon: {
    fontSize: 20,
    marginRight: 6,
  },
  discountText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#92400e',
  },
  description: {
    fontSize: 14,
    color: '#64748b',
    lineHeight: 20,
    marginBottom: 12,
  },
  details: {
    gap: 6,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailIcon: {
    fontSize: 14,
    marginRight: 6,
  },
  detailText: {
    fontSize: 13,
    color: '#475569',
  },
  useButton: {
    backgroundColor: '#fbbf24',
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 10,
    marginTop: 12,
  },
  useButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});