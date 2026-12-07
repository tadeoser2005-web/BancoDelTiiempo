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
import { useApp } from '../../components/AppContext.jsx';

export const CreditsScreen = ({
                                  credits,
                                  onBack,
                              }) => {
    const app = useApp();
    const user = app?.currentUser;
    const balance = credits ?? user?.credits ?? 0;
    const earned = user?.earnedCredits ?? 0;
    const used = user?.usedCredits ?? 0;

    const userMovements = (app?.movements || []).filter(
        (m) => user && m.userId === user.id
    );

    const frozenTotal = (app?.requests || [])
        .filter((r) => user && r.requesterId === user.id && (r.status === 'Pendiente' || r.status === 'Aceptada'))
        .reduce((sum, r) => sum + (Number(r.frozenCredits) || 0), 0);

    const chartSource =
        userMovements.length > 0
            ? userMovements.slice(0, 6).reverse().map((m, i) => ({
                  key: m.id || String(i),
                  val: Math.abs(Number(m.amount) || 0.5),
                  label: m.date ? m.date.slice(0, 5) : `#${i + 1}`,
                  color:
                      m.amount > 0
                          ? '#10B981'
                          : m.type === 'frozen'
                              ? '#F59E0B'
                              : '#38BDF8',
              }))
            : [
                  { key: 'bal', val: balance, label: 'Saldo', color: '#38BDF8' },
                  { key: 'earn', val: earned, label: 'Gan.', color: '#10B981' },
                  { key: 'used', val: used, label: 'Usad.', color: '#6366F1' },
                  { key: 'froz', val: frozenTotal, label: 'Ret.', color: '#F59E0B' },
              ];

    const maxBarVal = Math.max(...chartSource.map((b) => b.val), 1);

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                {/* Header */}
                <TouchableOpacity style={styles.headerRow} activeOpacity={0.7} onPress={() => onBack && onBack()}>
                    <Lucide name="chevron-left" size={24} color="#1E293B" />
                    <Text style={styles.headerTitle}>Mis créditos</Text>
                </TouchableOpacity>

                <View style={styles.purpleCard}>
                    <Text style={styles.purpleCardSub}>Tus créditos</Text>
                    <Text style={styles.purpleCardMain}>{balance} h</Text>
                    <Text style={styles.purpleCardFoot}>
                        Saldo disponible · {frozenTotal > 0 ? `${frozenTotal} h retenidas en garantía` : '1 hora = 1 crédito'}
                    </Text>
                </View>

                <View style={styles.statsRow}>
                    <View style={styles.statBox}>
                        <View style={styles.statTop}>
                            <Lucide name="arrow-up" size={18} color="#FFFFFF" />
                            <Text style={styles.statAmount}>{earned} h</Text>
                        </View>
                        <Text style={styles.statLabel}>Ganados</Text>
                    </View>

                    <View style={styles.statBox}>
                        <View style={styles.statTop}>
                            <Lucide name="arrow-down" size={18} color="#FFFFFF" />
                            <Text style={styles.statAmount}>{used} h</Text>
                        </View>
                        <Text style={styles.statLabel}>Utilizados</Text>
                    </View>
                </View>

                <View style={styles.chartCard}>
                    <Text style={styles.chartTitle}>Actividad de créditos (movimientos reales)</Text>
                    <View style={styles.darkChartContainer}>
                        {chartSource.map((bar) => {
                            const heightPx = Math.max(12, Math.round((bar.val / maxBarVal) * 86));
                            return (
                                <View key={bar.key} style={styles.barItem}>
                                    <View
                                        style={[
                                            styles.barFill,
                                            { height: heightPx, backgroundColor: bar.color },
                                        ]}
                                    />
                                    <Text style={styles.barLabel} numberOfLines={1}>
                                        {bar.label}
                                    </Text>
                                </View>
                            );
                        })}
                    </View>
                </View>

                <View style={styles.historySection}>
                    <Text style={styles.historyTitle}>Últimos movimientos</Text>
                    {userMovements.length === 0 ? (
                        <Text style={styles.emptyText}>Aún no tienes movimientos registrados.</Text>
                    ) : (
                        <View style={styles.historyList}>
                            {userMovements.map((mov) => {
                                const badgeColor =
                                    mov.amount > 0
                                        ? '#10B981'
                                        : mov.type === 'frozen'
                                            ? '#F59E0B'
                                            : '#EF4444';
                                return (
                                    <View key={mov.id} style={styles.historyRow}>
                                        <Text style={[styles.historyBadge, { color: badgeColor }]}>
                                            {mov.label}
                                        </Text>
                                        <Text style={styles.historyDesc} numberOfLines={1}>
                                            {mov.description}
                                        </Text>
                                        <Text style={styles.historyDate}>{mov.date}</Text>
                                    </View>
                                );
                            })}
                        </View>
                    )}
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
        paddingHorizontal: 20,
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
    purpleCard: {
        backgroundColor: '#5B42F3',
        borderRadius: 24,
        paddingVertical: 22,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16,
        shadowColor: '#5B42F3',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.3,
        shadowRadius: 12,
        elevation: 6,
    },
    purpleCardSub: {
        color: 'rgba(255, 255, 255, 0.85)',
        fontSize: 15,
        fontWeight: '500',
    },
    purpleCardMain: {
        color: '#FFFFFF',
        fontSize: 38,
        fontWeight: '800',
        marginVertical: 4,
    },
    purpleCardFoot: {
        color: 'rgba(255, 255, 255, 0.85)',
        fontSize: 12,
    },
    statsRow: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 20,
    },
    statBox: {
        flex: 1,
        backgroundColor: '#6366F1',
        borderRadius: 18,
        paddingVertical: 14,
        paddingHorizontal: 16,
    },
    statTop: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    arrowIcon: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: '700',
    },
    statAmount: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: '800',
    },
    statLabel: {
        color: 'rgba(255, 255, 255, 0.85)',
        fontSize: 12,
        marginTop: 2,
    },
    chartCard: {
        backgroundColor: '#F8FAFC',
        borderRadius: 20,
        padding: 16,
        marginBottom: 24,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    chartTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: '#1E293B',
        marginBottom: 12,
    },
    darkChartContainer: {
        backgroundColor: '#0F172A',
        borderRadius: 14,
        padding: 16,
        height: 140,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
    },
    barItem: {
        alignItems: 'center',
        gap: 6,
        flex: 1,
    },
    barFill: {
        width: 14,
        backgroundColor: '#38BDF8',
        borderRadius: 4,
    },
    barLabel: {
        color: '#94A3B8',
        fontSize: 9,
        fontWeight: '500',
    },
    historySection: {
        gap: 12,
    },
    historyTitle: {
        fontSize: 15,
        fontWeight: '700',
        color: '#1E293B',
    },
    historyList: {
        gap: 10,
    },
    historyRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
        gap: 8,
    },
    historyBadge: {
        fontSize: 12,
        fontWeight: '700',
        width: 82,
    },
    historyDesc: {
        flex: 1,
        fontSize: 12,
        color: '#334155',
        fontWeight: '500',
    },
    historyDate: {
        fontSize: 11,
        color: '#94A3B8',
    },
    emptyText: {
        fontSize: 12,
        color: '#64748B',
        textAlign: 'center',
        paddingVertical: 14,
    },
});

export default CreditsScreen;
