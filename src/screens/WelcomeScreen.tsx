// src/screens/WelcomeScreen.tsx
// Este é o novo código para o "Seletor de Perfil"

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, Image } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../App'; // Importando os tipos do App.tsx

// Definindo os tipos de navegação para esta tela
type Props = NativeStackScreenProps<RootStackParamList, 'Welcome'>;

// O componente da tela
const WelcomeScreen: React.FC<Props> = ({ navigation }) => {
  
  const goToLogin = (userType: 'cliente' | 'profissional') => {
    // Nós navegamos para a tela de Login, mas passamos um "parâmetro"
    // dizendo que tipo de usuário ele é.
    navigation.navigate('Login', { userType: userType });
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        
        {/* Logo */}
        <Image
          // Certifique-se de que o caminho para sua logo está correto
          source={require('../assets/logo.png')} // <-- VERIFIQUE ESTE CAMINHO
          style={styles.logo}
        />

        <Text style={styles.title}>Bem-vindo!</Text>
        <Text style={styles.subtitle}>Como você gostaria de acessar?</Text>

        {/* Botão para Cliente */}
        <TouchableOpacity 
          style={styles.button} 
          onPress={() => goToLogin('cliente')}
        >
          <Text style={styles.buttonText}>Sou Cliente</Text>
        </TouchableOpacity>

        {/* Botão para Profissional */}
        <TouchableOpacity 
          style={[styles.button, styles.buttonOutline]} 
          onPress={() => goToLogin('profissional')}
        >
          <Text style={styles.buttonOutlineText}>Sou Profissional</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

// Estilos
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7FAFC',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
 logo: {
    width: 320,  // Aumenta a largura para 220px
    height: 320, // Aumenta a altura para 220px
    borderRadius: 110, // Metade de 220 para fazer um círculo perfeito
    resizeMode: 'cover',
    marginBottom: 48,
    // borderWidth: 2,
    // borderColor: '#E2E8F0', 
  },
  title: {
    fontSize: 32, // Diminuí um pouco
    fontWeight: 'bold',
    color: '#1A202C',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 18,
    color: '#718096',
    marginBottom: 48,
    textAlign: 'center',
  },
  button: {
    backgroundColor: '#1A202C', // Mudei para a cor dos seus botões antigos
    paddingVertical: 18,
    width: '100%',
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  buttonOutline: {
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#1A202C', // Mudei para a cor dos seus botões antigos
    shadowColor: '#FFF', // Sem sombra
    elevation: 0,
  },
  buttonOutlineText: {
    color: '#1A202C', // Mudei para a cor dos seus botões antigos
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default WelcomeScreen;