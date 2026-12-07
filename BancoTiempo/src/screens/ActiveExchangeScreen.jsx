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
    const allRequests = app?.requests || [];
    const currentUserId = app?.currentUser?.id;
    const isAdmin = Boolean(app?.currentUser?.isAdmin);

    const userVisibleRequests = currentUserId && !isAdmin
        ? allRequests.filter((r) => r.requesterId === currentUserId || r.providerId === currentUserId)
        : allRequests;

    const acceptedList = userVisibleRequests.filter((r) => r.status === 'Aceptada');
    const exchange =
        acceptedList.find((r) => r.id === app?.activeExchangeId) ||
        userVisibleRequests.find((r) => r.id === app?.activeExchangeId && r.status === 'Completada') ||
        acceptedList[0] ||
        null;

    const initialSeconds = Math.round((exchange?.creditsCost || 1) * 3600);
    const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
    const [isRunning, setIsRunning] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');

    useEffect(() => {
        setSecondsLeft(Math.round((exchange?.creditsCost || 1) * 3600));
        setIsRunning(exchange?.status === 'Aceptada');
        setErrorMsg('');
    }, [exchange?.id, exchange?.creditsCost, exchange?.status]);

    useEffect(() => {
        if (!isRunning || exchange?.status !== 'Aceptada') return undefined;
        const timer = setInterval(() => {
            setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
        }, 1000);
        return () => clearInterval(timer);
    }, [isRunning, exchange?.status]);

    const mins = Math.floor(secondsLeft / 60);
    const secs = secondsLeft % 60;
    const formattedTimer = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

    const handleComplete = async () => {
        if (!exchange || isSubmitting) return;
        if (exchange.status !== 'Aceptada') {
            setErrorMsg('Solo puedes concluir intercambios que estén actualmente aceptados.');
            return;
        }
        setIsSubmitting(true);
        setErrorMsg('');
        try {
            if (app?.completeExchange) {
                const ok = await app.completeExchange(exchange.id);
                if (!ok) {
                    const err = 'No se pudo concluir el intercambio. Verifica su estado actual.';
                    setErrorMsg(err);
                    if (Platform.OS !== 'web') Alert.alert('Aviso', err);
                    return;
                }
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
        } finally {
            setIsSubmitting(false);
        }
    };

    const providerInitials = (exchange?.providerName || 'UP')
        .split(' ')
        .slice(0, 2)
        .map((w) => w[0])
        .join('')
        .toUpperCase();
    const requesterInitials = (exchange?.requesterName || 'UP')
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

                {errorMsg ? <Text style={styles.errorBanner}>{errorMsg}</Text> : null}

                {!exchange ? (
                    <View style={styles.emptyCard}>
                        <Lucide name="clock" size={32} color="#94A3B8" />
                        <Text style={styles.emptyTitle}>Sin intercambio activo</Text>
                        <Text style={styles.emptySub}>
                            No tienes ninguna solicitud aceptada en curso en este momento. Acepta una solicitud o explora servicios para iniciar un intercambio.
                        </Text>
                        {onNavigate ? (
                            <TouchableOpacity
                                style={styles.emptyBtn}
                                onPress={() => onNavigate('requests')}
                            >
                                <Text style={styles.emptyBtnText}>Ir a Mis Solicitudes</Text>
                            </TouchableOpacity>
                        ) : null}
                    </View>
                ) : (
                    <>
                        <View style={styles.statusCard}>
                            <View style={styles.statusPill}>
                                <Text style={styles.statusDot}>●</Text>
                                <Text style={styles.statusPillText}>
                                    {exchange.status === 'Completada' ? 'Completado' : 'En Progreso'}
                                </Text>
                            </View>
                            <Text style={styles.serviceName}>
                                {exchange.serviceFullTitle || exchange.serviceTitle}
                            </Text>
                            <Text style={styles.timeRemaining}>
                                Tiempo acordado: {exchange.creditsCost} hora(s) ({exchange.creditsCost} crédito{exchange.creditsCost !== 1 ? 's' : ''})
                            </Text>
                        </View>

                        <View style={styles.timerCircle}>
                            <Text style={styles.timerText}>{formattedTimer}</Text>
                            <Text style={styles.timerLabel}>
                                {exchange.status === 'Completada'
                                    ? 'sesión finalizada'
                                    : isRunning
                                        ? 'min restantes'
                                        : 'en pausa'}
                            </Text>
                        </View>

                        {exchange.status === 'Aceptada' ? (
                            <TouchableOpacity
                                style={styles.timerToggleBtn}
                                activeOpacity={0.8}
                                onPress={() => setIsRunning((prev) => !prev)}
                            >
                                <Lucide
                                    name={isRunning ? 'pause' : 'play'}
                                    size={14}
                                    color="#0284C7"
                                />
                                <Text style={styles.timerToggleText}>
                                    {isRunning ? 'Pausar temporizador' : 'Reanudar temporizador'}
                                </Text>
                            </TouchableOpacity>
                        ) : null}

                        <View style={styles.participantsCard}>
                            <Text style={styles.sectionTitle}>Participantes del Trueque</Text>

                            <View style={styles.participantRow}>
                                <View style={styles.avatarCircle}>
                                    <Text style={styles.avatarInitials}>{providerInitials}</Text>
                                </View>
                                <View style={styles.participantInfo}>
                                    <Text style={styles.participantName}>
                                        {exchange.providerName} (Prestador)
                                    </Text>
                                    <Text style={styles.participantMeta}>
                                        {exchange.providerCareer || 'Universidad Politécnica de Querétaro'}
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
                                        {exchange.requesterName} (Solicitante)
                                    </Text>
                                    <Text style={styles.participantMeta}>
                                        {exchange.status === 'Completada'
                                            ? `${exchange.creditsCost} crédito(s) liberados`
                                            : `${exchange.creditsCost} crédito(s) temporalmente retenido(s)`}
                                    </Text>
                                </View>
                            </View>
                        </View>

                        {exchange.status === 'Aceptada' ? (
                            <TouchableOpacity
                                style={[styles.finishBtn, isSubmitting && { opacity: 0.7 }]}
                                activeOpacity={0.85}
                                onPress={handleComplete}
                                disabled={isSubmitting}
                            >
                                <Text style={styles.finishBtnText}>
                                    {isSubmitting ? 'Liberando créditos...' : 'Concluir y Liberar Créditos'}
                                </Text>
                            </TouchableOpacity>
                        ) : !exchange.rated && onNavigate ? (
                            <TouchableOpacity
                                style={[styles.finishBtn, { backgroundColor: '#0084FF' }]}
                                activeOpacity={0.85}
                                onPress={() => onNavigate('rate')}
                            >
                                <Text style={styles.finishBtnText}>Calificar Servicio</Text>
                            </TouchableOpacity>
                        ) : null}
                    </>
                )}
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
    errorBanner: {
        width: '100%',
        backgroundColor: '#FEE2E2',
        color: '#DC2626',
        padding: 10,
        borderRadius: 12,
        fontSize: 12,
        fontWeight: '600',
        textAlign: 'center',
        marginBottom: 14,
    },
    emptyCard: {
        width: '100%',
        backgroundColor: '#F8FAFC',
        borderRadius: 18,
        padding: 24,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        alignItems: 'center',
        marginTop: 12,
        gap: 10,
    },
    emptyTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#1E293B',
        textAlign: 'center',
    },
    emptySub: {
        fontSize: 13,
        color: '#64748B',
        textAlign: 'center',
        lineHeight: 19,
    },
    emptyBtn: {
        marginTop: 6,
        backgroundColor: '#0084FF',
        paddingHorizontal: 18,
        paddingVertical: 10,
        borderRadius: 20,
    },
    emptyBtnText: {
        color: '#FFFFFF',
        fontSize: 13,
        fontWeight: '700',
    },
    timerToggleBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: '#EFF6FF',
        borderWidth: 1,
        borderColor: '#BAE6FD',
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 16,
        marginBottom: 20,
    },
    timerToggleText: {
        fontSize: 12,
        fontWeight: '700',
        color: '#0284C7',
    },
});

export default ActiveExchangeScreen;
