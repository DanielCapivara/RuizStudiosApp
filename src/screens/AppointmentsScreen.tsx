// src/screens/AppointmentsScreen.tsx
// TELA DE AGENDAMENTOS DO CLIENTE - CARD CLICÁVEL + DETALHES + REAGENDAR

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, SvgProps } from 'react-native-svg';

import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';

import { DrawerScreenProps } from '@react-navigation/drawer';
import { RootStackParamList } from '../../App';

// --- ÍCONES SVG ---
const BackArrowIcon: React.FC<SvgProps> = (props) => (
  <Svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="#1A202C" style={styles.icon24} {...props}>
    <Path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
  </Svg>
);

const CalendarIcon: React.FC<SvgProps> = (props) => (
  <Svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" style={styles.icon20} {...props}>
    <Path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0h18" />
  </Svg>
);

const ClockIcon: React.FC<SvgProps> = (props) => (
  <Svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" style={styles.icon20} {...props}>
    <Path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
  </Svg>
);

const CheckIcon: React.FC<SvgProps> = (props) => (
  <Svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" style={styles.icon20} {...props}>
    <Path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
  </Svg>
);

const PlusIcon: React.FC<SvgProps> = (props) => (
  <Svg fill="none" viewBox="0 0 24 24" stroke="white" strokeWidth={2} {...props}>
    <Path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
  </Svg>
);
// --- FIM DOS ÍCONES ---

type Appointment = {
  id: string;
  title: string;
  professional: string;
  date: string;
  time: string;
  status: 'Confirmado' | 'Pendente' | 'Aguardando Aprovação' | 'Concluído' | 'Cancelado';
  color: string;
};

type Props = DrawerScreenProps<RootStackParamList, 'Appointments'>;

const AppointmentsScreen: React.FC<Props> = ({ navigation }) => {
  const [loading, setLoading] = useState(true);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    const userId = auth().currentUser?.uid;
    if (!userId) {
      setLoading(false);
      return;
    }

    const unsubscribe = firestore()
      .collection('clients')
      .doc(userId)
      .collection('appointments')
      .onSnapshot(
        (querySnapshot) => {
          const dataMap = new Map(); // Remove duplicatas

          querySnapshot.forEach((doc) => {
            const docData = doc.data();
            const key = `${docData.professionalName || docData.professional}-${docData.date}-${docData.time}`;

            if (!dataMap.has(key)) {
              dataMap.set(key, {
                id: doc.id,
                title: docData.title || 'Consulta',
                professional: docData.professionalName || docData.professional || 'Profissional',
                date: docData.date || 'Data não informada',
                time: docData.time || 'Horário não informado',
                status: docData.status || 'Aguardando Aprovação',
                color: docData.color || '#667EEA',
              });
            }
          });

          const uniqueData = Array.from(dataMap.values());
          setAppointments(uniqueData);
          setLoading(false);
        },
        (error) => {
          console.error('Erro ao buscar agendamentos: ', error);
          setLoading(false);
        }
      );

    return () => unsubscribe();
  }, []);

  // CARD CLICÁVEL → ABRE DETALHES
  const renderAppointmentItem = ({ item }: { item: Appointment }) => {
    const statusColor =
      item.status === 'Aguardando Aprovação' ? '#F59E0B' :
      item.status === 'Confirmado' ? '#10B981' :
      item.status === 'Concluído' ? '#6366F1' :
      '#EF4444';

    const statusIcon =
      item.status === 'Aguardando Aprovação' || item.status === 'Pendente' ? (
        <ClockIcon stroke={statusColor} />
      ) : (
        <CheckIcon stroke={statusColor} />
      );

    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() =>
          navigation.navigate('AppointmentDetails', {
            id: item.id,
            title: item.title,
            professional: item.professional,
            date: item.date,
            time: item.time,
            status: item.status,
          })
        }
      >
        <View style={styles.cardHeader}>
          <Text style={styles.title}>{item.title}</Text>
          <View style={styles.statusBadge}>
            {statusIcon}
            <Text style={[styles.statusText, { color: statusColor }]}>{item.status}</Text>
          </View>
        </View>
        <Text style={styles.professional}>{item.professional}</Text>
        <View style={styles.detailRow}>
          <CalendarIcon stroke="#718096" />
          <Text style={styles.detailText}>{item.date}</Text>
        </View>
        <View style={styles.detailRow}>
          <ClockIcon stroke="#718096" />
          <Text style={styles.detailText}>{item.time}</Text>
        </View>

        {item.status === 'Aguardando Aprovação' && (
          <Text style={styles.pendingText}>
            Aguardando aprovação do profissional
          </Text>
        )}

        <View style={styles.actionButton}>
          <Text style={styles.actionButtonText}>Detalhes / Cancelar</Text>
        </View>
      </TouchableOpacity>
    );
  };

  const renderHeader = () => (
    <View style={[styles.header, { paddingTop: insets.top }]}>
      <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
        <BackArrowIcon />
      </TouchableOpacity>
      <Text style={styles.pageTitle}>Meus Agendamentos</Text>
      <View style={styles.backButton} />
    </View>
  );

  // BOTÃO FLUTUANTE
  const FloatingActionButton = () => (
    <TouchableOpacity
      style={styles.fab}
      onPress={() => navigation.navigate('Schedule')}
    >
      <PlusIcon width={24} height={24} />
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.container}>
        {renderHeader()}
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#667EEA" />
          <Text style={styles.loadingText}>Carregando agendamentos...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {renderHeader()}
      <FlatList
        data={appointments}
        renderItem={renderAppointmentItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[styles.listContainer, { paddingBottom: insets.bottom || 20 }]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={() => (
          <View style={styles.emptyContainer}>
            <CalendarIcon stroke="#A0AEC0" style={styles.largeIcon} />
            <Text style={styles.emptyText}>Você não tem agendamentos próximos.</Text>
            <TouchableOpacity style={styles.bookButton} onPress={() => navigation.navigate('Schedule')}>
              <Text style={styles.bookButtonText}>Agendar Agora</Text>
            </TouchableOpacity>
          </View>
        )}
      />
      <FloatingActionButton />
    </View>
  );
};

// --- ESTILOS 100% CORRETOS ---
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  listContainer: { padding: 20, flexGrow: 1, backgroundColor: '#F7FAFC' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 15,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  backButton: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  pageTitle: { fontSize: 24, fontWeight: 'bold', color: '#1A202C' },
  icon24: { width: 24, height: 24 },
  icon20: { width: 20, height: 20 },
  largeIcon: { width: 50, height: 50, marginBottom: 20 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.05,
    shadowRadius: 15,
    elevation: 5,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1A202C',
    flex: 1,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: '#F7FAFC',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  professional: {
    fontSize: 14,
    color: '#718096',
    marginBottom: 15,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  detailText: {
    fontSize: 14,
    color: '#4A5568',
    marginLeft: 10,
  },
  pendingText: {
    fontSize: 12,
    color: '#F59E0B',
    fontStyle: 'italic',
    marginTop: 5,
    textAlign: 'center',
  },
  actionButton: {
    marginTop: 15,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    alignItems: 'center',
  },
  actionButtonText: {
    fontSize: 14,
    color: '#667EEA',
    fontWeight: 'bold',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 80,
  },
  emptyText: {
    fontSize: 18,
    color: '#A0AEC0',
    marginBottom: 20,
    textAlign: 'center',
  },
  bookButton: {
    backgroundColor: '#667EEA',
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 10,
  },
  bookButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 80,
    backgroundColor: '#F7FAFC',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#718096',
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 30,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#667EEA',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
});

export default AppointmentsScreen;