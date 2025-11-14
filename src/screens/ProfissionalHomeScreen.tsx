import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView as RNSafeAreaView,
  TouchableOpacity,
  ActivityIndicator,
  StatusBar,
  ScrollView,
  Alert,
} from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../App';
import Svg, { Path, SvgProps } from 'react-native-svg';

/* -------------------------------- ÍCONES -------------------------------- */
const CalendarIcon: React.FC<SvgProps> = (props) => (
  <Svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
    <Path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25m10.5-2.25v2.25m-10.5 0H17.25m-13.5 0A2.25 2.25 0 003 7.5v11.25c0 1.24 1.01 2.25 2.25 2.25h13.5c1.24 0 2.25-1.01 2.25-2.25V7.5A2.25 2.25 0 0017.25 5.25H6.75A2.25 2.25 0 004.5 7.5v11.25" />
  </Svg>
);
const ChatIcon: React.FC<SvgProps> = (props) => (
  <Svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
    <Path strokeLinecap="round" strokeLinejoin="round" d="M20.25 8.511c.884.284 1.5 1.128 1.5 2.097v4.286c0 1.136-.847 2.1-1.98 2.193l-3.722.534c-.454.065-.904.106-1.35.136H5.25A2.25 2.25 0 013 18V9.914c0-.621.321-1.2.868-1.54L5.38 7.374a2.25 2.25 0 012.213.06L9 9.799m11.25 0A2.25 2.25 0 0018.75 7.5h-2.25a2.25 2.25 0 00-2.25 2.25v.091m3.75 0a2.25 2.25 0 01-2.25-2.25h2.25c.621 0 1.2.321 1.54.868l2.12 3.274A2.25 2.25 0 0120.25 18v-2.682" />
  </Svg>
);
const StarIcon: React.FC<SvgProps> = (props) => (
  <Svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
    <Path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.31h5.518c.47 0 .684.556.342.857l-4.436 3.22a.563.563 0 00-.162.632l1.69 4.83c.158.451-.372.828-.771.542l-4.436-3.22a.563.563 0 00-.656 0L5.68 18.24c-.399.286-.929-.091-.771-.542l1.69-4.83a.563.563 0 00-.162-.632L2.09 9.778c-.342-.301-.128-.857.342-.857h5.518a.563.563 0 00.475-.31L11.48 3.5z" />
  </Svg>
);
const MoneyIcon: React.FC<SvgProps> = (props) => (
  <Svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
    <Path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6h-.75m0 0v-.75A.75.75 0 013 4.5h.75m0 0A.75.75 0 013.75 6v.75m0 0v.75A.75.75 0 013 8.25h-.75m0 0A.75.75 0 013.75 9v.75m0 0v.75a.75.75 0 01-.75.75h-.75m0 0A.75.75 0 013.75 12v.75m0 0v.75a.75.75 0 01-.75.75h-.75m0 0A.75.75 0 013.75 15v.75m0 0v.75a.75.75 0 01-.75.75h-.75m0 0A.75.75 0 013.75 18v.75m-1.5-18h16.5a1.5 1.5 0 011.5 1.5v16.5a1.5 1.5 0 01-1.5 1.5H3.75a1.5 1.5 0 01-1.5-1.5V3.75a1.5 1.5 0 011.5-1.5zM12.75 12.75A.75.75 0 1111.25 12a.75.75 0 011.5 0z" />
  </Svg>
);
const BookIcon: React.FC<SvgProps> = (props) => (
  <Svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
    <Path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18c-2.305 0-4.408.867-6 2.292m0-14.25v14.25" />
  </Svg>
);
const UserIcon: React.FC<SvgProps> = (props) => (
  <Svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
    <Path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A1.875 1.875 0 0118.375 22.5H5.625a1.875 1.875 0 01-1.124-2.382z" />
  </Svg>
);
const HandIcon: React.FC<SvgProps> = (props) => (
  <Svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="#F6AD55" {...props}>
    <Path strokeLinecap="round" strokeLinejoin="round" d="M7.875 14.25l1.214 1.214a.75.75 0 001.06 0l4.286-4.286a1.125 1.125 0 011.59 0l.53 1.59a1.125 1.125 0 01-.152 1.298l-2.118 2.118a1.125 1.125 0 01-1.59 0l-1.214-1.214ZM12 21a8.967 8.967 0 008.01-4.625a8.967 8.967 0 00-1.043-9.255L13.06 3.03a.75.75 0 00-1.06 0l-4.108 4.108a8.967 8.967 0 00-1.043 9.255A8.967 8.967 0 0012 21z" />
  </Svg>
);

/* -------------------------------- TELA -------------------------------- */
// 1. CORREÇÃO: A rota é 'ProfissionalHomeScreen', não 'ProfissionalHome'
type Props = NativeStackScreenProps<RootStackParamList, 'ProfissionalHomeScreen'>;

