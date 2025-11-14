import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
  Image,
} from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {
  createDrawerNavigator,
  DrawerContentScrollView,
  DrawerItemList,
  DrawerContentComponentProps,
} from '@react-navigation/drawer';

// Firebase
import auth, { FirebaseAuthTypes } from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';

// --- Importação das Telas ---
import WelcomeScreen from './src/screens/WelcomeScreen';
import LoginScreen from './src/screens/LoginScreen';
import TelaCadastro from './src/screens/telaCadastro';
import TelaCadastroProfissional from './src/screens/telaCadastroProfissional';
import HomeScreen from './src/screens/HomeScreen';
import ProfissionalHomeScreen from './src/screens/ProfissionalHomeScreen';
import SplashScreen from './src/screens/SplashScreen';
import PerfilScreen from './src/screens/PerfilScreen';
import AppointmentsScreen from './src/screens/AppointmentsScreen';
import ChatListScreen from './src/screens/ChatListScreen';
import ChatScreen from './src/screens/ChatScreen';
import SegurancaScreen from './src/screens/SegurancaScreen';
import BookingScreen from './src/screens/BookingScreen';
import ClassBookingScreen from './src/screens/ClassBookingScreen';
import ScheduleScreen from './src/screens/ScheduleScreen';
import AppointmentDetailsScreen from './src/screens/AppointmentDetailsScreen';
import BuscarProfissionaisScreen from './src/screens/BuscarProfissionaisScreen';

// --- Ícone de Sair ---
import Svg, { Path, SvgProps } from 'react-native-svg';
const LogoutIcon: React.FC<SvgProps> = (props) => (
  <Svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="#E53E3E" width={20} height={20} {...props}>
    <Path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75"
    />
  </Svg>
);

// --- DEFINIÇÃO DE TIPOS ---
export type RootStackParamList = {
  Splash: undefined;
  Welcome: undefined;
  Login: { userType: 'cliente' | 'profissional' };
  TelaCadastro: { userType: 'cliente' };
  TelaCadastroProfissional: { userType: 'profissional' };
  ClientStack: undefined;
  ProfessionalStack: undefined;
  HomeScreen: undefined;
  Perfil: undefined;
  Appointments: undefined;
  ChatList: undefined;
  Chat: {
    professionalId: string;
    professionalName: string;
  };
  BuscarProfissionais: undefined;
  Seguranca: undefined;
  Booking: { professionalId: string };
  ClassBooking: { professionalId: string };
  Schedule: { appointmentToEdit?: any };
  AppointmentDetails: {
    id: string;
    title: string;
    professional: string;
    date: string;
    time: string;
    status: string;
  };
  ProfissionalHomeScreen: undefined;
};

// --- NAVEGADORES ---
const Stack = createNativeStackNavigator<RootStackParamList>();
const Drawer = createDrawerNavigator<RootStackParamList>();
const ChatStack = createNativeStackNavigator<RootStackParamList>();

// --- AuthStack ---
const AuthStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Welcome" component={WelcomeScreen} />
    <Stack.Screen name="Login" component={LoginScreen} />
    <Stack.Screen name="TelaCadastro" component={TelaCadastro} />
    <Stack.Screen name="TelaCadastroProfissional" component={TelaCadastroProfissional} />
  </Stack.Navigator>
);

