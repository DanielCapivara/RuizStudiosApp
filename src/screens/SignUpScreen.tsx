import React from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, SafeAreaView, StatusBar, Linking } from 'react-native';
// Importe SvgProps para a tipagem correta em TypeScript
import Svg, { Path, SvgProps } from 'react-native-svg';

// --- Componentes de Ícones (SVG) com Tipagem para TypeScript ---
const BackArrowIcon: React.FC<SvgProps> = (props) => (
  <Svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" style={styles.icon24} {...props}>
    <Path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
  </Svg>
);

const EyeIcon: React.FC<SvgProps> = (props) => (
  <Svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="#A0AEC0" style={styles.icon20} {...props}>
    <Path strokeLinecap="round" strokeLinejoin="round" d="M3.828 9.172a4.524 4.524 0 015.344-5.344l.262.262a4.5 4.5 0 016.364 6.364l-.262-.262a4.524 4.524 0 01-5.344 5.344l-6.086-6.086z" />
    <Path strokeLinecap="round" strokeLinejoin="round" d="M12 15a3 3 0 110-6 3 3 0 010 6z" />
  </Svg>
);

const GoogleIcon: React.FC<SvgProps> = (props) => (
    <Svg viewBox="0 0 48 48" style={styles.socialIcon} {...props}>
        <Path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4C12.955 4 4 12.955 4 24s8.955 20 20 20s20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"></Path>
        <Path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4C16.318 4 9.656 8.337 6.306 14.691z"></Path>
        <Path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238C29.211 35.091 26.715 36 24 36c-5.223 0-9.657-3.657-11.303-8.333l-6.571 4.819C9.656 39.663 16.318 44 24 44z"></Path>
        <Path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303c-.792 2.237-2.231 4.166-4.087 5.571l6.19 5.238C39.916 34.631 44 28.169 44 20c0-1.341-.138-2.65-.389-3.917z"></Path>
    </Svg>
);

const FacebookIcon: React.FC<SvgProps> = (props) => (
    <Svg viewBox="0 0 48 48" style={styles.socialIcon} {...props}>
        <Path fill="#039be5" d="M24 5A19 19 0 1 0 24 43A19 19 0 1 0 24 5Z"></Path>
        <Path fill="#fff" d="M26.572 29.036h5.212V21h-5.212v-2.874c0-1.522 1.233-1.636 1.714-1.636h3.498V12h-4.844c-5.42 0-6.122 2.47-6.122 6.22V21h-3.083v8.036h3.083V41h6.122V29.036z"></Path>
    </Svg>
);

const AppleIcon: React.FC<SvgProps> = (props) => (
    <Svg viewBox="0 0 48 48" style={styles.socialIcon} {...props}>
        <Path d="M37.9,23.1c0.2-6.2-4.8-7.7-5.1-7.8c-2.8-1.5-5.8,0.2-7.2,0.2c-1.3,0-4-1.5-6.5-1.4c-4.6,0.1-8,2.7-9.8,6.8c-3.7,8.2,1.4,19.2,5,22.3c2.2,1.9,4.7,3.1,7.9,3c3.1-0.1,4.2-2,7.9-2c3.7,0,4.6,2,8,1.9c3.3-0.1,5.3-1.6,7.5-3.6C39.2,38.8,37.8,29.3,37.9,23.1z"></Path>
        <Path d="M30.4,13.6c1.8-2.2,2.9-5.1,2.6-7.8c-2.9,0.1-6,1.8-7.9,3.9c-1.6,1.9-3,4.6-2.6,7.2C25.6,17.2,28.7,15.6,30.4,13.6z"></Path>
    </Svg>
);

