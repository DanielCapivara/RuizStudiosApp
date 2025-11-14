// src/screens/ProfileScreen.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Image,
  ActivityIndicator,
  Platform
} from 'react-native';

import Svg, { Path, SvgProps } from 'react-native-svg';
import auth, { FirebaseAuthTypes } from '@react-native-firebase/auth';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';

/* ----------------------------- Icons ----------------------------- */

const BackArrowIcon: React.FC<SvgProps> = (props) => (
  <Svg
    fill="none"
    viewBox="0 0 24 24"
    strokeWidth={1.5}
    stroke="currentColor"
    {...props}
  >
    <Path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
  </Svg>
);

/* ----------------------------- Types ----------------------------- */

type User = FirebaseAuthTypes.User;
type Props = NativeStackScreenProps<RootStackParamList, 'ProfileScreen'>;

/* ----------------------------- Screen ----------------------------- */

const ProfileScreen: React.FC<Props> = ({ navigation }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  /* ✅ Listener do estado de autenticação (melhor abordagem) */
  useEffect(() => {
    const unsubscribe = auth().onAuthStateChanged((usr) => {
      setUser(usr);
      setIsLoading(false);
    });

    return unsubscribe;
  }, []);

  /* ✅ Gera cor única usando o UID */
  const getAvatarColor = (uid: string) => {
    let hash = 0;
    for (let i = 0; i < uid.length; i++) {
      hash = uid.charCodeAt(i) + ((hash << 5) - hash);
    }

    let color = '#';
    for (let i = 0; i < 3; i++) {
      const value = (hash >> (i * 8)) & 0xff;
      color += ('00' + value.toString(16)).slice(-2);
    }

    return color;
  };

  /* ✅ Gera iniciais de forma mais estável */
  const getInitials = (user: User) => {
    if (user.displayName) {
      const parts = user.displayName.trim().split(/\s+/);
      return parts.map((p) => p[0]).join('').substring(0, 2).toUpperCase();
    }
    if (user.email) {
      return user.email[0].toUpperCase();
    }
    return 'U';
  };

  /* Loading */
  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#667EEA" />
      </View>
    );
  }

  /* Usuário não autenticado */
  if (!user) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          <Text style={styles.errorText}>Erro: Utilizador não encontrado.</Text>

          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backButtonText}>Voltar</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  /* Perfil carregado */
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <BackArrowIcon stroke="#1A202C" width={24} height={24} />
          </TouchableOpacity>

          <Text style={styles.pageTitle}>Meu Perfil</Text>

          <View style={styles.backButton} />
        </View>

        {/* Profile */}
        <View style={styles.profileContainer}>
          <View
            style={[
              styles.avatarPlaceholder,
              { backgroundColor: getAvatarColor(user.uid) }
            ]}
          >
            {user.photoURL ? (
              <Image source={{ uri: user.photoURL }} style={styles.avatarImage} />
            ) : (
              <Text style={styles.initialsText}>{getInitials(user)}</Text>
            )}
          </View>

          <Text style={styles.displayName}>
            {user.displayName || 'Nome não definido'}
          </Text>

          <Text style={styles.uidText}>ID: {user.uid.substring(0, 8)}...</Text>
        </View>

        {/* Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Detalhes da Conta</Text>

          <View style={styles.infoCard}>
            <Text style={styles.infoLabel}>E-mail</Text>
            <Text style={styles.infoValue}>{user.email || 'Não disponível'}</Text>
          </View>

          <View style={styles.infoCard}>
            <Text style={styles.infoLabel}>Telefone</Text>
            <Text style={[styles.infoValue, styles.editableValue]}>
              {user.phoneNumber || 'Adicionar telefone'}
            </Text>
          </View>

          <View style={styles.infoCard}>
            <Text style={styles.infoLabel}>Membro desde</Text>
            <Text style={styles.infoValue}>
              {user.metadata?.creationTime
                ? new Date(user.metadata.creationTime).toLocaleDateString('pt-BR')
                : 'Data indisponível'}
            </Text>
          </View>
        </View>

        {/* Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Ações</Text>

          <TouchableOpacity style={styles.actionButton}>
            <Text style={styles.actionButtonText}>Alterar Senha</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton}>
            <Text style={styles.actionButtonText}>Editar Perfil</Text>
          </TouchableOpacity>
        </View>

        {/* Delete */}
        <TouchableOpacity style={styles.deleteButton}>
          <Text style={styles.deleteButtonText}>Eliminar Conta</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

/* ----------------------------- Styles ----------------------------- */

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F7FAFC',
    paddingTop: Platform.OS === 'android' ? 25 : 0
  },

  scrollContainer: {
    padding: 20,
    flexGrow: 1,
    paddingBottom: 50
  },

  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F7FAFC'
  },

  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },

  errorText: {
    fontSize: 18,
    color: '#E53E3E',
    textAlign: 'center',
    margin: 20
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 30
  },

  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center'
  },

  backButtonText: { color: '#006D77', fontSize: 16 },

  pageTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1A202C'
  },

  profileContainer: {
    alignItems: 'center',
    marginBottom: 40,
    paddingHorizontal: 20
  },

  avatarPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
    overflow: 'hidden'
  },

  initialsText: { fontSize: 40, fontWeight: 'bold', color: '#FFFFFF' },

  avatarImage: { width: '100%', height: '100%', resizeMode: 'cover' },

  displayName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1A202C',
    marginBottom: 5,
    textAlign: 'center'
  },

  uidText: { fontSize: 14, color: '#718096' },

  section: { marginBottom: 30, width: '100%' },

  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1A202C',
    marginBottom: 15
  },

  infoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0'
  },

  infoLabel: { fontSize: 12, color: '#A0AEC0', marginBottom: 4 },

  infoValue: { fontSize: 16, color: '#2D3748', fontWeight: '500' },

  editableValue: { color: '#006D77', fontWeight: '600' },

  actionButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 18,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0'
  },

  actionButtonText: { fontSize: 16, color: '#2D3748', fontWeight: '600' },

  deleteButton: {
    backgroundColor: '#FED7D7',
    borderRadius: 12,
    padding: 18,
    marginTop: 20,
    alignItems: 'center'
  },

  deleteButtonText: {
    fontSize: 16,
    color: '#E53E3E',
    fontWeight: 'bold'
  }
});

export default ProfileScreen;
