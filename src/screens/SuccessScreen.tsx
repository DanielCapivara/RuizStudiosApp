import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
// Importar os tipos de navegação
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../App';
import Svg, { Path, SvgProps } from 'react-native-svg';

// Ícones
const BackArrowIcon: React.FC<SvgProps> = (props) => (
    <Svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" style={styles.icon24} {...props}>
        <Path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
    </Svg>
);
const CheckIcon: React.FC<SvgProps> = (props) => (
    <Svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="white" style={styles.iconCheck} {...props}>
        <Path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
    </Svg>
);

// Tipagem das props de navegação
type Props = NativeStackScreenProps<RootStackParamList, 'Success'>;

const SuccessScreen: React.FC<Props> = ({ navigation }) => {
    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.container}>
                <View style={styles.checkContainer}><CheckIcon /></View>
                <Text style={styles.title}>Seu código foi enviado</Text>

                {/* Botão para voltar ao início (Welcome) */}
                <TouchableOpacity style={styles.backButton} onPress={() => navigation.popToTop()}>
                    <BackArrowIcon />
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: '#FFFFFF' },
    container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
    checkContainer: { width: 120, height: 120, borderRadius: 60, backgroundColor: '#48BB78', justifyContent: 'center', alignItems: 'center', marginBottom: 40 },
    title: { fontSize: 24, fontWeight: 'bold', color: '#1A202C', textAlign: 'center', marginBottom: 40 },
    backButton: { padding: 12, backgroundColor: '#F7FAFC', borderRadius: 30, borderWidth: 1, borderColor: '#E2E8F0' },
    icon24: { width: 24, height: 24, color: '#1A202C' },
    iconCheck: { width: 60, height: 60 },
});

export default SuccessScreen;
