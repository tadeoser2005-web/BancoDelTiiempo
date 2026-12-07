import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    SafeAreaView,
    StatusBar,
    ScrollView,
    Alert,
    Platform,
} from 'react-native';
import { Lucide } from '@react-native-vector-icons/lucide';
import { colors } from '../../components/theme.js';
import { useApp } from '../../components/AppContext.jsx';

export const RequestDetailScreen = ({
                                        onRequestUpdate,
                                        onNavigate,
                                        onBack,
                                    }) => {
    const app = useApp();
    const request =
        (app?.requests || []).find((r) => r.id === app?.selectedRequestId) ||
        (app?.requests || [])[0];

    const [notice, setNotice] = useState('');
    const [errorMsg, setErrorMsg] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    if (!request) return null;

    const currentUserId = app?.currentUser?.id;
    const isProvider = Boolean(currentUserId && request.providerId === currentUserId);
    const isRequester = Boolean(currentUserId && request.requesterId === currentUserId);
    const isAdmin = Boolean(app?.currentUser?.isAdmin);

    const canRespond = request.status === 'Pendiente' && (isProvider || isAdmin);
    const canCancel =
        (request.status === 'Pendiente' || request.status === 'Aceptada') &&
        (isRequester || isAdmin);

    const counterpartName = isProvider ? request.requesterName : request.providerName;
    const counterpartRole = isProvider ? 'Solicitante' : 'Prestador del servicio';
    const initials = (counterpartName || 'UP')
        .split(' ')
        .slice(0, 2)
        .map((w) => w[0])
        .join('')
        .toUpperCase();

    const handleAccept = async () => {
        if (isSubmitting) return;
        setIsSubmitting(true);
        setErrorMsg('');
        try {
            const ok = app?.acceptRequest ? await app.acceptRequest(request.id) : true;
            if (!ok) {
                setErrorMsg('No se pudo aceptar esta solicitud en su estado actual.');
                return;
            }
            setNotice(
                'Solicitud aceptada. Ya pueden iniciar el intercambio activo para liberar los créditos al finalizar.'
            );
            if (onRequestUpdate) onRequestUpdate('aceptada');
            if (Platform.OS !== 'web') Alert.alert('Aceptada', 'Has aceptado la solicitud con éxito.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleReject = async () => {
        if (isSubmitting) return;
        setIsSubmitting(true);
        setErrorMsg('');
        try {
            const ok = app?.rejectRequest ? await app.rejectRequest(request.id) : true;
            if (!ok) {
                setErrorMsg('No se pudo rechazar esta solicitud en su estado actual.');
                return;
            }
            setNotice(
                `Solicitud rechazada. Se devolvieron ${request.creditsCost} crédito(s) retenidos al solicitante.`
            );
            if (onRequestUpdate) onRequestUpdate('rechazada');
            if (Platform.OS !== 'web') Alert.alert('Rechazada', 'La solicitud ha sido rechazada.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleCancel = async () => {
        if (isSubmitting) return;
        setIsSubmitting(true);
        setErrorMsg('');
        try {
            const ok = app?.cancelRequest ? await app.cancelRequest(request.id) : true;
            if (!ok) {
                setErrorMsg('No se pudo cancelar esta solicitud en su estado actual.');
                return;
            }
            setNotice(
                `Solicitud cancelada. Se reembolsaron ${request.creditsCost} crédito(s) al solicitante.`
            );
            if (onRequestUpdate) onRequestUpdate('cancelada');
            if (Platform.OS !== 'web') Alert.alert('Cancelada', 'Solicitud cancelada con éxito.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleGoToExchange = () => {
        if (app?.setActiveExchangeId) app.setActiveExchangeId(request.id);
        if (onNavigate) onNavigate('activeExchange');
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                <TouchableOpacity style={styles.headerRow} activeOpacity={0.7} onPress={() => onBack && onBack()}>
                    <Lucide name="chevron-left" size={24} color="#1E293B" />
                    <Text style={styles.headerTitle}>Detalle de Solicitud</Text>
                </TouchableOpacity>

                {errorMsg ? <Text style={styles.errorBanner}>{errorMsg}</Text> : null}
                {notice ? <Text style={styles.noticeBanner}>{notice}</Text> : null}

                <View style={styles.userSection}>
                    <View style={styles.avatarCircle}>
                        <Text style={styles.avatarInitials}>{initials}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.userName}>{counterpartName}</Text>
                        <Text style={styles.userRole}>{counterpartRole}</Text>
                    </View>
                </View>

                <View style={styles.metaList}>
                    <View style={styles.metaRow}>
                        <Text style={styles.metaLabel}>Servicio:</Text>
                        <Text style={styles.metaValue}>{request.serviceFullTitle || request.serviceTitle}</Text>
                    </View>

                    <View style={styles.metaRow}>
                        <Text style={styles.metaLabel}>Estado:</Text>
                        <View
                            style={[
                                styles.statusBadge,
                                request.status === 'Pendiente'
                                    ? styles.badgePending
                                    : request.status === 'Aceptada' || request.status === 'Completada'
                                        ? styles.badgeAccepted
                                        : request.status === 'Rechazada'
                                            ? styles.badgeRejected
                                            : styles.badgeCanceled,
                            ]}
                        >
                            <Text style={styles.statusBadgeText}>{request.status}</Text>
                        </View>
                    </View>

                    <View style={styles.metaRow}>
                        <Text style={styles.metaLabel}>Créditos en garantía:</Text>
                        <Text style={styles.metaValue}>{request.creditsCost} h</Text>
                    </View>

                    <View style={styles.metaRow}>
                        <Text style={styles.metaLabel}>Fecha:</Text>
                        <Text style={styles.metaValue}>{request.date}</Text>
                    </View>

                    <View style={styles.metaRow}>
                        <Text style={styles.metaLabel}>Hora:</Text>
                        <Text style={styles.metaValue}>{request.time}</Text>
                    </View>
                </View>

                <View style={styles.messageSection}>
                    <Text style={styles.messageLabel}>Mensaje:</Text>
                    <View style={styles.messageCard}>
                        <Text style={styles.messageText}>{request.message}</Text>
                    </View>
                </View>

                {request.rated ? (
                    <View style={styles.ratedSummaryBox}>
                        <Lucide name="star" size={16} color="#F59E0B" fill="#F59E0B" />
                        <Text style={styles.ratedSummaryText}>
                            Calificado con {request.ratingGiven} / 5 estrellas
                            {request.ratingComment ? ` · "${request.ratingComment}"` : ''}
                        </Text>
                    </View>
                ) : null}

                <View style={styles.actionsContainer}>
                    {canRespond ? (
                        <>
                            <TouchableOpacity
                                style={[styles.btn, styles.btnBlue]}
                                activeOpacity={0.85}
                                onPress={handleAccept}
                                disabled={isSubmitting}
                            >
                                <Text style={styles.btnTextWhite}>Aceptar</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[styles.btn, styles.btnDark]}
                                activeOpacity={0.85}
                                onPress={handleReject}
                                disabled={isSubmitting}
                            >
                                <Text style={styles.btnTextWhite}>Rechazar</Text>
                            </TouchableOpacity>
                        </>
                    ) : null}

                    {canCancel ? (
                        <TouchableOpacity
                            style={[styles.btn, styles.btnGray]}
                            activeOpacity={0.85}
                            onPress={handleCancel}
                            disabled={isSubmitting}
                        >
                            <Text style={styles.btnTextMuted}>Cancelar solicitud</Text>
                        </TouchableOpacity>
                    ) : null}

                    {request.status === 'Aceptada' && onNavigate ? (
                        <TouchableOpacity
                            style={[styles.btn, styles.btnGreen]}
                            activeOpacity={0.85}
                            onPress={handleGoToExchange}
                        >
                            <Text style={styles.btnTextWhite}>Ir al Intercambio Activo →</Text>
                        </TouchableOpacity>
                    ) : null}

                    {request.status === 'Completada' && !request.rated && onNavigate ? (
                        <TouchableOpacity
                            style={[styles.btn, styles.btnBlue, styles.btnRow]}
                            activeOpacity={0.85}
                            onPress={() => {
                                if (app?.setActiveExchangeId) app.setActiveExchangeId(request.id);
                                onNavigate('rate');
                            }}
                        >
                            <Lucide name="star" size={16} color="#FFFFFF" />
                            <Text style={styles.btnTextWhite}>Calificar Servicio</Text>
                        </TouchableOpacity>
                    ) : null}
                </View>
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
        paddingHorizontal: 24,
        paddingTop: 16,
        paddingBottom: 40,
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: 20,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#1E293B',
    },
    errorBanner: {
        backgroundColor: '#FEE2E2',
        borderColor: '#FECACA',
        borderWidth: 1,
        color: '#DC2626',
        padding: 10,
        borderRadius: 12,
        fontSize: 12,
        fontWeight: '600',
        marginBottom: 14,
        textAlign: 'center',
    },
    ratedSummaryBox: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        backgroundColor: '#FFFBEB',
        borderWidth: 1,
        borderColor: '#FDE68A',
        padding: 12,
        borderRadius: 14,
        marginBottom: 16,
    },
    ratedSummaryText: {
        flex: 1,
        fontSize: 12,
        fontWeight: '600',
        color: '#92400E',
    },
    noticeBanner: {
        backgroundColor: '#F0FDF4',
        borderColor: '#BBF7D0',
        borderWidth: 1,
        color: '#166534',
        padding: 10,
        borderRadius: 12,
        fontSize: 12,
        marginBottom: 16,
        textAlign: 'center',
    },
    userSection: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
        marginBottom: 24,
    },
    avatarCircle: {
        width: 58,
        height: 58,
        borderRadius: 29,
        backgroundColor: '#EFF6FF',
        borderWidth: 2,
        borderColor: '#BFDBFE',
        alignItems: 'center',
        justifyContent: 'center',
    },
    avatarInitials: {
        fontSize: 18,
        fontWeight: '800',
        color: '#1D4ED8',
    },
    userName: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1E293B',
    },
    userRole: {
        fontSize: 12,
        color: '#64748B',
        marginTop: 2,
    },
    metaList: {
        gap: 12,
        marginBottom: 22,
        backgroundColor: '#F8FAFC',
        borderRadius: 16,
        padding: 14,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    metaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 8,
    },
    metaLabel: {
        fontSize: 13,
        fontWeight: '600',
        color: '#334155',
    },
    metaValue: {
        fontSize: 13,
        color: '#475569',
        fontWeight: '600',
        flexShrink: 1,
        textAlign: 'right',
    },
    statusBadge: {
        paddingHorizontal: 14,
        paddingVertical: 4,
        borderRadius: 12,
    },
    badgePending: {
        backgroundColor: '#F59E0B',
    },
    badgeAccepted: {
        backgroundColor: '#10B981',
    },
    badgeRejected: {
        backgroundColor: '#EF4444',
    },
    badgeCanceled: {
        backgroundColor: '#64748B',
    },
    statusBadgeText: {
        color: '#FFFFFF',
        fontSize: 12,
        fontWeight: '700',
    },
    messageSection: {
        marginBottom: 24,
    },
    messageLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: '#334155',
        marginBottom: 8,
    },
    messageCard: {
        backgroundColor: '#F8FAFC',
        borderRadius: 18,
        padding: 18,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        minHeight: 72,
        justifyContent: 'center',
    },
    messageText: {
        fontSize: 14,
        color: '#475569',
    },
    actionsContainer: {
        gap: 12,
    },
    btn: {
        height: 48,
        borderRadius: 24,
        alignItems: 'center',
        justifyContent: 'center',
    },
    btnRow: {
        flexDirection: 'row',
        gap: 8,
    },
    btnBlue: {
        backgroundColor: colors.primary,
    },
    btnDark: {
        backgroundColor: '#374151',
    },
    btnGray: {
        backgroundColor: '#E5E7EB',
    },
    btnGreen: {
        backgroundColor: '#10B981',
        marginTop: 4,
    },
    btnTextWhite: {
        color: '#FFFFFF',
        fontSize: 15,
        fontWeight: '600',
    },
    btnTextMuted: {
        color: '#475569',
        fontSize: 15,
        fontWeight: '600',
    },
});

export default RequestDetailScreen;
