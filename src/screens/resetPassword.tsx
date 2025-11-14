import React from 'react';
// 1. Usar importações corretas do React Native
import { View, Text, TextInput, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
// 2. Importar tipos de navegação
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../App';
import Svg, { Path, SvgProps } from 'react-native-svg';

// Ícone de voltar (com tipagem correta)
const BackArrowIcon: React.FC<SvgProps> = (props) => (
    <Svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" style={styles.icon24} {...props}>
        <Path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
    </Svg>
);

// 3. Tipagem correta das props de navegação
type Props = NativeStackScreenProps<RootStackParamList, 'ResetPassword'>;

const ResetPasswordScreen: React.FC<Props> = ({ navigation }) => {
    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.container}>
                <TouchableOpacity style={styles.header} onPress={() => navigation.goBack()}>
                    <BackArrowIcon />
                </TouchableOpacity>

                <Text style={styles.title}>Esqueceu sua senha?</Text>
                <Text style={styles.subtitle}>Não se preocupe, você só precisa digitar seu endereço de e-mail ou nome de usuário e enviaremos o código de verificação.</Text>

                <View style={styles.inputContainer}>
                    <Text style={styles.label}>EMAIL</Text>
                    <TextInput defaultValue="hazarhamzah0@gmail.com" style={styles.input} keyboardType="email-address" />
                </View>

                {/* Botão para navegar para a tela de sucesso */}
                <TouchableOpacity style={styles.primaryButton} onPress={() => navigation.navigate('Success')}>
                    <Text style={styles.primaryButtonText}>Enviar</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

// Estilos usando StyleSheet
const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: '#FFFFFF' },
    container: { flex: 1, padding: 24 },
    header: { marginBottom: 32, alignSelf: 'flex-start' },
    title: { fontSize: 28, fontWeight: 'bold', color: '#1A202C', marginBottom: 16 },
    subtitle: { fontSize: 16, color: '#718096', lineHeight: 24, marginBottom: 40 },
    inputContainer: { width: '100%', backgroundColor: '#F7FAFC', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, marginBottom: 24 },
    label: { fontSize: 12, color: '#A0AEC0', marginBottom: 4 },
    input: { fontSize: 16, color: '#2d3748' },
    primaryButton: { backgroundColor: '#1A202C', paddingVertical: 16, borderRadius: 12, alignItems: 'center' },
    primaryButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
    icon24: { width: 24, height: 24 }, // Estilo para o ícone
});

export default ResetPasswordScreen;