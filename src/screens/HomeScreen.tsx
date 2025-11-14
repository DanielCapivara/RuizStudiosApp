// src/screens/HomeScreen.tsx
// VERSÃO FINAL - COM BOTÃO DE CHAT NO CARD + MODAL + FLUXO PERFEITO

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  FlatList,
  Modal,
  Alert,
  ActivityIndicator,
} from 'react-native';
import Svg, { Path, SvgProps } from 'react-native-svg';
import auth, { FirebaseAuthTypes } from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import { DrawerScreenProps } from '@react-navigation/drawer';
import { RootStackParamList } from '../../App';

// --- (ÍCONES SVG) ---
const MenuIcon: React.FC<SvgProps> = (props) => (
  <Svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="#2d3748" width={24} height={24} {...props}>
    <Path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
  </Svg>
);
const CloseIcon: React.FC<SvgProps> = (props) => (
  <Svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="#1A202C" width={24} height={24} {...props}>
    <Path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
  </Svg>
);
const StarIcon: React.FC<SvgProps> = (props) => (
  <Svg viewBox="0 0 20 20" fill="#F59E0B" width={16} height={16} {...props}>
    <Path fillRule="evenodd" d="M10.868 2.884c.321-.662 1.134-.662 1.456 0l1.86 3.844 4.242.616c.734.107 1.028.997.494 1.512l-3.07 2.99.724 4.226c.124.73-.64 1.282-1.288.944L10 15.348l-3.816 2.006c-.648.338-1.412-.214-1.288-.944l.724-4.226-3.07-2.99c-.534-.515-.24-1.405.494-1.512l4.242-.616 1.86-3.844z" clipRule="evenodd" />
  </Svg>
);
const CalendarIcon: React.FC<SvgProps> = (props) => (
  <Svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" width={16} height={16} {...props}>
    <Path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0h18" />
  </Svg>
);
const ClockIcon: React.FC<SvgProps> = (props) => (
  <Svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" width={16} height={16} {...props}>
    <Path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
  </Svg>
);

// --- ÍCONE DE CHAT (NOVO) ---
const ChatIcon: React.FC<SvgProps> = (props) => (
  <Svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="#667EEA" width={20} height={20} {...props}>
    <Path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
  </Svg>
);

// --- TIPOS ---
type Professional = {
  id: string;
  name: string; 
  primeiroNome: string;
  specialty: string;
  image: string; 
  rating: number;
  description: string;
};
type ClientProfile = {
  name: string;
  primeiroNome: string;
  email: string;
};
type Appointment = {
  id: string;
  professionalName: string;
  date: string;
  time: string;
  type: 'aula_pilates' | 'consulta';
};

type Props = DrawerScreenProps<RootStackParamList, 'HomeScreen'>;

