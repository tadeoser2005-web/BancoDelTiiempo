import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  SafeAreaView,
  StatusBar,
  ScrollView,
  TextInput,
  Switch,
} from 'react-native';
import { Lucide } from '@react-native-vector-icons/lucide';
import AdminSidebar from '../../components/AdminSidebar.jsx';
import { useApp } from '../../components/AppContext.jsx';

const PERIODS = [
  { id: 'all', label: 'Todo', configLabel: 'Todo el Historial 2026' },
  { id: 'year', label: 'Anual 2026', configLabel: 'Anual 2026' },
  { id: 'month', label: 'Último Mes', configLabel: 'Últimos 30 Días' },
  { id: '7d', label: '7 Días', configLabel: 'Últimos 7 Días' },
];

const MODULES = [
  { id: 'all', label: 'Todos' },
  { id: 'categories', label: 'Categorías' },
  { id: 'users', label: 'Usuarios' },
  { id: 'requests', label: 'Solicitudes' },
];

const USER_TINTS = [
  { tint: '#DBEAFE', text: '#1D4ED8' },
  { tint: '#D1FAE5', text: '#047857' },
  { tint: '#EDE9FE', text: '#6D28D9' },
  { tint: '#FEF3C7', text: '#B45309' },
  { tint: '#F1F5F9', text: '#475569' },
];

function parseShortDate(str) {
  if (!str) return null;
  const parts = String(str).split('/');
  if (parts.length !== 3) return null;
  const day = Number(parts[0]);
  const month = Number(parts[1]) - 1;
  let year = Number(parts[2]);
  if (Number.isNaN(day) || Number.isNaN(month) || Number.isNaN(year)) return null;
  if (year < 100) year += 2000;
  const d = new Date(year, month, day);
  return Number.isNaN(d.getTime()) ? null : d;
}

