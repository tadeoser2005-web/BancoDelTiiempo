import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    SafeAreaView,
    StatusBar,
    ScrollView,
    Alert,
    Platform,
} from 'react-native';
import { Lucide } from '@react-native-vector-icons/lucide';
import { colors } from '../../components/theme.js';
import { useApp } from '../../components/AppContext.jsx';

const DURATION_OPTIONS = [
    { id: 'd-0.5', label: '30 min', hours: 0.5 },
    { id: 'd-1', label: '1 hora', hours: 1.0 },
    { id: 'd-1.5', label: '1.5 horas', hours: 1.5 },
    { id: 'd-2', label: '2 horas', hours: 2.0 },
    { id: 'd-3', label: '3 horas', hours: 3.0 },
];

export const PublishServiceScreen = ({
                                         onAddService,
                                         onNavigate,
                                         onBack,
                                     }) => {
    const app = useApp();
    const activeCategories = (app?.categories || []).filter((c) => c.isActive);

    const [title, setTitle] = useState('');
    const [category, setCategory] = useState(activeCategories[0]?.name || 'Programación');
    const [description, setDescription] = useState('');
    const [selectedDuration, setSelectedDuration] = useState(DURATION_OPTIONS[1]);
    const [availability, setAvailability] = useState('');
    const [errorMsg, setErrorMsg] = useState('');
    const [successMsg, setSuccessMsg] = useState('');
    const [createdServiceId, setCreatedServiceId] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (activeCategories.length > 0 && !activeCategories.some((c) => c.name === category)) {
            setCategory(activeCategories[0].name);
        }
    }, [activeCategories, category]);

    // Regla R1: Equivalencia automática 1 hora = 1 crédito
    const calculatedCredits = selectedDuration.hours;

    const handlePublish = async () => {
        if (isSubmitting) return;
        if (!title.trim() || !category || !description.trim() || !availability.trim()) {
            const err = 'Todos los campos son obligatorios para publicar un servicio.';
            setErrorMsg(err);
            setSuccessMsg('');
            if (Platform.OS !== 'web') Alert.alert('Campos incompletos', err);
            return;
        }

        const payload = {
            title: title.trim(),
            category,
            description: description.trim(),
            durationLabel: selectedDuration.label,
            durationHours: selectedDuration.hours,
            availability: availability.trim(),
        };

        setIsSubmitting(true);
        try {
            let created = payload;
            if (app?.addService) {
                const res = await app.addService(payload);
                if (!res.ok) {
                    setErrorMsg(res.error);
                    setSuccessMsg('');
                    if (Platform.OS !== 'web') Alert.alert('Error', res.error);
                    return;
                }
                created = res.service;
                setCreatedServiceId(created?.id || null);
            }
            if (onAddService) {
                onAddService(created);
            }

            setErrorMsg('');
            setSuccessMsg(
                `¡Servicio publicado! Equivalencia asignada: ${calculatedCredits} crédito${calculatedCredits !== 1 ? 's' : ''}.`
            );
            setTitle('');
            setDescription('');
            setAvailability('');
        } catch (error) {
            const message =
                error instanceof Error ? error.message : 'No se pudo publicar el servicio.';
            console.error('Error al publicar el servicio:', error);
            setErrorMsg(message);
            setSuccessMsg('');
            if (Platform.OS !== 'web') Alert.alert('Error', message);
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
                    <Text style={styles.headerTitle}>Publicar Servicio</Text>
                </TouchableOpacity>

                {errorMsg ? <Text style={styles.errorBanner}>{errorMsg}</Text> : null}
                {successMsg ? (
                    <View>
                        <Text style={styles.successBanner}>{successMsg}</Text>
                        <View style={styles.postPublishActions}>
                            {createdServiceId && onNavigate ? (
                                <TouchableOpacity
                                    style={styles.exploreLinkBtn}
                                    onPress={() => {
                                        if (app?.setSelectedServiceId) {
                                            app.setSelectedServiceId(createdServiceId);
                                        }
                                        onNavigate('serviceDetail');
                                    }}
                                >
                                    <Text style={styles.exploreLinkText}>Ver mi servicio →</Text>
                                </TouchableOpacity>
                            ) : null}
                            {onNavigate ? (
                                <TouchableOpacity style={styles.exploreLinkBtn} onPress={() => onNavigate('explore')}>
                                    <Text style={styles.exploreLinkText}>Ir a Explorar →</Text>
                                </TouchableOpacity>
                            ) : null}
                        </View>
                    </View>
                ) : null}

                <View style={styles.form}>
                    <View style={styles.fieldGroup}>
                        <Text style={styles.fieldLabel}>Título del Servicio *</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Ej. Asesoría en Programación Python"
                            placeholderTextColor="#9CA3AF"
                            value={title}
                            onChangeText={setTitle}
                        />
                    </View>

                    {/* RF-20: Selector de Categoría */}
                    <View style={styles.fieldGroup}>
                        <Text style={styles.fieldLabel}>Categoría *</Text>
                        <View style={styles.chipsWrap}>
                            {activeCategories.map((cat) => {
                                const selected = category === cat.name;
                                return (
                                    <TouchableOpacity
                                        key={cat.id}
                                        style={[
                                            styles.chipBtn,
                                            selected && { backgroundColor: '#0084FF', borderColor: '#0084FF' },
                                        ]}
                                        onPress={() => setCategory(cat.name)}
                                        activeOpacity={0.8}
                                    >
                                        <Text style={[styles.chipText, selected && styles.chipTextActive]}>
                                            {cat.name}
                                        </Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </View>
                    </View>

                    <View style={styles.fieldGroup}>
                        <Text style={styles.fieldLabel}>Descripción *</Text>
                        <TextInput
                            style={[styles.input, styles.textArea]}
                            placeholder="Describe detalladamente los temas y habilidades..."
                            placeholderTextColor="#9CA3AF"
                            multiline
                            numberOfLines={3}
                            textAlignVertical="top"
                            value={description}
                            onChangeText={setDescription}
                        />
                    </View>

                    {/* RF-21: Duración + Cálculo automático de créditos */}
                    <View style={styles.fieldGroup}>
                        <View style={styles.durationHeader}>
                            <Text style={styles.fieldLabel}>Duración *</Text>
                            <View style={styles.creditCalcBadge}>
                                <Text style={styles.creditCalcText}>
                                    Equivale a {calculatedCredits} crédito{calculatedCredits !== 1 ? 's' : ''}
                                </Text>
                            </View>
                        </View>
                        <View style={styles.chipsWrap}>
                            {DURATION_OPTIONS.map((opt) => {
                                const selected = selectedDuration.id === opt.id;
                                return (
                                    <TouchableOpacity
                                        key={opt.id}
                                        style={[
                                            styles.chipBtn,
                                            selected && { backgroundColor: '#0F172A', borderColor: '#0F172A' },
                                        ]}
                                        onPress={() => setSelectedDuration(opt)}
                                        activeOpacity={0.8}
                                    >
                                        <Text style={[styles.chipText, selected && styles.chipTextActive]}>
                                            {opt.label}
                                        </Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </View>
                    </View>

                    <View style={styles.fieldGroup}>
                        <Text style={styles.fieldLabel}>Disponibilidad *</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Ej. Lunes a Jueves 14:00 - 18:00"
                            placeholderTextColor="#9CA3AF"
                            value={availability}
                            onChangeText={setAvailability}
                        />
                    </View>

                    <TouchableOpacity style={styles.submitBtn} activeOpacity={0.85} onPress={handlePublish}>
                        <Text style={styles.submitBtnText}>Publicar Servicio</Text>
                    </TouchableOpacity>
                </View>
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
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: 22,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#1E293B',
    },
    errorBanner: {
        backgroundColor: '#FEE2E2',
        color: '#DC2626',
        padding: 10,
        borderRadius: 12,
        fontSize: 12,
        marginBottom: 14,
        textAlign: 'center',
        fontWeight: '600',
    },
    successBanner: {
        backgroundColor: '#DCFCE7',
        color: '#16A34A',
        padding: 10,
        borderRadius: 12,
        fontSize: 12,
        marginBottom: 10,
        textAlign: 'center',
        fontWeight: '600',
    },
    form: {
        gap: 16,
    },
    fieldGroup: {
        gap: 8,
    },
    fieldLabel: {
        fontSize: 13,
        fontWeight: '600',
        color: '#334155',
        marginLeft: 4,
    },
    input: {
        backgroundColor: '#EDEDED',
        borderRadius: 20,
        height: 46,
        paddingHorizontal: 18,
        fontSize: 14,
        color: '#1E293B',
    },
    textArea: {
        height: 76,
        paddingTop: 12,
        borderRadius: 18,
    },
    chipsWrap: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    chipBtn: {
        paddingHorizontal: 12,
        paddingVertical: 7,
        borderRadius: 14,
        backgroundColor: '#F1F5F9',
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    chipText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#475569',
    },
    chipTextActive: {
        color: '#FFFFFF',
        fontWeight: '700',
    },
    durationHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    creditCalcBadge: {
        backgroundColor: '#ECFDF5',
        borderWidth: 1,
        borderColor: '#A7F3D0',
        paddingHorizontal: 10,
        paddingVertical: 3,
        borderRadius: 10,
    },
    creditCalcText: {
        fontSize: 11,
        fontWeight: '700',
        color: '#047857',
    },
    submitBtn: {
        backgroundColor: colors.primary,
        borderRadius: 28,
        height: 50,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 14,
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
    exploreLinkBtn: {
        alignItems: 'center',
        marginBottom: 14,
    },
    postPublishActions: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 18,
    },
    exploreLinkText: {
        color: colors.primary,
        fontSize: 13,
        fontWeight: '700',
    },
});

export default PublishServiceScreen;
