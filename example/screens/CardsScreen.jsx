import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { DemoScreen } from './DemoScreen';
import { useColors } from '../theme';

const CARDS = Array.from({ length: 4 }).map((_, i) => ({
  id: i,
  title: `Card Title ${i + 1}`,
  body: 'A card with an image and some text content, perfect for articles, products, or media.',
  image: `https://picsum.photos/400/200?random=${i + 40}`,
}));

export default function CardsScreen() {
  const { card: surface, text, muted, border } = useColors();

  return (
    <DemoScreen>
      <View style={styles.container}>
        {CARDS.map(card => (
          <View
            key={card.id}
            style={[styles.card, { backgroundColor: surface, borderColor: border }]}>
            <Image source={{ uri: card.image }} style={styles.image} />
            <View style={styles.content}>
              <Text style={[styles.title, { color: text }]}>{card.title}</Text>
              <Text style={[styles.body, { color: muted }]}>{card.body}</Text>
            </View>
          </View>
        ))}
      </View>
    </DemoScreen>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16 },
  card: {
    borderRadius: 12,
    marginBottom: 16,
    overflow: 'hidden',
    borderWidth: 1,
  },
  image: { width: '100%', height: 180 },
  content: { padding: 16 },
  title: { fontSize: 18, fontWeight: 'bold', marginBottom: 8 },
  body: { fontSize: 14, lineHeight: 20 },
});
