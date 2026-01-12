import { View, Text, StyleSheet } from 'react-native';
import type { Store } from '@/types/store';

interface MapMarkerProps {
  store: Store;
}

export function MapMarker({ store }: MapMarkerProps) {
  return (
    <View style={styles.marker}>
      <View style={styles.markerInner}>
        <Text style={styles.markerText}>{store.name.slice(0, 2)}</Text>
      </View>
      <View style={styles.markerArrow} />
    </View>
  );
}

const styles = StyleSheet.create({
  marker: {
    alignItems: 'center',
  },
  markerInner: {
    backgroundColor: '#007AFF',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  markerText: {
    color: '#fff',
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
    borderTopColor: '#007AFF',
    marginTop: -3,
  },
});
