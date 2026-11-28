import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    StatusBar,
    ScrollView,
    TouchableOpacity,
    Alert,
    Platform,
} from 'react-native';
import { Lucide } from '@react-native-vector-icons/lucide';
import { useApp } from '../../components/AppContext.jsx';

export const ActiveExchangeScreen = ({ onNavigate, onBack }) => {
    const app = useApp();
    const exchange =
        (app?.requests || []).find((r) => r.id === app?.activeExchangeId) ||
        (app?.requests || []).find((r) => r.status === 'Aceptada') ||
        (app?.requests || [])[0];

    const initialSeconds = Math.round((exchange?.creditsCost || 1) * 3600);
    const [secondsLeft, setSecondsLeft] = useState(initialSeconds);

    useEffect(() => {
        setSecondsLeft(Math.round((exchange?.creditsCost || 1) * 3600));
    }, [exchange?.id]);

    useEffect(() => {
        const timer = setInterval(() => {
            setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    const mins = Math.floor(secondsLeft / 60);
    const secs = secondsLeft % 60;
    const formattedTimer = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

    const handleComplete = () => {
        if (exchange && app?.completeExchange) {
            app.completeExchange(exchange.id);
        }
        if (Platform.OS !== 'web') {
            Alert.alert(
                'Intercambio Concluido',
                'Los créditos retenidos fueron liberados y transferidos al prestador.'
            );
        }
        if (onNavigate) {
            onNavigate('rate');
        }
    };

    const providerInitials = (exchange?.providerName || 'RR')
        .split(' ')
        .slice(0, 2)
        .map((w) => w[0])
        .join('')
        .toUpperCase();
    const requesterInitials = (exchange?.requesterName || 'MB')
        .split(' ')
        .slice(0, 2)
        .map((w) => w[0])
        .join('')
        .toUpperCase();

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                {/* Header */}
                <View style={styles.headerRow}>
                    {onBack ? (
                        <TouchableOpacity style={styles.backBtn} activeOpacity={0.7} onPress={onBack}>
                            <Lucide name="chevron-left" size={24} color="#1E293B" />
                        </TouchableOpacity>
                    ) : null}
                    <View style={styles.header}>
                        <Text style={styles.headerTitle}>Intercambio Activo</Text>
                        <Text style={styles.headerSub}>Seguimiento en tiempo real</Text>
                    </View>
                </View>

                <View style={styles.statusCard}>
                    <View style={styles.statusPill}>
                        <Text style={styles.statusDot}>●</Text>
                        <Text style={styles.statusPillText}>
                            {exchange?.status === 'Completada' ? 'Completado' : 'En Progreso'}
                        </Text>
                    </View>
                    <Text style={styles.serviceName}>
                        {exchange?.serviceFullTitle || exchange?.serviceTitle || 'Asesoría Académica'}
                    </Text>
                    <Text style={styles.timeRemaining}>
                        Tiempo acordado: {exchange?.creditsCost || 1}.0 hora ({exchange?.creditsCost || 1} crédito)
                    </Text>
                </View>

                <View style={styles.timerCircle}>
                    <Text style={styles.timerText}>{formattedTimer}</Text>
                    <Text style={styles.timerLabel}>min restantes</Text>
                </View>

                <View style={styles.participantsCard}>
                    <Text style={styles.sectionTitle}>Participantes del Trueque</Text>

                    <View style={styles.participantRow}>
                        <View style={styles.avatarCircle}>
                            <Text style={styles.avatarInitials}>{providerInitials}</Text>
                        </View>
                        <View style={styles.participantInfo}>
                            <Text style={styles.participantName}>
                                {exchange?.providerName || 'Ramiro Ramirez'} (Prestador)
                            </Text>
                            <Text style={styles.participantMeta}>
                                {exchange?.providerCareer || 'Universidad Politécnica de Querétaro'}
                            </Text>
                        </View>
                    </View>

                    <View style={styles.divider} />

                    <View style={styles.participantRow}>
                        <View style={[styles.avatarCircle, { backgroundColor: '#ECFDF5', borderColor: '#A7F3D0' }]}>
                            <Text style={[styles.avatarInitials, { color: '#047857' }]}>
                                {requesterInitials}
                            </Text>
                        </View>
                        <View style={styles.participantInfo}>
                            <Text style={styles.participantName}>
                                {exchange?.requesterName || 'Max Barreto'} (Solicitante)
                            </Text>
                            <Text style={styles.participantMeta}>
                                {exchange?.creditsCost || 1} crédito temporalmente retenido
                            </Text>
                        </View>
                    </View>
                </View>

                <TouchableOpacity
                    style={styles.finishBtn}
                    activeOpacity={0.85}
                    onPress={handleComplete}
                >
                    <Text style={styles.finishBtnText}>Concluir y Liberar Créditos</Text>
                </TouchableOpacity>
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    scrollContent: {
        padding: 20,
        alignItems: 'center',
    },
    headerRow: {
        width: '100%',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 20,
        position: 'relative',
    },
    backBtn: {
        position: 'absolute',
        left: 0,
        padding: 4,
    },
    backChevron: {
        fontSize: 32,
        color: '#1E293B',
        fontWeight: '300',
        lineHeight: 32,
    },
    header: {
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#0F172A',
    },
    headerSub: {
        fontSize: 12,
        color: '#64748B',
        marginTop: 2,
    },
    statusCard: {
        width: '100%',
        backgroundColor: '#F8FAFC',
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        alignItems: 'center',
        marginBottom: 20,
    },
    statusPill: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#DCFCE7',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
        marginBottom: 8,
        gap: 4,
    },
    statusDot: {
        color: '#16A34A',
        fontSize: 10,
    },
    statusPillText: {
        color: '#16A34A',
        fontSize: 11,
        fontWeight: '700',
    },
    serviceName: {
        fontSize: 15,
        fontWeight: '700',
        color: '#0F172A',
        textAlign: 'center',
        marginBottom: 4,
    },
    timeRemaining: {
        fontSize: 12,
        color: '#64748B',
    },
    timerCircle: {
        width: 140,
        height: 140,
        borderRadius: 70,
        borderWidth: 6,
        borderColor: '#38BDF8',
        backgroundColor: '#F0F9FF',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 24,
    },
    timerText: {
        fontSize: 28,
        fontWeight: '800',
        color: '#0284C7',
    },
    timerLabel: {
        fontSize: 11,
        color: '#0369A1',
        fontWeight: '500',
    },
    participantsCard: {
        width: '100%',
        backgroundColor: '#F8FAFC',
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 13,
        fontWeight: '700',
        color: '#334155',
        marginBottom: 12,
    },
    participantRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    avatarCircle: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#EFF6FF',
        borderWidth: 2,
        borderColor: '#BFDBFE',
        alignItems: 'center',
        justifyContent: 'center',
    },
    avatarInitials: {
        fontSize: 14,
        fontWeight: '800',
        color: '#1D4ED8',
    },
    participantInfo: {
        flex: 1,
    },
    participantName: {
        fontSize: 13,
        fontWeight: '700',
        color: '#0F172A',
    },
    participantMeta: {
        fontSize: 11,
        color: '#64748B',
        marginTop: 2,
    },
    divider: {
        height: 1,
        backgroundColor: '#E2E8F0',
        marginVertical: 12,
    },
    finishBtn: {
        width: '100%',
        backgroundColor: '#10B981',
        borderRadius: 24,
        paddingVertical: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },
    finishBtnText: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: '700',
    },
});

export default ActiveExchangeScreen;
