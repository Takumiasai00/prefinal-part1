import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

const colors = ['#ef5350', '#66bb6a', '#ffa726', '#ab47bc', '#42a5f5', '#ec407a', '#26c6da', '#8d6e63'];

export default function Card({ value, revealed, onPress }) {
  const color = colors[(value - 1) % colors.length];
  return (
    <TouchableOpacity style={[styles.card, revealed ? styles.revealed : styles.hidden]} onPress={onPress} activeOpacity={0.8}>
      {revealed ? <Text style={[styles.value, { color }]}>{value}</Text> : <View style={styles.back} />}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: { width: 70, height: 90, margin: 8, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' },
  hidden: { backgroundColor: '#fff' },
  revealed: { backgroundColor: '#fff' },
  back: { width: 42, height: 6, backgroundColor: '#eee', borderRadius: 3 },
  value: { fontSize: 28, fontWeight: '700' }
});
