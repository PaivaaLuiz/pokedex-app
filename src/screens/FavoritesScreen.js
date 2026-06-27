// src/screens/FavoritesScreen.js
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Image,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { db } from '../config/firebaseConfig';
import {
  collection,
  onSnapshot,
  doc,
  updateDoc,
  deleteDoc,
  orderBy,
  query,
} from 'firebase/firestore';
import { capitalize, getTypeColor } from '../utils/pokemonTypeColors';

export default function FavoritesScreen() {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [nickname, setNickname] = useState('');

  // READ: escuta em tempo real a coleção "favoritos" do Firestore
  useEffect(() => {
    const q = query(collection(db, 'favoritos'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const data = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        setFavorites(data);
        setLoading(false);
      },
      (error) => {
        console.log('Erro ao escutar favoritos', error);
        setLoading(false);
      }
    );
    return () => unsubscribe();
  }, []);

  const openEdit = (item) => {
    setEditing(item);
    setNickname(item.apelido || '');
  };

  // UPDATE: salva o apelido editado pelo usuário
  const saveNickname = async () => {
    if (!editing) return;
    try {
      await updateDoc(doc(db, 'favoritos', editing.id), { apelido: nickname });
      setEditing(null);
    } catch (e) {
      Alert.alert('Erro', 'Não foi possível salvar o apelido.');
    }
  };

  // DELETE: remove o documento da coleção "favoritos"
  const removeFavorite = (item) => {
    Alert.alert('Remover favorito', `Remover ${capitalize(item.name)} dos favoritos?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Remover',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteDoc(doc(db, 'favoritos', item.id));
          } catch (e) {
            Alert.alert('Erro', 'Não foi possível remover.');
          }
        },
      },
    ]);
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <Text>Carregando favoritos...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Meus Favoritos</Text>
      <FlatList
        data={favorites}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={styles.empty}>Você ainda não favoritou nenhum pokémon.</Text>
        }
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Image source={{ uri: item.image }} style={styles.image} />
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{item.apelido ? item.apelido : capitalize(item.name)}</Text>
              {item.apelido ? (
                <Text style={styles.realName}>{capitalize(item.name)}</Text>
              ) : null}
              <View style={styles.typesRow}>
                {(item.types || []).map((t) => (
                  <View key={t} style={[styles.typeBadge, { backgroundColor: getTypeColor(t) }]}>
                    <Text style={styles.typeText}>{capitalize(t)}</Text>
                  </View>
                ))}
              </View>
            </View>
            <TouchableOpacity style={styles.iconButton} onPress={() => openEdit(item)}>
              <Ionicons name="pencil" size={20} color="#555" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconButton} onPress={() => removeFavorite(item)}>
              <Ionicons name="trash" size={20} color="#E3350D" />
            </TouchableOpacity>
          </View>
        )}
      />

      <Modal visible={!!editing} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Editar apelido</Text>
            <TextInput
              style={styles.input}
              placeholder="Digite um apelido"
              value={nickname}
              onChangeText={setNickname}
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity onPress={() => setEditing(null)} style={styles.cancelBtn}>
                <Text style={styles.cancelText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={saveNickname} style={styles.saveBtn}>
                <Text style={styles.saveText}>Salvar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F2F2F7', paddingTop: 55 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 26, fontWeight: '800', color: '#333', paddingHorizontal: 20, marginBottom: 10 },
  list: { padding: 12 },
  empty: { textAlign: 'center', marginTop: 40, color: '#999' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 12,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  image: { width: 56, height: 56, marginRight: 12 },
  name: { fontSize: 16, fontWeight: '700', color: '#333' },
  realName: { fontSize: 12, color: '#999' },
  typesRow: { flexDirection: 'row', marginTop: 4 },
  typeBadge: { borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2, marginRight: 6 },
  typeText: { color: '#fff', fontSize: 10, fontWeight: '700' },
  iconButton: { padding: 8 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBox: { backgroundColor: '#fff', borderRadius: 16, padding: 20, width: '85%' },
  modalTitle: { fontSize: 16, fontWeight: '700', marginBottom: 12, color: '#333' },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    padding: 10,
    fontSize: 14,
    marginBottom: 16,
  },
  modalButtons: { flexDirection: 'row', justifyContent: 'flex-end' },
  cancelBtn: { paddingVertical: 8, paddingHorizontal: 14, marginRight: 8 },
  cancelText: { color: '#999', fontWeight: '600' },
  saveBtn: { backgroundColor: '#E3350D', paddingVertical: 8, paddingHorizontal: 14, borderRadius: 10 },
  saveText: { color: '#fff', fontWeight: '700' },
});