// --- Componente da Tela de Cadastro ---
const SignUpScreen = () => {
    const [name, setName] = React.useState('');
    const [email, setEmail] = React.useState('');
    const [password, setPassword] = React.useState('');
    const [confirmPassword, setConfirmPassword] = React.useState('');
    const [passwordVisible, setPasswordVisible] = React.useState(false);
    const [confirmPasswordVisible, setConfirmPasswordVisible] = React.useState(false);
    const [agreed, setAgreed] = React.useState(true);

    const handleLinkPress = (url: string) => {
        Linking.openURL(url);
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <StatusBar barStyle="dark-content" />
            <ScrollView contentContainerStyle={styles.container}>
                <View style={styles.header}>
                    <TouchableOpacity>
                        <BackArrowIcon />
                    </TouchableOpacity>
                </View>

                <View style={styles.content}>
                    <Text style={styles.title}>Vamos começar!</Text>
                    <Text style={styles.subtitle}>Crie uma conta para obter todos os nossos serviços</Text>

                    <View style={styles.form}>
                        <View style={styles.inputContainer}>
                            <Text style={styles.label}>Nome</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="Enter Full Name"
                                placeholderTextColor="#A0AEC0"
                                value={name}
                                onChangeText={setName}
                            />
                        </View>

                        <View style={styles.inputContainer}>
                            <Text style={styles.label}>Email</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="Enter Email"
                                placeholderTextColor="#A0AEC0"
                                value={email}
                                onChangeText={setEmail}
                                keyboardType="email-address"
                            />
                        </View>

                        <View style={styles.inputContainer}>
                            <Text style={styles.label}>Password</Text>
                            <View style={styles.passwordWrapper}>
                                <TextInput
                                    style={styles.input}
                                    placeholder="Enter Password"
                                    placeholderTextColor="#A0AEC0"
                                    secureTextEntry={!passwordVisible}
                                    value={password}
                                    onChangeText={setPassword}
                                />
                                <TouchableOpacity onPress={() => setPasswordVisible(!passwordVisible)}>
                                    <EyeIcon />
                                </TouchableOpacity>
                            </View>
                        </View>

                        <View style={styles.inputContainer}>
                            <Text style={styles.label}>Confirmar senha</Text>
                             <View style={styles.passwordWrapper}>
                                <TextInput
                                    style={styles.input}
                                    placeholder="Enter Password"
                                    placeholderTextColor="#A0AEC0"
                                    secureTextEntry={!confirmPasswordVisible}
                                    value={confirmPassword}
                                    onChangeText={setConfirmPassword}
                                />
                                <TouchableOpacity onPress={() => setConfirmPasswordVisible(!confirmPasswordVisible)}>
                                    <EyeIcon />
                                </TouchableOpacity>
                            </View>
                        </View>
                        
                        <View style={styles.termsContainer}>
                            <TouchableOpacity style={[styles.checkbox, agreed && styles.checkboxChecked]} onPress={() => setAgreed(!agreed)}>
                                {agreed && <View style={styles.checkboxInner} />}
                            </TouchableOpacity>
                            <Text style={styles.termsText}>
                                Ao se cadastrar, você concorda com nossos{' '}
                                <Text style={styles.link} onPress={() => handleLinkPress('https://example.com/terms')}>Termos de Uso</Text> e{' '}
                                <Text style={styles.link} onPress={() => handleLinkPress('https://example.com/privacy')}>Política de Privacidade</Text>.
                            </Text>
                        </View>

                        <TouchableOpacity style={styles.primaryButton}>
                            <Text style={styles.primaryButtonText}>Sign up</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.dividerContainer}>
                        <View style={styles.divider} />
                        <Text style={styles.dividerText}>Or connect with</Text>
                        <View style={styles.divider} />
                    </View>

                    <View style={styles.socialContainer}>
                        <TouchableOpacity><GoogleIcon /></TouchableOpacity>
                        <TouchableOpacity><FacebookIcon /></TouchableOpacity>
                        <TouchableOpacity><AppleIcon /></TouchableOpacity>
                    </View>

                    <View style={styles.footer}>
                        <Text style={styles.footerText}>Já tem uma conta? </Text>
                        <TouchableOpacity>
                            <Text style={styles.link}>Conecte-se</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

// --- Estilos ---
const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    container: {
        flexGrow: 1,
        padding: 24,
    },
    header: {
        marginBottom: 24,
    },
    content: {
        alignItems: 'center',
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#1A202C',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 16,
        color: '#718096',
        marginBottom: 32,
        textAlign: 'center',
    },
    form: {
        width: '100%',
    },
    inputContainer: {
        marginBottom: 20,
        width: '100%',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 8,
    },
    label: {
        fontSize: 12,
        color: '#A0AEC0',
        marginBottom: 4,
    },
    input: {
        fontSize: 16,
        color: '#2d3748',
        paddingVertical: 4,
        flex: 1,
    },
    passwordWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    termsContainer: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginBottom: 24,
    },
    checkbox: {
        width: 20,
        height: 20,
        borderRadius: 4,
        borderWidth: 2,
        borderColor: '#A0AEC0',
        marginTop: 2,
        marginRight: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    checkboxChecked: {
        backgroundColor: '#006D77',
        borderColor: '#006D77',
    },
    checkboxInner: {
        width: 10,
        height: 10,
        backgroundColor: '#FFFFFF',
    },
    termsText: {
        fontSize: 14,
        color: '#4A5568',
        flex: 1,
        lineHeight: 20,
    },
    primaryButton: {
        backgroundColor: '#1A202C',
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
        marginBottom: 24,
    },
    primaryButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
    dividerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        width: '100%',
        marginBottom: 24,
    },
    divider: {
        flex: 1,
        height: 1,
        backgroundColor: '#E2E8F0',
    },
    dividerText: {
        marginHorizontal: 16,
        color: '#A0AEC0',
        fontSize: 14,
    },
    socialContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 24,
        marginBottom: 24,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'center',
    },
    footerText: {
        color: '#A0AEC0',
    },
    link: {
        color: '#006D77',
        fontWeight: 'bold',
    },
    icon24: {
        width: 24,
        height: 24,
    },
    icon20: {
        width: 20,
        height: 20,
    },
    socialIcon: {
        width: 40,
        height: 40,
    }
});

export default SignUpScreen;

