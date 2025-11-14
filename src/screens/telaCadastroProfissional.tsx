// src/screens/telaCadastroProfissional.tsx
// VERSÃO ROBUSTA (PROFISSIONAL) - COM "PRIMEIRO NOME" E VALIDAÇÃO

import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, StyleSheet, SafeAreaView, ScrollView } from 'react-native';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../App';

type Props = NativeStackScreenProps<RootStackParamList, 'TelaCadastroProfissional'>;

const TelaCadastroProfissional: React.FC<Props> = ({ navigation, route }) => {
  const [loading, setLoading] = useState(false);

  // Campos Básicos de Auth
  const [name, setName] = useState(''); // Nome Completo
  const [primeiroNome, setPrimeiroNome] = useState(''); // Nome de Saudação
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState(''); // Confirmação

  // Campos "Robustos" do Perfil Profissional
  const [specialty, setSpecialty] = useState('');
  const [registro, setRegistro] = useState(''); // (CREFITO, etc)
  const [phone, setPhone] = useState(''); // Telefone/WhatsApp
  const [description, setDescription] = useState('');
  // TODO: Adicionar upload de imagem

  const handleRegisterProfessional = async () => {
    // --- 1. VALIDAÇÃO ROBUSTA ---
    if (!name || !primeiroNome || !email || !password || !confirmPassword || !specialty || !registro || !phone) {
      Alert.alert('Erro', 'Preencha todos os campos com *');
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

    setLoading(true);
    try {
      // 2. Criar usuário no Auth
      const { user } = await auth().createUserWithEmailAndPassword(email.trim(), password);
      // Salva o nome amigável no Auth
      await user.updateProfile({ displayName: primeiroNome });

      // 3. Criar os documentos no Firestore (O Padrão "Real-World")
      const batch = firestore().batch();

      // Doc 1: Na coleção 'users' (para controle de login)
      const userRef = firestore().collection('users').doc(user.uid);
      batch.set(userRef, {
        uid: user.uid,
        email: email.trim().toLowerCase(),
        userType: 'profissional', // <-- TIPO PROFISSIONAL
        createdAt: firestore.FieldValue.serverTimestamp(),
      });

      // Doc 2: Na coleção 'professionals' (para perfil público)
      const professionalRef = firestore().collection('professionals').doc(user.uid);
      batch.set(professionalRef, {
        uid: user.uid,
        name: name, // Nome Completo
        primeiroNome: primeiroNome, // Nome de Saudação
        email: email.trim().toLowerCase(),
        phone: phone,
        specialty: specialty,
        registro: registro,
        description: description || '', // Opcional
        rating: 5.0, // Nota inicial padrão
        image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80', // Imagem padrão
      });
      
      // 4. Executar as duas gravações no banco
      await batch.commit();

      // 5. O App.tsx vai detectar o login e redirecionar
      
    } catch (error: any) {
      setLoading(false);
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
        <Text style={styles.title}>Cadastro Profissional</Text>
        
        <Text style={styles.sectionTitle}>Informações de Acesso</Text>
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

        <Text style={styles.sectionTitle}>Perfil Profissional</Text>
        <TextInput
          style={styles.input}
          placeholder="Especialidade (ex: Fisioterapia, Pilates) *"
          value={specialty}
          onChangeText={setSpecialty}
          autoCapitalize="sentences"
        />
        <TextInput
          style={styles.input}
          placeholder="Nº de Registro (ex: CREFITO 12345) *"
          value={registro}
          onChangeText={setRegistro}
        />
        <TextInput
          style={styles.input}
          placeholder="Telefone / WhatsApp *"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
        />
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Breve Descrição / Biografia (opcional)"
          value={description}
          onChangeText={setDescription}
          multiline={true}
          numberOfLines={4}
          autoCapitalize="sentences"
        />

        <TouchableOpacity 
          style={styles.button} 
          onPress={handleRegisterProfessional} 
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? 'Cadastrando...' : 'Finalizar Cadastro'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate('Login', { userType: 'profissional' })}>
          <Text style={styles.link}>Já tem conta? Faça login</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

// --- (Estilos) ---
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7FAFC' },
  scrollContent: { padding: 24, justifyContent: 'center' },
  title: { fontSize: 28, fontWeight: 'bold', textAlign: 'center', marginBottom: 24, color: '#1A202C' },
  sectionTitle: { fontSize: 18, fontWeight: '600', color: '#4A5568', marginTop: 8, marginBottom: 16, },
  input: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E2E8F0', padding: 16, borderRadius: 12, marginBottom: 16, fontSize: 16, },
  textArea: { height: 100, textAlignVertical: 'top' },
  button: { backgroundColor: '#1A202C', padding: 16, borderRadius: 12, alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 10, elevation: 5, marginTop: 16, },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  link: { marginTop: 24, color: '#667EEA', textAlign: 'center', fontWeight: 'bold', fontSize: 15, paddingBottom: 32, },
});

export default TelaCadastroProfissional;