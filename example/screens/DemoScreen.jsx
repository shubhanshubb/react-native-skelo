import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { Skeleton } from 'react-native-skelo';
import { useColors } from '../theme';

// Shared demo shell: a Reload button + a 3s fake load, with the content wrapped
// in <Skeleton>. Each screen just passes its UI as children.
export function DemoScreen({ children }) {
  const [loading, setLoading] = useState(true);
  const { background, border } = useColors();

  useEffect(() => {
    if (!loading) return;
    const timer = setTimeout(() => setLoading(false), 3000);
    return () => clearTimeout(timer);
  }, [loading]);

  return (
    <View style={[styles.container, { backgroundColor: background }]}>
      <View style={[styles.bar, { borderBottomColor: border }]}>
        <TouchableOpacity style={styles.button} onPress={() => setLoading(true)}>
          <Text style={styles.buttonText}>{loading ? 'Loading…' : 'Reload'}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView>
        <Skeleton loading={loading}>{children}</Skeleton>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  bar: {
    padding: 12,
    borderBottomWidth: 1,
    alignItems: 'flex-start',
  },
  button: {
    backgroundColor: '#6C5CE7',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  buttonText: { color: '#fff', fontWeight: '600' },
});
