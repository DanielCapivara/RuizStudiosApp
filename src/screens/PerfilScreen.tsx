// src/screens/PerfilScreen.tsx
// ARQUIVO COMPLETO (COM O BOTÃO DE SEGURANÇA)

import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  SafeAreaView, 
  StyleSheet, 
  TouchableOpacity,
  Image,
  TextInput,
  Alert,
  ActivityIndicator,
  ScrollView,
  PermissionsAndroid,
  Platform
} from 'react-native';

// Imports de Navegação
import { DrawerScreenProps } from '@react-navigation/drawer';
import { RootStackParamList } from '../../App';

// Imports do Firebase
import auth, { FirebaseAuthTypes } from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import storage from '@react-native-firebase/storage';

// Imports da Biblioteca de Imagem
import { launchImageLibrary, ImagePickerResponse } from 'react-native-image-picker';

// Ícones SVG
import Svg, { Path, SvgProps } from 'react-native-svg';
const BackArrowIcon: React.FC<SvgProps> = (props) => (
  <Svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="#1A202C" width={24} height={24} {...props}>
    <Path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
  </Svg>
);

// --- 🔥 MUDANÇA 1: ADICIONAR ÍCONE DE SEGURANÇA ---
const ShieldIcon: React.FC<SvgProps> = (props) => (
  <Svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="#4A5568" width={24} height={24} {...props}>
    <Path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.333 9-6.03 9-11.623 0-1.662-.36-3.223-1.002-4.664A11.95 11.95 0 0012 2.764h.001z" />
  </Svg>
);
// --- FIM DA MUDANÇA 1 ---

// Tipo de Perfil do Cliente
type ClientProfile = {
  name: string;
  primeiroNome: string;
  email: string;
  image?: string;
};

type Props = DrawerScreenProps<RootStackParamList, 'Perfil'>;

// Função para pedir permissão (SÓ PARA ANDROID)
const requestGalleryPermission = async () => {
  if (Platform.OS !== 'android') return true;
  try {
    if (Platform.Version >= 33) {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES,
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    } else {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    }
  } catch (err) {
    console.warn(err);
    return false;
  }
};


