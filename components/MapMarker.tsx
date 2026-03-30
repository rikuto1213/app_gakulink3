import { Image, Text, View, StyleSheet } from 'react-native';
import type { Store } from '@/types';

interface MapMarkerProps {
  store: Store;
  selected?: boolean;
}

export function MapMarker({ store, selected = false }: MapMarkerProps) {
  const hasValidImage = typeof store.image === 'string' && store.image.indexOf('http') === 0;

  return (
    <View style={styles.marker}>
      <View style={styles.categoryBadge}>
        <Text style={styles.categoryText} numberOfLines={1}>
          {store.category}
        </Text>
      </View>

      <View style={[styles.markerInner, selected && styles.markerInnerSelected]}>
        {hasValidImage ? (
          <Image source={{ uri: store.image! }} style={styles.storeImage} resizeMode="cover" />
        ) : (
          <Text style={styles.markerText}>{store.name.slice(0, 2)}</Text>
        )}
      </View>
      <View style={[styles.markerArrow, selected && styles.markerArrowSelected]} />
    </View>
  );
}

const styles = StyleSheet.create({
  marker: {
    alignItems: 'center',
  },
  categoryBadge: {
    maxWidth: 110,
    backgroundColor: '#14532d',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: '#dcfce7',
  },
  categoryText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '700',
  },
  markerInner: {
    backgroundColor: '#ffffff',
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#ffffff',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  markerInnerSelected: {
    transform: [{ scale: 1.08 }],
    borderColor: '#16a34a',
  },
  storeImage: {
    width: '100%',
    height: '100%',
  },
  markerText: {
    color: '#14532d',
    fontSize: 14,
    fontWeight: 'bold',
  },
  markerArrow: {
    width: 0,
    height: 0,
    backgroundColor: 'transparent',
    borderStyle: 'solid',
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 10,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: '#ffffff',
    marginTop: -3,
  },
  markerArrowSelected: {
    borderTopColor: '#16a34a',
  },
});
