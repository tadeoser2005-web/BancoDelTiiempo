import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    SafeAreaView,
    StatusBar,
    KeyboardAvoidingView,
    Platform,
    Alert,
} from 'react-native';
import { Lucide } from '@react-native-vector-icons/lucide';
import { colors } from '../../components/theme.js';
import { useApp } from '../../components/AppContext.jsx';

export const LoginScreen = ({ onNavigate, onBack }) => {
    const app = useApp();
    const [email, setEmail] = useState('max@vaictam.upq.mx');
    const [password, setPassword] = useState('password123');
    const [confirmPassword, setConfirmPassword] = useState('password123');
    const [errorMsg, setErrorMsg] = useState('');

    const fillDemoAccount = (demoEmail) => {
        setEmail(demoEmail);
        setPassword('password123');
        setConfirmPassword('password123');
        setErrorMsg('');
    };

    const handleStart = async () => {
        if (!email || !email.includes('@')) {
            const err = 'Por favor ingresa un correo electrónico válido con @.';
            setErrorMsg(err);
            if (Platform.OS !== 'web') Alert.alert('Correo inválido', err);
            return;
        }

        if (!password) {
            const err = 'Por favor ingresa una contraseña.';
            setErrorMsg(err);
            return;
        }

        if (password !== confirmPassword) {
            const err = 'Las contraseñas no coinciden.';
            setErrorMsg(err);
            if (Platform.OS !== 'web') Alert.alert('Error', err);
            return;
        }

        let targetScreen = 'home';
        if (app?.login) {
            const res = await app.login(email, password);
            if (!res.ok) {
                setErrorMsg(res.error);
                if (Platform.OS !== 'web') Alert.alert('Acceso Denegado', res.error);
                return;
            }
            targetScreen = res.user?.isAdmin ? 'adminDashboard' : 'home';
        }

        setErrorMsg('');
        if (onNavigate) {
            onNavigate(targetScreen);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                style={styles.keyboardView}
            >
                <View style={styles.content}>
                    {onBack ? (
                        <TouchableOpacity style={styles.backBtn} onPress={onBack} activeOpacity={0.7}>
                            <Lucide name="chevron-left" size={26} color="#1E293B" />
                        </TouchableOpacity>
                    ) : null}
                    <Text style={styles.brandEyebrow}>VAICTAM • BANCO DE TIEMPO UPQ</Text>
                    <Text style={styles.title}>¡Hola!</Text>

                    {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

                    <View style={styles.form}>
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Correo Electrónico</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="ejemplo@correo.com"
                                placeholderTextColor="#9CA3AF"
                                keyboardType="email-address"
                                autoCapitalize="none"
                                value={email}
                                onChangeText={setEmail}
                            />
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Contraseña</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="••••••••"
                                placeholderTextColor="#9CA3AF"
                                secureTextEntry
                                value={password}
                                onChangeText={setPassword}
                            />
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Confirmar contraseña</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="••••••••"
                                placeholderTextColor="#9CA3AF"
                                secureTextEntry
                                value={confirmPassword}
                                onChangeText={setConfirmPassword}
                            />
                        </View>

                        {/* Quick Role Access Chips */}
                        <View style={styles.demoRow}>
                            <Text style={styles.demoLabel}>Acceso rápido:</Text>
                            <TouchableOpacity
                                style={[
                                    styles.demoChip,
                                    email.toLowerCase() === 'max@vaictam.upq.mx' && styles.demoChipActive,
                                ]}
                                onPress={() => fillDemoAccount('max@vaictam.upq.mx')}
                            >
                                <Text
                                    style={[
                                        styles.demoChipText,
                                        email.toLowerCase() === 'max@vaictam.upq.mx' && styles.demoChipTextActive,
                                    ]}
                                >
                                    Admin (Max)
                                </Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[
                                    styles.demoChip,
                                    email.toLowerCase() === 'ramiro@ramirez.com' && styles.demoChipActive,
                                ]}
                                onPress={() => fillDemoAccount('ramiro@ramirez.com')}
                            >
                                <Text
                                    style={[
                                        styles.demoChipText,
                                        email.toLowerCase() === 'ramiro@ramirez.com' && styles.demoChipTextActive,
                                    ]}
                                >
                                    Alumno (Ramiro)
                                </Text>
                            </TouchableOpacity>
                        </View>

                        <TouchableOpacity
                            style={styles.button}
                            activeOpacity={0.85}
                            onPress={handleStart}
                        >
                            <Text style={styles.buttonText}>Comenzar</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.registerLinkBtn}
                            activeOpacity={0.7}
                            onPress={() => onNavigate && onNavigate('Registro')}
                        >
                            <Text style={styles.registerLinkText}>
                                ¿No tienes cuenta? <Text style={styles.registerLinkBold}>Regístrate</Text>
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    keyboardView: {
        flex: 1,
    },
    content: {
        flex: 1,
        paddingHorizontal: 32,
        justifyContent: 'center',
    },
    brandEyebrow: {
        fontSize: 11,
        fontWeight: '700',
        color: '#22C55E',
        letterSpacing: 0.8,
        marginBottom: 4,
    },
    title: {
        fontSize: 32,
        fontWeight: '800',
        color: '#1E293B',
        marginBottom: 24,
    },
    errorText: {
        color: '#DC2626',
        backgroundColor: '#FEE2E2',
        padding: 10,
        borderRadius: 12,
        fontSize: 12,
        marginBottom: 14,
        textAlign: 'center',
        fontWeight: '500',
    },
    form: {
        gap: 14,
    },
    inputGroup: {
        gap: 6,
    },
    label: {
        fontSize: 13,
        color: '#64748B',
        fontWeight: '500',
        marginLeft: 4,
    },
    input: {
        backgroundColor: '#EAEAEA',
        borderRadius: 20,
        height: 46,
        paddingHorizontal: 20,
        fontSize: 14,
        color: '#1E293B',
    },
    demoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 6,
        marginTop: 2,
    },
    demoLabel: {
        fontSize: 11,
        color: '#64748B',
        fontWeight: '600',
    },
    demoChip: {
        backgroundColor: '#F1F5F9',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
    },
    demoChipActive: {
        backgroundColor: '#EFF6FF',
        borderColor: '#0084FF',
    },
    demoChipText: {
        fontSize: 11,
        color: '#475569',
        fontWeight: '600',
    },
    demoChipTextActive: {
        color: '#0084FF',
        fontWeight: '700',
    },
    button: {
        backgroundColor: colors.primary,
        borderRadius: 28,
        height: 50,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 10,
        shadowColor: '#0084FF',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 8,
        elevation: 4,
    },
    buttonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },
    backBtn: {
        position: 'absolute',
        top: 16,
        left: 24,
        padding: 4,
    },
    backChevron: {
        fontSize: 32,
        color: '#1E293B',
        fontWeight: '300',
    },
    registerLinkBtn: {
        alignItems: 'center',
        paddingVertical: 8,
    },
    registerLinkText: {
        fontSize: 13,
        color: '#64748B',
    },
    registerLinkBold: {
        color: colors.primary,
        fontWeight: '700',
    },
});

export default LoginScreen;
