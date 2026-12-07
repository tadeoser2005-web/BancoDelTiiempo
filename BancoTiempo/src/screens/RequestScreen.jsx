import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    SafeAreaView,
    StatusBar,
    ScrollView,
} from 'react-native';
import { Lucide } from '@react-native-vector-icons/lucide';
import { colors } from '../../components/theme.js';
import { useApp } from '../../components/AppContext.jsx';

export const RequestsScreen = ({ onNavigate, onBack }) => {
    const app = useApp();
    const [activeTab, setActiveTab] = useState('enviadas');

    const currentUserId = app?.currentUser?.id;
    const allRequests = app?.requests || [];

    const sentRequests = currentUserId
        ? allRequests.filter((r) => r.requesterId === currentUserId)
        : [];
    const receivedRequests = currentUserId
        ? allRequests.filter((r) => r.providerId === currentUserId)
        : [];

    const visibleRequests = activeTab === 'enviadas' ? sentRequests : receivedRequests;

    const getStatusMeta = (req) => {
        if (req.status === 'Aceptada') {
            return { label: 'En progreso', icon: 'check-circle-2', color: '#16A34A', style: styles.statusAccepted };
        }
        if (req.status === 'Completada') {
            return {
                label: req.rated ? 'Calificada' : 'Completada',
                icon: 'award',
                color: '#16A34A',
                style: styles.statusAccepted,
            };
        }
        if (req.status === 'Rechazada') {
            return { label: 'Rechazada', icon: 'x-circle', color: '#DC2626', style: styles.statusRejected };
        }
        if (req.status === 'Cancelada') {
            return { label: 'Cancelada', icon: 'x-circle', color: '#64748B', style: styles.statusCanceled };
        }
        return { label: 'En espera', icon: 'clock', color: '#D97706', style: styles.statusWaiting };
    };

    const openRequestDetail = (requestId) => {
        if (app?.setSelectedRequestId) {
            app.setSelectedRequestId(requestId);
        }
        if (onNavigate) {
            onNavigate('requestDetail');
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                {/* Header */}
                <TouchableOpacity style={styles.headerRow} activeOpacity={0.7} onPress={() => onBack && onBack()}>
                    <Lucide name="chevron-left" size={24} color="#1E293B" />
                    <Text style={styles.headerTitle}>Mis solicitudes</Text>
                </TouchableOpacity>

                <View style={styles.tabsRow}>
                    <TouchableOpacity
                        style={[styles.tabPill, activeTab === 'enviadas' ? styles.tabPillActive : styles.tabPillInactive]}
                        onPress={() => setActiveTab('enviadas')}
                    >
                        <Text style={[styles.tabText, activeTab === 'enviadas' ? styles.tabTextActive : styles.tabTextInactive]}>
                            Enviadas ({sentRequests.length})
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.tabPill, activeTab === 'recibidas' ? styles.tabPillActive : styles.tabPillInactive]}
                        onPress={() => setActiveTab('recibidas')}
                    >
                        <Text style={[styles.tabText, activeTab === 'recibidas' ? styles.tabTextActive : styles.tabTextInactive]}>
                            Recibidas ({receivedRequests.length})
                        </Text>
                    </TouchableOpacity>
                </View>

                <Text style={styles.sectionHeading}>
                    {activeTab === 'enviadas' ? 'Solicitudes que has enviado' : 'Solicitudes recibidas en tus servicios'}
                </Text>

                {visibleRequests.length === 0 ? (
                    <View style={styles.emptyBox}>
                        <Text style={styles.emptyText}>
                            {activeTab === 'enviadas'
                                ? 'Aún no has enviado solicitudes de servicio.'
                                : 'No tienes solicitudes recibidas en este momento.'}
                        </Text>
                    </View>
                ) : (
                    <View style={styles.gridWrap}>
                        {visibleRequests.map((req) => {
                            const meta = getStatusMeta(req);
                            const counterpart =
                                activeTab === 'enviadas' ? req.providerName : req.requesterName;
                            return (
                                <TouchableOpacity
                                    key={req.id}
                                    style={styles.cardItem}
                                    activeOpacity={0.75}
                                    onPress={() => openRequestDetail(req.id)}
                                >
                                    <View style={[styles.illustrationBox, { backgroundColor: req.bgColor || '#E0F2FE' }]}>
                                        <Lucide
                                            name={req.iconName || 'book-open'}
                                            size={28}
                                            color={req.iconColor || (req.bgColor === '#0F172A' ? '#38BDF8' : '#0284C7')}
                                        />
                                    </View>
                                    <Text style={styles.serviceName} numberOfLines={1}>
                                        {req.serviceTitle}
                                    </Text>
                                    <Text style={styles.counterpartText} numberOfLines={1}>
                                        {activeTab === 'enviadas' ? 'Con: ' : 'De: '}
                                        {counterpart}
                                    </Text>
                                    <Text style={[styles.statusLabel, meta.style]}>{meta.label}</Text>
                                    <View style={styles.statusIconWrap}>
                                        <Lucide name={meta.icon} size={15} color={meta.color} />
                                    </View>
                                </TouchableOpacity>
                            );
                        })}
                    </View>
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
        paddingHorizontal: 16,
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
    tabsRow: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 20,
    },
    tabPill: {
        flex: 1,
        height: 38,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
    },
    tabPillActive: {
        backgroundColor: colors.primary,
    },
    tabPillInactive: {
        backgroundColor: '#94A3B8',
    },
    tabText: {
        fontSize: 13,
        fontWeight: '600',
    },
    tabTextActive: {
        color: '#FFFFFF',
    },
    tabTextInactive: {
        color: '#FFFFFF',
    },
    sectionHeading: {
        fontSize: 14,
        fontWeight: '700',
        color: '#334155',
        marginBottom: 14,
        marginLeft: 4,
    },
    gridWrap: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
    },
    cardItem: {
        width: '31%',
        alignItems: 'center',
        marginBottom: 10,
    },
    illustrationBox: {
        width: '100%',
        height: 90,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 6,
        borderWidth: 1,
        borderColor: '#F1F5F9',
    },
    serviceName: {
        fontSize: 11,
        fontWeight: '700',
        color: '#1E293B',
        textAlign: 'center',
        marginBottom: 2,
    },
    counterpartText: {
        fontSize: 9,
        color: '#64748B',
        textAlign: 'center',
        marginBottom: 2,
    },
    statusLabel: {
        fontSize: 10,
        fontWeight: '700',
        textAlign: 'center',
    },
    statusWaiting: {
        color: '#D97706',
    },
    statusRejected: {
        color: '#DC2626',
    },
    statusCanceled: {
        color: '#64748B',
    },
    statusAccepted: {
        color: '#16A34A',
    },
    statusIconWrap: {
        marginTop: 3,
    },
    emptyBox: {
        paddingVertical: 32,
        alignItems: 'center',
        backgroundColor: '#F8FAFC',
        borderRadius: 14,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    emptyText: {
        fontSize: 12,
        color: '#64748B',
        textAlign: 'center',
    },
});

export default RequestsScreen;
