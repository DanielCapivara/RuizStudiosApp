// src/screens/BuscarProfissionaisScreen.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../App';
import firestore from '@react-native-firebase/firestore';

type Professional = {
  id: string;
  primeiroNome: string;
  image: string;
};

type Props = NativeStackScreenProps<RootStackParamList, 'BuscarProfissionais'>;

const BuscarProfissionaisScreen: React.FC<Props> = ({ navigation }) => {
  const [professionals, setProfessionals] = useState<Professional[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = firestore()
      .collection('professionals')
      .onSnapshot(
        (querySnapshot) => {
          const profs: Professional[] = [];
          querySnapshot.forEach((doc) => {
            const data = doc.data();
            profs.push({
              id: doc.id,
              primeiroNome: data.primeiroNome || 'Profissional',
              image: data.image || '',
            });
          });
          setProfessionals(profs);
          setLoading(false);
        },
        (error) => {
          console.error('Erro ao buscar profissionais: ', error);
          setLoading(false);
        }
      );

    return () => unsubscribe();
  }, []);

  const handleSelectProfessional = (item: Professional) => {
    navigation.navigate('Chat', {
      professionalId: item.id,
      professionalName: item.primeiroNome,
    });
  };

  const renderProfessionalItem = ({ item }: { item: Professional }) => (
    <TouchableOpacity
      style={styles.profItem}
      onPress={() => handleSelectProfessional(item)}
    >
      <Image
        source={item.image ? { uri: item.image } : undefined}
        style={styles.avatar}
      />
      <Text style={styles.name}>{item.primeiroNome}</Text>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#667EEA" />
        <Text style={styles.loadingText}>Buscando profissionais...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Encontre um Profissional</Text>
      </View>
      <FlatList
        data={professionals}
        renderItem={renderProfessionalItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={
          professionals.length === 0 ? styles.listEmptyContainer : styles.listContent
        }
        ListEmptyComponent={
          <View style={styles.emptyView}>
            <Text style={styles.emptyText}>Nenhum profissional encontrado.</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7FAFC' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  loadingText: { marginTop: 10, fontSize: 16, color: '#718096' },
  header: {
    paddingVertical: 20,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
  },
  title: { fontSize: 24, fontWeight: 'bold', color: '#1A202C', textAlign: 'center' },
  listContent: { paddingHorizontal: 16, paddingVertical: 8 },
  listEmptyContainer: { flexGrow: 1, justifyContent: 'center', alignItems: 'center' },
  emptyView: { alignItems: 'center', padding: 20 },
  emptyText: { fontSize: 16, color: '#A0AEC0', textAlign: 'center' },
  profItem: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#FFFFFF',
    marginVertical: 8,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  avatar: { width: 50, height: 50, borderRadius: 25, marginRight: 16, backgroundColor: '#E2E8F0' },
  name: { fontSize: 18, fontWeight: '600', color: '#2D3748' },
});

export default BuscarProfissionaisScreen;