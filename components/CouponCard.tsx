import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from './ui/Card';
import type { Coupon } from '@/types/coupon';

interface CouponCardProps {
  coupon: Coupon;
  isStore?: boolean;
}

export function CouponCard({ coupon, isStore = false }: CouponCardProps) {
  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>{coupon.title}</Text>
        {!isStore && (
          <TouchableOpacity>
            <Ionicons name="heart-outline" size={24} color="#FF3B30" />
          </TouchableOpacity>
        )}
      </View>
      
      <Text style={styles.description}>{coupon.description}</Text>
      
      <View style={styles.footer}>
        <View style={styles.discountBadge}>
          <Text style={styles.discountText}>{coupon.discount}</Text>
        </View>
        <Text style={styles.validUntil}>
          有効期限: {new Date(coupon.validUntil).toLocaleDateString('ja-JP')}
        </Text>
      </View>

      {isStore && (
        <View style={styles.stats}>
          <Text style={styles.statText}>利用数: {coupon.usedCount || 0}</Text>
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: 15,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    flex: 1,
  },
  description: {
    fontSize: 14,
    color: '#666',
    marginBottom: 15,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  discountBadge: {
    backgroundColor: '#FF3B30',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  discountText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  validUntil: {
    fontSize: 12,
    color: '#999',
  },
  stats: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  statText: {
    fontSize: 14,
    color: '#666',
  },
});
