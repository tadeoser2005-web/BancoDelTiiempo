import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    StatusBar,
    ScrollView,
} from 'react-native';
import { Lucide } from '@react-native-vector-icons/lucide';
import AdminSidebar from '../../components/AdminSidebar.jsx';
import { useApp } from '../../components/AppContext.jsx';

export const AdminDashboardScreen = ({ onNavigate }) => {
    const app = useApp();
    const users = app?.users || [];
    const services = app?.services || [];
    const requests = app?.requests || [];
    const transactions = app?.transactions || [];
    const categories = app?.categories || [];

    const activeUsersCount = users.filter((u) => u.isActive).length;
    const activeServicesCount = services.filter((s) => s.status === 'Activo').length;
    const totalCredits = users.reduce((sum, u) => sum + (Number(u.credits) || 0), 0).toFixed(1);
    const completedTxCount = transactions.filter((t) => t.status === 'Completado').length;
    const pendingReqCount = requests.filter((r) => r.status === 'Pendiente').length;

    const categoryBars = categories.slice(0, 7).map((cat) => {
        const catServices = services.filter(
            (s) => (s.category || '').toLowerCase() === (cat.name || '').toLowerCase()
        );
        const catServiceIds = new Set(catServices.map((s) => s.id));
        const matchingRequests = requests.filter((r) => catServiceIds.has(r.serviceId)).length;
        const serviceCount = catServices.length;
        const demand = Math.max(
            matchingRequests,
            catServices.reduce((sum, s) => sum + (Number(s.solicitudesCount) || 0), 0),
            serviceCount
        );
        return {
            id: cat.id,
            shortLabel: (cat.name || '').slice(0, 4),
            value: demand,
            color: cat.colorHex || '#38BDF8',
        };
    });
    const maxDemand = Math.max(...categoryBars.map((b) => b.value), 1);

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />
            <View style={styles.mainLayout}>
                <AdminSidebar activeScreen="adminDashboard" onNavigate={onNavigate} />

                <ScrollView
                    style={styles.contentScroll}
                    contentContainerStyle={styles.scrollPadding}
                    showsVerticalScrollIndicator={false}
                >
                    <View style={styles.headerBlock}>
                        <Text style={styles.headerTitle}>Dashboard Administrativo</Text>
                        <Text style={styles.headerSub}>VAICTAM · Banco de Tiempo UPQ</Text>
                    </View>

                    <View style={styles.darkChartCard}>
                        <View style={styles.chartAxisY}>
                            <Text style={styles.chartAxisNum}>{maxDemand}</Text>
                            <Text style={styles.chartAxisNum}>{Math.round(maxDemand * 0.75)}</Text>
                            <Text style={styles.chartAxisNum}>{Math.round(maxDemand * 0.5)}</Text>
                            <Text style={styles.chartAxisNum}>{Math.round(maxDemand * 0.25)}</Text>
                            <Text style={styles.chartAxisNum}>0</Text>
                        </View>
                        <View style={styles.chartBarsGroup}>
                            {categoryBars.length === 0 ? (
                                <Text style={styles.chartEmptyText}>Sin categorías registradas</Text>
                            ) : (
                                categoryBars.map((bar) => {
                                    const barHeight = Math.max(10, Math.round((bar.value / maxDemand) * 76));
                                    return (
                                        <View key={bar.id} style={styles.barCol}>
                                            <Text style={styles.barValLabel}>{bar.value}</Text>
                                            <View
                                                style={[
                                                    styles.barRect,
                                                    { height: barHeight, backgroundColor: bar.color },
                                                ]}
                                            />
                                            <Text style={styles.barCatLabel} numberOfLines={1}>
                                                {bar.shortLabel}
                                            </Text>
                                        </View>
                                    );
                                })
                            )}
                        </View>
                    </View>

                    <View style={styles.metricSummaryCard}>
                        <Text style={styles.metricHeader}>Actividad de la Comunidad</Text>
                        <Text style={styles.metricGrowth}>
                            {activeUsersCount} de {users.length} alumnos activos en plataforma
                        </Text>

                        <View style={styles.kpiRow}>
                            <View style={styles.kpiCol}>
                                <Text style={styles.kpiTag}>Activos</Text>
                                <Text style={styles.kpiValue}>{activeUsersCount}</Text>
                            </View>
                            <View style={styles.kpiCol}>
                                <Text style={styles.kpiTag}>Servicios</Text>
                                <Text style={styles.kpiValue}>{activeServicesCount}</Text>
                            </View>
                            <View style={styles.kpiCol}>
                                <Text style={styles.kpiTag}>Horas</Text>
                                <Text style={styles.kpiValue}>{totalCredits} h</Text>
                            </View>
                            <View style={styles.kpiCol}>
                                <Text style={styles.kpiTag}>Pendientes</Text>
                                <Text style={styles.kpiValue}>{pendingReqCount}</Text>
                            </View>
                        </View>
                    </View>

                    {/* Exchanges Overview */}
                    <View style={styles.overviewCard}>
                        <Text style={styles.overviewHeader}>Resumen de Intercambios</Text>
                        <Text style={styles.overviewSub}>
                            {completedTxCount} sesiones completadas · 1 hora = 1 crédito
                        </Text>
                        <View style={styles.progressSummary}>
                            <View style={styles.progressTrack}>
                                <View
                                    style={[
                                        styles.progressFill,
                                        {
                                            width: `${Math.min(
                                                100,
                                                Math.round((completedTxCount / Math.max(1, transactions.length)) * 100)
                                            )}%`,
                                        },
                                    ]}
                                />
                            </View>
                            <Text style={styles.progressCaption}>
                                {transactions.length} transacciones registradas en historial
                            </Text>
                        </View>
                    </View>

                    {/* Recent Activity Timeline */}
                    <View style={styles.overviewCard}>
                        <Text style={styles.overviewHeader}>Últimas Transacciones</Text>
                        <Text style={styles.overviewSub}>Auditoría reciente del Banco de Tiempo</Text>

                        <View style={styles.timelineList}>
                            {transactions.slice(0, 4).map((tx) => (
                                <View key={tx.id} style={styles.timelineItem}>
                                    <Lucide
                                        name={tx.status === 'Completado' ? 'check-circle-2' : 'clock'}
                                        size={14}
                                        color={tx.status === 'Completado' ? '#10B981' : '#F59E0B'}
                                        style={{ marginTop: 1 }}
                                    />
                                    <View style={styles.timelineBody}>
                                        <Text style={styles.timelineTitle}>
                                            {tx.serviceTitle || 'Intercambio'} ({tx.credits || 1} cr)
                                        </Text>
                                        <Text style={styles.timelineDate}>
                                            {tx.name} · {tx.date} · {tx.status}
                                        </Text>
                                    </View>
                                </View>
                            ))}
                        </View>
                    </View>
                </ScrollView>
            </View>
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
    headerBlock: {
        marginBottom: 2,
    },
    headerTitle: {
        fontSize: 17,
        fontWeight: '800',
        color: '#0F172A',
    },
    headerSub: {
        fontSize: 11,
        color: '#64748B',
        marginTop: 1,
    },
    darkChartCard: {
        backgroundColor: '#0F172A',
        borderRadius: 14,
        padding: 12,
        flexDirection: 'row',
        height: 136,
        alignItems: 'flex-end',
    },
    chartAxisY: {
        justifyContent: 'space-between',
        height: '100%',
        paddingRight: 8,
        borderRightWidth: 1,
        borderRightColor: '#334155',
    },
    chartAxisNum: {
        color: '#64748B',
        fontSize: 8,
    },
    chartBarsGroup: {
        flex: 1,
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'flex-end',
        paddingLeft: 6,
        height: '100%',
    },
    chartEmptyText: {
        color: '#94A3B8',
        fontSize: 11,
        alignSelf: 'center',
    },
    barCol: {
        minWidth: 20,
        alignItems: 'center',
        justifyContent: 'flex-end',
        gap: 3,
    },
    barValLabel: {
        color: '#94A3B8',
        fontSize: 8,
        fontWeight: '700',
    },
    barRect: {
        width: 12,
        backgroundColor: '#38BDF8',
        borderRadius: 3,
    },
    barCatLabel: {
        color: '#CBD5E1',
        fontSize: 8,
        fontWeight: '600',
    },
    metricSummaryCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 14,
        padding: 12,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    metricHeader: {
        fontSize: 13,
        fontWeight: '700',
        color: '#1E293B',
    },
    metricGrowth: {
        fontSize: 10,
        color: '#10B981',
        fontWeight: '600',
        marginBottom: 10,
    },
    kpiRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    kpiCol: {
        alignItems: 'center',
    },
    kpiTag: {
        fontSize: 9,
        color: '#94A3B8',
    },
    kpiValue: {
        fontSize: 12,
        fontWeight: '800',
        color: '#1E293B',
        marginTop: 2,
    },
    overviewCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 14,
        padding: 12,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    overviewHeader: {
        fontSize: 13,
        fontWeight: '700',
        color: '#1E293B',
    },
    overviewSub: {
        fontSize: 10,
        color: '#64748B',
        marginBottom: 10,
    },
    progressSummary: {
        gap: 6,
    },
    progressTrack: {
        height: 8,
        backgroundColor: '#E2E8F0',
        borderRadius: 4,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        backgroundColor: '#10B981',
        borderRadius: 4,
    },
    progressCaption: {
        fontSize: 10,
        color: '#475569',
        fontWeight: '600',
    },
    timelineList: {
        gap: 10,
    },
    timelineItem: {
        flexDirection: 'row',
        gap: 8,
        alignItems: 'flex-start',
    },
    timelineDot: {
        fontSize: 9,
        marginTop: 2,
    },
    timelineBody: {
        flex: 1,
    },
    timelineTitle: {
        fontSize: 11,
        fontWeight: '600',
        color: '#1E293B',
    },
    timelineDate: {
        fontSize: 9,
        color: '#94A3B8',
        marginTop: 1,
    },
});

export default AdminDashboardScreen;
