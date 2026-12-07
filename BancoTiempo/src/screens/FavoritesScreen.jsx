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

export const FavoritesScreen = ({ onNavigate, onBack }) => {
    const app = useApp();
    const [activeTab, setActiveTab] = useState('activos');

    const favIds = app?.currentUser?.favorites || [];
    const favoriteServices = (app?.services || []).filter((s) => favIds.includes(s.id));

    const visibleServices = favoriteServices.filter((s) =>
        activeTab === 'activos' ? s.status === 'Activo' : s.status === 'Pausado'
    );

    const openService = (serviceId) => {
        if (app?.setSelectedServiceId) {
            app.setSelectedServiceId(serviceId);
        }
        if (onNavigate) {
            onNavigate('serviceDetail');
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />
            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                <TouchableOpacity style={styles.headerRow} activeOpacity={0.7} onPress={() => onBack && onBack()}>
                    <Lucide name="chevron-left" size={24} color="#1E293B" />
                    <Text style={styles.headerTitle}>Mis favoritos</Text>
                </TouchableOpacity>

                <View style={styles.tabsRow}>
                    <TouchableOpacity
                        style={[styles.tabPill, activeTab === 'activos' ? styles.tabPillActive : styles.tabPillInactive]}
                        onPress={() => setActiveTab('activos')}
                    >
                        <Text style={[styles.tabText, activeTab === 'activos' ? styles.tabTextActive : styles.tabTextInactive]}>
                            Activos ({favoriteServices.filter((s) => s.status === 'Activo').length})
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.tabPill, activeTab === 'pausados' ? styles.tabPillActive : styles.tabPillInactive]}
                        onPress={() => setActiveTab('pausados')}
                    >
                        <Text style={[styles.tabText, activeTab === 'pausados' ? styles.tabTextActive : styles.tabTextInactive]}>
                            Pausados ({favoriteServices.filter((s) => s.status === 'Pausado').length})
                        </Text>
                    </TouchableOpacity>
                </View>

                {visibleServices.length === 0 ? (
                    <View style={styles.emptyBox}>
                        <Lucide name="heart" size={28} color="#94A3B8" />
                        <Text style={styles.emptyText}>
                            {activeTab === 'activos'
                                ? 'No tienes servicios favoritos activos. Explora servicios y toca el corazón para guardarlos.'
                                : 'No tienes servicios favoritos pausados.'}
                        </Text>
                    </View>
                ) : (
                    <View style={styles.gridWrap}>
                        {visibleServices.map((srv) => (
                            <View key={srv.id} style={styles.cardItem}>
                                <TouchableOpacity
                                    style={[styles.illustrationBox, { backgroundColor: srv.bgColor || '#E0F2FE' }]}
                                    activeOpacity={0.75}
                                    onPress={() => openService(srv.id)}
                                >
                                    <Lucide
                                        name={srv.iconName || 'book-open'}
                                        size={30}
                                        color={srv.iconColor || (srv.bgColor === '#0F172A' ? '#38BDF8' : '#0284C7')}
                                    />
                                </TouchableOpacity>
                                <Text style={styles.serviceName} numberOfLines={1}>
                                    {srv.shortTitle || srv.title}
                                </Text>
                                <TouchableOpacity
                                    style={styles.heartBtn}
                                    onPress={() => app?.toggleFavorite && app.toggleFavorite(srv.id)}
                                >
                                    <Lucide name="heart" size={18} color="#EF4444" />
                                </TouchableOpacity>
                            </View>
                        ))}
                    </View>
                )}
            </ScrollView>

            <View style={styles.bottomTabBar}>
                <TouchableOpacity style={styles.tabBtn} onPress={() => onNavigate && onNavigate('favorites')}>
                    <Lucide name="heart" size={22} color="#0084FF" />
                </TouchableOpacity>
                <TouchableOpacity style={styles.tabBtn} onPress={() => onNavigate && onNavigate('home')}>
                    <Lucide name="house" size={22} color="#94A3B8" />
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
        paddingHorizontal: 16,
        paddingTop: 16,
        paddingBottom: 24,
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
        fontSize: 10,
        fontWeight: '700',
        color: '#1E293B',
        textAlign: 'center',
        marginBottom: 4,
    },
    heartBtn: {
        padding: 4,
    },
    emptyBox: {
        paddingVertical: 32,
        paddingHorizontal: 16,
        backgroundColor: '#F8FAFC',
        borderRadius: 14,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        alignItems: 'center',
        gap: 10,
    },
    emptyText: {
        fontSize: 12,
        color: '#64748B',
        textAlign: 'center',
        lineHeight: 18,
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
});

export default FavoritesScreen;
