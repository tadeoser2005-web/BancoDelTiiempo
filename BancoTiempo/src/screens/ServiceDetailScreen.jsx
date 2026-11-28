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
import { useApp } from '../../components/AppContext.jsx';

export const ServiceDetailScreen = ({
                                        userCredits,
                                        onNavigate,
                                        onBack,
                                    }) => {
    const app = useApp();
    const service =
        (app?.services || []).find((s) => s.id === app?.selectedServiceId) ||
        (app?.services || [])[0];

    const requester = app?.actingUser || app?.currentUser;
    const effectiveCredits = userCredits ?? requester?.credits ?? 8.5;
    const isFavorite = (app?.currentUser?.favorites || []).includes(service?.id);

    const [selectedDate, setSelectedDate] = useState('06/11/2026');
    const [selectedTime, setSelectedTime] = useState('14:00 - 15:00');
    const [message, setMessage] = useState('Hola, me gustaría agendar una asesoría para repasar el tema.');
    const [feedbackMsg, setFeedbackMsg] = useState('');
    const [errorMsg, setErrorMsg] = useState('');

    if (!service) return null;

    const providerInitials = (service.providerName || 'UP')
        .split(' ')
        .slice(0, 2)
        .map((w) => w[0])
        .join('')
        .toUpperCase();

    const handleRequestService = () => {
        if (!selectedDate.trim() || !selectedTime.trim()) {
            const err = 'Por favor indica fecha y horario tentativo.';
            setErrorMsg(err);
            return;
        }

        if (app?.createRequest) {
            const res = app.createRequest({
                serviceId: service.id,
                date: selectedDate,
                time: selectedTime,
                message,
            });
            if (!res.ok) {
                setErrorMsg(res.error);
                setFeedbackMsg('');
                if (Platform.OS !== 'web') Alert.alert('No se pudo solicitar', res.error);
                return;
            }
            setErrorMsg('');
            const successTxt = `Solicitud enviada. Se retuvieron ${service.creditsCost} crédito(s) de ${res.requester.name}.`;
            setFeedbackMsg(successTxt);
            if (Platform.OS !== 'web') Alert.alert('¡Solicitud Enviada!', successTxt);
            setTimeout(() => {
                if (onNavigate) onNavigate('requests');
            }, 600);
            return;
        }

        if (effectiveCredits < service.creditsCost) {
            Alert.alert('Créditos Insuficientes', 'No cuentas con créditos suficientes.');
            return;
        }
        if (onNavigate) onNavigate('requests');
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />

            <View style={styles.header}>
                <TouchableOpacity style={styles.backBtn} activeOpacity={0.7} onPress={() => onBack && onBack()}>
                    <Lucide name="chevron-left" size={24} color="#0F172A" />
                    <Text style={styles.headerTitle}>Detalle del Servicio</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.favBtn}
                    onPress={() => app?.toggleFavorite && app.toggleFavorite(service.id)}
                >
                    <Lucide
                        name="heart"
                        size={19}
                        color={isFavorite ? '#EF4444' : '#64748B'}
                        fill={isFavorite ? '#EF4444' : 'none'}
                    />
                </TouchableOpacity>
            </View>

            <ScrollView
                style={styles.scroll}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {app?.actingUser ? (
                    <View style={styles.behalfBanner}>
                        <Text style={styles.behalfText}>
                            Admin solicitando en nombre de: {app.actingUser.name} (Saldo: {app.actingUser.credits} h)
                        </Text>
                    </View>
                ) : null}

                {errorMsg ? <Text style={styles.errorBanner}>{errorMsg}</Text> : null}
                {feedbackMsg ? <Text style={styles.successBanner}>{feedbackMsg}</Text> : null}

                <View style={styles.heroCard}>
                    <View style={[styles.heroIconBox, { backgroundColor: service.bgColor || '#0F172A' }]}>
                        <Lucide
                            name={service.iconName || 'book-open'}
                            size={34}
                            color={service.iconColor || (service.bgColor === '#0F172A' ? '#38BDF8' : '#0284C7')}
                        />
                    </View>
                    <View style={styles.categoryBadge}>
                        <Text style={styles.categoryText}>{service.category}</Text>
                    </View>
                    <Text style={styles.serviceTitle}>{service.title}</Text>
                    <View style={styles.ratingRow}>
                        <Lucide name="star" size={14} color="#F59E0B" fill="#F59E0B" />
                        <Text style={styles.starText}>{service.rating}</Text>
                        <Text style={styles.ratingCount}>({service.reviewsCount} calificaciones)</Text>
                        <View style={styles.dotSeparator} />
                        <Text style={styles.demandText}>{service.solicitudesCount} solicitudes</Text>
                    </View>
                </View>

                {/* Provider Profile Card */}
                <View style={styles.sectionCard}>
                    <Text style={styles.sectionHeader}>Prestador del Servicio</Text>
                    <View style={styles.providerRow}>
                        <View style={styles.providerAvatarCircle}>
                            <Text style={styles.providerInitials}>{providerInitials}</Text>
                        </View>
                        <View style={styles.providerInfo}>
                            <Text style={styles.providerName}>{service.providerName}</Text>
                            <Text style={styles.providerSchool}>
                                UPQ • {service.providerCareer}
                            </Text>
                            <Text style={styles.providerMeta}>
                                Miembro desde: {service.providerMemberSince}
                            </Text>
                        </View>
                    </View>
                </View>

                <View style={styles.infoGrid}>
                    <View style={styles.infoCol}>
                        <Text style={styles.infoLabel}>Valor del Servicio</Text>
                        <Text style={styles.infoHighlight}>
                            {service.creditsCost} crédito{service.creditsCost !== 1 ? 's' : ''} = {service.durationLabel}
                        </Text>
                    </View>
                    <View style={styles.infoCol}>
                        <Text style={styles.infoLabel}>Disponibilidad</Text>
                        <Text style={styles.infoSub}>{service.availability}</Text>
                    </View>
                </View>

                <View style={styles.sectionCard}>
                    <Text style={styles.sectionHeader}>Descripción</Text>
                    <Text style={styles.descriptionText}>{service.description}</Text>
                </View>

                <View style={styles.sectionCard}>
                    <Text style={styles.sectionHeader}>Proponer Fecha y Horario</Text>

                    <Text style={styles.fieldLabel}>Fecha tentativa de sesión</Text>
                    <TextInput
                        style={styles.inputField}
                        value={selectedDate}
                        onChangeText={setSelectedDate}
                        placeholder="DD/MM/AAAA"
                    />

                    <Text style={styles.fieldLabel}>Horario deseado</Text>
                    <TextInput
                        style={styles.inputField}
                        value={selectedTime}
                        onChangeText={setSelectedTime}
                        placeholder="Ej. 14:00 - 15:00"
                    />

                    <Text style={styles.fieldLabel}>Mensaje o temas específicos</Text>
                    <TextInput
                        style={[styles.inputField, styles.textArea]}
                        value={message}
                        onChangeText={setMessage}
                        multiline
                        numberOfLines={3}
                        placeholder="Describe qué tema te gustaría repasar..."
                    />
                </View>

                <View style={styles.rulesCallout}>
                    <Text style={styles.rulesCalloutTitle}>Protección de Créditos:</Text>
                    <Text style={styles.rulesCalloutText}>
                        Al presionar "Solicitar Servicio", el sistema retendrá {service.creditsCost} crédito(s) en garantía. No se transferirán al prestador hasta que la sesión sea completada.
                    </Text>
                </View>
            </ScrollView>

            <View style={styles.bottomBar}>
                <View style={styles.bottomCreditInfo}>
                    <Text style={styles.bottomCreditLabel}>
                        {app?.actingUser ? 'Saldo usuario:' : 'Tu saldo actual:'}
                    </Text>
                    <Text style={styles.bottomCreditValue}>{effectiveCredits} h</Text>
                </View>

                <TouchableOpacity
                    style={styles.requestButton}
                    activeOpacity={0.85}
                    onPress={handleRequestService}
                >
                    <Text style={styles.requestButtonText}>Solicitar Servicio</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderColor: '#F1F5F9',
    },
    backBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    backArrow: {
        fontSize: 28,
        color: '#0F172A',
        fontWeight: '300',
        lineHeight: 28,
    },
    headerTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#0F172A',
    },
    favBtn: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: '#F8FAFC',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    favIcon: {
        fontSize: 20,
        color: '#64748B',
    },
    favIconActive: {
        color: '#EF4444',
    },
    scroll: {
        flex: 1,
    },
    scrollContent: {
        padding: 16,
        paddingBottom: 24,
    },
    behalfBanner: {
        backgroundColor: '#EEF2FF',
        borderWidth: 1,
        borderColor: '#C7D2FE',
        padding: 10,
        borderRadius: 12,
        marginBottom: 12,
    },
    behalfText: {
        fontSize: 11,
        fontWeight: '700',
        color: '#3730A3',
        textAlign: 'center',
    },
    errorBanner: {
        backgroundColor: '#FEE2E2',
        color: '#DC2626',
        padding: 10,
        borderRadius: 12,
        fontSize: 12,
        fontWeight: '600',
        marginBottom: 12,
        textAlign: 'center',
    },
    successBanner: {
        backgroundColor: '#DCFCE7',
        color: '#15803D',
        padding: 10,
        borderRadius: 12,
        fontSize: 12,
        fontWeight: '600',
        marginBottom: 12,
        textAlign: 'center',
    },
    heroCard: {
        backgroundColor: '#F8FAFC',
        borderRadius: 20,
        padding: 18,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        marginBottom: 16,
    },
    heroIconBox: {
        width: 72,
        height: 72,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 12,
    },
    heroCodeSymbol: {
        fontSize: 28,
        color: '#38BDF8',
        fontWeight: '800',
    },
    categoryBadge: {
        backgroundColor: '#EFF6FF',
        borderWidth: 1,
        borderColor: '#BFDBFE',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
        marginBottom: 8,
    },
    categoryText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#1D4ED8',
    },
    serviceTitle: {
        fontSize: 17,
        fontWeight: '800',
        color: '#0F172A',
        textAlign: 'center',
        marginBottom: 8,
    },
    ratingRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    starText: {
        fontSize: 13,
        fontWeight: '700',
        color: '#F59E0B',
    },
    ratingCount: {
        fontSize: 12,
        color: '#64748B',
    },
    dotSeparator: {
        width: 4,
        height: 4,
        borderRadius: 2,
        backgroundColor: '#CBD5E1',
    },
    demandText: {
        fontSize: 12,
        color: '#10B981',
        fontWeight: '600',
    },
    sectionCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: '#F1F5F9',
        marginBottom: 14,
    },
    sectionHeader: {
        fontSize: 14,
        fontWeight: '700',
        color: '#0F172A',
        marginBottom: 10,
    },
    providerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    providerAvatarCircle: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: '#EFF6FF',
        borderWidth: 1,
        borderColor: '#BFDBFE',
        alignItems: 'center',
        justifyContent: 'center',
    },
    providerInitials: {
        fontSize: 15,
        fontWeight: '800',
        color: '#1D4ED8',
    },
    providerInfo: {
        flex: 1,
    },
    providerName: {
        fontSize: 15,
        fontWeight: '700',
        color: '#0F172A',
    },
    providerSchool: {
        fontSize: 12,
        color: '#475569',
        marginTop: 2,
    },
    providerMeta: {
        fontSize: 11,
        color: '#94A3B8',
        marginTop: 2,
    },
    infoGrid: {
        flexDirection: 'row',
        gap: 10,
        marginBottom: 14,
    },
    infoCol: {
        flex: 1,
        backgroundColor: '#F8FAFC',
        padding: 14,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        alignItems: 'center',
    },
    infoLabel: {
        fontSize: 11,
        fontWeight: '600',
        color: '#64748B',
        textTransform: 'uppercase',
    },
    infoHighlight: {
        fontSize: 13,
        fontWeight: '800',
        color: '#0F172A',
        marginTop: 4,
        textAlign: 'center',
    },
    infoSub: {
        fontSize: 11,
        color: '#059669',
        marginTop: 4,
        fontWeight: '600',
        textAlign: 'center',
    },
    descriptionText: {
        fontSize: 13,
        color: '#334155',
        lineHeight: 20,
    },
    fieldLabel: {
        fontSize: 12,
        fontWeight: '600',
        color: '#475569',
        marginBottom: 6,
        marginTop: 6,
    },
    inputField: {
        backgroundColor: '#F8FAFC',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 8,
        fontSize: 13,
        color: '#0F172A',
        marginBottom: 6,
    },
    textArea: {
        height: 64,
        textAlignVertical: 'top',
    },
    rulesCallout: {
        backgroundColor: '#FEF3C7',
        borderWidth: 1,
        borderColor: '#FDE68A',
        borderRadius: 14,
        padding: 12,
        marginBottom: 8,
    },
    rulesCalloutTitle: {
        fontSize: 12,
        fontWeight: '700',
        color: '#92400E',
        marginBottom: 4,
    },
    rulesCalloutText: {
        fontSize: 11,
        color: '#78350F',
        lineHeight: 16,
    },
    bottomBar: {
        backgroundColor: '#FFFFFF',
        borderTopWidth: 1,
        borderColor: '#E2E8F0',
        paddingHorizontal: 16,
        paddingVertical: 12,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
    },
    bottomCreditInfo: {
        justifyContent: 'center',
    },
    bottomCreditLabel: {
        fontSize: 11,
        color: '#64748B',
    },
    bottomCreditValue: {
        fontSize: 16,
        fontWeight: '800',
        color: '#0084FF',
    },
    requestButton: {
        flex: 1,
        backgroundColor: '#0084FF',
        paddingVertical: 12,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    requestButtonText: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: '700',
    },
});

export default ServiceDetailScreen;