const HomeScreen: React.FC<Props> = ({ navigation }) => {
  const [loading, setLoading] = useState(true);
  const [professionals, setProfessionals] = useState<Professional[]>([]);
  const [clientProfile, setClientProfile] = useState<ClientProfile | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedProfessional, setSelectedProfessional] = useState<Professional | null>(null);
  const [scheduledClasses, setScheduledClasses] = useState<Appointment[]>([]);
  const [consultas, setConsultas] = useState<Appointment[]>([]);
  const [user] = useState<FirebaseAuthTypes.User | null>(auth().currentUser);

  // --- BUSCAR PERFIL DO CLIENTE ---
  useEffect(() => {
    if (user) { 
      const subscriber = firestore().collection('clients').doc(user.uid)
        .onSnapshot(documentSnapshot => {
          if (documentSnapshot.exists) {
            setClientProfile(documentSnapshot.data() as ClientProfile);
          }
        });
      return () => subscriber();
    }
  }, [user]); 

  // --- BUSCAR PROFISSIONAIS ---
  useEffect(() => {
    const subscriber = firestore().collection('professionals')
      .onSnapshot(querySnapshot => {
        const professionalsList: Professional[] = [];
        querySnapshot.forEach(documentSnapshot => {
          professionalsList.push({ id: documentSnapshot.id, ...documentSnapshot.data() } as Professional);
        });
        setProfessionals(professionalsList); 
        setLoading(false); 
      }, (error) => {
        console.error("Erro ao ler 'professionals': ", error);
        setLoading(false);
      });
    return () => subscriber();
  }, []); 

  // --- BUSCAR AULAS E CONSULTAS (SEM DUPLICATAS) ---
  useEffect(() => {
    if (!user) return;

    const unsubscribe = firestore()
      .collection('clients')
      .doc(user.uid)
      .collection('appointments')
      .orderBy('date', 'asc')
      .orderBy('time', 'asc')
      .onSnapshot(
        (querySnapshot) => {
          const dataMap = new Map();
          querySnapshot.forEach((doc) => {
            const data = doc.data();
            const key = `${data.professionalName || data.professional || 'Profissional'}-${data.date}-${data.time}`;
            if (!dataMap.has(key)) {
              dataMap.set(key, {
                id: doc.id,
                professionalName: data.professionalName || data.professional || 'Profissional',
                date: data.date || 'Data não informada',
                time: data.time || 'Horário não informado',
                type: data.type || 'consulta',
              });
            }
          });

          const uniqueAppointments = Array.from(dataMap.values());
          const aulas = uniqueAppointments.filter(a => a.type === 'aula_pilates');
          const consultasList = uniqueAppointments.filter(a => a.type !== 'aula_pilates');

          setScheduledClasses(aulas);
          setConsultas(consultasList);
        },
        (error) => {
          console.error("Erro ao carregar agendamentos:", error);
        }
      );

    return () => unsubscribe();
  }, [user]);

  // --- FUNÇÕES ---
  const getGreetingName = () => {
    if (clientProfile && clientProfile.primeiroNome) return clientProfile.primeiroNome;
    return user?.displayName || 'Cliente';
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' });
  };

  const openModal = (professional: Professional) => {
    setSelectedProfessional(professional);
    setModalVisible(true);
  };
  const closeModal = () => {
    setModalVisible(false);
    setSelectedProfessional(null);
  };

  const handleAppointmentPress = (item: Appointment) => {
    Alert.alert(
      item.type === 'aula_pilates' ? 'Aula de Pilates' : 'Consulta',
      `Com: ${item.professionalName}\nData: ${formatDate(item.date)}\nHorário: ${item.time}`,
      [{ text: 'OK' }]
    );
  };

  // --- CARDS ---
  const renderProfessionalCard = ({ item }: { item: Professional }) => (
    <View style={styles.professionalCardContainer}>
      <TouchableOpacity style={styles.professionalCard} onPress={() => openModal(item)} activeOpacity={0.8}>
        <Image source={{ uri: item.image }} style={styles.professionalImage} />
        <View style={styles.cardContent}>
          <Text style={styles.professionalName}>{item.primeiroNome || item.name}</Text>
          <Text style={styles.professionalSpecialty}>{item.specialty}</Text>
          <View style={styles.ratingContainer}><StarIcon /><Text style={styles.ratingText}>{item.rating}</Text></View>
        </View>
      </TouchableOpacity>

      {/* BOTÃO DE CHAT NO CANTO SUPERIOR DIREITO */}
      <TouchableOpacity
        style={styles.chatIconButton}
        onPress={() => {
          navigation.navigate('Chat', {
            professionalId: item.id,
            professionalName: item.primeiroNome || item.name,
          });
        }}
      >
        <ChatIcon />
      </TouchableOpacity>
    </View>
  );

  const renderClassCard = ({ item }: { item: Appointment }) => (
    <TouchableOpacity 
      style={[styles.classCard, styles.aulaCard]} 
      activeOpacity={0.7}
      onPress={() => handleAppointmentPress(item)}
    >
      <View style={[styles.classIconContainer, styles.pilatesIcon]}>
        <Text style={{ fontSize: 16, fontWeight: 'bold', color: '#27ae60' }}>Pilates</Text>
      </View>
      <View style={styles.classInfo}>
        <Text style={styles.classTitle}>Aula de Pilates</Text>
        <Text style={styles.classProfessional}>com {item.professionalName}</Text>
      </View>
      <View style={styles.classTimeInfo}>
        <View style={styles.timeRow}>
          <CalendarIcon stroke="#27ae60" />
          <Text style={styles.timeText}>{formatDate(item.date)}</Text>
        </View>
        <View style={styles.timeRow}>
          <ClockIcon stroke="#27ae60" />
          <Text style={styles.timeText}>{item.time}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderConsultaCard = ({ item }: { item: Appointment }) => (
    <TouchableOpacity 
      style={[styles.classCard, styles.consultaCard]} 
      activeOpacity={0.7}
      onPress={() => handleAppointmentPress(item)}
    >
      <View style={[styles.classIconContainer, styles.consultaIcon]}>
        <CalendarIcon stroke="#667EEA" />
      </View>
      <View style={styles.classInfo}>
        <Text style={styles.classTitle}>Consulta</Text>
        <Text style={styles.classProfessional}>com {item.professionalName}</Text>
      </View>
      <View style={styles.classTimeInfo}>
        <View style={styles.timeRow}>
          <CalendarIcon stroke="#667EEA" />
          <Text style={styles.timeText}>{formatDate(item.date)}</Text>
        </View>
        <View style={styles.timeRow}>
          <ClockIcon stroke="#667EEA" />
          <Text style={styles.timeText}>{item.time}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  // --- CABEÇALHO ---
  const renderListHeader = () => (
    <>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.openDrawer()} activeOpacity={0.7}>
          <MenuIcon />
        </TouchableOpacity>
        <View style={styles.headerTextContainer}>
          <Text style={styles.headerSubtitle}>Olá,</Text>
          <Text style={styles.headerTitle}>{getGreetingName()}</Text>
        </View>
      </View>

      <View style={styles.avatarContainer}>
        <Image source={{ uri: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80' }} style={styles.userAvatar} />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitleBold}>Nossos Profissionais</Text>
        {loading ? ( <ActivityIndicator size="large" color="#667EEA" style={{height: 150}} /> ) : (
          <FlatList
            data={professionals}
            renderItem={renderProfessionalCard}
            keyExtractor={(item) => item.id}
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.professionalList}
          />
        )}
      </View>

      {/* AULAS */}
      <View style={styles.section}>
        <Text style={styles.sectionTitleBold}>Suas Próximas Aulas</Text>
        {scheduledClasses.length > 0 ? (
          <FlatList
            data={scheduledClasses}
            renderItem={renderClassCard}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.classList}
          />
        ) : (
          <View style={styles.emptyContainer}>
            <View style={[styles.emptyIcon, styles.pilatesIcon]}>
              <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#27ae60' }}>Pilates</Text>
            </View>
            <Text style={styles.emptyText}>Nenhuma aula agendada</Text>
          </View>
        )}
      </View>

      {/* CONSULTAS */}
      <View style={styles.section}>
        <Text style={styles.sectionTitleBold}>Suas Consultas</Text>
        {consultas.length > 0 ? (
          <FlatList
            data={consultas}
            renderItem={renderConsultaCard}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.classList}
          />
        ) : (
          <View style={styles.emptyContainer}>
            <View style={[styles.emptyIcon, styles.consultaIcon]}>
              <CalendarIcon stroke="#667EEA" />
            </View>
            <Text style={styles.emptyText}>Nenhuma consulta agendada</Text>
          </View>
        )}
      </View>
    </>
  );
  
  // --- JSX ---
  return (
    <SafeAreaView style={styles.container}>
      
      {/* MODAL COM BOTÃO DE CHAT */}
      <Modal visible={modalVisible} transparent animationType="fade">
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={closeModal}>
          <View style={styles.modalContainer}>
            <TouchableOpacity style={styles.closeButton} onPress={closeModal}>
              <CloseIcon />
            </TouchableOpacity>
            {selectedProfessional && (
              <View style={styles.modalContent}>
                <Image source={{ uri: selectedProfessional.image }} style={styles.modalImage} />
                <Text style={styles.modalTitle}>{selectedProfessional.primeiroNome || selectedProfessional.name}</Text>
                <Text style={styles.modalSubtitle}>{selectedProfessional.specialty}</Text>
                <Text style={styles.modalDescription}>{selectedProfessional.description}</Text>

                {/* BOTÃO DE CHAT NO MODAL */}
                <TouchableOpacity
                  style={[styles.bookButton, styles.chatModalButton]}
                  onPress={() => {
                    closeModal();
                    navigation.navigate('Chat', {
                      professionalId: selectedProfessional.id,
                      professionalName: selectedProfessional.primeiroNome || selectedProfessional.name,
                    });
                  }}
                >
                  <ChatIcon style={{ marginRight: 8 }} />
                  <Text style={styles.bookButtonText}>Iniciar Chat</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.bookButton}
                  onPress={() => {
                    closeModal();
                    navigation.navigate('Booking', { professionalId: selectedProfessional.id });
                  }}
                >
                  <Text style={styles.bookButtonText}>Agendar Consulta</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.bookButton, styles.classBookButton]}
                  onPress={() => {
                    closeModal();
                    navigation.navigate('ClassBooking', { professionalId: selectedProfessional.id });
                  }}
                >
                  <Text style={styles.bookButtonText}>Agendar Aula de Pilates</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </TouchableOpacity>
      </Modal>

      {/* LISTA */}
      <FlatList
        data={[]}
        renderItem={() => null}
        keyExtractor={() => 'dummy'}
        contentContainerStyle={styles.scrollContainer} 
        ListHeaderComponent={renderListHeader}
      />
    </SafeAreaView>
  );
};

