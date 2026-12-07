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
    Modal,
} from 'react-native';
import { Lucide } from '@react-native-vector-icons/lucide';
import AdminSidebar from '../../components/AdminSidebar.jsx';
import { useApp } from '../../components/AppContext.jsx';

export const AdminServicesScreen = ({ onNavigate }) => {
    const app = useApp();
    const [searchQuery, setSearchQuery] = useState('');
    const [filterTab, setFilterTab] = useState('todos');
    const [confirmService, setConfirmService] = useState(null);

    const servicesList = app?.services || [];

    const confirmDeactivate = async () => {
        if (confirmService && app?.adminDeactivateService) {
            await app.adminDeactivateService(confirmService.id);
        }
        setConfirmService(null);
    };

    const filteredServices = servicesList.filter((s) => {
        const matchesSearch =
            s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            s.providerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
            s.category.toLowerCase().includes(searchQuery.toLowerCase());

        if (filterTab === 'activos') return matchesSearch && s.status === 'Activo';
        if (filterTab === 'pausados') return matchesSearch && s.status === 'Pausado';
        if (filterTab === 'inactivos') return matchesSearch && s.status === 'Inactivo';
        return matchesSearch;
    });

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />

            <View style={styles.mainLayout}>
                <AdminSidebar activeScreen="adminServices" onNavigate={onNavigate} />

                <View style={styles.contentArea}>
                    <View style={styles.topHeader}>
                        <Text style={styles.moduleTitle}>Gestión de Servicios</Text>
                        <Text style={styles.moduleSubtitle}>
                            {servicesList.filter((s) => s.status === 'Activo').length} activos de {servicesList.length} registrados
                        </Text>
                    </View>

                    <View style={styles.searchContainer}>
                        <TextInput
                            style={styles.searchInput}
                            placeholder="Buscar por servicio, alumno o categoría..."
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                        />
                    </View>

                    <View style={styles.tabsRow}>
                        {['todos', 'activos', 'pausados', 'inactivos'].map((tab) => (
                            <TouchableOpacity
                                key={tab}
                                style={[
                                    styles.tabButton,
                                    filterTab === tab && styles.tabButtonActive,
                                ]}
                                onPress={() => setFilterTab(tab)}
                            >
                                <Text
                                    style={[
                                        styles.tabButtonText,
                                        filterTab === tab && styles.tabButtonTextActive,
                                    ]}
                                >
                                    {tab.charAt(0).toUpperCase() + tab.slice(1)}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>

                    <ScrollView
                        style={styles.listScroll}
                        contentContainerStyle={styles.listContent}
                        showsVerticalScrollIndicator={false}
                    >
                        {filteredServices.map((item) => (
                            <View key={item.id} style={styles.serviceRowCard}>
                                <View style={styles.serviceCardHeader}>
                                    <View style={{ flex: 1 }}>
                                        <Text style={styles.serviceCardTitle}>{item.title}</Text>
                                        <Text style={styles.serviceCardMeta}>
                                            Por: {item.providerName} • {item.category}
                                        </Text>
                                    </View>

                                    <View
                                        style={[
                                            styles.statusBadge,
                                            item.status === 'Activo'
                                                ? styles.statusBadgeActive
                                                : item.status === 'Pausado'
                                                    ? styles.statusBadgePaused
                                                    : styles.statusBadgeInactive,
                                        ]}
                                    >
                                        <Text
                                            style={[
                                                styles.statusBadgeText,
                                                item.status === 'Activo'
                                                    ? styles.statusTextActive
                                                    : item.status === 'Pausado'
                                                        ? styles.statusTextPaused
                                                        : styles.statusTextInactive,
                                            ]}
                                        >
                                            {item.status}
                                        </Text>
                                    </View>
                                </View>

                                <View style={styles.serviceCardDetails}>
                                    <View style={styles.detailTag}>
                                        <Lucide name="clock" size={11} color="#475569" />
                                        <Text style={styles.detailTagText}>{item.creditsCost}h crédito</Text>
                                    </View>
                                    <View style={styles.detailTag}>
                                        <Lucide name="star" size={11} color="#F59E0B" />
                                        <Text style={styles.detailTagText}>{item.rating} ({item.reviewsCount})</Text>
                                    </View>
                                    <View style={styles.detailTag}>
                                        <Lucide name="calendar" size={11} color="#475569" />
                                        <Text style={styles.detailTagText}>{item.availability}</Text>
                                    </View>
                                </View>

                                <View style={styles.actionsRow}>
                                    {item.status !== 'Inactivo' && (
                                        <TouchableOpacity
                                            style={styles.pauseActionBtn}
                                            onPress={() =>
                                                app?.adminToggleServiceStatus && app.adminToggleServiceStatus(item.id)
                                            }
                                        >
                                            <Text style={styles.pauseActionText}>
                                                {item.status === 'Activo' ? 'Pausar' : 'Reactivar'}
                                            </Text>
                                        </TouchableOpacity>
                                    )}

                                    {item.status !== 'Inactivo' ? (
                                        <TouchableOpacity
                                            style={styles.deleteActionBtn}
                                            onPress={() => setConfirmService(item)}
                                        >
                                            <Text style={styles.deleteActionText}>Dar de Baja</Text>
                                        </TouchableOpacity>
                                    ) : (
                                        <Text style={styles.logicalDeletedLabel}>
                                            Baja lógica aplicada
                                        </Text>
                                    )}
                                </View>
                            </View>
                        ))}
                    </ScrollView>
                </View>
            </View>

            <Modal
                visible={Boolean(confirmService)}
                transparent
                animationType="fade"
                onRequestClose={() => setConfirmService(null)}
            >
                <View style={styles.modalBackdrop}>
                    <View style={styles.modalCard}>
                        <Text style={styles.modalTitle}>Dar de baja servicio</Text>
                        <Text style={styles.modalText}>
                            ¿Deseas dar de baja "{confirmService?.title}"? Se marcará como Inactivo para preservar el historial de intercambios.
                        </Text>
                        <View style={styles.modalBtns}>
                            <TouchableOpacity
                                style={styles.modalCancelBtn}
                                onPress={() => setConfirmService(null)}
                            >
                                <Text style={styles.modalCancelText}>Cancelar</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={styles.modalConfirmBtn}
                                onPress={confirmDeactivate}
                            >
                                <Text style={styles.modalConfirmText}>Confirmar Baja</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    mainLayout: {
        flex: 1,
        flexDirection: 'row',
    },
    contentArea: {
        flex: 1,
        backgroundColor: '#F8FAFC',
        padding: 12,
    },
    topHeader: {
        marginBottom: 10,
    },
    moduleTitle: {
        fontSize: 16,
        fontWeight: '800',
        color: '#0F172A',
    },
    moduleSubtitle: {
        fontSize: 10,
        color: '#64748B',
    },
    searchContainer: {
        marginBottom: 8,
    },
    searchInput: {
        backgroundColor: '#FFFFFF',
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 7,
        fontSize: 12,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    tabsRow: {
        flexDirection: 'row',
        gap: 6,
        marginBottom: 10,
    },
    tabButton: {
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 8,
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    tabButtonActive: {
        backgroundColor: '#0084FF',
        borderColor: '#0084FF',
    },
    tabButtonText: {
        fontSize: 10,
        color: '#64748B',
        fontWeight: '600',
    },
    tabButtonTextActive: {
        color: '#FFFFFF',
    },
    listScroll: {
        flex: 1,
    },
    listContent: {
        gap: 8,
        paddingBottom: 20,
    },
    serviceRowCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 12,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    serviceCardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        gap: 8,
    },
    serviceCardTitle: {
        fontSize: 12,
        fontWeight: '700',
        color: '#0F172A',
    },
    serviceCardMeta: {
        fontSize: 10,
        color: '#64748B',
        marginTop: 2,
    },
    statusBadge: {
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 6,
    },
    statusBadgeActive: {
        backgroundColor: '#DCFCE7',
    },
    statusBadgePaused: {
        backgroundColor: '#FEF3C7',
    },
    statusBadgeInactive: {
        backgroundColor: '#FEE2E2',
    },
    statusBadgeText: {
        fontSize: 9,
        fontWeight: '700',
    },
    statusTextActive: {
        color: '#16A34A',
    },
    statusTextPaused: {
        color: '#D97706',
    },
    statusTextInactive: {
        color: '#DC2626',
    },
    serviceCardDetails: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 6,
        marginVertical: 8,
    },
    detailTag: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: '#F1F5F9',
        paddingHorizontal: 6,
        paddingVertical: 3,
        borderRadius: 4,
    },
    detailTagText: {
        fontSize: 10,
        color: '#475569',
    },
    actionsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        borderTopWidth: 1,
        borderColor: '#F1F5F9',
        paddingTop: 8,
    },
    pauseActionBtn: {
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 6,
        backgroundColor: '#F1F5F9',
    },
    pauseActionText: {
        fontSize: 10,
        fontWeight: '600',
        color: '#475569',
    },
    deleteActionBtn: {
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 6,
        backgroundColor: '#FEE2E2',
    },
    deleteActionText: {
        fontSize: 10,
        fontWeight: '600',
        color: '#DC2626',
    },
    logicalDeletedLabel: {
        fontSize: 10,
        color: '#94A3B8',
        fontStyle: 'italic',
    },
    modalBackdrop: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    modalCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 18,
        padding: 20,
        width: '100%',
        gap: 12,
    },
    modalTitle: {
        fontSize: 16,
        fontWeight: '800',
        color: '#0F172A',
    },
    modalText: {
        fontSize: 12,
        color: '#475569',
        lineHeight: 18,
    },
    modalBtns: {
        flexDirection: 'row',
        gap: 8,
        marginTop: 4,
    },
    modalCancelBtn: {
        flex: 1,
        backgroundColor: '#F1F5F9',
        paddingVertical: 10,
        borderRadius: 12,
        alignItems: 'center',
    },
    modalCancelText: {
        fontSize: 12,
        fontWeight: '700',
        color: '#475569',
    },
    modalConfirmBtn: {
        flex: 1,
        backgroundColor: '#EF4444',
        paddingVertical: 10,
        borderRadius: 12,
        alignItems: 'center',
    },
    modalConfirmText: {
        fontSize: 12,
        fontWeight: '700',
        color: '#FFFFFF',
    },
});

export default AdminServicesScreen;