export default function PerfilScreen({ navigation }: Props) {
  const [user] = useState<FirebaseAuthTypes.User | null>(auth().currentUser);
  
  // States para o formulário
  const [loading, setLoading] = useState(true); 
  const [saving, setSaving] = useState(false); 
  const [uploading, setUploading] = useState(false); 

  // States dos dados do usuário
  const [name, setName] = useState('');
  const [primeiroNome, setPrimeiroNome] = useState('');
  const [imageUri, setImageUri] = useState<string | null>(null);

  // 1. BUSCAR DADOS DO PERFIL QUANDO A TELA ABRE
  useEffect(() => {
    if (user) {
      const subscriber = firestore()
        .collection('clients')
        .doc(user.uid)
        .onSnapshot(documentSnapshot => {
          if (documentSnapshot.exists) {
            const data = documentSnapshot.data() as ClientProfile;
            setName(data.name || '');
            setPrimeiroNome(data.primeiroNome || '');
            setImageUri(data.image || null); 
            setLoading(false);
          } else {
            console.log("Usuário não encontrado no Firestore!");
            setLoading(false);
          }
        });
      
      return () => subscriber();
    }
  }, [user]);

  // 2. FUNÇÃO PARA ESCOLHER A FOTO DA GALERIA
  const handleChoosePhoto = async () => {
    const hasPermission = await requestGalleryPermission();
    if (!hasPermission) {
      Alert.alert('Permissão Negada', 'Precisamos da sua permissão para acessar a galeria de fotos.');
      return;
    }
    
    launchImageLibrary({ mediaType: 'photo', quality: 0.7 }, (response: ImagePickerResponse) => {
      if (response.didCancel) {
        console.log('Usuário cancelou a seleção');
      } else if (response.errorCode) {
        Alert.alert('Erro', 'Não foi possível selecionar a imagem.');
      } else if (response.assets && response.assets.length > 0) {
        setImageUri(response.assets[0].uri || null);
      }
    });
  };

  // 3. FUNÇÃO PARA SALVAR TUDO (UPLOAD + FIRESTORE)
  const handleUpdateProfile = async () => {
    if (!name || !primeiroNome) {
      Alert.alert('Erro', 'Nome e Primeiro Nome são obrigatórios.');
      return;
    }
    if (!user) return;

    setSaving(true);
    let newImageUrl = imageUri; 

    // Passo A: Se a imagem mudou (é um arquivo local), faça o UPLOAD
    if (imageUri && imageUri.startsWith('file://')) {
      setUploading(true);
      const filename = imageUri.substring(imageUri.lastIndexOf('/') + 1);
      const storageRef = storage().ref(`profile_images/${user.uid}/${filename}`);
      
      try {
        await storageRef.putFile(imageUri); 
        newImageUrl = await storageRef.getDownloadURL(); 
        setUploading(false);
      } catch (e) {
        console.error(e);
        Alert.alert('Erro no Upload', 'Não foi possível salvar sua foto.');
        setSaving(false);
        setUploading(false);
        return;
      }
    }

    // Passo B: Salve os dados no FIRESTORE
    try {
      await firestore().collection('clients').doc(user.uid).update({
        name: name,
        primeiroNome: primeiroNome,
        image: newImageUrl,
      });

      // Atualiza o perfil do Auth
      await user.updateProfile({ 
        displayName: primeiroNome,
        photoURL: newImageUrl,
      });

      setSaving(false);
      Alert.alert('Sucesso!', 'Seu perfil foi atualizado.');
      navigation.goBack(); // Volta para a Home

    } catch (e) {
      console.error(e);
      Alert.alert('Erro', 'Não foi possível salvar seu perfil.');
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#667EEA" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <BackArrowIcon />
            <Text style={styles.link}>Voltar</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.title}>Meu Perfil</Text>

        {/* --- Upload de Foto --- */}
        <View style={styles.avatarContainer}>
          <Image
            style={styles.avatar}
            source={imageUri ? { uri: imageUri } : require('../assets/logo.png')} 
          />
          <TouchableOpacity style={styles.avatarButton} onPress={handleChoosePhoto}>
            <Text style={styles.avatarButtonText}>Mudar Foto</Text>
          </TouchableOpacity>
          {uploading && <ActivityIndicator style={{marginTop: 10}} color="#667EEA" />}
        </View>

        {/* --- Campos de Texto --- */}
        <Text style={styles.label}>Nome Completo *</Text>
        <TextInput
          style={styles.input}
          placeholder="Seu nome completo"
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
        />

        <Text style={styles.label}>Primeiro Nome (para saudação) *</Text>
        <TextInput
          style={styles.input}
          placeholder="Como prefere ser chamado"
          value={primeiroNome}
          onChangeText={setPrimeiroNome}
          autoCapitalize="words"
        />
        
        <Text style={styles.label}>Email (não pode ser alterado)</Text>
        <TextInput
          style={[styles.input, styles.inputDisabled]}
          value={user?.email || ''}
          editable={false}
        />

        {/* --- Botão Salvar --- */}
        <TouchableOpacity 
          style={styles.saveButton} 
          onPress={handleUpdateProfile}
          disabled={saving || uploading}
        >
          <Text style={styles.saveButtonText}>
            {saving ? 'Salvando...' : 'Salvar Alterações'}
          </Text>
        </TouchableOpacity>

        {/* --- 🔥 MUDANÇA 2: ADICIONAR SEÇÃO DE SEGURANÇA --- */}
        <Text style={styles.sectionTitle}>Segurança</Text>
        <TouchableOpacity 
          style={styles.securityButton}
          onPress={() => navigation.navigate('Seguranca')} // <-- Navega para a nova tela
        >
          <ShieldIcon />
          <Text style={styles.securityButtonText}>Mudar Email ou Senha</Text>
        </TouchableOpacity>
        {/* --- FIM DA MUDANÇA 2 --- */}

      </ScrollView>
    </SafeAreaView>
  );
}

// --- ESTILOS ---
const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#F7FAFC' 
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  scrollContent: { 
    flexGrow: 1, 
    padding: 20 
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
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
    marginBottom: 24,
    color: '#1A202C',
  },
  avatarContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  avatar: {
    width: 140,
    height: 140,
    borderRadius: 70, 
    backgroundColor: '#E2E8F0',
    borderWidth: 4,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
  },
  avatarButton: {
    position: 'absolute',
    bottom: 0,
    right: '25%', 
    backgroundColor: '#1A202C',
    padding: 8,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#FFFFFF'
  },
  avatarButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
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
    marginTop: 16,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  
  // --- 🔥 MUDANÇA 3: ADICIONAR OS NOVOS ESTILOS ---
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1A202C',
    marginTop: 32, // Espaço acima
    marginBottom: 16,
  },
  securityButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 16,
    borderRadius: 12,
    marginBottom: 32, // Espaço no final
  },
  securityButtonText: {
    fontSize: 16,
    color: '#4A5568',
    fontWeight: '600',
    marginLeft: 12,
  }
  // --- FIM DA MUDANÇA 3 ---
});