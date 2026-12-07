import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    SafeAreaView,
    StatusBar,
    ScrollView,
    TextInput,
    Switch,
    Modal,
    Alert,
    Platform,
} from 'react-native';
import { Lucide } from '@react-native-vector-icons/lucide';
import AdminSidebar from '../../components/AdminSidebar.jsx';
import { useApp } from '../../components/AppContext.jsx';

export const AdminUserDetailScreen = ({ onNavigate, onBack }) => {
    const app = useApp();
    const isNewMode = app?.selectedAdminUserId === 'NEW';
    const selectedUser = isNewMode
        ? null
        : (app?.users || []).find((u) => u.id === app?.selectedAdminUserId) ||
          (app?.users || [])[0];

    const [name, setName] = useState(selectedUser?.name || '');
    const [email, setEmail] = useState(selectedUser?.email || '');
    const [matricula, setMatricula] = useState(selectedUser?.matricula || '');
    const [career, setCareer] = useState(selectedUser?.career || '');
    const [isAdmin, setIsAdmin] = useState(Boolean(selectedUser?.isAdmin));
    const [isActive, setIsActive] = useState(selectedUser ? selectedUser.isActive : true);
    const [credits, setCredits] = useState(
        selectedUser ? String(selectedUser.credits) : '5.0'
    );
    const [feedback, setFeedback] = useState('');
    const [errorMsg, setErrorMsg] = useState('');
    const [showConfirmDelete, setShowConfirmDelete] = useState(false);

    useEffect(() => {
        if (isNewMode) {
            setName('');
            setEmail('');
            setMatricula('');
            setCareer('');
            setIsAdmin(false);
            setIsActive(true);
            setCredits('5.0');
        } else if (selectedUser) {
            setName(selectedUser.name);
            setEmail(selectedUser.email);
            setMatricula(selectedUser.matricula || '');
            setCareer(selectedUser.career || '');
            setIsAdmin(Boolean(selectedUser.isAdmin));
            setIsActive(Boolean(selectedUser.isActive));
            setCredits(String(selectedUser.credits));
        }
        setFeedback('');
        setErrorMsg('');
    }, [app?.selectedAdminUserId]);

    const initials = (name || 'NU')
        .split(' ')
        .slice(0, 2)
        .map((w) => w[0])
        .join('')
        .toUpperCase();

    const handleSave = async () => {
        if (app?.adminSaveUser) {
            const res = await app.adminSaveUser({
                id: isNewMode ? null : selectedUser?.id,
                name,
                email,
                matricula,
                career,
                isAdmin,
                isActive,
                credits,
            });
            if (!res.ok) {
                setErrorMsg(res.error);
                setFeedback('');
                if (Platform.OS !== 'web') Alert.alert('Error de validación', res.error);
                return;
            }
            setErrorMsg('');
            const msg = res.isNew
                ? 'Nuevo usuario creado correctamente.'
                : 'Cambios guardados con éxito.';
            setFeedback(msg);
            if (Platform.OS !== 'web') Alert.alert('Guardado', msg);
            return;
        }
        setFeedback('Cambios guardados con éxito.');
    };

    const executeLogicalDelete = async () => {
        if (selectedUser && app?.adminDeactivateUser) {
            const res = await app.adminDeactivateUser(selectedUser.id);
            if (res && !res.ok) {
                setShowConfirmDelete(false);
                setFeedback('');
                setErrorMsg(res.error || 'No se pudo inactivar el usuario.');
                if (Platform.OS !== 'web') Alert.alert('Aviso', res.error);
                return;
            }
        }
        setIsActive(false);
        setShowConfirmDelete(false);
        const msg = 'Usuario marcado como inactivo correctamente.';
        setFeedback(msg);
        setErrorMsg('');
        if (Platform.OS !== 'web') Alert.alert('Cuenta Inactivada', msg);
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />
            <View style={styles.mainLayout}>
                <AdminSidebar activeScreen="adminUsers" onNavigate={onNavigate} />

                {/* Content */}
                <ScrollView
                    style={styles.contentScroll}
                    contentContainerStyle={styles.scrollPadding}
                    showsVerticalScrollIndicator={false}
                >
                    <View style={styles.headerRow}>
                        {onBack ? (
                            <TouchableOpacity style={styles.backBtn} onPress={onBack} activeOpacity={0.7}>
                                <Lucide name="chevron-left" size={22} color="#1E293B" />
                            </TouchableOpacity>
                        ) : null}
                        <Text style={styles.headerTitle}>
                            {isNewMode ? 'Nuevo Usuario' : 'Detalle del usuario'}
                        </Text>
                    </View>

                    {errorMsg ? <Text style={styles.errorBanner}>{errorMsg}</Text> : null}
                    {feedback ? <Text style={styles.feedbackBanner}>{feedback}</Text> : null}

                    <View style={styles.profileBox}>
                        <View style={styles.avatarCircle}>
                            <Text style={styles.avatarInitials}>{initials}</Text>
                        </View>
                        <Text style={styles.userName}>{name || 'Nuevo Alumno'}</Text>
                        <View style={[styles.statusBadge, isActive ? styles.statusActive : styles.statusInactive]}>
                            <Text style={styles.statusBadgeText}>
                                {isActive ? 'Activo' : 'Inactivo'}
                            </Text>
                        </View>
                    </View>

                    {/* RF-81: Campos editables */}
                    <View style={styles.fieldsList}>
                        <View style={styles.fieldGroup}>
                            <Text style={styles.fieldLabel}>Nombre completo *</Text>
                            <TextInput
                                style={styles.input}
                                value={name}
                                onChangeText={setName}
                                placeholder="Nombre completo del usuario"
                            />
                        </View>

                        <View style={styles.fieldGroup}>
                            <Text style={styles.fieldLabel}>Correo electrónico *</Text>
                            <TextInput
                                style={styles.input}
                                value={email}
                                onChangeText={setEmail}
                                placeholder="usuario@upq.edu.mx"
                                keyboardType="email-address"
                                autoCapitalize="none"
                            />
                        </View>

                        <View style={styles.fieldGroup}>
                            <Text style={styles.fieldLabel}>Matrícula UPQ</Text>
                            <TextInput
                                style={styles.input}
                                value={matricula}
                                onChangeText={setMatricula}
                                placeholder="122045678"
                            />
                        </View>

                        <View style={styles.fieldGroup}>
                            <Text style={styles.fieldLabel}>Carrera / Programa</Text>
                            <TextInput
                                style={styles.input}
                                value={career}
                                onChangeText={setCareer}
                                placeholder="ITI • 6to Cuatrimestre"
                            />
                        </View>

                        <View style={styles.fieldGroup}>
                            <Text style={styles.fieldLabel}>Créditos actuales (horas)</Text>
                            <TextInput
                                style={styles.input}
                                value={credits}
                                onChangeText={setCredits}
                                keyboardType="numeric"
                                placeholder="8.5"
                            />
                        </View>

                        <View style={styles.switchRow}>
                            <Text style={styles.fieldLabel}>Rol de Administrador</Text>
                            <Switch
                                value={isAdmin}
                                onValueChange={setIsAdmin}
                                trackColor={{ false: '#CBD5E1', true: '#4F46E5' }}
                                thumbColor="#FFFFFF"
                            />
                        </View>

                        <View style={styles.switchRow}>
                            <Text style={styles.fieldLabel}>Cuenta Activa</Text>
                            <Switch
                                value={isActive}
                                onValueChange={setIsActive}
                                trackColor={{ false: '#CBD5E1', true: '#22C55E' }}
                                thumbColor="#FFFFFF"
                            />
                        </View>
                    </View>

                    {/* Buttons */}
                    <View style={styles.actionsContainer}>
                        <TouchableOpacity style={styles.btnGreen} activeOpacity={0.85} onPress={handleSave}>
                            <Text style={styles.btnGreenText}>
                                {isNewMode ? 'Crear usuario' : 'Guardar cambios'}
                            </Text>
                        </TouchableOpacity>

                        {!isNewMode ? (
                            <TouchableOpacity
                                style={styles.btnDark}
                                activeOpacity={0.85}
                                onPress={() => setShowConfirmDelete(true)}
                            >
                                <Text style={styles.btnDarkText}>Eliminar usuario (Baja lógica)</Text>
                            </TouchableOpacity>
                        ) : null}
                    </View>
                </ScrollView>
            </View>

            {/* RF-84: Confirmación antes de baja lógica */}
            <Modal
                visible={showConfirmDelete}
                transparent
                animationType="fade"
                onRequestClose={() => setShowConfirmDelete(false)}
            >
                <View style={styles.modalBackdrop}>
                    <View style={styles.modalCard}>
                        <Text style={styles.modalTitle}>¿Inactivar cuenta de usuario?</Text>
                        <Text style={styles.modalText}>
                            La cuenta de "{name}" se marcará como inactiva preservando sus transacciones históricas.
                        </Text>
                        <View style={styles.modalBtns}>
                            <TouchableOpacity
                                style={styles.modalCancelBtn}
                                onPress={() => setShowConfirmDelete(false)}
                            >
                                <Text style={styles.modalCancelText}>Cancelar</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={styles.modalConfirmBtn}
                                onPress={executeLogicalDelete}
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
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    backBtn: {
        paddingRight: 4,
    },
    backChevron: {
        fontSize: 28,
        color: '#1E293B',
        fontWeight: '300',
        lineHeight: 28,
    },
    contentScroll: {
        flex: 1,
        backgroundColor: '#F8FAFC',
    },
    scrollPadding: {
        padding: 16,
        gap: 14,
        paddingBottom: 40,
    },
    headerTitle: {
        fontSize: 16,
        fontWeight: '800',
        color: '#1E293B',
    },
    errorBanner: {
        backgroundColor: '#FEE2E2',
        borderColor: '#FECACA',
        borderWidth: 1,
        color: '#DC2626',
        padding: 9,
        borderRadius: 10,
        fontSize: 11,
        fontWeight: '600',
        textAlign: 'center',
    },
    feedbackBanner: {
        backgroundColor: '#F0FDF4',
        borderColor: '#BBF7D0',
        borderWidth: 1,
        color: '#15803D',
        padding: 9,
        borderRadius: 10,
        fontSize: 11,
        fontWeight: '600',
        textAlign: 'center',
    },
    profileBox: {
        alignItems: 'center',
        gap: 6,
    },
    avatarCircle: {
        width: 60,
        height: 60,
        borderRadius: 30,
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
        fontSize: 15,
        fontWeight: '700',
        color: '#1E293B',
    },
    statusBadge: {
        borderRadius: 12,
        paddingHorizontal: 12,
        paddingVertical: 3,
    },
    statusActive: {
        backgroundColor: '#10B981',
    },
    statusInactive: {
        backgroundColor: '#EF4444',
    },
    statusBadgeText: {
        color: '#FFFFFF',
        fontSize: 10,
        fontWeight: '700',
    },
    fieldsList: {
        gap: 10,
        backgroundColor: '#FFFFFF',
        borderRadius: 14,
        padding: 14,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    fieldGroup: {
        gap: 4,
    },
    fieldLabel: {
        fontSize: 11,
        color: '#475569',
        fontWeight: '600',
    },
    input: {
        backgroundColor: '#F8FAFC',
        borderWidth: 1,
        borderColor: '#CBD5E1',
        borderRadius: 10,
        paddingHorizontal: 10,
        paddingVertical: 7,
        fontSize: 12,
        color: '#0F172A',
    },
    switchRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: 4,
    },
    actionsContainer: {
        gap: 10,
        marginTop: 4,
    },
    btnGreen: {
        backgroundColor: '#22C55E',
        borderRadius: 18,
        height: 44,
        alignItems: 'center',
        justifyContent: 'center',
    },
    btnGreenText: {
        color: '#FFFFFF',
        fontSize: 13,
        fontWeight: '700',
    },
    btnDark: {
        backgroundColor: '#374151',
        borderRadius: 18,
        height: 42,
        alignItems: 'center',
        justifyContent: 'center',
    },
    btnDarkText: {
        color: '#FFFFFF',
        fontSize: 12,
        fontWeight: '600',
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

export default AdminUserDetailScreen;