export const AdminReportsScreen = ({ onNavigate, onBack }) => {
  const app = useApp();
  const users = app?.users || [];
  const services = app?.services || [];
  const requests = app?.requests || [];
  const transactions = app?.transactions || [];
  const categories = app?.categories || [];

  const [selectedPeriod, setSelectedPeriod] = useState('all');
  const [selectedModule, setSelectedModule] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyActive, setOnlyActive] = useState(false);

  const anchorTime = useMemo(() => {
    const allDates = [
      ...requests.map((r) => parseShortDate(r.date)),
      ...transactions.map((t) => parseShortDate(t.date)),
    ].filter(Boolean);
    if (allDates.length === 0) return Date.now();
    return Math.max(Date.now(), ...allDates.map((d) => d.getTime()));
  }, [requests, transactions]);

  const matchesPeriod = (dateStr) => {
    if (selectedPeriod === 'all') return true;
    const parsed = parseShortDate(dateStr);
    if (!parsed) return true;
    if (selectedPeriod === 'year') {
      return parsed.getFullYear() === 2026;
    }
    const diffDays = (anchorTime - parsed.getTime()) / (1000 * 60 * 60 * 24);
    if (selectedPeriod === '7d') return diffDays <= 7;
    if (selectedPeriod === 'month') return diffDays <= 30;
    return true;
  };

  const scopedRequests = useMemo(
    () => requests.filter((r) => matchesPeriod(r.date)),
    [requests, selectedPeriod, anchorTime]
  );

  const scopedTransactions = useMemo(
    () => transactions.filter((t) => matchesPeriod(t.date)),
    [transactions, selectedPeriod, anchorTime]
  );

  const kpis = useMemo(() => {
    const completedRequests = scopedRequests.filter((r) => r.status === 'Completada');
    const completedTx = scopedTransactions.filter((t) => t.status === 'Completado');
    const exchangesCount = completedTx.length + completedRequests.length;
    const totalHours =
      completedTx.reduce((sum, t) => sum + (Number(t.credits) || 1), 0) +
      completedRequests.reduce((sum, r) => sum + (Number(r.creditsCost) || 1), 0);

    const ratedServices = services.filter((s) => Number(s.rating) > 0);
    const avgRating =
      ratedServices.length > 0
        ? (
            ratedServices.reduce((sum, s) => sum + Number(s.rating), 0) /
            ratedServices.length
          ).toFixed(1)
        : '5.0';

    const activeUsersCount = users.filter((u) => u.isActive).length;
    const activeServicesCount = services.filter((s) => s.status === 'Activo').length;

    return {
      exchanges: String(exchangesCount),
      hours: `${totalHours.toFixed(1)} h`,
      rating: avgRating,
      students: String(activeUsersCount),
      activeServicesCount,
    };
  }, [scopedRequests, scopedTransactions, services, users]);

  const dynamicCategories = useMemo(() => {
    const serviceById = new Map(services.map((s) => [s.id, s]));
    const rows = categories.map((cat) => {
      const catServices = services.filter(
        (s) => (s.category || '').toLowerCase() === (cat.name || '').toLowerCase()
      );
      const catServiceIds = new Set(catServices.map((s) => s.id));
      const catRequests = scopedRequests.filter(
        (r) =>
          catServiceIds.has(r.serviceId) ||
          (serviceById.get(r.serviceId)?.category || '').toLowerCase() ===
            (cat.name || '').toLowerCase()
      );
      const catHours =
        catRequests.reduce((sum, r) => sum + (Number(r.creditsCost) || 1), 0) ||
        catServices.reduce((sum, s) => sum + (Number(s.creditsCost) || 1), 0);
      const exchanges = catRequests.length || catServices.reduce((sum, s) => sum + (s.solicitudesCount || 0), 0);
      const avgCatRating =
        catServices.length > 0
          ? (
              catServices.reduce((sum, s) => sum + (Number(s.rating) || 4.5), 0) /
              catServices.length
            ).toFixed(1)
          : '5.0';
      return {
        id: cat.id,
        name: cat.name,
        exchanges,
        hours: Number(catHours.toFixed(1)),
        rating: avgCatRating,
        color: cat.colorHex || '#0084FF',
      };
    });

    const maxExchanges = Math.max(...rows.map((r) => r.exchanges), 1);
    return rows
      .map((r) => ({
        ...r,
        pct: Math.max(r.exchanges > 0 ? 12 : 4, Math.round((r.exchanges / maxExchanges) * 100)),
      }))
      .sort((a, b) => b.exchanges - a.exchanges);
  }, [categories, services, scopedRequests]);

  const dynamicUsers = useMemo(() => {
    const sorted = [...users].sort(
      (a, b) =>
        (Number(b.earnedCredits) || 0) +
        (Number(b.servicesCompleted) || 0) -
        ((Number(a.earnedCredits) || 0) + (Number(a.servicesCompleted) || 0))
    );
    const maxScore = Math.max(
      ...sorted.map((u) => Number(u.earnedCredits) || Number(u.servicesCompleted) || 1),
      1
    );
    return sorted.map((u, idx) => {
      const tintObj = USER_TINTS[idx % USER_TINTS.length];
      const initials = (u.name || 'UP')
        .split(' ')
        .slice(0, 2)
        .map((w) => w[0])
        .join('')
        .toUpperCase();
      const score = Number(u.earnedCredits) || Number(u.servicesCompleted) || 0;
      return {
        id: u.id,
        rank: String(idx + 1).padStart(2, '0'),
        initials,
        name: u.name,
        career: u.career || 'Estudiante UPQ',
        hoursShared: Number(u.earnedCredits || 0).toFixed(1),
        credits: `${Number(u.credits || 0).toFixed(1)} cr`,
        rating: Number(u.rating || 5).toFixed(1),
        pct: Math.max(8, Math.round((score / maxScore) * 100)),
        active: Boolean(u.isActive),
        tint: tintObj.tint,
        tintText: tintObj.text,
      };
    });
  }, [users]);

  const dynamicRequestsBreakdown = useMemo(() => {
    const completed = scopedRequests.filter(
      (r) => r.status === 'Completada' || r.status === 'Aceptada'
    ).length;
    const pending = scopedRequests.filter((r) => r.status === 'Pendiente').length;
    const rejected = scopedRequests.filter((r) => r.status === 'Rechazada').length;
    const cancelled = scopedRequests.filter((r) => r.status === 'Cancelada').length;
    const total = Math.max(1, completed + pending + rejected + cancelled);

    return [
      {
        id: 'r1',
        label: 'Aceptadas y Completadas',
        count: completed,
        pct: Math.round((completed / total) * 100),
        color: '#10B981',
      },
      {
        id: 'r2',
        label: 'En Espera / Pendientes',
        count: pending,
        pct: Math.round((pending / total) * 100),
        color: '#F59E0B',
      },
      {
        id: 'r3',
        label: 'Rechazadas (Crédito Devuelto)',
        count: rejected,
        pct: Math.round((rejected / total) * 100),
        color: '#EF4444',
      },
      {
        id: 'r4',
        label: 'Canceladas por Solicitante',
        count: cancelled,
        pct: Math.round((cancelled / total) * 100),
        color: '#94A3B8',
      },
    ];
  }, [scopedRequests]);

  const query = searchQuery.trim().toLowerCase();

  const filteredCategories = dynamicCategories.filter((cat) =>
    cat.name.toLowerCase().includes(query)
  );

  const filteredUsers = dynamicUsers.filter((u) => {
    if (onlyActive && !u.active) return false;
    if (!query) return true;
    return (
      u.name.toLowerCase().includes(query) ||
      u.career.toLowerCase().includes(query)
    );
  });

  const filteredRequests = dynamicRequestsBreakdown.filter((r) =>
    r.label.toLowerCase().includes(query)
  );

  const totalCatExchanges = filteredCategories.reduce((acc, c) => acc + c.exchanges, 0) || 1;
  const totalRequestsCount = filteredRequests.reduce((acc, r) => acc + r.count, 0);

  const showCategories = selectedModule === 'all' || selectedModule === 'categories';
  const showUsers = selectedModule === 'all' || selectedModule === 'users';
  const showRequests = selectedModule === 'all' || selectedModule === 'requests';

  const openReportScreen = (target) => {
    const periodObj = PERIODS.find((p) => p.id === selectedPeriod) || PERIODS[0];
    const moduleReportType =
      selectedModule === 'categories'
        ? 'Categorías y Demanda'
        : selectedModule === 'users'
          ? 'Ranking de Alumnos'
          : 'Actividad y Créditos';
    if (app?.setReportConfig) {
      app.setReportConfig({
        ...(app.reportConfig || {}),
        period: periodObj.configLabel,
        reportType: moduleReportType,
        format: app.reportConfig?.format || 'PDF Ejecutivo',
        includeCharts: true,
        includeAudit: true,
        folio: `REP-2026-${String(transactions.length + requests.length + 1).padStart(3, '0')}`,
      });
    }
    if (onNavigate) onNavigate(target);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <View style={styles.mainLayout}>
        <AdminSidebar activeScreen="adminReports" onNavigate={onNavigate} />

        <ScrollView
          style={styles.contentScroll}
          contentContainerStyle={styles.scrollPadding}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.headerRow}>
            <View style={styles.headerLeft}>
              {onBack ? (
                <Pressable style={styles.backBtn} onPress={onBack}>
                  <Lucide name="chevron-left" size={22} color="#0F172A" />
                </Pressable>
              ) : null}
              <View style={{ flex: 1 }}>
                <Text style={styles.headerTitle}>Reportes</Text>
                <Text style={styles.headerSubtitle}>Analítica en vivo · VAICTAM UPQ</Text>
              </View>
            </View>
            <Pressable
              style={({ pressed }) => [styles.headerExportBtn, pressed && styles.pressed]}
              onPress={() => openReportScreen('adminGenerateReport')}
            >
              <Text style={styles.headerExportText}>+ Exportar</Text>
            </Pressable>
          </View>

          <View style={styles.periodSegmented}>
            {PERIODS.map((p) => {
              const active = selectedPeriod === p.id;
              return (
                <Pressable
                  key={p.id}
                  style={[styles.periodBtn, active && styles.periodBtnActive]}
                  onPress={() => setSelectedPeriod(p.id)}
                >
                  <Text style={[styles.periodBtnText, active && styles.periodBtnTextActive]} numberOfLines={1}>
                    {p.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.kpiSection}>
            <View style={styles.kpiRow}>
              <View style={styles.kpiCard}>
                <Text style={styles.kpiLabel}>Sesiones Completadas</Text>
                <Text style={styles.kpiValue}>{kpis.exchanges}</Text>
                <Text style={styles.kpiMetaGreen}>{kpis.activeServicesCount} servicios activos</Text>
              </View>
              <View style={styles.kpiCard}>
                <Text style={styles.kpiLabel}>Horas Movilizadas</Text>
                <Text style={[styles.kpiValue, { color: '#0F766E' }]}>{kpis.hours}</Text>
                <Text style={styles.kpiMeta}>1 hora = 1 crédito</Text>
              </View>
            </View>

            <View style={styles.kpiRow}>
              <View style={styles.kpiCard}>
                <Text style={styles.kpiLabel}>Calificación</Text>
                <View style={styles.ratingKpiRow}>
                  <Text style={[styles.kpiValue, { color: '#D97706' }]}>{kpis.rating}</Text>
                  <Lucide name="star" size={16} color="#D97706" />
                </View>
                <Text style={styles.kpiMeta}>Promedio servicios</Text>
              </View>
              <View style={styles.kpiCard}>
                <Text style={styles.kpiLabel}>Alumnos Activos</Text>
                <Text style={[styles.kpiValue, { color: '#0084FF' }]}>{kpis.students}</Text>
                <Text style={styles.kpiMeta}>de {users.length} registrados</Text>
              </View>
            </View>
          </View>

          <View style={styles.controlsBlock}>
            <View style={styles.moduleSegmented}>
              {MODULES.map((m) => {
                const active = selectedModule === m.id;
                return (
                  <Pressable
                    key={m.id}
                    style={[styles.moduleBtn, active && styles.moduleBtnActive]}
                    onPress={() => setSelectedModule(m.id)}
                  >
                    <Text style={[styles.moduleBtnText, active && styles.moduleBtnTextActive]} numberOfLines={1}>
                      {m.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.searchWrap}>
              <Lucide name="search" size={15} color="#94A3B8" />
              <TextInput
                style={styles.searchInput}
                placeholder="Buscar categoría, alumno o estado..."
                placeholderTextColor="#94A3B8"
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
              {searchQuery.length > 0 ? (
                <Pressable style={styles.clearBtn} onPress={() => setSearchQuery('')}>
                  <Lucide name="x" size={14} color="#94A3B8" />
                </Pressable>
              ) : null}
            </View>
          </View>

          {showCategories ? (
            <View style={styles.sectionCard}>
              <View style={styles.sectionHeaderRow}>
                <View>
                  <Text style={styles.sectionTitle}>Rendimiento por Categoría</Text>
                  <Text style={styles.sectionSub}>Distribución de sesiones e impacto por área</Text>
                </View>
                <Text style={styles.sectionCountMeta}>{filteredCategories.length} áreas</Text>
              </View>

              {filteredCategories.length > 0 ? (
                <View style={styles.stackedTrack}>
                  {filteredCategories.map((cat) => (
                    <View
                      key={cat.id}
                      style={[
                        styles.stackedSegment,
                        {
                          flex: Math.max(0.05, cat.exchanges / totalCatExchanges),
                          backgroundColor: cat.color,
                        },
                      ]}
                    />
                  ))}
                </View>
              ) : null}

              <View style={styles.listContainer}>
                {filteredCategories.length === 0 ? (
                  <Text style={styles.emptyText}>Sin categorías que coincidan con "{searchQuery}"</Text>
                ) : (
                  filteredCategories.map((cat, idx) => (
                    <View
                      key={cat.id}
                      style={[
                        styles.catItemRow,
                        idx < filteredCategories.length - 1 && styles.rowDivider,
                      ]}
                    >
                      <View style={styles.catTopLine}>
                        <View style={styles.catNameWrap}>
                          <View style={[styles.dot, { backgroundColor: cat.color }]} />
                          <Text style={styles.catName}>{cat.name}</Text>
                        </View>
                        <Text style={styles.catMetrics}>
                          {cat.exchanges} solic. · {cat.hours} h
                        </Text>
                      </View>

                      <View style={styles.catBarRow}>
                        <View style={styles.progressTrack}>
                          <View
                            style={[
                              styles.progressFill,
                              { width: `${cat.pct}%`, backgroundColor: cat.color },
                            ]}
                          />
                        </View>
                        <View style={styles.catRatingWrap}>
                          <Lucide name="star" size={10} color="#D97706" />
                          <Text style={styles.catRating}>{cat.rating}</Text>
                        </View>
                        <Text style={styles.catPct}>{cat.pct}%</Text>
                      </View>
                    </View>
                  ))
                )}
              </View>
            </View>
          ) : null}

          {showUsers ? (
            <View style={styles.sectionCard}>
              <View style={styles.sectionHeaderRow}>
                <View>
                  <Text style={styles.sectionTitle}>Top Alumnos Participantes</Text>
                  <Text style={styles.sectionSub}>Mayor tiempo compartido en comunidad</Text>
                </View>
                <Text style={styles.sectionCountMeta}>{filteredUsers.length} alumnos</Text>
              </View>

              <View style={styles.switchRow}>
                <Text style={styles.switchLabel}>Mostrar solo alumnos activos</Text>
                <Switch
                  value={onlyActive}
                  onValueChange={setOnlyActive}
                  trackColor={{ false: '#CBD5E1', true: '#0084FF' }}
                  thumbColor="#FFFFFF"
                />
              </View>

              <View style={styles.listContainer}>
                {filteredUsers.length === 0 ? (
                  <Text style={styles.emptyText}>No hay usuarios que coincidan con el filtro</Text>
                ) : (
                  filteredUsers.map((user, idx) => (
                    <Pressable
                      key={user.id}
                      style={({ pressed }) => [
                        styles.userRow,
                        idx < filteredUsers.length - 1 && styles.rowDivider,
                        pressed && { opacity: 0.75 },
                      ]}
                      onPress={() => {
                        if (app?.setSelectedAdminUserId) {
                          app.setSelectedAdminUserId(user.id);
                        }
                        if (onNavigate) onNavigate('adminUserDetail');
                      }}
                    >
                      <View style={styles.userMainRow}>
                        <Text style={styles.userRank}>{user.rank}</Text>
                        <View style={[styles.initialsCircle, { backgroundColor: user.tint }]}>
                          <Text style={[styles.initialsText, { color: user.tintText }]}>
                            {user.initials}
                          </Text>
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.userName} numberOfLines={1}>{user.name}</Text>
                          <Text style={styles.userCareer} numberOfLines={1}>{user.career}</Text>
                        </View>
                        <View style={styles.userRightCol}>
                          <Text
                            style={[
                              styles.userStatusText,
                              { color: user.active ? '#059669' : '#64748B' },
                            ]}
                          >
                            {user.active ? 'Activo' : 'Inactivo'}
                          </Text>
                          <View style={styles.userRightMetricWrap}>
                            <Lucide name="star" size={10} color="#D97706" />
                            <Text style={styles.userRightMetric}>{user.rating}</Text>
                          </View>
                        </View>
                      </View>

                      <View style={styles.userBarFooter}>
                        <View style={styles.progressTrack}>
                          <View
                            style={[
                              styles.progressFill,
                              {
                                width: `${user.pct}%`,
                                backgroundColor: user.active ? '#0084FF' : '#94A3B8',
                              },
                            ]}
                          />
                        </View>
                        <Text style={styles.userFooterMeta}>
                          {user.hoursShared} h · {user.credits}
                        </Text>
                      </View>
                    </Pressable>
                  ))
                )}
              </View>
            </View>
          ) : null}

          {showRequests ? (
            <View style={styles.sectionCard}>
              <View style={styles.sectionHeaderRow}>
                <View>
                  <Text style={styles.sectionTitle}>Estado de Solicitudes</Text>
                  <Text style={styles.sectionSub}>Resolución y flujo de créditos</Text>
                </View>
                <Text style={styles.sectionCountMeta}>{totalRequestsCount} total</Text>
              </View>

              {filteredRequests.length > 0 && totalRequestsCount > 0 ? (
                <View style={styles.stackedTrack}>
                  {filteredRequests.map((req) => (
                    <View
                      key={req.id}
                      style={[
                        styles.stackedSegment,
                        { flex: Math.max(0.01, req.pct), backgroundColor: req.color },
                      ]}
                    />
                  ))}
                </View>
              ) : null}

              <View style={styles.listContainer}>
                {filteredRequests.length === 0 ? (
                  <Text style={styles.emptyText}>Sin estados que coincidan con "{searchQuery}"</Text>
                ) : (
                  filteredRequests.map((req, idx) => (
                    <View
                      key={req.id}
                      style={[
                        styles.reqRow,
                        idx < filteredRequests.length - 1 && styles.rowDivider,
                      ]}
                    >
                      <View style={styles.reqLabelWrap}>
                        <View style={[styles.reqSquare, { backgroundColor: req.color }]} />
                        <Text style={styles.reqLabel} numberOfLines={1}>{req.label}</Text>
                      </View>
                      <Text style={styles.reqStats}>
                        {req.count} <Text style={styles.reqPctMuted}>({req.pct}%)</Text>
                      </Text>
                    </View>
                  ))
                )}
              </View>
            </View>
          ) : null}

          <View style={styles.actionsRow}>
            <Pressable
              style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
              onPress={() => openReportScreen('adminGenerateReport')}
            >
              <Text style={styles.primaryBtnText}>Generar Reporte</Text>
            </Pressable>

            <Pressable
              style={({ pressed }) => [styles.secondaryBtn, pressed && styles.pressed]}
              onPress={() => openReportScreen('adminReportPreview')}
            >
              <Text style={styles.secondaryBtnText}>Vista Previa</Text>
            </Pressable>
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
    paddingBottom: 32,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 4,
  },
  backBtn: {
    paddingRight: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
  },
  headerSubtitle: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 1,
  },
  headerExportBtn: {
    backgroundColor: '#0084FF',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
  },
  headerExportText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  periodSegmented: {
    flexDirection: 'row',
    backgroundColor: '#E2E8F0',
    borderRadius: 10,
    padding: 3,
    gap: 2,
  },
  periodBtn: {
    flex: 1,
    paddingVertical: 6,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  periodBtnActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 1,
  },
  periodBtnText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#64748B',
  },
  periodBtnTextActive: {
    color: '#0F172A',
    fontWeight: '700',
  },
  kpiSection: {
    gap: 8,
  },
  kpiRow: {
    flexDirection: 'row',
    gap: 8,
  },
  kpiCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  kpiLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#64748B',
  },
  kpiValue: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0F172A',
    marginTop: 2,
  },
  ratingKpiRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  kpiMeta: {
    fontSize: 10,
    color: '#94A3B8',
    marginTop: 2,
  },
  kpiMetaGreen: {
    fontSize: 10,
    color: '#059669',
    fontWeight: '600',
    marginTop: 2,
  },
  controlsBlock: {
    gap: 8,
  },
  moduleSegmented: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 4,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 4,
  },
  moduleBtn: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 8,
    alignItems: 'center',
  },
  moduleBtnActive: {
    backgroundColor: '#0F172A',
  },
  moduleBtnText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#475569',
  },
  moduleBtnTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 10,
    height: 38,
    gap: 6,
  },
  searchInput: {
    flex: 1,
    fontSize: 12,
    color: '#0F172A',
  },
  clearBtn: {
    padding: 4,
  },
  sectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 10,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0F172A',
  },
  sectionSub: {
    fontSize: 10,
    color: '#64748B',
    marginTop: 1,
  },
  sectionCountMeta: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0084FF',
  },
  stackedTrack: {
    flexDirection: 'row',
    height: 9,
    borderRadius: 5,
    overflow: 'hidden',
    gap: 2,
    backgroundColor: '#F1F5F9',
  },
  stackedSegment: {
    height: '100%',
    borderRadius: 2,
  },
  listContainer: {
    gap: 0,
  },
  rowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  catItemRow: {
    paddingVertical: 9,
    gap: 5,
  },
  catTopLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 6,
  },
  catNameWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  catName: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1E293B',
  },
  catMetrics: {
    fontSize: 10,
    color: '#64748B',
    fontWeight: '600',
  },
  catBarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  progressTrack: {
    flex: 1,
    height: 7,
    backgroundColor: '#F1F5F9',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  catRatingWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 2,
    width: 36,
  },
  catRating: {
    fontSize: 10,
    fontWeight: '700',
    color: '#D97706',
    textAlign: 'right',
  },
  catPct: {
    fontSize: 10,
    fontWeight: '700',
    color: '#475569',
    width: 28,
    textAlign: 'right',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 6,
    paddingHorizontal: 10,
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  switchLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#334155',
  },
  userRow: {
    paddingVertical: 10,
    gap: 7,
  },
  userMainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  userRank: {
    fontSize: 11,
    fontWeight: '800',
    color: '#94A3B8',
    width: 18,
  },
  initialsCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initialsText: {
    fontSize: 11,
    fontWeight: '800',
  },
  userName: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0F172A',
  },
  userCareer: {
    fontSize: 10,
    color: '#64748B',
    marginTop: 1,
  },
  userRightCol: {
    alignItems: 'flex-end',
  },
  userStatusText: {
    fontSize: 10,
    fontWeight: '700',
  },
  userRightMetricWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    marginTop: 1,
  },
  userRightMetric: {
    fontSize: 10,
    fontWeight: '600',
    color: '#D97706',
  },
  userBarFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingLeft: 26,
  },
  userFooterMeta: {
    fontSize: 10,
    fontWeight: '600',
    color: '#475569',
    minWidth: 74,
    textAlign: 'right',
  },
  reqRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    gap: 8,
  },
  reqLabelWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  reqSquare: {
    width: 9,
    height: 9,
    borderRadius: 3,
  },
  reqLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#1E293B',
    flex: 1,
  },
  reqStats: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0F172A',
  },
  reqPctMuted: {
    color: '#64748B',
    fontWeight: '600',
  },
  emptyText: {
    fontSize: 11,
    color: '#94A3B8',
    textAlign: 'center',
    paddingVertical: 16,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 2,
  },
  primaryBtn: {
    flex: 1,
    backgroundColor: '#0084FF',
    borderRadius: 14,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  secondaryBtn: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  secondaryBtnText: {
    color: '#0F172A',
    fontSize: 12,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
});

export default AdminReportsScreen;
