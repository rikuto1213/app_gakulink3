import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from './ui/Card';
import type { Store } from '@/types/store';

interface StoreCardProps {
  store: Store;
  onPress?: () => void;
}

export function StoreCard({ store, onPress }: StoreCardProps) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
      <Card style={styles.card}>
        {store.imageUrl && (
          <Image source={{ uri: store.imageUrl }} style={styles.image} />
        )}
        
        <View style={styles.content}>
          <View style={styles.header}>
            <Text style={styles.name}>{store.name}</Text>
            <TouchableOpacity>
              <Ionicons 
                name={store.isFavorite ? 'heart' : 'heart-outline'} 
                size={24} 
                color="#FF3B30" 
              />
            </TouchableOpacity>
          </View>
          
          <View style={styles.row}>
            <Ionicons name="location-outline" size={16} color="#666" />
            <Text style={styles.address}>{store.address}</Text>
          </View>
          
          {store.distance && (
            <View style={styles.row}>
              <Ionicons name="walk-outline" size={16} color="#666" />
              <Text style={styles.distance}>{store.distance}m</Text>
            </View>
          )}
          
          {store.activeCoupons > 0 && (
            <View style={styles.couponBadge}>
              <Text style={styles.couponText}>
                {store.activeCoupons}個のクーポン利用可能
              </Text>
            </View>
          )}
        </View>
      </Card>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: 15,
    padding: 0,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: 150,
    backgroundColor: '#f0f0f0',
  },
  content: {
    padding: 15,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  name: {
    fontSize: 18,
    fontWeight: 'bold',
    flex: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  address: {
    fontSize: 14,
    color: '#666',
    marginLeft: 5,
  },
  distance: {
    fontSize: 14,
    color: '#666',
    marginLeft: 5,
  },
  couponBadge: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
    marginTop: 10,
    alignSelf: 'flex-start',
  },
  couponText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
});
