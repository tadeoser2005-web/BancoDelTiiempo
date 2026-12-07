import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Pressable,
    SafeAreaView,
    StatusBar,
    ScrollView,
    FlatList,
    TextInput,
    Switch,
    Modal,
} from 'react-native';
import { Lucide } from '@react-native-vector-icons/lucide';
import AdminSidebar from '../../components/AdminSidebar.jsx';
import { useApp } from '../../components/AppContext.jsx';

export const AdminUsersScreen = ({ onNavigate }) => {
    const app = useApp();
    const users = app?.users || [];
    const [searchQuery, setSearchQuery] = useState('');
    const [activeFilter, setActiveFilter] = useState('todos');
    const [confirmUser, setConfirmUser] = useState(null);
    const [errorMsg, setErrorMsg] = useState('');

    const adminsCount = users.filter((u) => u.isAdmin).length;
    const regularCount = users.filter((u) => !u.isAdmin).length;
    const inactiveCount = users.filter((u) => !u.isActive).length;

    const query = searchQuery.trim().toLowerCase();
    const filteredUsers = users.filter((u) => {
        if (activeFilter === 'admins' && !u.isAdmin) return false;
        if (activeFilter === 'usuarios' && u.isAdmin) return false;
        if (activeFilter === 'bajas' && u.isActive) return false;
        if (!query) return true;
        return (
            u.name.toLowerCase().includes(query) ||
            u.email.toLowerCase().includes(query) ||
            (u.matricula || '').toLowerCase().includes(query)
        );
    });

    const handleOpenDetail = (userId) => {
        if (app?.setSelectedAdminUserId) {
            app.setSelectedAdminUserId(userId);
        }
        if (onNavigate) {
            onNavigate('adminUserDetail');
        }
    };

    const handleRequestOnBehalf = (user) => {
        if (!user.isActive) return;
        if (app?.setActingOnBehalfOfUserId) {
            app.setActingOnBehalfOfUserId(user.id);
        }
        if (onNavigate) {
            onNavigate('explore');
        }
    };

    const handleToggleRole = async (userId) => {
        if (!app?.adminToggleUserRole) return;
        const res = await app.adminToggleUserRole(userId);
        if (res && !res.ok) {
            setErrorMsg(res.error || 'No se pudo cambiar el rol del usuario.');
        } else {
            setErrorMsg('');
        }
    };

    const handleToggleActive = async (userId) => {
        if (!app?.adminToggleUserActive) return;
        const res = await app.adminToggleUserActive(userId);
        if (res && !res.ok) {
            setErrorMsg(res.error || 'No se pudo actualizar el estado del usuario.');
        } else {
            setErrorMsg('');
        }
    };

    const confirmDeactivate = async () => {
        if (confirmUser && app?.adminDeactivateUser) {
            const res = await app.adminDeactivateUser(confirmUser.id);
            if (res && !res.ok) {
                setErrorMsg(res.error || 'No se pudo dar de baja al usuario.');
            } else {
                setErrorMsg('');
            }
        }
        setConfirmUser(null);
    };

    const renderUserCard = ({ item }) => {
        const initials = item.name
            .split(' ')
            .slice(0, 2)
            .map((w) => w[0])
            .join('')
            .toUpperCase();

        return (
            <View style={[styles.userCard, !item.isActive && styles.userCardInactive]}>
                {/* Top Info */}
                <View style={styles.userTopRow}>
                    <View style={styles.avatarCircle}>
                        <Text style={styles.avatarInitials}>{initials}</Text>
                    </View>
                    <View style={styles.userInfo}>
                        <View style={styles.nameBadgeRow}>
                            <Text style={styles.userName} numberOfLines={1}>{item.name}</Text>
                            <View
                                style={[
                                    styles.roleBadge,
                                    item.isAdmin ? styles.roleBadgeAdmin : styles.roleBadgeUser,
                                ]}
                            >
                                <Text
                                    style={[
                                        styles.roleBadgeText,
                                        item.isAdmin ? styles.roleTextAdmin : styles.roleTextUser,
                                    ]}
                                >
                                    {item.role}
                                </Text>
                            </View>
                        </View>
                        <Text style={styles.userEmail}>{item.email}</Text>
                        <Text style={styles.userMeta}>
                            Mat. {item.matricula} • {item.career} • {item.credits} cr
                        </Text>
                    </View>
                </View>

                {/* Switches Row: Admin Role & Account Status */}
                <View style={styles.controlsBox}>
                    <View style={styles.switchControlRow}>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.controlLabel}>Permisos de Administrador</Text>
                            <Text style={styles.controlSub}>
                                Puede gestionar usuarios, categorías y reportes
                            </Text>
                        </View>
                        <Switch
                            value={item.isAdmin}
                            onValueChange={() => handleToggleRole(item.id)}
                            trackColor={{ false: '#CBD5E1', true: '#4F46E5' }}
                            thumbColor="#FFFFFF"
                        />
                    </View>

                    <View style={styles.divider} />

                    <View style={styles.switchControlRow}>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.controlLabel}>
                                Cuenta {item.isActive ? 'Activa' : 'Inactiva'}
                            </Text>
                            <Text style={styles.controlSub}>
                                Habilitar o suspender acceso al sistema
                            </Text>
                        </View>
                        <Switch
                            value={item.isActive}
                            onValueChange={() => handleToggleActive(item.id)}
                            trackColor={{ false: '#CBD5E1', true: '#22C55E' }}
                            thumbColor="#FFFFFF"
                        />
                    </View>
                </View>

                {/* Admin Action Buttons */}
                <View style={styles.actionsRow}>
                    <Pressable
                        style={[
                            styles.actionChipBtn,
                            item.isAdmin ? styles.btnDemote : styles.btnPromote,
                        ]}
                        onPress={() => handleToggleRole(item.id)}
                    >
                        <Text
                            style={[
                                styles.actionChipText,
                                item.isAdmin ? styles.textDemote : styles.textPromote,
                            ]}
                        >
                            {item.isAdmin ? 'Quitar Admin' : 'Hacer Admin'}
                        </Text>
                    </Pressable>

                    <Pressable
                        style={[styles.actionChipBtn, styles.btnEdit]}
                        onPress={() => handleOpenDetail(item.id)}
                    >
                        <Text style={styles.textEdit}>Editar</Text>
                    </Pressable>

                    <Pressable
                        style={[styles.actionChipBtn, styles.btnDelete]}
                        onPress={() => setConfirmUser(item)}
                    >
                        <Text style={styles.textDelete}>
                            {item.isActive ? 'Dar baja' : 'Inactivo'}
                        </Text>
                    </Pressable>
                </View>

                {/* RF-79: Solicitar servicio en nombre del usuario */}
                {item.isActive ? (
                    <Pressable
                        style={styles.behalfBtn}
                        onPress={() => handleRequestOnBehalf(item)}
                    >
                        <Text style={styles.behalfBtnText}>
                            Solicitar servicio en nombre de {item.name.split(' ')[0]} →
                        </Text>
                    </Pressable>
                ) : null}
            </View>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
            <View style={styles.mainLayout}>
                <AdminSidebar activeScreen="adminUsers" onNavigate={onNavigate} />

                {/* Main Content */}
                <ScrollView
                    style={styles.contentScroll}
                    contentContainerStyle={styles.scrollPadding}
                    showsVerticalScrollIndicator={false}
                >
                    {/* Header */}
                    <View style={styles.headerRow}>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.headerTitle}>Administración de Usuarios</Text>
                            <Text style={styles.headerSubtitle}>
                                Gestiona cuentas, asigna roles y solicita servicios
                            </Text>
                        </View>
                        <Pressable style={styles.addBtn} onPress={() => handleOpenDetail('NEW')}>
                            <Text style={styles.addBtnText}>+ Nuevo</Text>
                        </Pressable>
                    </View>

                    {errorMsg ? <Text style={styles.errorBanner}>{errorMsg}</Text> : null}

                    {/* Mini Stats */}
                    <View style={styles.statsRow}>
                        <View style={styles.statBox}>
                            <Text style={styles.statNum}>{users.length}</Text>
                            <Text style={styles.statLabel}>Totales</Text>
                        </View>
                        <View style={styles.statBox}>
                            <Text style={[styles.statNum, { color: '#4F46E5' }]}>{adminsCount}</Text>
                            <Text style={styles.statLabel}>Admins</Text>
                        </View>
                        <View style={styles.statBox}>
                            <Text style={[styles.statNum, { color: '#10B981' }]}>
                                {users.length - inactiveCount}
                            </Text>
                            <Text style={styles.statLabel}>Activos</Text>
                        </View>
                        <View style={styles.statBox}>
                            <Text style={[styles.statNum, { color: '#EF4444' }]}>{inactiveCount}</Text>
                            <Text style={styles.statLabel}>Inactivos</Text>
                        </View>
                    </View>

                    {/* Search Input (RF-76) */}
                    <View style={styles.searchBar}>
                        <Lucide name="search" size={15} color="#94A3B8" style={{ marginRight: 6 }} />
                        <TextInput
                            style={styles.searchInput}
                            placeholder="Buscar por nombre, matrícula o correo..."
                            placeholderTextColor="#94A3B8"
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                        />
                    </View>

                    {/* Filter Pills (RF-77) */}
                    <View style={styles.filtersRow}>
                        {[
                            { id: 'todos', label: `Todos (${users.length})` },
                            { id: 'admins', label: `Admins (${adminsCount})` },
                            { id: 'usuarios', label: `Usuarios (${regularCount})` },
                            { id: 'bajas', label: `Bajas (${inactiveCount})` },
                        ].map((tab) => {
                            const active = activeFilter === tab.id;
                            return (
                                <Pressable
                                    key={tab.id}
                                    style={[styles.filterPill, active && styles.filterPillActive]}
                                    onPress={() => setActiveFilter(tab.id)}
                                >
                                    <Text
                                        style={[
                                            styles.filterPillText,
                                            active && styles.filterPillTextActive,
                                        ]}
                                    >
                                        {tab.label}
                                    </Text>
                                </Pressable>
                            );
                        })}
                    </View>

                    {/* Users List */}
                    {filteredUsers.length === 0 ? (
                        <View style={styles.emptyBox}>
                            <Text style={styles.emptyText}>No se encontraron usuarios con este filtro.</Text>
                        </View>
                    ) : (
                        <FlatList
                            data={filteredUsers}
                            keyExtractor={(item) => item.id}
                            renderItem={renderUserCard}
                            scrollEnabled={false}
                            ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
                        />
                    )}
                </ScrollView>
            </View>

            {/* Confirm Logical Delete Modal (R13) */}
            <Modal
                visible={Boolean(confirmUser)}
                transparent
                animationType="fade"
                onRequestClose={() => setConfirmUser(null)}
            >
                <View style={styles.modalBackdrop}>
                    <View style={styles.modalCard}>
                        <Text style={styles.modalTitle}>Confirmar baja lógica</Text>
                        <Text style={styles.modalText}>
                            ¿Deseas marcar como inactivo a "{confirmUser?.name}"? Sus datos e historial de transacciones se conservarán.
                        </Text>
                        <View style={styles.modalBtns}>
                            <Pressable style={styles.modalCancelBtn} onPress={() => setConfirmUser(null)}>
                                <Text style={styles.modalCancelText}>Cancelar</Text>
                            </Pressable>
                            <Pressable style={styles.modalConfirmBtn} onPress={confirmDeactivate}>
                                <Text style={styles.modalConfirmText}>Confirmar Baja</Text>
                            </Pressable>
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
    contentScroll: {
        flex: 1,
        backgroundColor: '#F8FAFC',
    },
    scrollPadding: {
        padding: 14,
        gap: 12,
        paddingBottom: 40,
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 8,
    },
    headerTitle: {
        fontSize: 16,
        fontWeight: '800',
        color: '#1E293B',
    },
    headerSubtitle: {
        fontSize: 10,
        color: '#64748B',
        marginTop: 2,
    },
    addBtn: {
        backgroundColor: '#0084FF',
        paddingHorizontal: 12,
        paddingVertical: 7,
        borderRadius: 14,
    },
    addBtnText: {
        color: '#FFFFFF',
        fontSize: 11,
        fontWeight: '700',
    },
    errorBanner: {
        backgroundColor: '#FEE2E2',
        borderWidth: 1,
        borderColor: '#FECACA',
        color: '#DC2626',
        padding: 9,
        borderRadius: 12,
        fontSize: 11,
        fontWeight: '600',
        textAlign: 'center',
    },
    statsRow: {
        flexDirection: 'row',
        gap: 6,
    },
    statBox: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        paddingVertical: 8,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    statNum: {
        fontSize: 15,
        fontWeight: '800',
        color: '#1E293B',
    },
    statLabel: {
        fontSize: 9,
        color: '#64748B',
        fontWeight: '600',
    },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        paddingHorizontal: 12,
        height: 38,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    searchIcon: {
        fontSize: 12,
        marginRight: 6,
    },
    searchInput: {
        flex: 1,
        fontSize: 12,
        color: '#1E293B',
    },
    filtersRow: {
        flexDirection: 'row',
        gap: 6,
    },
    filterPill: {
        flex: 1,
        backgroundColor: '#E2E8F0',
        borderRadius: 12,
        paddingVertical: 6,
        alignItems: 'center',
    },
    filterPillActive: {
        backgroundColor: '#0084FF',
    },
    filterPillText: {
        color: '#475569',
        fontSize: 10,
        fontWeight: '600',
    },
    filterPillTextActive: {
        color: '#FFFFFF',
        fontWeight: '700',
    },
    userCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 12,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        gap: 10,
    },
    userCardInactive: {
        backgroundColor: '#F8FAFC',
        borderColor: '#CBD5E1',
        opacity: 0.85,
    },
    userTopRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    avatarCircle: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#EFF6FF',
        borderWidth: 1,
        borderColor: '#BFDBFE',
        alignItems: 'center',
        justifyContent: 'center',
    },
    avatarInitials: {
        fontSize: 14,
        fontWeight: '800',
        color: '#1D4ED8',
    },
    userInfo: {
        flex: 1,
        gap: 2,
    },
    nameBadgeRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 6,
    },
    userName: {
        fontSize: 13,
        fontWeight: '700',
        color: '#1E293B',
        flex: 1,
    },
    roleBadge: {
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 8,
    },
    roleBadgeAdmin: {
        backgroundColor: '#EEF2FF',
        borderWidth: 1,
        borderColor: '#C7D2FE',
    },
    roleBadgeUser: {
        backgroundColor: '#F1F5F9',
    },
    roleBadgeText: {
        fontSize: 9,
        fontWeight: '700',
    },
    roleTextAdmin: {
        color: '#4338CA',
    },
    roleTextUser: {
        color: '#475569',
    },
    userEmail: {
        fontSize: 10,
        color: '#64748B',
    },
    userMeta: {
        fontSize: 10,
        color: '#94A3B8',
        fontWeight: '500',
    },
    controlsBox: {
        backgroundColor: '#F8FAFC',
        borderRadius: 12,
        padding: 10,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        gap: 8,
    },
    switchControlRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 8,
    },
    controlLabel: {
        fontSize: 11,
        fontWeight: '700',
        color: '#1E293B',
    },
    controlSub: {
        fontSize: 9,
        color: '#64748B',
    },
    divider: {
        height: 1,
        backgroundColor: '#E2E8F0',
    },
    actionsRow: {
        flexDirection: 'row',
        gap: 6,
    },
    actionChipBtn: {
        flex: 1,
        paddingVertical: 8,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    btnPromote: {
        backgroundColor: '#EEF2FF',
        borderWidth: 1,
        borderColor: '#C7D2FE',
    },
    textPromote: {
        color: '#4338CA',
    },
    btnDemote: {
        backgroundColor: '#FEF3C7',
        borderWidth: 1,
        borderColor: '#FDE68A',
    },
    textDemote: {
        color: '#B45309',
    },
    btnEdit: {
        backgroundColor: '#EFF6FF',
        borderWidth: 1,
        borderColor: '#BFDBFE',
    },
    textEdit: {
        fontSize: 10,
        fontWeight: '700',
        color: '#0084FF',
    },
    btnDelete: {
        backgroundColor: '#FEE2E2',
        borderWidth: 1,
        borderColor: '#FECACA',
    },
    textDelete: {
        fontSize: 10,
        fontWeight: '700',
        color: '#DC2626',
    },
    actionChipText: {
        fontSize: 10,
        fontWeight: '700',
    },
    behalfBtn: {
        backgroundColor: '#F0FDF4',
        borderWidth: 1,
        borderColor: '#BBF7D0',
        borderRadius: 10,
        paddingVertical: 8,
        alignItems: 'center',
    },
    behalfBtnText: {
        fontSize: 11,
        fontWeight: '700',
        color: '#15803D',
    },
    emptyBox: {
        backgroundColor: '#FFFFFF',
        padding: 20,
        borderRadius: 12,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    emptyText: {
        fontSize: 12,
        color: '#64748B',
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

export default AdminUsersScreen;
