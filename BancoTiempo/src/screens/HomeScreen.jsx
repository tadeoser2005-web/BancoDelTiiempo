import React from 'react';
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

export const HomeScreen = ({
                               userCredits,
                               onNavigate,
                           }) => {
    const app = useApp();
    const user = app?.currentUser;
    const credits = userCredits ?? user?.credits ?? 0;
    const firstName = user?.name ? user.name.split(' ')[0] : 'Alumno';
    const initials = user?.name
        ? user.name
              .split(' ')
              .slice(0, 2)
              .map((w) => w[0])
              .join('')
              .toUpperCase()
        : 'UP';

    const activeServices = (app?.services || []).filter((s) => s.status === 'Activo');
    const othersServices = user
        ? activeServices.filter((s) => s.providerId !== user.id)
        : activeServices;
    const recommendedServices = (othersServices.length > 0 ? othersServices : activeServices).slice(0, 3);

    const userRequests = (app?.requests || []).filter(
        (r) => user && (r.requesterId === user.id || r.providerId === user.id)
    );
    const pendingReceivedCount = userRequests.filter(
        (r) => user && r.providerId === user.id && r.status === 'Pendiente'
    ).length;
    const activeExchange = userRequests.find((r) => r.status === 'Aceptada');
    const unratedCompleted = userRequests.find(
        (r) => user && r.requesterId === user.id && r.status === 'Completada' && !r.rated
    );

    const openService = (serviceId) => {
        if (app?.setSelectedServiceId) {
            app.setSelectedServiceId(serviceId);
        }
        if (onNavigate) {
            onNavigate('serviceDetail');
        }
    };

    const openActiveExchange = () => {
        if (activeExchange && app?.setActiveExchangeId) {
            app.setActiveExchangeId(activeExchange.id);
        }
        if (onNavigate) onNavigate('activeExchange');
    };

    const openPendingRating = () => {
        if (unratedCompleted && app?.setActiveExchangeId) {
            app.setActiveExchangeId(unratedCompleted.id);
        }
        if (onNavigate) onNavigate('rate');
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />
            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >

                <View style={styles.headerRow}>
                    <TouchableOpacity
                        style={styles.headerProfileBtn}
                        activeOpacity={0.75}
                        onPress={() => onNavigate && onNavigate('profile')}
                    >
                        <View style={styles.avatarCircle}>
                            <Text style={styles.avatarInitials}>{initials}</Text>
                        </View>
                        <View>
                            <Text style={styles.greeting}>Hola, {firstName}</Text>
                            {user?.role ? (
                                <Text style={styles.roleTag}>{user.role} • UPQ</Text>
                            ) : null}
                        </View>
                    </TouchableOpacity>
                </View>

                <TouchableOpacity
                    style={styles.creditsCard}
                    activeOpacity={0.9}
                    onPress={() => onNavigate && onNavigate('credits')}
                >
                    <Text style={styles.creditsLabel}>Tus créditos</Text>
                    <Text style={styles.creditsAmount}>{credits} h</Text>
                    <Text style={styles.creditsEquiv}>1 hora = 1 crédito</Text>
                </TouchableOpacity>

                {activeExchange ? (
                    <TouchableOpacity
                        style={styles.activeBanner}
                        activeOpacity={0.85}
                        onPress={openActiveExchange}
                    >
                        <Lucide name="clock" size={18} color="#047857" />
                        <View style={{ flex: 1 }}>
                            <Text style={styles.activeBannerTitle}>Intercambio en progreso</Text>
                            <Text style={styles.activeBannerSub} numberOfLines={1}>
                                {activeExchange.serviceTitle} · Toca para concluir
                            </Text>
                        </View>
                        <Lucide name="chevron-right" size={18} color="#047857" />
                    </TouchableOpacity>
                ) : unratedCompleted ? (
                    <TouchableOpacity
                        style={[styles.activeBanner, { backgroundColor: '#FFFBEB', borderColor: '#FDE68A' }]}
                        activeOpacity={0.85}
                        onPress={openPendingRating}
                    >
                        <Lucide name="star" size={18} color="#D97706" />
                        <View style={{ flex: 1 }}>
                            <Text style={[styles.activeBannerTitle, { color: '#92400E' }]}>
                                Calificación pendiente
                            </Text>
                            <Text style={[styles.activeBannerSub, { color: '#B45309' }]} numberOfLines={1}>
                                {unratedCompleted.serviceTitle} · Toca para calificar
                            </Text>
                        </View>
                        <Lucide name="chevron-right" size={18} color="#D97706" />
                    </TouchableOpacity>
                ) : null}

                <View style={styles.actionsRow}>
                    <TouchableOpacity
                        style={styles.actionBtn}
                        activeOpacity={0.75}
                        onPress={() => onNavigate && onNavigate('explore')}
                    >
                        <View style={styles.actionIconBox}>
                            <Lucide name="search" size={22} color="#0284C7" />
                        </View>
                        <Text style={styles.actionLabel}>Explorar</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.actionBtn}
                        activeOpacity={0.75}
                        onPress={() => onNavigate && onNavigate('publish')}
                    >
                        <View style={styles.actionIconBox}>
                            <Lucide name="square-pen" size={22} color="#0284C7" />
                        </View>
                        <Text style={styles.actionLabel}>Publicar</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.actionBtn}
                        activeOpacity={0.75}
                        onPress={() => onNavigate && onNavigate('requests')}
                    >
                        <View style={styles.actionIconBox}>
                            <Lucide name="mail" size={22} color="#0284C7" />
                            {pendingReceivedCount > 0 ? (
                                <View style={styles.badgeDot}>
                                    <Text style={styles.badgeDotText}>{pendingReceivedCount}</Text>
                                </View>
                            ) : null}
                        </View>
                        <Text style={styles.actionLabel}>Mis solicitudes</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Servicios recomendados</Text>
                    <TouchableOpacity activeOpacity={0.7} onPress={() => onNavigate && onNavigate('explore')}>
                        <Text style={styles.seeAllText}>Ver todos</Text>
                    </TouchableOpacity>
                </View>

                {recommendedServices.map((srv) => (
                    <TouchableOpacity
                        key={srv.id}
                        style={styles.serviceRow}
                        activeOpacity={0.75}
                        onPress={() => openService(srv.id)}
                    >
                        <View style={[styles.serviceAvatarBox, { backgroundColor: srv.bgColor || '#E0F2FE' }]}>
                            <Lucide
                                name={srv.iconName || 'book-open'}
                                size={20}
                                color={srv.iconColor || (srv.bgColor === '#0F172A' ? '#38BDF8' : '#0284C7')}
                            />
                        </View>
                        <View style={styles.serviceInfo}>
                            <Text style={styles.serviceTitle} numberOfLines={1}>
                                {srv.shortTitle || srv.title}
                            </Text>
                            <View style={styles.ratingRow}>
                                <Lucide name="star" size={12} color="#F59E0B" />
                                <Text style={styles.ratingText}>{srv.rating}</Text>
                                <Text style={styles.reviewsText}>({srv.reviewsCount}) • {srv.providerName}</Text>
                            </View>
                        </View>
                        <Text style={styles.durationText}>{srv.durationLabel}</Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>

            <View style={styles.bottomTabBar}>
                <TouchableOpacity style={styles.tabBtn} onPress={() => onNavigate && onNavigate('favorites')}>
                    <Lucide name="heart" size={22} color="#94A3B8" />
                </TouchableOpacity>
                <TouchableOpacity style={styles.tabBtn} onPress={() => onNavigate && onNavigate('home')}>
                    <Lucide name="house" size={22} color="#0084FF" />
                </TouchableOpacity>
                <TouchableOpacity style={styles.tabBtn} onPress={() => onNavigate && onNavigate('profile')}>
                    <Lucide name="user" size={22} color="#94A3B8" />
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
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: 24,
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 20,
        gap: 12,
    },
    headerProfileBtn: {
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
        fontSize: 15,
        fontWeight: '800',
        color: '#1D4ED8',
    },
    greeting: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1E293B',
    },
    roleTag: {
        fontSize: 11,
        color: '#64748B',
        fontWeight: '500',
    },
    creditsCard: {
        backgroundColor: '#5B42F3',
        borderRadius: 24,
        paddingVertical: 24,
        paddingHorizontal: 20,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#5B42F3',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.35,
        shadowRadius: 16,
        elevation: 8,
        marginBottom: 24,
    },
    creditsLabel: {
        color: 'rgba(255, 255, 255, 0.9)',
        fontSize: 16,
        fontWeight: '500',
        marginBottom: 8,
    },
    creditsAmount: {
        color: '#FFFFFF',
        fontSize: 36,
        fontWeight: '800',
        marginBottom: 8,
    },
    creditsEquiv: {
        color: 'rgba(255, 255, 255, 0.9)',
        fontSize: 14,
        fontWeight: '500',
    },
    actionsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 28,
    },
    actionBtn: {
        alignItems: 'center',
        flex: 1,
    },
    actionIconBox: {
        width: 58,
        height: 58,
        borderRadius: 16,
        borderWidth: 1.5,
        borderColor: '#38BDF8',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#F0F9FF',
        marginBottom: 8,
    },
    actionLabel: {
        fontSize: 12,
        color: '#334155',
        fontWeight: '500',
        textAlign: 'center',
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    sectionTitle: {
        fontSize: 15,
        fontWeight: '700',
        color: '#1E293B',
    },
    seeAllText: {
        fontSize: 13,
        color: colors.primary,
        fontWeight: '600',
    },
    serviceRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    serviceAvatarBox: {
        width: 44,
        height: 44,
        borderRadius: 22,
        marginRight: 14,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    serviceEmoji: {
        fontSize: 20,
    },
    serviceInfo: {
        flex: 1,
    },
    serviceTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: '#1E293B',
        marginBottom: 4,
    },
    ratingRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    ratingText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#334155',
    },
    reviewsText: {
        fontSize: 11,
        color: '#94A3B8',
    },
    durationText: {
        fontSize: 12,
        color: '#64748B',
        fontWeight: '500',
    },
    bottomTabBar: {
        height: 60,
        backgroundColor: '#FFFFFF',
        borderTopWidth: 1,
        borderTopColor: '#E2E8F0',
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
    },
    tabBtn: {
        padding: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    activeBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#ECFDF5',
        borderWidth: 1,
        borderColor: '#A7F3D0',
        borderRadius: 16,
        paddingHorizontal: 14,
        paddingVertical: 11,
        marginBottom: 18,
        gap: 10,
    },
    activeBannerTitle: {
        fontSize: 13,
        fontWeight: '700',
        color: '#065F46',
    },
    activeBannerSub: {
        fontSize: 11,
        color: '#047857',
        marginTop: 1,
    },
    badgeDot: {
        position: 'absolute',
        top: -4,
        right: -4,
        minWidth: 18,
        height: 18,
        borderRadius: 9,
        backgroundColor: '#EF4444',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 4,
    },
    badgeDotText: {
        color: '#FFFFFF',
        fontSize: 10,
        fontWeight: '800',
    },
});

export default HomeScreen;
