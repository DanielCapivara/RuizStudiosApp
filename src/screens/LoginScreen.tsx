// src/screens/LoginScreen.tsx
// ARQUIVO COMPLETO E CORRIGIDO (com o link de cadastro "inteligente")

import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, StyleSheet, SafeAreaView, Image } from 'react-native';

// --- Imports do Firebase e Google ---
import auth from '@react-native-firebase/auth';
import { GoogleSignin, statusCodes } from '@react-native-google-signin/google-signin';
// --- Fim dos Imports ---

import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../App'; // Importa os tipos do App.tsx

// Os Props agora incluem 'route', que nos dá os parâmetros
type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

// --- Configuração do Google Sign-In ---
GoogleSignin.configure({
  webClientId: '242345899781-kn3pldfbo3esv3qnngnee1msh530cd77.apps.googleusercontent.com',
});
// --- Fim da Configuração ---


const LoginScreen: React.FC<Props> = ({ navigation, route }) => {
  // Recebe o 'userType' que a WelcomeScreen enviou
  const userType = route.params?.userType || 'cliente';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // --- Função de Login (Email/Senha) ---
  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Erro', 'Preencha email e senha');
      return;
    }
    try {
      await auth().signInWithEmailAndPassword(email.trim(), password);
    } catch (error: any) {
      Alert.alert('Erro', error.message || 'Falha no login');
    }
  };

  // --- Função de Login (Google) ---
  const handleGoogleLogin = async () => {
    try {
      await GoogleSignin.hasPlayServices();
      const { idToken } = await GoogleSignin.signIn();
      const googleCredential = auth.GoogleAuthProvider.credential(idToken);
      await auth().signInWithCredential(googleCredential);
    
    } catch (error: any) {
      if (error.code === statusCodes.SIGN_IN_CANCELLED) {
        Alert.alert('Cancelado', 'Login com Google cancelado.');
      } // ... (outros 'else if'...)
      else {
        Alert.alert('Erro de Login', error.message);
      }
    }
  };
  // --- Fim das Funções ---

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        
        <Image
          source={require('../assets/logo.png')} // <-- VERIFIQUE ESTE CAMINHO
          style={styles.logo}
        />

        <Text style={styles.title}>
          Login do {userType === 'cliente' ? 'Cliente' : 'Profissional'}
        </Text>

        {/* --- Formulário de Email/Senha --- */}
        <TextInput
          style={styles.input}
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <TextInput
          style={styles.input}
          placeholder="Senha"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        {/* --- Botão de Email/Senha --- */}
        <TouchableOpacity style={styles.button} onPress={handleLogin}>
          <Text style={styles.buttonText}>Entrar</Text>
        </TouchableOpacity>

        {/* --- Botão do Google --- */}
        <TouchableOpacity 
          style={[styles.button, styles.googleButton]} 
          onPress={handleGoogleLogin}
        >
          <Text style={[styles.buttonText, styles.googleButtonText]}>
            Entrar com Google
          </Text>
        </TouchableOpacity>
        
        {/* 🔥 MUDANÇA 3: O LINK DE CADASTRO "INTELIGENTE" */}
        <TouchableOpacity 
          onPress={() => {
            if (userType === 'cliente') {
              // Se for cliente, vai para a tela de cliente
              navigation.navigate('TelaCadastro', { userType: 'cliente' });
            } else {
              // Se for profissional, vai para a tela de profissional
              navigation.navigate('TelaCadastroProfissional', { userType: 'profissional' });
            }
          }}
        >
          <Text style={styles.link}>Não tem conta? Cadastre-se</Text>
        </TouchableOpacity>

        {/* --- Link para Voltar --- */}
        <TouchableOpacity 
          onPress={() => navigation.navigate('Welcome')}
        >
          <Text style={styles.link}>Voltar ao Seletor</Text>
        </TouchableOpacity>

      </View>
    </SafeAreaView>
  );
};

// --- Estilos ---
const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#F7FAFC',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  logo: {
    width: 120,
    height: 120,
    borderRadius: 60,
    resizeMode: 'cover',
    marginBottom: 32,
    alignSelf: 'center',
  },
  title: { 
    fontSize: 28, 
    fontWeight: 'bold', 
    textAlign: 'center', 
    marginBottom: 32,
    color: '#1A202C',
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    fontSize: 16,
  },
  button: {
    backgroundColor: '#1A202C',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  googleButton: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    elevation: 2,
    shadowOpacity: 0.05,
  },
  googleButtonText: {
    color: '#1A202C',
  },
  link: { 
    marginTop: 16, 
    color: '#667EEA', 
    textAlign: 'center', 
    fontWeight: 'bold',
    fontSize: 15,
  },
});

export default LoginScreen;