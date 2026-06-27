// src/components/PokemonCard.js
import React, { useRef } from 'react';
import { TouchableWithoutFeedback, Animated, Text, Image, StyleSheet } from 'react-native';
import { capitalize } from '../utils/pokemonTypeColors';

export default function PokemonCard({ pokemon, onPress }) {
  const scale = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scale, { toValue: 0.95, useNativeDriver: true }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scale, { toValue: 1, friction: 4, useNativeDriver: true }).start();
  };

  return (
    <TouchableWithoutFeedback
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
    >
      <Animated.View style={[styles.card, { transform: [{ scale }] }]}>
        <Text style={styles.id}>#{String(pokemon.id).padStart(3, '0')}</Text>
        <Image source={{ uri: pokemon.image }} style={styles.image} resizeMode="contain" />
        <Text style={styles.name}>{capitalize(pokemon.name)}</Text>
      </Animated.View>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 16,
    margin: 8,
    padding: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  id: { alignSelf: 'flex-end', color: '#999', fontSize: 12, fontWeight: '600' },
  image: { width: 80, height: 80 },
  name: { marginTop: 4, fontSize: 14, fontWeight: '700', color: '#333' },
});
