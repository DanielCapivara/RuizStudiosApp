import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  TextInput,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
} from 'react-native';
import Svg, { Path, SvgProps } from 'react-native-svg';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../App';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';

/* -------------------------------- Icons -------------------------------- */
const BackArrowIcon: React.FC<SvgProps> = (props) => (
  <Svg
    fill="none"
    viewBox="0 0 24 24"
    strokeWidth={1.5}
    stroke="#1A202C"
    style={styles.icon24}
    {...props}
  >
    <Path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M15.75 19.5L8.25 12l7.5-7.5"
    />
  </Svg>
);

const SendIcon: React.FC<SvgProps> = (props) => (
  <Svg
    fill="none"
    viewBox="0 0 24 24"
    strokeWidth={1.5}
    stroke="#FFFFFF"
    style={styles.icon24}
    {...props}
  >
    <Path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M4 12l16-8-4 8 4 8-16-8z"
    />
  </Svg>
);

/* -------------------------------- Types -------------------------------- */
type Message = {
  id: string;
  text: string;
  sender: 'user' | 'professional';
  time: string;
  createdAt: any;
};

type Props = NativeStackScreenProps<RootStackParamList, 'Chat'>;

/* ------------------------------- Component ------------------------------ */
const ChatScreen: React.FC<Props> = ({ navigation, route }) => {
  const { professionalId, professionalName } = route.params;
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const flatListRef = useRef<FlatList>(null);
  const user = auth().currentUser;

  // --- BUSCAR MENSAGENS EM TEMPO REAL (FIRESTORE) ---
  useEffect(() => {
    if (!user || !professionalId) return;

    const chatId = [user.uid, professionalId].sort().join('_');

    const unsubscribe = firestore()
      .collection('chats')
      .doc(chatId)
      .collection('messages')
      .orderBy('createdAt', 'asc')
      .onSnapshot((snapshot) => {
        const msgs: Message[] = [];
        snapshot.forEach((doc) => {
          const data = doc.data();
          const timestamp = data.createdAt?.toDate?.();
          const time = timestamp
            ? timestamp.toLocaleTimeString('pt-BR', {
                hour: '2-digit',
                minute: '2-digit',
              })
            : 'Agora';

          msgs.push({
            id: doc.id,
            text: data.text,
            sender: data.userId === user.uid ? 'user' : 'professional',
            time,
            createdAt: data.createdAt,
          });
        });
        setMessages(msgs);
      });

    return () => unsubscribe();
  }, [user, professionalId]);

  // --- SCROLL AUTOMÁTICO PARA O FINAL ---
  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages]);

  // --- ENVIAR MENSAGEM ---
  const handleSendMessage = async () => {
    if (!inputText.trim() || !user || !professionalId) return;

    const chatId = [user.uid, professionalId].sort().join('_');
    const messageData = {
      text: inputText.trim(),
      createdAt: firestore.FieldValue.serverTimestamp(),
      userId: user.uid,
      userName: user.displayName || 'Cliente',
    };

    try {
      await firestore()
        .collection('chats')
        .doc(chatId)
        .collection('messages')
        .add(messageData);
      setInputText('');
    } catch (error) {
      console.error('Erro ao enviar mensagem:', error);
    }
  };

  const handleGoBack = () => navigation.goBack();

  const renderMessageBubble = ({ item }: { item: Message }) => {
    const isUser = item.sender === 'user';

    return (
      <View
        style={[
          styles.bubbleContainer,
          isUser ? styles.userContainer : styles.professionalContainer,
        ]}
      >
        <View
          style={[
            styles.bubble,
            isUser ? styles.userBubble : styles.professionalBubble,
          ]}
        >
          <Text
            style={[
              styles.messageText,
              isUser ? styles.userText : styles.professionalText,
            ]}
          >
            {item.text}
          </Text>
          <Text
            style={[
              styles.messageTime,
              isUser ? styles.userTime : styles.professionalTime,
            ]}
          >
            {item.time}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={handleGoBack} style={styles.backButton}>
            <BackArrowIcon />
          </TouchableOpacity>
          <Text style={styles.pageTitle}>
            {professionalName || 'Chat'}
          </Text>
          <View style={styles.backButton} />
        </View>

        {/* Messages */}
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessageBubble}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />

        {/* Input */}
        <View style={styles.inputArea}>
          <TextInput
            style={styles.textInput}
            value={inputText}
            onChangeText={setInputText}
            placeholder="Escreva uma mensagem..."
            placeholderTextColor="#A0AEC0"
            blurOnSubmit={false}
            multiline
          />
          <TouchableOpacity
            style={[
              styles.sendButton,
              inputText.trim() === '' && styles.sendButtonDisabled,
            ]}
            onPress={handleSendMessage}
            disabled={inputText.trim() === ''}
          >
            <SendIcon />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

/* -------------------------------- Styles -------------------------------- */
const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F7FAFC' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    paddingVertical: 15,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0, // ✅ corrige sobreposição
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pageTitle: { fontSize: 20, fontWeight: 'bold', color: '#1A202C' },
  icon24: { width: 24, height: 24 },
  listContent: { padding: 10, flexGrow: 1 },
  bubbleContainer: { flexDirection: 'row', marginVertical: 4, maxWidth: '80%' },
  userContainer: { alignSelf: 'flex-end', marginLeft: 'auto' },
  professionalContainer: { alignSelf: 'flex-start', marginRight: 'auto' },
  bubble: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 18,
    minWidth: 80,
  },
  userBubble: { backgroundColor: '#667EEA', borderTopRightRadius: 2 },
  professionalBubble: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 2,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  messageText: { fontSize: 15, marginBottom: 4 },
  userText: { color: '#FFFFFF' },
  professionalText: { color: '#1A202C' },
  messageTime: { fontSize: 10, textAlign: 'right' },
  userTime: { color: 'rgba(255, 255, 255, 0.7)' },
  professionalTime: { color: '#A0AEC0' },
  inputArea: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  textInput: {
    flex: 1,
    backgroundColor: '#F7FAFC',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 10,
    marginRight: 10,
    fontSize: 16,
    color: '#1A202C',
    maxHeight: 100,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#667EEA',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: '#A0AEC0',
  },
});

export default ChatScreen;
