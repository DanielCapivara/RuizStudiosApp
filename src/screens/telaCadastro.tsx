// src/screens/telaCadastro.tsx
// VERSÃO ROBUSTA (CLIENTE) - COM "PRIMEIRO NOME"

import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, StyleSheet, SafeAreaView, ScrollView } from 'react-native';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../App';

type Props = NativeStackScreenProps<RootStackParamList, 'TelaCadastro'>;

const TelaCadastro: React.FC<Props> = ({ navigation, route }) => {
  // O 'userType' vem da tela de Login
  const { userType } = route.params;

  const [name, setName] = useState(''); // Nome Completo
  const [primeiroNome, setPrimeiroNome] = useState(''); // Nome de Saudação
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState(''); // Confirmação
  const [loading, setLoading] = useState(false); // Para o botão

  const handleRegister = async () => {
    // --- 1. VALIDAÇÃO ROBUSTA ---
    if (!name || !primeiroNome || !email || !password || !confirmPassword) {
      Alert.alert('Erro', 'Preencha todos os campos obrigatórios');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Senha Fraca', 'A senha precisa de no mínimo 6 caracteres.');
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('Erro', 'As senhas não coincidem.');
      return;
    }
    // --- Fim da Validação ---

    setLoading(true); // Trava o botão
    try {
      // 2. Criar usuário no Auth
      const { user } = await auth().createUserWithEmailAndPassword(email.trim(), password);
      await user.updateProfile({ displayName: primeiroNome }); // Salva o nome amigável no Auth

      // 3. Criar os documentos no Firestore (Padrão "Real-World")
      const batch = firestore().batch();

      // Doc 1: Na coleção 'users' (para controle de login)
      const userRef = firestore().collection('users').doc(user.uid);
      batch.set(userRef, {
        uid: user.uid,
        email: email.trim().toLowerCase(),
        userType: 'cliente',
        createdAt: firestore.FieldValue.serverTimestamp(),
      });

      // Doc 2: Na coleção 'clients' (para perfil público do cliente)
      const clientRef = firestore().collection('clients').doc(user.uid);
      batch.set(clientRef, {
        uid: user.uid,
        name: name, // Nome Completo
        primeiroNome: primeiroNome, // Nome para saudação "Olá, ..."
        email: email.trim().toLowerCase(),
      });
      
      // 4. Executar as duas gravações no banco
      await batch.commit();

      // 5. O App.tsx vai detectar o login e redirecionar
      
    } catch (error: any) {
      setLoading(false); // Libera o botão
      if (error.code === 'auth/email-already-in-use') {
        Alert.alert('Erro', 'Este endereço de e-mail já está em uso.');
      } else {
        Alert.alert('Erro no Cadastro', error.message);
      }
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>Criar Conta de Cliente</Text>

        <TextInput
          style={styles.input}
          placeholder="Nome Completo *"
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
        />
        
        <TextInput
          style={styles.input}
          placeholder="Primeiro Nome (como prefere ser chamado) *"
          value={primeiroNome}
          onChangeText={setPrimeiroNome}
          autoCapitalize="words"
        />

        <TextInput
          style={styles.input}
          placeholder="Email *"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <TextInput
          style={styles.input}
          placeholder="Senha (mínimo 6 caracteres) *"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />
        <TextInput
          style={styles.input}
          placeholder="Confirmar Senha *"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          secureTextEntry
        />

        <TouchableOpacity 
          style={styles.button} 
          onPress={handleRegister} 
          disabled={loading} // Desativa o botão ao carregar
        >
          <Text style={styles.buttonText}>
            {loading ? 'Cadastrando...' : 'Cadastrar'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate('Login', { userType: 'cliente' })}>
          <Text style={styles.link}>Já tem conta? Faça login</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

// --- Estilos ---
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7FAFC' },
  scrollContent: { padding: 24, justifyContent: 'center', flexGrow: 1 },
  title: { fontSize: 28, fontWeight: 'bold', textAlign: 'center', marginBottom: 32, color: '#1A202C' },
  input: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E2E8F0', padding: 16, borderRadius: 12, marginBottom: 16, fontSize: 16, },
  button: { backgroundColor: '#1A202C', padding: 16, borderRadius: 12, alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 10, elevation: 5, },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  link: { marginTop: 24, color: '#667EEA', textAlign: 'center', fontWeight: 'bold', fontSize: 15, paddingBottom: 32, },
});

export default TelaCadastro;