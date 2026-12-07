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
    Platform,
} from 'react-native';
import { Lucide } from '@react-native-vector-icons/lucide';
import { useApp } from '../../components/AppContext.jsx';

export const ExploreScreen = ({ onNavigate, onBack }) => {
    const app = useApp();
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('Todas');

    const userFavorites = app?.currentUser?.favorites || [];
    const actingUser = app?.actingUser;
    const allServices = (app?.services || []).filter((s) => s.status === 'Activo');
    const activeCatNames = (app?.categories || [])
        .filter((c) => c.isActive)
        .map((c) => c.name);
    const categoryNames = [
        'Todas',
        ...new Set([...activeCatNames, ...allServices.map((s) => s.category)]),
    ];

    const query = searchQuery.trim().toLowerCase();
    const filtered = allServices.filter((s) => {
        const matchesCat = selectedCategory === 'Todas' || s.category === selectedCategory;
        const matchesSearch =
            !query ||
            s.title.toLowerCase().includes(query) ||
            (s.shortTitle || '').toLowerCase().includes(query) ||
            s.category.toLowerCase().includes(query) ||
            s.providerName.toLowerCase().includes(query);
        return matchesCat && matchesSearch;
    });

    const featured = filtered.filter((s) => s.isFeatured);
    const available = filtered.filter((s) => !s.isFeatured);

    const openService = (serviceId) => {
        if (app?.setSelectedServiceId) {
            app.setSelectedServiceId(serviceId);
        }
        if (onNavigate) {
            onNavigate('serviceDetail');
        }
    };

    const renderIllustration = (srv) => {
        return (
            <View style={[styles.illustrationBox, { backgroundColor: srv.bgColor || '#EFF6FF' }]}>
                <Lucide
                    name={srv.iconName || 'book-open'}
                    size={32}
                    color={srv.iconColor || (srv.bgColor === '#0F172A' ? '#38BDF8' : '#0284C7')}
                />
            </View>
        );
    };

    const renderServiceCard = (srv) => {
        const isFav = userFavorites.includes(srv.id);
        return (
            <View key={srv.id} style={styles.cardItem}>
                <View style={styles.cardBoxWrap}>
                    <TouchableOpacity
                        activeOpacity={0.75}
                        onPress={() => openService(srv.id)}
                    >
                        {renderIllustration(srv)}
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={styles.favBadgeBtn}
                        activeOpacity={0.75}
                        onPress={() => app?.toggleFavorite && app.toggleFavorite(srv.id)}
                    >
                        <Lucide
                            name="heart"
                            size={14}
                            color={isFav ? '#EF4444' : '#64748B'}
                            fill={isFav ? '#EF4444' : 'none'}
                        />
                    </TouchableOpacity>
                </View>
                <TouchableOpacity onPress={() => openService(srv.id)} activeOpacity={0.75}>
                    <Text style={styles.serviceName} numberOfLines={1}>
                        {srv.shortTitle || srv.title}
                    </Text>
                    <Text style={styles.requestsCount}>
                        {srv.solicitudesCount} {srv.solicitudesCount === 1 ? 'Solicitud' : 'Solicitudes'}
                    </Text>
                </TouchableOpacity>
            </View>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                <TouchableOpacity style={styles.headerRow} activeOpacity={0.7} onPress={() => onBack && onBack()}>
                    <Lucide name="chevron-left" size={24} color="#1E293B" />
                    <Text style={styles.headerTitle}>Explorar</Text>
                </TouchableOpacity>

                {/* Banner cuando el Admin solicita en nombre de otro usuario */}
                {actingUser ? (
                    <View style={styles.behalfBanner}>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.behalfTitle}>
                                Solicitando en nombre de: {actingUser.name}
                            </Text>
                            <Text style={styles.behalfSub}>
                                Saldo disponible: {actingUser.credits} créditos • Selecciona un servicio
                            </Text>
                        </View>
                        <TouchableOpacity
                            style={styles.behalfCancelBtn}
                            onPress={() => app?.setActingOnBehalfOfUserId(null)}
                        >
                            <Text style={styles.behalfCancelText}>Cancelar</Text>
                        </TouchableOpacity>
                    </View>
                ) : null}

                {/* Barra de búsqueda por palabra clave */}
                <View style={styles.searchWrap}>
                    <Lucide name="search" size={16} color="#94A3B8" />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Buscar servicio, categoría o alumno..."
                        placeholderTextColor="#94A3B8"
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                    {searchQuery ? (
                        <TouchableOpacity onPress={() => setSearchQuery('')}>
                            <Lucide name="x" size={16} color="#94A3B8" />
                        </TouchableOpacity>
                    ) : null}
                </View>

                {/* Filtros por categoría */}
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.catFilterRow}
                >
                    {categoryNames.map((cat) => {
                        const active = selectedCategory === cat;
                        return (
                            <TouchableOpacity
                                key={cat}
                                style={[styles.catChip, active && styles.catChipActive]}
                                onPress={() => setSelectedCategory(cat)}
                            >
                                <Text style={[styles.catChipText, active && styles.catChipTextActive]}>
                                    {cat}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </ScrollView>

                {filtered.length === 0 ? (
                    <View style={styles.emptyBox}>
                        <Text style={styles.emptyText}>
                            No se encontraron servicios activos para tu búsqueda.
                        </Text>
                        {(searchQuery || selectedCategory !== 'Todas') ? (
                            <TouchableOpacity
                                style={styles.emptyResetBtn}
                                onPress={() => {
                                    setSearchQuery('');
                                    setSelectedCategory('Todas');
                                }}
                            >
                                <Text style={styles.emptyResetText}>Mostrar todos</Text>
                            </TouchableOpacity>
                        ) : null}
                    </View>
                ) : (
                    <>
                        {featured.length > 0 ? (
                            <>
                                <Text style={styles.sectionHeading}>Servicios destacados</Text>
                                <View style={styles.gridWrap}>
                                    {featured.map(renderServiceCard)}
                                </View>
                            </>
                        ) : null}

                        {available.length > 0 ? (
                            <>
                                <Text style={[styles.sectionHeading, { marginTop: 20 }]}>
                                    Servicios disponibles
                                </Text>
                                <View style={styles.gridWrap}>
                                    {available.map(renderServiceCard)}
                                </View>
                            </>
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
        paddingHorizontal: 16,
        paddingTop: 16,
        paddingBottom: 40,
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: 14,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#1E293B',
    },
    behalfBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#EEF2FF',
        borderWidth: 1,
        borderColor: '#C7D2FE',
        borderRadius: 12,
        padding: 10,
        marginBottom: 12,
        gap: 8,
    },
    behalfTitle: {
        fontSize: 12,
        fontWeight: '700',
        color: '#3730A3',
    },
    behalfSub: {
        fontSize: 10,
        color: '#4F46E5',
        marginTop: 1,
    },
    behalfCancelBtn: {
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#C7D2FE',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
    },
    behalfCancelText: {
        fontSize: 10,
        fontWeight: '700',
        color: '#4338CA',
    },
    searchWrap: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F8FAFC',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderRadius: 14,
        paddingHorizontal: 12,
        height: 40,
        marginBottom: 10,
        gap: 8,
    },
    searchGlyph: {
        fontSize: 13,
    },
    searchInput: {
        flex: 1,
        fontSize: 13,
        color: '#0F172A',
    },
    clearText: {
        fontSize: 12,
        color: '#94A3B8',
        fontWeight: '700',
    },
    catFilterRow: {
        gap: 6,
        paddingBottom: 14,
    },
    catChip: {
        backgroundColor: '#F1F5F9',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    catChipActive: {
        backgroundColor: '#0084FF',
        borderColor: '#0084FF',
    },
    catChipText: {
        fontSize: 11,
        fontWeight: '600',
        color: '#475569',
    },
    catChipTextActive: {
        color: '#FFFFFF',
        fontWeight: '700',
    },
    sectionHeading: {
        fontSize: 14,
        fontWeight: '700',
        color: '#334155',
        marginBottom: 12,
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
        marginBottom: 8,
    },
    cardBoxWrap: {
        width: '100%',
        position: 'relative',
    },
    illustrationBox: {
        width: '100%',
        height: 100,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 6,
        overflow: 'hidden',
        position: 'relative',
        borderWidth: 1,
        borderColor: '#F1F5F9',
    },
    favBadgeBtn: {
        position: 'absolute',
        top: 5,
        right: 5,
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: 'rgba(255,255,255,0.9)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    favBadgeIcon: {
        fontSize: 14,
        color: '#64748B',
    },
    favBadgeActive: {
        color: '#EF4444',
    },
    serviceName: {
        fontSize: 11,
        fontWeight: '700',
        color: '#1E293B',
        textAlign: 'center',
        marginBottom: 2,
    },
    requestsCount: {
        fontSize: 10,
        color: '#94A3B8',
        textAlign: 'center',
    },
    emptyBox: {
        paddingVertical: 32,
        alignItems: 'center',
        gap: 10,
    },
    emptyText: {
        fontSize: 13,
        color: '#64748B',
        textAlign: 'center',
    },
    emptyResetBtn: {
        backgroundColor: '#EFF6FF',
        borderWidth: 1,
        borderColor: '#BFDBFE',
        paddingHorizontal: 14,
        paddingVertical: 7,
        borderRadius: 12,
    },
    emptyResetText: {
        fontSize: 12,
        fontWeight: '700',
        color: '#0084FF',
    },
    phoneCalcMock: {
        width: 36,
        height: 58,
        backgroundColor: '#0284C7',
        borderRadius: 8,
        padding: 3,
        alignItems: 'center',
    },
    phoneScreenMock: {
        width: '100%',
        height: 14,
        backgroundColor: '#38BDF8',
        borderRadius: 2,
        marginBottom: 4,
    },
    keypadMock: {
        width: '100%',
        gap: 2,
    },
    keyRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    keyDot: {
        width: 6,
        height: 6,
        borderRadius: 1,
        backgroundColor: '#FFFFFF',
    },
    codeWindowMock: {
        width: 58,
        height: 48,
        backgroundColor: '#000000',
        borderRadius: 6,
        borderWidth: 1,
        borderColor: '#334155',
        alignItems: 'center',
        justifyContent: 'center',
    },
    codeBrackets: {
        color: '#FFFFFF',
        fontWeight: '700',
        fontSize: 16,
        fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    },
    pistonPill: {
        width: 32,
        height: 22,
        backgroundColor: '#94A3B8',
        borderRadius: 4,
        borderWidth: 1.5,
        borderColor: '#475569',
    },
    pistonRod: {
        width: 8,
        height: 26,
        backgroundColor: '#CBD5E1',
        borderWidth: 1,
        borderColor: '#475569',
    },
    pistonCrank: {
        width: 14,
        height: 14,
        borderRadius: 7,
        backgroundColor: '#EF4444',
    },
    mathEquation: {
        fontSize: 9,
        fontWeight: '700',
        color: '#1E293B',
        marginBottom: 4,
    },
    graphAxisX: {
        position: 'absolute',
        width: 50,
        height: 1,
        backgroundColor: '#94A3B8',
        bottom: 24,
    },
    graphAxisY: {
        position: 'absolute',
        width: 1,
        height: 40,
        backgroundColor: '#94A3B8',
        bottom: 4,
    },
    graphLineSlope: {
        position: 'absolute',
        width: 44,
        height: 2,
        backgroundColor: '#2563EB',
        transform: [{ rotate: '-35deg' }],
    },
});

export default ExploreScreen;
