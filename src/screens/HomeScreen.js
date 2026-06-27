// src/screens/HomeScreen.js
import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TextInput,
  StatusBar,
} from 'react-native';
import { getPokemonList } from '../utils/api';
import PokemonCard from '../components/PokemonCard';
import LoadingPokeball from '../components/LoadingPokeball';

const HEADER_MAX_HEIGHT = 150;
const HEADER_MIN_HEIGHT = 80;
const SCROLL_DISTANCE = HEADER_MAX_HEIGHT - HEADER_MIN_HEIGHT;

export default function HomeScreen({ navigation }) {
  const [pokemons, setPokemons] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const scrollY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    loadPokemons();
  }, []);

  const loadPokemons = async () => {
    try {
      setLoading(true);
      const data = await getPokemonList(2000, 0);
      setPokemons(data);
      setFiltered(data);
    } catch (error) {
      console.log('Erro ao buscar pokémons', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (text) => {
    setSearch(text);
    if (!text) {
      setFiltered(pokemons);
    } else {
      setFiltered(pokemons.filter((p) => p.name.toLowerCase().includes(text.toLowerCase())));
    }
  };

  // Animação: o header diminui de tamanho conforme o usuário rola a lista
  const headerHeight = scrollY.interpolate({
    inputRange: [0, SCROLL_DISTANCE],
    outputRange: [HEADER_MAX_HEIGHT, HEADER_MIN_HEIGHT],
    extrapolate: 'clamp',
  });

  const titleScale = scrollY.interpolate({
    inputRange: [0, SCROLL_DISTANCE],
    outputRange: [1, 0.75],
    extrapolate: 'clamp',
  });

  const subtitleOpacity = scrollY.interpolate({
    inputRange: [0, SCROLL_DISTANCE / 1.5],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#E3350D" />
      <Animated.View style={[styles.header, { height: headerHeight }]}>
        <Animated.Text style={[styles.title, { transform: [{ scale: titleScale }] }]}>
          Pokédex
        </Animated.Text>
        <Animated.Text style={[styles.subtitle, { opacity: subtitleOpacity }]}>
          Quem é esse Pokémon?
        </Animated.Text>
        <TextInput
          style={styles.search}
          placeholder="Buscar pokémon..."
          placeholderTextColor="#ffe5e0"
          value={search}
          onChangeText={handleSearch}
        />
      </Animated.View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <LoadingPokeball size={70} />
          <Text style={styles.loadingText}>Carregando pokémons...</Text>
        </View>
      ) : (
        <Animated.FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          numColumns={2}
          contentContainerStyle={styles.list}
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { y: scrollY } } }],
            { useNativeDriver: false }
          )}
          scrollEventThrottle={16}
          renderItem={({ item }) => (
            <PokemonCard
              pokemon={item}
              onPress={() => navigation.navigate('Details', { pokemon: item })}
            />
          )}
          ListEmptyComponent={<Text style={styles.empty}>Nenhum pokémon encontrado.</Text>}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F2F2F7' },
  header: {
    backgroundColor: '#E3350D',
    paddingTop: 40,
    paddingHorizontal: 20,
    justifyContent: 'center',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  title: { color: '#fff', fontSize: 32, fontWeight: '800' },
  subtitle: { color: '#ffe5e0', fontSize: 14, marginTop: 2 },
  search: {
    marginTop: 10,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 8,
    color: '#fff',
  },
  list: { padding: 8 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 10, color: '#888', fontSize: 14 },
  empty: { textAlign: 'center', marginTop: 40, color: '#999' },
});