// --- CustomDrawerContent ---
function CustomDrawerContent(props: DrawerContentComponentProps) {
  const handleLogout = () => {
    Alert.alert(
      'Sair',
      'Deseja realmente fazer logout?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Sair', style: 'destructive', onPress: () => auth().signOut() },
      ],
    );
  };

  return (
    <View style={{ flex: 1 }}>
      <DrawerContentScrollView {...props} contentContainerStyle={{ paddingTop: 0 }}>
        <View style={styles.drawerHeader}>
          <Image source={require('./src/assets/logo.png')} style={styles.drawerLogo} />
          <Text style={styles.drawerTitle}>RuizStudios</Text>
        </View>
        <DrawerItemList {...props} />
      </DrawerContentScrollView>
      <View style={styles.logoutSection}>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
          <LogoutIcon />
          <Text style={styles.logoutText}>Sair</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// --- ChatStackNavigator ---
const ChatStackNavigator = () => (
  <ChatStack.Navigator screenOptions={{ headerShown: false }}>
    <ChatStack.Screen name="ChatList" component={ChatListScreen} />
    <ChatStack.Screen name="BuscarProfissionais" component={BuscarProfissionaisScreen} />
    <ChatStack.Screen name="Chat" component={ChatScreen} />
  </ChatStack.Navigator>
);

// --- ClientStack ---
const ClientStack = () => (
  <Drawer.Navigator
    screenOptions={{
      headerShown: false,
      drawerActiveBackgroundColor: '#E6E6FF',
      drawerActiveTintColor: '#667EEA',
      drawerInactiveTintColor: '#1A202C',
      drawerLabelStyle: { fontSize: 16, fontWeight: '500' },
    }}
    drawerContent={(props) => <CustomDrawerContent {...props} />}>
    <Drawer.Screen name="HomeScreen" component={HomeScreen} options={{ title: 'Início' }} />
    <Drawer.Screen name="Perfil" component={PerfilScreen} />
    <Drawer.Screen name="Appointments" component={AppointmentsScreen} options={{ title: 'Agendamentos' }} />
    <Drawer.Screen
      name="ChatList"
      component={ChatStackNavigator}
      options={{ title: 'Mensagens' }}
    />
    <Drawer.Screen name="Seguranca" component={SegurancaScreen} options={{ drawerItemStyle: { height: 0 } }} />

    {/* TELAS OCULTAS */}
    <Drawer.Screen name="Booking" component={BookingScreen} options={{ drawerItemStyle: { display: 'none' } }} />
    <Drawer.Screen name="ClassBooking" component={ClassBookingScreen} options={{ drawerItemStyle: { display: 'none' } }} />
    <Drawer.Screen name="Schedule" component={ScheduleScreen} options={{ drawerItemStyle: { display: 'none' } }} />
    <Drawer.Screen name="AppointmentDetails" component={AppointmentDetailsScreen} options={{ drawerItemStyle: { display: 'none' } }} />
  </Drawer.Navigator>
);

// --- ProfessionalStack ---
const ProfessionalStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="ProfissionalHomeScreen" component={ProfissionalHomeScreen} />
  </Stack.Navigator>
);

// --- App Principal ---
function App(): React.JSX.Element {
  const [initializing, setInitializing] = useState(true);
  const [isSplashTimeOver, setSplashTimeOver] = useState(false);
  const [user, setUser] = useState<FirebaseAuthTypes.User | null>(null);
  const [userRole, setUserRole] = useState<'cliente' | 'profissional' | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setSplashTimeOver(true), 2000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    let firestoreSubscriber: (() => void) | undefined;
    const authSubscriber = auth().onAuthStateChanged((userAuth) => {
      setUser(userAuth);
      if (userAuth) {
        firestoreSubscriber = firestore()
          .collection('users')
          .doc(userAuth.uid)
          .onSnapshot((doc) => {
            if (doc.exists) {
              setUserRole(doc.data()?.userType || null);
            } else {
              setUserRole(null);
            }
            if (initializing) setInitializing(false);
          });
      } else {
        setUserRole(null);
        if (initializing) setInitializing(false);
      }
    });
    return () => {
      authSubscriber();
      firestoreSubscriber?.();
    };
  }, [initializing]);

  if (initializing || !isSplashTimeOver) return <SplashScreen />;
  if (!user) return <NavigationContainer><AuthStack /></NavigationContainer>;
  if (userRole === 'cliente') return <NavigationContainer><ClientStack /></NavigationContainer>;
  if (userRole === 'profissional') return <NavigationContainer><ProfessionalStack /></NavigationContainer>;
  return <SplashScreen />;
}

// --- ESTILOS ---
const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F7FAFC',
  },
  drawerHeader: {
    padding: 20,
    backgroundColor: '#F7FAFC',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  drawerLogo: { width: 80, height: 80, borderRadius: 40, marginBottom: 12 },
  drawerTitle: { fontSize: 18, fontWeight: 'bold', color: '#1A202C' },
  logoutSection: {
    paddingBottom: 20,
    paddingHorizontal: 20,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    backgroundColor: '#fff',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 18,
    paddingHorizontal: 20,
    marginTop: 20,
    backgroundColor: '#FED7D7',
    borderRadius: 12,
  },
  logoutText: {
    fontSize: 16,
    color: '#E53E3E',
    fontWeight: 'bold',
    marginLeft: 12,
  },
});

export default App;
