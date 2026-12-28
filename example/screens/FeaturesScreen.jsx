import React, { useState } from 'react';
import {
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useColorScheme,
} from 'react-native';
import { Skeleton, SkeletonProvider, Skelo } from 'react-native-skelo';

const PRODUCTS = Array.from({ length: 4 }).map((_, i) => ({
  id: String(i),
  user: { name: `Seller ${i + 1}` },
}));

// Registered below, so Skelo draws a circle instead of inspecting it.
function Badge({ size }) {
  return (
    <View style={[styles.badge, { width: size, height: size }]}>
      <Text>★</Text>
    </View>
  );
}

Skelo.register({
  name: 'Badge',
  component: Badge,
  strategy: ({ size }, { config, primitives: { Circle } }) => (
    <Circle {...config} size={size} />
  ),
});

// Reads a nested field: needs `placeholderItem` while `data` is empty.
const Product = ({ item, color }) => (
  <View style={styles.product}>
    <View style={styles.photo} />
    <Text style={[styles.name, { color }]}>{item.user.name}</Text>
  </View>
);

const Chart = () => (
  <View style={styles.chart}>
    {[40, 90, 60, 110].map(height => (
      <View key={height} style={[styles.bar, { height }]} />
    ))}
  </View>
);

export default function FeaturesScreen() {
  const [loading, setLoading] = useState(true);
  const dark = useColorScheme() === 'dark';
  const color = dark ? '#fff' : '#111';
  const data = loading ? [] : PRODUCTS;
  const placeholder = { user: { name: 'Jane Doe' } };

  return (
    <SkeletonProvider colorScheme="auto">
      <ScrollView
        style={{ backgroundColor: dark ? '#111820' : '#fff' }}
        contentContainerStyle={styles.screen}
      >
        <TouchableOpacity
          testID="toggle"
          style={styles.button}
          onPress={() => setLoading(value => !value)}
        >
          <Text style={styles.buttonText}>
            {loading ? 'Show content' : 'Show skeleton'}
          </Text>
        </TouchableOpacity>

        <Skeleton loading={loading}>
          <View style={styles.header}>
            <Badge size={48} />
            <Skeleton.Ignore>
              <Text style={[styles.title, { color }]}>Marketplace</Text>
            </Skeleton.Ignore>
          </View>
        </Skeleton>

        <Skeleton loading={loading} count={4} placeholderItem={placeholder}>
          <FlatList
            horizontal
            data={data}
            renderItem={({ item }) => <Product item={item} color={color} />}
          />
        </Skeleton>

        <Skeleton loading={loading} count={4} placeholderItem={placeholder}>
          <FlatList
            numColumns={2}
            scrollEnabled={false}
            data={data}
            columnWrapperStyle={styles.columns}
            renderItem={({ item }) => <Product item={item} color={color} />}
          />
        </Skeleton>

        <Skeleton loading={loading}>
          <Skeleton.Custom
            fallback={({ config, primitives: { Box } }) => (
              <Box {...config} width="100%" height={120} borderRadius={16} />
            )}
          >
            <Chart />
          </Skeleton.Custom>
        </Skeleton>
      </ScrollView>
    </SkeletonProvider>
  );
}

const styles = StyleSheet.create({
  screen: { padding: 16, gap: 16 },
  button: {
    alignSelf: 'flex-start',
    backgroundColor: '#5FC9F8',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  buttonText: { color: '#fff', fontWeight: '600' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  badge: {
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFD86B',
  },
  title: { fontSize: 20, fontWeight: 'bold' },
  columns: { justifyContent: 'space-between' },
  product: { width: 150, marginRight: 12, marginBottom: 12 },
  photo: {
    width: 150,
    height: 80,
    borderRadius: 8,
    backgroundColor: '#5FC9F8',
  },
  name: { fontSize: 14, marginTop: 8 },
  chart: {
    height: 120,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
  },
  bar: { width: 40, borderRadius: 6, backgroundColor: '#5FC9F8' },
});
