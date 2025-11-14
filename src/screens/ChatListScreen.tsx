// src/screens/ChatListScreen.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  SafeAreaView,
  Image,
  ActivityIndicator,
  StatusBar,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, SvgProps } from 'react-native-svg';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import { useIsFocused } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../App';

type Chat = {
  id: string;
  professionalId: string;
  professionalName: string;
  professionalImage: string;
  lastMessage: string;
  lastTime: string;
};

type Props = NativeStackScreenProps<RootStackParamList, 'ChatList'>;

/* ----------------------------- ÍCONE DE CHAT ---------------------------- */
const ChatIcon: React.FC<SvgProps> = (props) => (
  <Svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="#FFFFFF" width={20} height={20} {...props}>
    <Path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
  </Svg>
);

/* ----------------------------- ÍCONE DE BUSCA ---------------------------- */
const SearchIcon: React.FC<SvgProps> = (props) => (
  <Svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="#667EEA" width={24} height={24} {...props}>
    <Path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
  </Svg>
);

/* ----------------------------- ÍCONE DE + (NOVA CONVERSA) ---------------------------- */
const PlusIcon: React.FC<SvgProps> = (props) => (
  <Svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="#FFFFFF" width={28} height={28} {...props}>
    <Path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
  </Svg>
);

const ChatListScreen: React.FC<Props> = ({ navigation }) => {
  const [chats, setChats] = useState<Chat[]>([]);
  const [loading, setLoading] = useState(true);
  const user = auth().currentUser;
  const isFocused = useIsFocused();
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (!isFocused || !user) {
      setLoading(false);
      return;
    }

    setLoading(true);

    const unsubscribe = firestore()
      .collection('professionals')
      .onSnapshot(async (profSnapshot) => {
        const profMap = new Map();
        profSnapshot.forEach((doc) => {
          const data = doc.data();
          profMap.set(doc.id, {
            name: data.primeiroNome || data.name || 'Profissional',
            image: data.image || '',
          });
        });

        const chatPromises = Array.from(profMap.keys()).map(async (profId) => {
          if (profId === user.uid) return null;

          const chatId = [user.uid, profId].sort().join('_');
          const msgSnap = await firestore()
            .collection('chats')
            .doc(chatId)
            .collection('messages')
            .orderBy('createdAt', 'desc')
            .limit(1)
            .get();

          if (msgSnap.empty) return null;

          const msg = msgSnap.docs[0].data();
          const time = msg.createdAt?.toDate().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

          return {
            id: chatId,
            professionalId: profId,
            professionalName: profMap.get(profId).name,
            professionalImage: profMap.get(profId).image,
            lastMessage: msg.text || 'Mensagem',
            lastTime: time || '',
          };
        });

        const results = (await Promise.all(chatPromises)).filter(Boolean) as Chat[];
        setChats(results);
        setLoading(false);
      });

    return () => unsubscribe();
  }, [user, isFocused]);

  const renderChatItem = ({ item }: { item: Chat }) => (
    <TouchableOpacity
      style={styles.chatItem}
      onPress={() =>
        navigation.navigate('Chat', {
          professionalId: item.professionalId,
          professionalName: item.professionalName,
        })
      }
    >
      <Image
        source={item.professionalImage ? { uri: item.professionalImage } : { uri: 'https://i.pravatar.cc/150?img=3' }}
        style={styles.avatar}
        defaultSource={{ uri: 'https://i.pravatar.cc/150?img=3' }}
      />
      <View style={styles.chatContent}>
        <View style={styles.chatHeader}>
          <Text style={styles.name} numberOfLines={1}>
            {item.professionalName}
          </Text>
          <Text style={styles.time}>{item.lastTime}</Text>
        </View>
        <Text style={styles.lastMessage} numberOfLines={1}>
          {item.lastMessage}
        </Text>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
        <ActivityIndicator size="large" color="#667EEA" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      {/* CABEÇALHO COM TÍTULO E BUSCA */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Text style={styles.headerTitle}>Conversas</Text>
        <TouchableOpacity
          style={styles.searchButton}
          onPress={() => navigation.navigate('BuscarProfissionais')}
        >
          <SearchIcon />
        </TouchableOpacity>
      </View>

      {/* LISTA DE CHATS */}
      <FlatList
        data={chats}
        renderItem={renderChatItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={chats.length === 0 ? styles.listEmptyContainer : styles.listContent}
        ListEmptyComponent={() => (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Nenhum chat iniciado</Text>
            <TouchableOpacity
              style={styles.startChatButton}
              onPress={() => navigation.navigate('BuscarProfissionais')}
            >
              <ChatIcon style={{ marginRight: 8 }} />
              <Text style={styles.startChatButtonText}>Iniciar uma conversa</Text>
            </TouchableOpacity>
          </View>
        )}
      />

      {/* BOTÃO FLUTUANTE NOVA CONVERSA */}
      <TouchableOpacity
        style={[styles.fab, { bottom: insets.bottom + 20 }]}
        onPress={() => navigation.navigate('BuscarProfissionais')}
      >
        <PlusIcon />
      </TouchableOpacity>
    </SafeAreaView>
  );
};

/* -------------------------------- ESTILOS -------------------------------- */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7FAFC',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  /* CABEÇALHO */
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
    zIndex: 10,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1A202C',
  },
  searchButton: {
    padding: 8,
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
  },

  /* LISTA */
  listContent: {
    paddingHorizontal: 12,
    paddingTop: 8,
    paddingBottom: 80, // Espaço para o FAB
  },
  listEmptyContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 80,
  },

  /* ITENS */
  chatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: '#FFFFFF',
    marginBottom: 6,
    marginHorizontal: 12,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
    marginRight: 12,
    backgroundColor: '#E2E8F0',
  },
  chatContent: { flex: 1 },
  chatHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 3 },
  name: { fontSize: 16, fontWeight: 'bold', color: '#1A202C', flex: 1, marginRight: 10 },
  lastMessage: { fontSize: 14, color: '#718096', maxWidth: '90%' },
  time: { fontSize: 12, color: '#A0AEC0' },

  /* LISTA VAZIA */
  emptyContainer: { alignItems: 'center', padding: 20 },
  emptyText: { fontSize: 18, color: '#A0AEC0', marginBottom: 20 },
  startChatButton: {
    flexDirection: 'row',
    backgroundColor: '#667EEA',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  startChatButtonText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 16 },

  /* BOTÃO FLUTUANTE */
  fab: {
    position: 'absolute',
    right: 20,
    backgroundColor: '#667EEA',
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
});

export default ChatListScreen;