// --- ESTILOS ---
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7FAFC' },
  scrollContainer: { padding: 20, flexGrow: 1 }, 

  header: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    marginBottom: 30 
  },
  headerTextContainer: { 
    flex: 1, 
    marginLeft: 16 
  },
  headerTitle: { fontSize: 28, fontWeight: 'bold', color: '#1A202C' },
  headerSubtitle: { fontSize: 18, color: '#718096' },

  avatarContainer: { alignItems: 'center', marginBottom: 30 },
  userAvatar: { 
    width: 90, 
    height: 90, 
    borderRadius: 45, 
    borderWidth: 4, 
    borderColor: '#667EEA' 
  },

  section: { marginBottom: 30 },
  sectionTitleBold: { fontSize: 22, fontWeight: 'bold', color: '#1A202C', marginBottom: 16 },

  professionalList: { paddingVertical: 10 },
  professionalCardContainer: {
    marginRight: 16,
    position: 'relative',
  },
  professionalCard: { 
    backgroundColor: '#FFFFFF', 
    borderRadius: 20, 
    padding: 16, 
    width: 170, 
    alignItems: 'center', 
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 10 }, 
    shadowOpacity: 0.1, 
    shadowRadius: 20, 
    elevation: 10,
  },
  professionalImage: { width: 70, height: 70, borderRadius: 35, marginBottom: 12 },
  cardContent: { alignItems: 'center' },
  professionalName: { fontSize: 14, fontWeight: 'bold', color: '#1A202C', textAlign: 'center', marginBottom: 4 },
  professionalSpecialty: { fontSize: 12, color: '#718096', textAlign: 'center', marginBottom: 8 },
  ratingContainer: { flexDirection: 'row', alignItems: 'center' },
  ratingText: { marginLeft: 6, color: '#1A202C', fontWeight: '600', fontSize: 14 },

  // BOTÃO DE CHAT NO CARD
  chatIconButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: '#FFFFFF',
    padding: 8,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },

  classCard: { backgroundColor: '#FFFFFF', borderRadius: 20, padding: 20, flexDirection: 'row', alignItems: 'center', marginBottom: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.05, shadowRadius: 15, elevation: 5, },
  classIconContainer: { padding: 12, borderRadius: 12, marginRight: 16 },
  classInfo: { flex: 1 },
  classTitle: { fontSize: 16, fontWeight: 'bold', color: '#1A202C', marginBottom: 4 },
  classProfessional: { fontSize: 14, color: '#718096' },
  classTimeInfo: { alignItems: 'flex-end' },
  timeRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  timeText: { fontSize: 12, color: '#718096', marginLeft: 6 },

  aulaCard: { borderLeftColor: '#27ae60', borderLeftWidth: 4 },
  consultaCard: { borderLeftColor: '#667EEA', borderLeftWidth: 4 },
  pilatesIcon: { backgroundColor: '#E6FFEE' },
  consultaIcon: { backgroundColor: '#E6F0FF' },

  emptyContainer: { alignItems: 'center', paddingVertical: 30, opacity: 0.7 },
  emptyIcon: { 
    width: 70, 
    height: 70, 
    borderRadius: 35, 
    justifyContent: 'center', 
    alignItems: 'center', 
    marginBottom: 12 
  },
  emptyText: { color: '#718096', fontStyle: 'italic', fontSize: 16, textAlign: 'center' },
  classList: { paddingBottom: 20 },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center' },
  modalContainer: { width: '90%', backgroundColor: '#FFFFFF', borderRadius: 24, padding: 30, alignItems: 'center' },
  closeButton: { position: 'absolute', top: 15, right: 15, backgroundColor: '#F7FAFC', borderRadius: 20, padding: 10 },
  modalContent: { alignItems: 'center', width: '100%' },
  modalImage: { width: 120, height: 120, borderRadius: 60, marginBottom: 20 },
  modalTitle: { fontSize: 24, fontWeight: 'bold', color: '#1A202C', marginBottom: 8 },
  modalSubtitle: { fontSize: 16, color: '#667EEA', marginBottom: 16 },
  modalDescription: { fontSize: 16, color: '#718096', textAlign: 'center', lineHeight: 24, marginBottom: 24 },
  bookButton: { 
    flexDirection: 'row',
    backgroundColor: '#667EEA', 
    paddingVertical: 16, 
    paddingHorizontal: 40, 
    borderRadius: 12, 
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  chatModalButton: {
    backgroundColor: '#25D366', // Verde WhatsApp
  },
  bookButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
  classBookButton: { backgroundColor: '#27ae60', marginTop: 0 },
});

export default HomeScreen;