const ProfissionalHomeScreen: React.FC<Props> = ({ navigation }) => {
  const [professionalName, setProfessionalName] = useState('');
  const [stats, setStats] = useState({
    hojeAgendamentos: 0,
    mensagensPendentes: 0,
    avaliacaoMedia: 0,
    totalAvaliacoes: 0,
    ganhosMes: 0,
  });
  const [loading, setLoading] = useState(true);
  const insets = useSafeAreaInsets(); // Hook para a área segura
  const user = auth().currentUser;

  // Sua lógica de useEffect para buscar dados (MUITO BOA!)
  useEffect(() => {
    if (!user?.uid) {
      // navigation.replace('Login'); // Causa loop se o user não estiver pronto
      return;
    }

    setLoading(true);

    const profUnsub = firestore()
      .collection('professionals')
      .doc(user.uid)
      .onSnapshot((doc) => {
        if (doc?.exists) {
          setProfessionalName(doc.data()?.primeiroNome || 'Profissional');
        }
        setLoading(false); // Para o loading quando o nome chegar
      }, (error) => {
        console.error('Erro ao carregar nome:', error);
        setLoading(false);
      });

    // --- Buscas de Stats (com tratador de erro) ---
    const hoje = new Date().toISOString().split('T')[0];
    const agendUnsub = firestore()
      .collection('agendamentos')
      .where('profissionalId', '==', user.uid)
      .where('data', '==', hoje)
      .where('status', '==', 'confirmado')
      .onSnapshot((snap) => {
        if (snap) setStats((prev) => ({ ...prev, hojeAgendamentos: snap.size }));
      }, (error) => console.error('Erro nos agendamentos (Ignorado):', error.message)); // Log apenas da mensagem

    const msgUnsub = firestore()
      .collectionGroup('messages')
      .where('userId', '!=', user.uid)
      .where('lido', '==', false)
      .onSnapshot((snap) => {
        if (snap) setStats((prev) => ({ ...prev, mensagensPendentes: snap.size }));
      }, (error) => console.error('Erro nas mensagens (Índice necessário):', error.message)); // Log apenas da mensagem

    const avalUnsub = firestore()
      .collection('avaliacoes')
      .where('profissionalId', '==', user.uid)
      .onSnapshot((snap) => {
        if (snap && !snap.empty) {
          let total = 0;
          snap.forEach((doc) => (total += doc.data().nota || 0));
          const media = total / snap.size;
          setStats((prev) => ({ ...prev, avaliacaoMedia: media, totalAvaliacoes: snap.size }));
        } else {
          setStats((prev) => ({ ...prev, avaliacaoMedia: 0, totalAvaliacoes: 0 }));
        }
      }, (error) => console.error('Erro nas avaliações (Ignorado):', error.message));

    const mesAtual = new Date().toISOString().slice(0, 7);
    const ganhosUnsub = firestore()
      .collection('agendamentos')
      .where('profissionalId', '==', user.uid)
      .where('data', '>=', `${mesAtual}-01`)
      .where('data', '<=', `${mesAtual}-31`)
      .where('status', '==', 'concluido')
      .onSnapshot((snap) => {
        if (snap) {
          let total = 0;
          snap.forEach((doc) => (total += doc.data().valor || 0));
          setStats((prev) => ({ ...prev, ganhosMes: total }));
        }
      }, (error) => console.error('Erro nos ganhos (Índice necessário):', error.message));

    return () => {
      profUnsub(); agendUnsub(); msgUnsub(); avalUnsub(); ganhosUnsub();
    };
  }, [user?.uid, navigation]);

  const handleLogout = () => {
    Alert.alert('Sair', 'Deseja realmente fazer logout?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Sair', style: 'destructive', onPress: () => auth().signOut() },
    ]);
  };

  const formatCurrency = (value: number) => `R$ ${value.toLocaleString('pt-BR')}`;

  if (loading) {
    return (
      <RNSafeAreaView style={[styles.container, styles.center]}>
        <StatusBar barStyle="dark-content" backgroundColor="#F7FAFC" />
        <ActivityIndicator size="large" color="#667EEA" />
        <Text style={styles.loadingText}>Carregando...</Text>
      </RNSafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      {/* CABEÇALHO */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <View style={styles.headerTitle}>
          <Text style={styles.welcomeText}>Bem-vinda,</Text>
          <Text style={styles.professionalName}>{professionalName}</Text>
          <HandIcon width={22} height={22} style={{ marginLeft: 6 }} />
        </View>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutText}>Sair</Text>
        </TouchableOpacity>
      </View>

      {/* DASHBOARD CARDS */}
      <ScrollView style={styles.scrollContainer}>
        <View style={styles.cardsContainer}>
          <View style={styles.card}>
            <View style={[styles.cardIcon, { backgroundColor: '#EBF8FF', borderColor: '#BEE3F8' }]}>
              <CalendarIcon style={styles.iconSvg} stroke="#3182CE" />
            </View>
            <Text style={styles.cardTitle}>Hoje</Text>
            <Text style={styles.cardValue}>{stats.hojeAgendamentos}</Text>
            <Text style={styles.cardSubtitle}>consultas</Text>
          </View>

          <View style={styles.card}>
            <View style={[styles.cardIcon, { backgroundColor: '#FEF3E2', borderColor: '#FBD38D' }]}>
              <ChatIcon style={styles.iconSvg} stroke="#DD6B20" />
            </View>
            <Text style={styles.cardTitle}>Mensagens</Text>
            <Text style={styles.cardValue}>{stats.mensagensPendentes}</Text>
            <Text style={styles.cardSubtitle}>não lidas</Text>
          </View>

          <View style={styles.card}>
            <View style={[styles.cardIcon, { backgroundColor: '#F0FDF4', borderColor: '#C6F6D5' }]}>
              <StarIcon style={styles.iconSvg} stroke="#38A169" />
            </View>
            <Text style={styles.cardTitle}>Avaliação</Text>
            <Text style={styles.cardValue}>{stats.avaliacaoMedia.toFixed(1)}</Text>
            <Text style={styles.cardSubtitle}>de {stats.totalAvaliacoes}</Text>
          </View>

          <View style={styles.card}>
            <View style={[styles.cardIcon, { backgroundColor: '#FDF4FF', borderColor: '#FBB6F2' }]}>
              <MoneyIcon style={styles.iconSvg} stroke="#D53F8C" />
            </View>
            <Text style={styles.cardTitle}>Ganhos</Text>
           <Text style={styles.cardValue}>{formatCurrency(stats.ganhosMes)}</Text>
            <Text style={styles.cardSubtitle}>este mês</Text>
          </View>
        </View>

        {/* BOTÕES DE AÇÃO */}
        <View style={styles.actionsContainer}>
          <Text style={styles.sectionTitle}>Ações Rápidas</Text>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => Alert.alert('Aviso', 'Adicione a rota "ChatList" ao seu ProfessionalStack no App.tsx')}
        >
            <ChatIcon style={styles.actionIconSvg} />
            <Text style={styles.actionText}>Chat com Pacientes</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => Alert.alert('Aviso', 'Adicione a rota "Schedule" ao seu ProfessionalStack no App.tsx')}
          >
            <CalendarIcon style={styles.actionIconSvg} />
            <Text style={styles.actionText}>Consultas Marcadas</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => Alert.alert('Aviso', 'Crie uma rota "Aulas" e adicione-a ao seu ProfessionalStack no App.tsx')}
          >
            <BookIcon style={styles.actionIconSvg} />
            <Text style={styles.actionText}>Minhas Aulas</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => Alert.alert('Aviso', 'Adicione a rota "Perfil" ao seu ProfessionalStack no App.tsx')}
         >
            <UserIcon style={styles.actionIconSvg} />
            <Text style={styles.actionText}>Editar Perfil</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7FAFC' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 12, fontSize: 16, color: '#718096' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    shadowColor: '#000',
   shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 3,
  },
  headerTitle: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  welcomeText: { fontSize: 16, color: '#718096', fontWeight: '500' },
  professionalName: { fontSize: 22, fontWeight: 'bold', color: '#1A202C', marginTop: 2, marginRight: 4 },
  logoutButton: {
    backgroundColor: '#FFF5F5',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
  borderWidth: 1,
    borderColor: '#FEB2B2',
  },
  logoutText: { color: '#C53030', fontWeight: '600', fontSize: 14 },
  scrollContainer: { flex: 1 },
  cardsContainer: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 20 },
  card: {
    backgroundColor: '#FFFFFF',
    width: '48%',
    padding: 16,
    borderRadius: 16,
   marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
   elevation: 4,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  cardIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 1,
  },
  iconSvg: {
    width: 26,
    height: 26,
},
  cardTitle: { fontSize: 14, color: '#4A5568', marginBottom: 4, fontWeight: '500' },
  cardValue: { fontSize: 26, fontWeight: 'bold', color: '#1A202C', marginBottom: 2 },
  cardSubtitle: { fontSize: 12, color: '#718096' },

  // AÇÕES RÁPIDAS
  actionsContainer: { paddingHorizontal: 20, paddingBottom: 30 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#1A202C', marginBottom: 16, paddingLeft: 4 },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
   shadowRadius: 3,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  actionIconSvg: {
    width: 22,
    height: 22,
    marginRight: 16,
    color: '#667EEA',
  },
  actionText: { fontSize: 16, color: '#2D3748', fontWeight: '600' },
});

export default ProfissionalHomeScreen;