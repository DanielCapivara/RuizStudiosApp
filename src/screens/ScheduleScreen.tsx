// src/screens/ScheduleScreen.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  SafeAreaView,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Image,
  Alert,
} from 'react-native';
import { DrawerScreenProps } from '@react-navigation/drawer';
import { RootStackParamList } from '../../App';
import firestore from '@react-native-firebase/firestore';
import Svg, { Path } from 'react-native-svg';

const BackArrowIcon = (props: any) => (
  <Svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="#1A202C" width={24} height={24} {...props}>
    <Path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
  </Svg>
);

type Professional = {
  id: string;
  primeiroNome: string;
  specialty: string;
  image: string;
};

type Props = DrawerScreenProps<RootStackParamList, 'Schedule'>;

export default function ScheduleScreen({ navigation }: Props) {
  const [professionals, setProfessionals] = useState<Professional[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const subscriber = firestore()
      .collection('professionals')
      .onSnapshot(querySnapshot => {
        const list: Professional[] = [];
        querySnapshot.forEach(doc => {
          list.push({ id: doc.id, ...doc.data() } as Professional);
        });
        setProfessionals(list);
        setLoading(false);
      }, (error) => {
        Alert.alert("Erro", "Falha ao carregar profissionais.");
        console.error(error);
        setLoading(false);
      });

    return () => subscriber();
  }, []);

  const handleSelect = (professionalId: string, type: 'aula_pilates' | 'consulta') => {
    if (type === 'aula_pilates') {
      navigation.navigate('ClassBooking', { professionalId });
    } else {
      navigation.navigate('Booking', { professionalId });
    }
  };

  const renderProfessional = ({ item }: { item: Professional }) => (
    <View style={styles.card}>
      <Image source={{ uri: item.image }} style={styles.image} />
      <View style={styles.info}>
        <Text style={styles.name}>{item.primeiroNome}</Text>
        <Text style={styles.specialty}>{item.specialty}</Text>
      </View>
      <View style={styles.buttons}>
        <TouchableOpacity
          style={[styles.button, styles.consultaButton]}
          onPress={() => handleSelect(item.id, 'consulta')}
        >
          <Text style={styles.buttonText}>Consulta</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, styles.aulaButton]}
          onPress={() => handleSelect(item.id, 'aula_pilates')}
        >
          <Text style={styles.buttonText}>Aula</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.loading}>Carregando profissionais...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <BackArrowIcon />
          <Text style={styles.link}>Voltar</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.title}>Agendar com Profissional</Text>
      <Text style={styles.subtitle}>Escolha o profissional e o tipo de agendamento</Text>

      <FlatList
        data={professionals}
        renderItem={renderProfessional}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7FAFC' },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 20, marginBottom: 20 },
  backButton: { flexDirection: 'row', alignItems: 'center' },
  link: { color: '#667EEA', fontSize: 16, marginLeft: 8, fontWeight: '500' },
  title: { fontSize: 28, fontWeight: 'bold', color: '#1A202C', textAlign: 'center', marginBottom: 8 },
  subtitle: { fontSize: 16, color: '#718096', textAlign: 'center', marginBottom: 24, paddingHorizontal: 20 },
  list: { paddingHorizontal: 20 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 16, marginBottom: 16, flexDirection: 'row', alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10, elevation: 3 },
  image: { width: 60, height: 60, borderRadius: 30, marginRight: 16 },
  info: { flex: 1 },
  name: { fontSize: 16, fontWeight: 'bold', color: '#1A202C' },
  specialty: { fontSize: 14, color: '#718096' },
  buttons: { flexDirection: 'row', gap: 8 },
  button: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8 },
  consultaButton: { backgroundColor: '#E6F0FF' },
  aulaButton: { backgroundColor: '#E6FFEE' },
  buttonText: { fontWeight: '600', fontSize: 14 },
  loading: { textAlign: 'center', marginTop: 50, fontSize: 18, color: '#718096' },
});