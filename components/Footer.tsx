import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function Footer({ text }: { text?: string }) {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>{text ?? 'お得なクーポンで賢く節約!'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#e6eef4',
    backgroundColor: '#ffffff',
    alignItems: 'center',
  },
  text: {
    fontSize: 13,
    color: '#64748b',
  },
});
