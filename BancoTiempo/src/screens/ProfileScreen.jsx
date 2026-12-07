import React, { useState, useEffect } from 'react';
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

export const ProfileScreen = ({ onNavigate, onBack }) => {
    const app = useApp();
    const user = app?.currentUser;

    const [isEditing, setIsEditing] = useState(false);
    const [newSkillText, setNewSkillText] = useState('');

    const profileName = user?.name || 'Alumno UPQ';
    const email = user?.email || '';
    const career = user?.career || 'Universidad Politécnica de Querétaro';
    const memberSince = user?.memberSince || '';
    const skills = user?.skills || [];
    const rating = user?.rating ?? 5.0;
    const servicesCompleted = user?.servicesCompleted ?? 0;
    const myServices = (app?.services || []).filter(
        (s) => user && s.providerId === user.id
    );

    const [tempName, setTempName] = useState(profileName);
    const [tempEmail, setTempEmail] = useState(email);
    const [tempCareer, setTempCareer] = useState(career);
    const [tempSkills, setTempSkills] = useState([...skills]);
    const [feedbackMsg, setFeedbackMsg] = useState('');
    const [errorMsg, setErrorMsg] = useState('');

    useEffect(() => {
        setTempName(user?.name || '');
        setTempEmail(user?.email || '');
        setTempCareer(user?.career || '');
        setTempSkills([...(user?.skills || [])]);
        setIsEditing(false);
        setFeedbackMsg('');
        setErrorMsg('');
    }, [user?.id]);

    const initials = profileName
        .split(' ')
        .slice(0, 2)
        .map((w) => w[0])
        .join('')
        .toUpperCase() || 'UP';

    const handleBack = () => {
        if (isEditing) {
            setIsEditing(false);
            setErrorMsg('');
        } else if (onBack) {
            onBack();
        }
    };

    const handleStartEdit = () => {
        setTempName(profileName);
        setTempEmail(email);
        setTempCareer(career);
        setTempSkills([...skills]);
        setFeedbackMsg('');
        setErrorMsg('');
        setIsEditing(true);
    };

    const handleSaveEdit = async () => {
        if (!tempName.trim()) {
            const err = 'El nombre completo no puede estar vacío.';
            setErrorMsg(err);
            if (Platform.OS !== 'web') Alert.alert('Error', err);
            return;
        }
        if (!tempEmail.includes('@')) {
            const err = 'Ingresa un correo electrónico válido con @.';
            setErrorMsg(err);
            if (Platform.OS !== 'web') Alert.alert('Correo inválido', err);
            return;
        }
        if (app?.updateProfile) {
            const res = await app.updateProfile({
                fullName: tempName.trim(),
                email: tempEmail.trim(),
                career: tempCareer.trim(),
                skills: [...tempSkills],
            });
            if (res && !res.ok) {
                setErrorMsg(res.error);
                if (Platform.OS !== 'web') Alert.alert('Error', res.error);
                return;
            }
        }
        setErrorMsg('');
        setIsEditing(false);
        setFeedbackMsg('Perfil actualizado correctamente.');
        if (Platform.OS !== 'web') Alert.alert('¡Éxito!', 'Perfil actualizado correctamente.');
    };

    const handleCancelEdit = () => {
        setIsEditing(false);
        setErrorMsg('');
    };

    const handleAddSkill = () => {
        const trimmed = newSkillText.trim();
        if (!trimmed) return;
        if (tempSkills.includes(trimmed)) {
            setErrorMsg('Esta habilidad ya existe en tu perfil.');
            if (Platform.OS !== 'web') Alert.alert('Aviso', 'Esta habilidad ya existe en tu perfil.');
            return;
        }
        setErrorMsg('');
        setTempSkills([...tempSkills, trimmed]);
        setNewSkillText('');
    };

    const handleRemoveSkill = (skill) => {
        setTempSkills(tempSkills.filter((s) => s !== skill));
    };

    const handleLogout = async () => {
        if (app?.logout) {
            await app.logout();
        }
        if (onNavigate) {
            onNavigate('login');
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
                {/* Header */}
                <View style={styles.headerRow}>
                    <TouchableOpacity style={styles.backBtn} onPress={handleBack} activeOpacity={0.7}>
                        <Lucide name="chevron-left" size={24} color="#1E293B" />
                        <Text style={styles.headerTitle}>
                            {isEditing ? 'Editar Perfil' : 'Mi perfil'}
                        </Text>
                    </TouchableOpacity>

                    {!isEditing ? (
                        <TouchableOpacity style={styles.editPencilBtn} onPress={handleStartEdit}>
                            <Lucide name="pencil" size={13} color="#0084FF" />
                            <Text style={styles.editPencilText}>Editar</Text>
                        </TouchableOpacity>
                    ) : (
                        <TouchableOpacity style={styles.saveTopBtn} onPress={handleSaveEdit}>
                            <Text style={styles.saveTopText}>Guardar</Text>
                        </TouchableOpacity>
                    )}
                </View>

                {errorMsg ? <Text style={styles.errorBanner}>{errorMsg}</Text> : null}
                {feedbackMsg ? <Text style={styles.successBanner}>{feedbackMsg}</Text> : null}

                {!isEditing ? (
                    <>
                        {/* Profile Card Header */}
                        <View style={styles.profileCard}>
                            <View style={styles.avatarCircle}>
                                <Text style={styles.avatarInitials}>{initials}</Text>
                            </View>
                            <Text style={styles.profileName}>{profileName}</Text>
                            <View style={styles.ratingBadge}>
                                <Lucide name="star" size={13} color="#F59E0B" />
                                <Text style={styles.ratingValue}>{rating}</Text>
                                <Text style={styles.ratingDivider}>|</Text>
                                <Text style={styles.servicesCount}>{servicesCompleted} servicios</Text>
                            </View>

                            <View style={styles.editButtonsRow}>
                                <TouchableOpacity style={styles.editProfilePill} onPress={handleStartEdit}>
                                    <Text style={styles.editProfilePillText}>Edición rápida</Text>
                                </TouchableOpacity>
                                {onNavigate ? (
                                    <TouchableOpacity
                                        style={[styles.editProfilePill, { backgroundColor: '#F8FAFC', borderColor: '#CBD5E1' }]}
                                        onPress={() => onNavigate('editProfile')}
                                    >
                                        <Text style={[styles.editProfilePillText, { color: '#334155' }]}>
                                            Editar perfil completo
                                        </Text>
                                    </TouchableOpacity>
                                ) : null}
                            </View>
                        </View>

                        <View style={styles.section}>
                            <Text style={styles.sectionHeading}>Mis habilidades</Text>
                            <View style={styles.skillsWrap}>
                                {skills.length === 0 ? (
                                    <Text style={styles.infoLabel}>Sin habilidades registradas.</Text>
                                ) : (
                                    skills.map((skill, index) => (
                                        <View key={index} style={styles.skillPill}>
                                            <Text style={styles.skillItem}>{skill}</Text>
                                        </View>
                                    ))
                                )}
                            </View>
                        </View>

                        <View style={styles.section}>
                            <Text style={styles.sectionHeading}>Información</Text>
                            <View style={styles.infoGroup}>
                                <Text style={styles.infoLabel}>
                                    Correo electrónico:  <Text style={styles.infoValue}>{email || 'Sin correo'}</Text>
                                </Text>
                                <Text style={styles.infoLabel}>
                                    Carrera:  <Text style={styles.infoValue}>{career}</Text>
                                </Text>
                                {user?.semester ? (
                                    <Text style={styles.infoLabel}>
                                        Cuatrimestre:  <Text style={styles.infoValue}>{user.semester}</Text>
                                    </Text>
                                ) : null}
                                {user?.phone ? (
                                    <Text style={styles.infoLabel}>
                                        Teléfono:  <Text style={styles.infoValue}>{user.phone}</Text>
                                    </Text>
                                ) : null}
                                <Text style={styles.infoLabel}>
                                    Rol:  <Text style={styles.infoValue}>{user?.role || 'Usuario'}</Text>
                                </Text>
                                <Text style={styles.infoLabel}>
                                    Miembro desde:  <Text style={styles.infoValue}>{memberSince || 'Reciente'}</Text>
                                </Text>
                            </View>
                        </View>

                        <View style={styles.section}>
                            <View style={styles.myServicesHeader}>
                                <Text style={styles.sectionHeading}>Mis servicios publicados ({myServices.length})</Text>
                                {onNavigate ? (
                                    <TouchableOpacity onPress={() => onNavigate('publish')}>
                                        <Text style={styles.addServiceLink}>+ Publicar</Text>
                                    </TouchableOpacity>
                                ) : null}
                            </View>
                            {myServices.length === 0 ? (
                                <Text style={styles.infoLabel}>Aún no has publicado ningún servicio.</Text>
                            ) : (
                                <View style={styles.myServicesList}>
                                    {myServices.map((srv) => (
                                        <TouchableOpacity
                                            key={srv.id}
                                            style={styles.myServiceRow}
                                            activeOpacity={0.75}
                                            onPress={() => {
                                                if (app?.setSelectedServiceId) {
                                                    app.setSelectedServiceId(srv.id);
                                                }
                                                if (onNavigate) onNavigate('serviceDetail');
                                            }}
                                        >
                                            <View style={{ flex: 1 }}>
                                                <Text style={styles.myServiceTitle} numberOfLines={1}>
                                                    {srv.title}
                                                </Text>
                                                <Text style={styles.myServiceMeta}>
                                                    {srv.category} · {srv.creditsCost} h · {srv.solicitudesCount} solic.
                                                </Text>
                                            </View>
                                            <View
                                                style={[
                                                    styles.srvStatusPill,
                                                    srv.status === 'Activo'
                                                        ? styles.srvActive
                                                        : srv.status === 'Pausado'
                                                            ? styles.srvPaused
                                                            : styles.srvInactive,
                                                ]}
                                            >
                                                <Text style={styles.srvStatusText}>{srv.status}</Text>
                                            </View>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            )}
                        </View>

                        {/* Panel Admin solo visible para administradores */}
                        {user?.isAdmin && onNavigate ? (
                            <View style={styles.adminAccessBox}>
                                <TouchableOpacity
                                    style={styles.adminAccessBtn}
                                    activeOpacity={0.8}
                                    onPress={() => onNavigate('adminDashboard')}
                                >
                                    <Text style={styles.adminAccessText}>Panel de Administración →</Text>
                                </TouchableOpacity>
                            </View>
                        ) : null}

                        {/* Cerrar sesión */}
                        <TouchableOpacity
                            style={styles.logoutBtn}
                            activeOpacity={0.8}
                            onPress={handleLogout}
                        >
                            <Text style={styles.logoutBtnText}>Cerrar sesión</Text>
                        </TouchableOpacity>
                    </>
                ) : (
                    <View style={styles.editContainer}>
                        <View style={styles.editCard}>
                            <Text style={styles.fieldLabel}>Nombre Completo</Text>
                            <TextInput
                                style={styles.fieldInput}
                                value={tempName}
                                onChangeText={setTempName}
                                placeholder="Nombre completo"
                            />

                            <Text style={styles.fieldLabel}>Correo Electrónico</Text>
                            <TextInput
                                style={styles.fieldInput}
                                value={tempEmail}
                                onChangeText={setTempEmail}
                                placeholder="correo@upq.edu.mx"
                                keyboardType="email-address"
                                autoCapitalize="none"
                            />

                            <Text style={styles.fieldLabel}>Carrera / Especialidad</Text>
                            <TextInput
                                style={styles.fieldInput}
                                value={tempCareer}
                                onChangeText={setTempCareer}
                                placeholder="Ing. en Tecnologías de la Información"
                            />
                        </View>

                        <View style={styles.editCard}>
                            <Text style={styles.fieldLabel}>Mis Habilidades</Text>

                            <View style={styles.addSkillRow}>
                                <TextInput
                                    style={styles.newSkillInput}
                                    value={newSkillText}
                                    onChangeText={setNewSkillText}
                                    placeholder="Nueva habilidad"
                                />
                                <TouchableOpacity style={styles.addBtn} onPress={handleAddSkill}>
                                    <Text style={styles.addBtnText}>+ Agregar</Text>
                                </TouchableOpacity>
                            </View>

                            <View style={styles.skillsEditContainer}>
                                {tempSkills.map((sk, idx) => (
                                    <View key={idx} style={styles.skillEditChip}>
                                        <Text style={styles.skillChipText}>{sk}</Text>
                                        <TouchableOpacity
                                            style={styles.removeChipBtn}
                                            onPress={() => handleRemoveSkill(sk)}
                                        >
                                            <Lucide name="x" size={10} color="#1E40AF" />
                                        </TouchableOpacity>
                                    </View>
                                ))}
                            </View>
                        </View>

                        <View style={styles.editActionsRow}>
                            <TouchableOpacity
                                style={styles.confirmSaveBtn}
                                activeOpacity={0.85}
                                onPress={handleSaveEdit}
                            >
                                <Text style={styles.confirmSaveText}>Guardar Cambios</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.cancelEditBtn}
                                activeOpacity={0.85}
                                onPress={handleCancelEdit}
                            >
                                <Text style={styles.cancelEditText}>Cancelar</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                )}
            </ScrollView>

            <View style={styles.bottomTabBar}>
                <TouchableOpacity style={styles.tabBtn} onPress={() => onNavigate && onNavigate('favorites')}>
                    <Lucide name="heart" size={22} color="#94A3B8" />
                </TouchableOpacity>
                <TouchableOpacity style={styles.tabBtn} onPress={() => onNavigate && onNavigate('home')}>
                    <Lucide name="house" size={22} color="#94A3B8" />
                </TouchableOpacity>
                <TouchableOpacity style={styles.tabBtn} onPress={() => onNavigate && onNavigate('profile')}>
                    <Lucide name="user" size={22} color="#0084FF" />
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
        paddingHorizontal: 24,
        paddingTop: 16,
        paddingBottom: 28,
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 20,
    },
    backBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#1E293B',
    },
    editPencilBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        backgroundColor: '#F1F5F9',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    editPencilText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#0084FF',
    },
    saveTopBtn: {
        backgroundColor: '#0084FF',
        paddingHorizontal: 14,
        paddingVertical: 6,
        borderRadius: 14,
    },
    saveTopText: {
        color: '#FFFFFF',
        fontSize: 12,
        fontWeight: '700',
    },
    errorBanner: {
        backgroundColor: '#FEE2E2',
        color: '#DC2626',
        padding: 10,
        borderRadius: 12,
        fontSize: 12,
        fontWeight: '600',
        textAlign: 'center',
        marginBottom: 14,
    },
    successBanner: {
        backgroundColor: '#DCFCE7',
        color: '#15803D',
        padding: 10,
        borderRadius: 12,
        fontSize: 12,
        fontWeight: '600',
        textAlign: 'center',
        marginBottom: 14,
    },
    profileCard: {
        alignItems: 'center',
        marginBottom: 24,
    },
    avatarCircle: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#EFF6FF',
        borderWidth: 3,
        borderColor: '#38BDF8',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 12,
    },
    avatarInitials: {
        fontSize: 26,
        fontWeight: '800',
        color: '#1D4ED8',
    },
    profileName: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1E293B',
        marginBottom: 6,
    },
    ratingBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        marginBottom: 12,
    },
    starText: {
        color: '#F59E0B',
        fontSize: 14,
    },
    ratingValue: {
        fontSize: 13,
        fontWeight: '700',
        color: '#334155',
    },
    ratingDivider: {
        fontSize: 13,
        color: '#94A3B8',
        marginHorizontal: 2,
    },
    servicesCount: {
        fontSize: 13,
        color: '#64748B',
    },
    editButtonsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: 8,
    },
    editProfilePill: {
        backgroundColor: '#EFF6FF',
        borderWidth: 1,
        borderColor: '#BFDBFE',
        paddingHorizontal: 14,
        paddingVertical: 6,
        borderRadius: 16,
    },
    editProfilePillText: {
        fontSize: 12,
        color: '#0084FF',
        fontWeight: '600',
    },
    section: {
        marginBottom: 22,
    },
    sectionHeading: {
        fontSize: 15,
        fontWeight: '700',
        color: '#1E293B',
        marginBottom: 10,
    },
    skillsWrap: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    skillPill: {
        backgroundColor: '#F1F5F9',
        borderRadius: 12,
        paddingHorizontal: 10,
        paddingVertical: 5,
    },
    skillItem: {
        fontSize: 12,
        color: '#334155',
        fontWeight: '600',
    },
    infoGroup: {
        gap: 8,
    },
    infoLabel: {
        fontSize: 13,
        color: '#64748B',
    },
    infoValue: {
        color: '#1E293B',
        fontWeight: '600',
    },
    myServicesHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 10,
    },
    addServiceLink: {
        fontSize: 12,
        fontWeight: '700',
        color: '#0084FF',
    },
    myServicesList: {
        gap: 8,
    },
    myServiceRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#F8FAFC',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderRadius: 12,
        paddingHorizontal: 12,
        paddingVertical: 10,
        gap: 10,
    },
    myServiceTitle: {
        fontSize: 13,
        fontWeight: '700',
        color: '#0F172A',
    },
    myServiceMeta: {
        fontSize: 11,
        color: '#64748B',
        marginTop: 2,
    },
    srvStatusPill: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 10,
    },
    srvActive: {
        backgroundColor: '#DCFCE7',
    },
    srvPaused: {
        backgroundColor: '#FEF3C7',
    },
    srvInactive: {
        backgroundColor: '#FEE2E2',
    },
    srvStatusText: {
        fontSize: 10,
        fontWeight: '700',
        color: '#1E293B',
    },
    adminAccessBox: {
        marginTop: 6,
        marginBottom: 10,
        alignItems: 'center',
    },
    adminAccessBtn: {
        backgroundColor: '#EEF2FF',
        borderWidth: 1,
        borderColor: '#C7D2FE',
        paddingHorizontal: 16,
        paddingVertical: 11,
        borderRadius: 14,
        width: '100%',
        alignItems: 'center',
    },
    adminAccessText: {
        fontSize: 13,
        fontWeight: '700',
        color: '#4F46E5',
    },
    logoutBtn: {
        backgroundColor: '#FEE2E2',
        borderWidth: 1,
        borderColor: '#FECACA',
        paddingVertical: 12,
        borderRadius: 14,
        alignItems: 'center',
        marginTop: 4,
    },
    logoutBtnText: {
        fontSize: 13,
        fontWeight: '700',
        color: '#DC2626',
    },
    editContainer: {
        gap: 16,
    },
    editCard: {
        backgroundColor: '#F8FAFC',
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    fieldLabel: {
        fontSize: 12,
        fontWeight: '600',
        color: '#475569',
        marginBottom: 6,
        marginTop: 6,
    },
    fieldInput: {
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#CBD5E1',
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 8,
        fontSize: 13,
        color: '#0F172A',
        marginBottom: 6,
    },
    addSkillRow: {
        flexDirection: 'row',
        gap: 8,
        marginBottom: 10,
    },
    newSkillInput: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#CBD5E1',
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 8,
        fontSize: 12,
    },
    addBtn: {
        backgroundColor: '#0F172A',
        paddingHorizontal: 14,
        borderRadius: 10,
        justifyContent: 'center',
    },
    addBtnText: {
        color: '#FFFFFF',
        fontSize: 12,
        fontWeight: '600',
    },
    skillsEditContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 6,
    },
    skillEditChip: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#EFF6FF',
        borderWidth: 1,
        borderColor: '#BFDBFE',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
        gap: 6,
    },
    skillChipText: {
        fontSize: 11,
        color: '#1E40AF',
        fontWeight: '500',
    },
    removeChipBtn: {
        width: 14,
        height: 14,
        borderRadius: 7,
        backgroundColor: '#BFDBFE',
        alignItems: 'center',
        justifyContent: 'center',
    },
    removeChipText: {
        fontSize: 9,
        color: '#1E40AF',
        fontWeight: '700',
    },
    editActionsRow: {
        gap: 10,
        marginTop: 8,
    },
    confirmSaveBtn: {
        backgroundColor: '#0084FF',
        paddingVertical: 12,
        borderRadius: 14,
        alignItems: 'center',
    },
    confirmSaveText: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: '700',
    },
    cancelEditBtn: {
        backgroundColor: '#F1F5F9',
        paddingVertical: 10,
        borderRadius: 14,
        alignItems: 'center',
    },
    cancelEditText: {
        color: '#64748B',
        fontSize: 13,
        fontWeight: '600',
    },
    bottomTabBar: {
        height: 60,
        backgroundColor: '#FFFFFF',
        borderTopWidth: 1,
        borderTopColor: '#E2E8F0',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-around',
    },
    tabBtn: {
        padding: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
});

export default ProfileScreen;
