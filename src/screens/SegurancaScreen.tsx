// src/screens/SegurancaScreen.tsx
// ARQUIVO COMPLETO E FUNCIONAL

import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  ScrollView
} from 'react-native';

// Imports de Navegação
import { DrawerScreenProps } from '@react-navigation/drawer';
import { RootStackParamList } from '../App'; // (Importa do App.tsx na raiz)
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

// Imports do Firebase (Auth e EmailAuthProvider)
import auth, { FirebaseAuthTypes } from '@react-native-firebase/auth';

// Ícone de "Voltar"
import Svg, { Path, SvgProps } from 'react-native-svg';
const BackArrowIcon: React.FC<SvgProps> = (props) => (
  <Svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="#1A202C" width={24} height={24} {...props}>
    <Path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
  </Svg>
);

type Props = DrawerScreenProps<RootStackParamList, 'Seguranca'>;

export default function SegurancaScreen({ navigation }: Props) {
  const [user] = useState<FirebaseAuthTypes.User | null>(auth().currentUser);
  
  // States para "Mudar Senha"
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [loadingPassword, setLoadingPassword] = useState(false);

  // States para "Mudar Email"
  const [currentPasswordForEmail, setCurrentPasswordForEmail] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [loadingEmail, setLoadingEmail] = useState(false);
  
  const insets = useSafeAreaInsets(); // Para o layout do "notch"

  // --- 1. FUNÇÃO DE REAUTENTICAÇÃO (O PASSO DE SEGURANÇA) ---
  const reauthenticate = (password: string): FirebaseAuthTypes.AuthCredential | null => {
    if (!user || !user.email) {
      Alert.alert('Erro', 'Usuário não encontrado.');
      return null;
    }
    return auth.EmailAuthProvider.credential(user.email, password);
  };

  // --- 2. FUNÇÃO PARA MUDAR A SENHA ---
  const handleChangePassword = async () => {
    // Validação
    if (!currentPassword || !newPassword || !confirmNewPassword) {
      Alert.alert('Erro', 'Preencha todos os campos de senha.');
      return;
    }
    if (newPassword.length < 6) {
      Alert.alert('Senha Fraca', 'A nova senha precisa de no mínimo 6 caracteres.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      Alert.alert('Erro', 'As novas senhas não coincidem.');
      return;
    }

    setLoadingPassword(true);
    try {
      // Passo A: Pegar a credencial (senha atual)
      const credential = reauthenticate(currentPassword);
      if (!credential) {
        setLoadingPassword(false);
        return;
      }

      // Passo B: Reautenticar o usuário
      await user!.reauthenticateWithCredential(credential);

      // Passo C: Se a senha atual estava correta, atualizar para a nova
      await user!.updatePassword(newPassword);

      setLoadingPassword(false);
      Alert.alert('Sucesso!', 'Sua senha foi atualizada.');
      // Limpa os campos
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');

    } catch (error: any) {
      setLoadingPassword(false);
      if (error.code === 'auth/wrong-password') {
        Alert.alert('Erro', 'A sua "Senha Atual" está incorreta.');
      } else {
        Alert.alert('Erro', error.message);
      }
    }
  };
  
  // --- 3. FUNÇÃO PARA MUDAR O EMAIL ---
  const handleChangeEmail = async () => {
    // Validação
    if (!currentPasswordForEmail || !newEmail) {
      Alert.alert('Erro', 'Preencha a senha atual e o novo email.');
      return;
    }
    
    setLoadingEmail(true);
    try {
      // Passo A: Pegar a credencial (senha atual)
      const credential = reauthenticate(currentPasswordForEmail);
      if (!credential) {
        setLoadingEmail(false);
        return;
      }
      
      // Passo B: Reautenticar o usuário
      await user!.reauthenticateWithCredential(credential);
      
      // Passo C: Se a senha estava correta, atualizar o email
      await user!.updateEmail(newEmail.trim());

      setLoadingEmail(false);
      Alert.alert(
        'Sucesso!', 
        'Seu email foi atualizado. Por favor, faça login novamente com o novo email.',
        [{ text: 'OK', onPress: () => auth().signOut() }] // Força o logout
      );

    } catch (error: any) {
      setLoadingEmail(false);
      if (error.code === 'auth/wrong-password') {
        Alert.alert('Erro', 'A sua "Senha Atual" está incorreta.');
      } else if (error.code === 'auth/email-already-in-use') {
        Alert.alert('Erro', 'Este novo email já está em uso por outra conta.');
      } else {
        Alert.alert('Erro', error.message);
      }
    }
  };


  // A tela principal
  return (
    <View style={styles.container}>
      
      {/* Header (com o paddingTop dinâmico) */}
      <View style={[styles.header, { paddingTop: insets.top }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <BackArrowIcon />
          <Text style={styles.link}>Voltar para o Perfil</Text>
        </TouchableOpacity>
      </View>

      <ScrollView 
        contentContainerStyle={[
          styles.scrollContent, 
          { paddingBottom: insets.bottom || 20 } // Padding seguro na parte de baixo
        ]}
      >
        <Text style={styles.title}>Segurança da Conta</Text>

        {/* --- Formulário Mudar Senha --- */}
        <View style={styles.formSection}>
          <Text style={styles.sectionTitle}>Mudar Senha</Text>
          <Text style={styles.label}>Senha Atual *</Text>
          <TextInput
            style={styles.input}
            placeholder="Sua senha atual"
            value={currentPassword}
            onChangeText={setCurrentPassword}
            secureTextEntry
          />
          <Text style={styles.label}>Nova Senha *</Text>
          <TextInput
            style={styles.input}
            placeholder="Mínimo 6 caracteres"
            value={newPassword}
            onChangeText={setNewPassword}
            secureTextEntry
          />
          <Text style={styles.label}>Confirmar Nova Senha *</Text>
          <TextInput
            style={styles.input}
            placeholder="Repita a nova senha"
            value={confirmNewPassword}
            onChangeText={setConfirmNewPassword}
            secureTextEntry
          />
          <TouchableOpacity 
            style={styles.saveButton} 
            onPress={handleChangePassword}
            disabled={loadingPassword}
          >
            <Text style={styles.saveButtonText}>
              {loadingPassword ? 'Atualizando...' : 'Atualizar Senha'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* --- Formulário Mudar Email --- */}
        <View style={styles.formSection}>
          <Text style={styles.sectionTitle}>Mudar Email</Text>
          <Text style={styles.label}>Email Atual</Text>
          <TextInput
            style={[styles.input, styles.inputDisabled]}
            value={user?.email || ''}
            editable={false}
          />
          <Text style={styles.label}>Senha Atual *</Text>
          <TextInput
            style={styles.input}
            placeholder="Sua senha atual para confirmar"
            value={currentPasswordForEmail}
            onChangeText={setCurrentPasswordForEmail}
            secureTextEntry
          />
          <Text style={styles.label}>Novo Email *</Text>
          <TextInput
            style={styles.input}
            placeholder="seu.novo.email@provedor.com"
            value={newEmail}
            onChangeText={setNewEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <TouchableOpacity 
            style={styles.saveButton} 
            onPress={handleChangeEmail}
            disabled={loadingEmail}
          >
            <Text style={styles.saveButtonText}>
              {loadingEmail ? 'Atualizando...' : 'Atualizar Email'}
            </Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </View>
  );
}

// --- ESTILOS ---
const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#FFFFFF' // Fundo branco (para o notch)
  },
  scrollContent: { 
    flexGrow: 1, 
    padding: 20,
    backgroundColor: '#F7FAFC' // Fundo cinza claro
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  link: { 
    color: '#667EEA', 
    fontSize: 16, 
    marginLeft: 8,
    fontWeight: '500',
  },
  title: { 
    fontSize: 32,
    fontWeight: 'bold', 
    marginBottom: 16,
    color: '#1A202C',
  },
  formSection: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1A202C',
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    paddingBottom: 10,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4A5568',
    marginBottom: 8,
    marginLeft: 4,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
    fontSize: 16,
    color: '#1A202C',
  },
  inputDisabled: {
    backgroundColor: '#F7FAFC', 
    color: '#718096',
  },
  saveButton: {
    backgroundColor: '#667EEA',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});