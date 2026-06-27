// src/screens/DetailsScreen.js
import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Animated,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getPokemonDetails } from '../utils/api';
import { getTypeColor, capitalize } from '../utils/pokemonTypeColors';
import { db } from '../config/firebaseConfig';
import {
  collection,
  query,
  where,
  getDocs,
  addDoc,
  deleteDoc,
  doc,
  serverTimestamp,
} from 'firebase/firestore';

export default function DetailsScreen({ route }) {
  const { pokemon } = route.params;
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);
  const [favDocId, setFavDocId] = useState(null);
  const [savingFav, setSavingFav] = useState(false);

  const imageScale = useRef(new Animated.Value(0)).current;
  const heartScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    loadDetails();
    checkFavorite();
  }, []);

  const loadDetails = async () => {
    try {
      const data = await getPokemonDetails(pokemon.url);
      setDetails(data);
      // Animação: a imagem "nasce" com efeito de mola ao carregar
      Animated.spring(imageScale, {
        toValue: 1,
        friction: 4,
        tension: 60,
        useNativeDriver: true,
      }).start();
    } catch (e) {
      console.log('Erro ao carregar detalhes', e);
    } finally {
      setLoading(false);
    }
  };

  // READ: verifica se este pokémon já está salvo como favorito no Firestore
  const checkFavorite = async () => {
    try {
      const q = query(collection(db, 'favoritos'), where('pokemonId', '==', pokemon.id));
      const snapshot = await getDocs(q);
      if (!snapshot.empty) {
        setIsFavorite(true);
        setFavDocId(snapshot.docs[0].id);
      }
    } catch (e) {
      console.log('Erro ao verificar favorito', e);
    }
  };

  const animateHeart = () => {
    Animated.sequence([
      Animated.spring(heartScale, { toValue: 1.4, useNativeDriver: true }),
      Animated.spring(heartScale, { toValue: 1, useNativeDriver: true }),
    ]).start();
  };

  // CREATE / DELETE: adiciona ou remove o pokémon da coleção "favoritos"
  const toggleFavorite = async () => {
    animateHeart();
    setSavingFav(true);
    try {
      if (isFavorite && favDocId) {
        await deleteDoc(doc(db, 'favoritos', favDocId));
        setIsFavorite(false);
        setFavDocId(null);
      } else {
        const docRef = await addDoc(collection(db, 'favoritos'), {
          pokemonId: pokemon.id,
          name: pokemon.name,
          image: pokemon.image,
          types: details ? details.types.map((t) => t.type.name) : [],
          apelido: '',
          createdAt: serverTimestamp(),
        });
        setIsFavorite(true);
        setFavDocId(docRef.id);
      }
    } catch (e) {
      console.log('Erro ao favoritar', e);
    } finally {
      setSavingFav(false);
    }
  };

  if (loading || !details) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#E3350D" />
      </View>
    );
  }

  const mainColor = getTypeColor(details.types[0].type.name);

  return (
    <ScrollView style={[styles.container, { backgroundColor: mainColor }]}>
      <View style={styles.headerArea}>
        <Text style={styles.id}>#{String(pokemon.id).padStart(3, '0')}</Text>
        <Text style={styles.name}>{capitalize(pokemon.name)}</Text>
        <View style={styles.typesRow}>
          {details.types.map((t) => (
            <View key={t.type.name} style={styles.typeBadge}>
              <Text style={styles.typeText}>{capitalize(t.type.name)}</Text>
            </View>
          ))}
        </View>
      </View>

      <Animated.Image
        source={{ uri: pokemon.image }}
        style={[styles.image, { transform: [{ scale: imageScale }] }]}
        resizeMode="contain"
      />

      <View style={styles.card}>
        <TouchableOpacity style={styles.favButton} onPress={toggleFavorite} disabled={savingFav}>
          <Animated.View style={{ transform: [{ scale: heartScale }] }}>
            <Ionicons name={isFavorite ? 'heart' : 'heart-outline'} size={24} color="#E3350D" />
          </Animated.View>
          <Text style={styles.favText}>
            {isFavorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
          </Text>
        </TouchableOpacity>

        <View style={styles.infoRow}>
          <View style={styles.infoBox}>
            <Text style={styles.infoLabel}>Altura</Text>
            <Text style={styles.infoValue}>{details.height / 10} m</Text>
          </View>
          <View style={styles.infoBox}>
            <Text style={styles.infoLabel}>Peso</Text>
            <Text style={styles.infoValue}>{details.weight / 10} kg</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Habilidades</Text>
        <View style={styles.typesRow}>
          {details.abilities.map((a) => (
            <View key={a.ability.name} style={styles.abilityBadge}>
              <Text style={styles.abilityText}>
                {capitalize(a.ability.name.replace('-', ' '))}
              </Text>
            </View>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Estatísticas Base</Text>
        {details.stats.map((s) => (
          <View key={s.stat.name} style={styles.statRow}>
            <Text style={styles.statLabel}>{capitalize(s.stat.name.replace('-', ' '))}</Text>
            <View style={styles.statBarBackground}>
              <View
                style={[
                  styles.statBarFill,
                  { width: `${Math.min(s.base_stat / 1.5, 100)}%`, backgroundColor: mainColor },
                ]}
              />
            </View>
            <Text style={styles.statValue}>{s.base_stat}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  headerArea: { paddingTop: 60, paddingHorizontal: 24, paddingBottom: 70 },
  id: { color: 'rgba(255,255,255,0.8)', fontSize: 14, fontWeight: '700' },
  name: { color: '#fff', fontSize: 30, fontWeight: '800' },
  typesRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 },
  typeBadge: {
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 4,
    marginRight: 8,
    marginTop: 4,
  },
  typeText: { color: '#fff', fontWeight: '700', fontSize: 12 },
  image: { width: 200, height: 200, alignSelf: 'center', marginTop: -110, marginBottom: -20 },
  card: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: 24,
    minHeight: 420,
  },
  favButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    backgroundColor: '#fdecea',
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 18,
    marginBottom: 20,
  },
  favText: { marginLeft: 8, color: '#E3350D', fontWeight: '700' },
  infoRow: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 20 },
  infoBox: { alignItems: 'center' },
  infoLabel: { color: '#999', fontSize: 12 },
  infoValue: { fontSize: 18, fontWeight: '700', color: '#333', marginTop: 2 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#333', marginTop: 10, marginBottom: 8 },
  abilityBadge: {
    backgroundColor: '#eee',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 4,
    marginRight: 8,
    marginTop: 4,
  },
  abilityText: { color: '#555', fontSize: 12, fontWeight: '600' },
  statRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  statLabel: { width: 90, fontSize: 12, color: '#666' },
  statBarBackground: {
    flex: 1,
    height: 8,
    backgroundColor: '#eee',
    borderRadius: 4,
    overflow: 'hidden',
    marginHorizontal: 8,
  },
  statBarFill: { height: 8, borderRadius: 4 },
  statValue: { width: 30, fontSize: 12, color: '#333', textAlign: 'right' },
});
