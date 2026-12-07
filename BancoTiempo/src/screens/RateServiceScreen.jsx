import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    SafeAreaView,
    StatusBar,
    ScrollView,
    TextInput,
    Alert,
    Platform,
} from 'react-native';
import { Lucide } from '@react-native-vector-icons/lucide';
import { colors } from '../../components/theme.js';
import { useApp } from '../../components/AppContext.jsx';

export const RateServiceScreen = ({
                                      onSubmitRating,
                                      onNavigate,
                                      onBack,
                                  }) => {
    const app = useApp();
    const allRequests = app?.requests || [];
    const currentUserId = app?.currentUser?.id;
    const isAdmin = Boolean(app?.currentUser?.isAdmin);

    const completedList = allRequests.filter(
        (r) =>
            r.status === 'Completada' &&
            (!currentUserId || isAdmin || r.requesterId === currentUserId || r.providerId === currentUserId)
    );
    const exchange =
        completedList.find((r) => r.id === app?.activeExchangeId) ||
        completedList.find((r) => !r.rated) ||
        completedList[0] ||
        null;

    const [rating, setRating] = useState(0);
    const [comments, setComments] = useState('');
    const [errorMsg, setErrorMsg] = useState('');
    const [successMsg, setSuccessMsg] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const providerName = exchange?.providerName || 'Prestador';
    const initials = providerName
        .split(' ')
        .slice(0, 2)
        .map((w) => w[0])
        .join('')
        .toUpperCase();

    const handleSubmit = async () => {
        if (!exchange || isSubmitting) return;
        if (rating < 1) {
            const err = 'Por favor selecciona una calificación de 1 a 5 estrellas.';
            setErrorMsg(err);
            if (Platform.OS !== 'web') Alert.alert('Calificación requerida', err);
            return;
        }

        setIsSubmitting(true);
        try {
            if (app?.submitRating) {
                const res = await app.submitRating(exchange.id, rating, comments.trim());
                if (!res.ok) {
                    setErrorMsg(res.error);
                    if (Platform.OS !== 'web') Alert.alert('Aviso', res.error);
                    return;
                }
            }

            setErrorMsg('');
            setSuccessMsg('¡Gracias! Tu calificación fue registrada correctamente.');
            if (onSubmitRating) {
                onSubmitRating(rating, comments);
            }
            if (Platform.OS !== 'web') {
                Alert.alert('¡Gracias!', 'Tu calificación ha sido registrada con éxito.');
            }
            setTimeout(() => {
                if (onNavigate) onNavigate('home');
            }, 600);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                <TouchableOpacity style={styles.headerRow} activeOpacity={0.7} onPress={() => onBack && onBack()}>
                    <Lucide name="chevron-left" size={24} color="#1E293B" />
                    <Text style={styles.headerTitle}>Calificar Servicio</Text>
                </TouchableOpacity>

                {errorMsg ? <Text style={styles.errorBanner}>{errorMsg}</Text> : null}
                {successMsg ? <Text style={styles.successBanner}>{successMsg}</Text> : null}

                {!exchange ? (
                    <View style={styles.emptyCard}>
                        <Lucide name="star" size={32} color="#94A3B8" />
                        <Text style={styles.emptyTitle}>Sin intercambios por calificar</Text>
                        <Text style={styles.emptySub}>
                            Completa una sesión en "Intercambio Activo" para poder evaluar al prestador.
                        </Text>
                        {onNavigate ? (
                            <TouchableOpacity
                                style={styles.emptyBtn}
                                onPress={() => onNavigate('requests')}
                            >
                                <Text style={styles.emptyBtnText}>Ver Mis Solicitudes</Text>
                            </TouchableOpacity>
                        ) : null}
                    </View>
                ) : (
                    <>
                        <View style={styles.userSection}>
                            <View style={styles.avatarCircle}>
                                <Text style={styles.avatarInitials}>{initials}</Text>
                            </View>
                            <Text style={styles.userName}>
                                {exchange.rated ? `Calificación para ${providerName}` : `Califica a ${providerName}`}
                            </Text>
                            {exchange.serviceFullTitle ? (
                                <Text style={styles.serviceSub}>{exchange.serviceFullTitle}</Text>
                            ) : null}
                        </View>

                        {exchange.rated ? (
                            <View style={styles.alreadyRatedCard}>
                                <View style={styles.starsRow}>
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <Lucide
                                            key={star}
                                            name="star"
                                            size={28}
                                            color={star <= (exchange.ratingGiven || 5) ? '#F59E0B' : '#CBD5E1'}
                                            fill={star <= (exchange.ratingGiven || 5) ? '#F59E0B' : 'none'}
                                        />
                                    ))}
                                </View>
                                <Text style={styles.alreadyRatedText}>
                                    Este intercambio ya fue calificado con {exchange.ratingGiven} / 5 estrellas.
                                </Text>
                                {exchange.ratingComment ? (
                                    <Text style={styles.alreadyRatedComment}>"{exchange.ratingComment}"</Text>
                                ) : null}
                            </View>
                        ) : (
                            <>
                                {/* 5 Stars */}
                                <View style={styles.starsRow}>
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <TouchableOpacity
                                            key={star}
                                            onPress={() => {
                                                setRating(star);
                                                setErrorMsg('');
                                            }}
                                            activeOpacity={0.7}
                                            style={styles.starBtn}
                                        >
                                            <Lucide
                                                name="star"
                                                size={32}
                                                color={star <= rating ? '#F59E0B' : '#CBD5E1'}
                                                fill={star <= rating ? '#F59E0B' : 'none'}
                                            />
                                        </TouchableOpacity>
                                    ))}
                                </View>

                                <Text style={styles.ratingHint}>
                                    {rating === 0
                                        ? 'Toca una estrella para calificar (obligatorio)'
                                        : `Calificación seleccionada: ${rating} de 5 estrellas`}
                                </Text>

                                <View style={styles.commentBox}>
                                    <Text style={styles.commentLabel}>Comentarios (Opcional)</Text>
                                    <TextInput
                                        style={styles.commentInput}
                                        value={comments}
                                        onChangeText={setComments}
                                        placeholder="Escribe tus comentarios sobre el intercambio..."
                                        placeholderTextColor="#94A3B8"
                                        multiline
                                        numberOfLines={4}
                                        textAlignVertical="top"
                                    />
                                </View>

                                {/* Submit Button */}
                                <TouchableOpacity
                                    style={[styles.submitBtn, isSubmitting && { opacity: 0.7 }]}
                                    activeOpacity={0.85}
                                    onPress={handleSubmit}
                                    disabled={isSubmitting}
                                >
                                    <Text style={styles.submitBtnText}>
                                        {isSubmitting ? 'Enviando...' : 'Enviar Calificación'}
                                    </Text>
                                </TouchableOpacity>
                            </>
                        )}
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
        paddingHorizontal: 24,
        paddingTop: 16,
        paddingBottom: 40,
        alignItems: 'center',
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'stretch',
        gap: 6,
        marginBottom: 20,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#1E293B',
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
    userSection: {
        alignItems: 'center',
        marginBottom: 16,
    },
    avatarCircle: {
        width: 72,
        height: 72,
        borderRadius: 36,
        backgroundColor: '#EFF6FF',
        borderWidth: 3,
        borderColor: '#BFDBFE',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 12,
    },
    avatarInitials: {
        fontSize: 22,
        fontWeight: '800',
        color: '#1D4ED8',
    },
    userName: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1E293B',
    },
    serviceSub: {
        fontSize: 12,
        color: '#64748B',
        marginTop: 4,
        textAlign: 'center',
    },
    starsRow: {
        flexDirection: 'row',
        gap: 10,
        marginBottom: 8,
    },
    starBtn: {
        padding: 2,
    },
    ratingHint: {
        fontSize: 12,
        color: '#64748B',
        marginBottom: 22,
    },
    commentBox: {
        width: '100%',
        backgroundColor: '#FFFFFF',
        borderRadius: 20,
        padding: 16,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        marginBottom: 24,
    },
    commentLabel: {
        fontSize: 13,
        fontWeight: '600',
        color: '#64748B',
        marginBottom: 10,
    },
    commentInput: {
        fontSize: 14,
        color: '#1E293B',
        minHeight: 70,
    },
    submitBtn: {
        backgroundColor: colors.primary,
        borderRadius: 28,
        width: '100%',
        height: 48,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#0084FF',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 8,
        elevation: 4,
    },
    submitBtnText: {
        color: '#FFFFFF',
        fontSize: 15,
        fontWeight: '600',
    },
    successBanner: {
        width: '100%',
        backgroundColor: '#DCFCE7',
        color: '#15803D',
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
    alreadyRatedCard: {
        width: '100%',
        backgroundColor: '#F8FAFC',
        borderRadius: 18,
        padding: 20,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        alignItems: 'center',
        gap: 10,
    },
    alreadyRatedText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#334155',
        textAlign: 'center',
    },
    alreadyRatedComment: {
        fontSize: 12,
        fontStyle: 'italic',
        color: '#64748B',
        textAlign: 'center',
    },
});

export default RateServiceScreen;
