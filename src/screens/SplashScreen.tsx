// src/screens/SplashScreen.tsx
import React from 'react';
import { View, StyleSheet, SafeAreaView, Text, Image } from 'react-native';

const SplashScreen: React.FC<any> = () => {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Image
          source={require('../assets/logo.png')}
          style={styles.logoImage}
          onError={(e) => console.log('Erro ao carregar logo:', e.nativeEvent.error)}
        />
        <Text style={styles.logoText}>RUIZSTUDIOS</Text>
        <Text style={styles.logoSubtext}>FISIOTERAPIA</Text>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#1A202C' },
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  logoImage: { width: 150, height: 150, borderRadius: 75, marginBottom: 16 },
  logoText: { fontSize: 22, fontWeight: 'bold', color: '#FFFFFF', marginTop: 8 },
  logoSubtext: { fontSize: 16, color: '#A0AEC0' },
});

export default SplashScreen;