import React, { useState } from 'react';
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

const PERIODS = [
  { id: '7d', label: '7 Días' },
  { id: 'month', label: 'Este Mes' },
  { id: 'partial', label: '1er Parcial' },
  { id: 'year', label: 'Anual 2026' },
];

const MODULES = [
  { id: 'all', label: 'Todos' },
  { id: 'categories', label: 'Categorías' },
  { id: 'users', label: 'Usuarios' },
  { id: 'requests', label: 'Solicitudes' },
];

const PERIOD_DATA = {
  '7d': {
    kpis: { exchanges: '114', delta: '+12%', hours: '148 h', rating: '4.8', students: '74' },
    categories: [
      { id: 'c1', name: 'Matemáticas', exchanges: 38, hours: 48, rating: '4.8', pct: 90, color: '#10B981' },
      { id: 'c2', name: 'Programación', exchanges: 35, hours: 46, rating: '4.9', pct: 84, color: '#0084FF' },
      { id: 'c3', name: 'Mecánica CLS', exchanges: 19, hours: 26, rating: '4.6', pct: 50, color: '#F59E0B' },
      { id: 'c4', name: 'Cocina', exchanges: 14, hours: 17, rating: '4.7', pct: 36, color: '#8B5CF6' },
      { id: 'c5', name: 'Física Cuántica', exchanges: 8, hours: 11, rating: '4.4', pct: 22, color: '#EF4444' },
    ],
  },
  month: {
    kpis: { exchanges: '432', delta: '+18%', hours: '553 h', rating: '4.7', students: '186' },
    categories: [
      { id: 'c1', name: 'Matemáticas', exchanges: 142, hours: 185, rating: '4.8', pct: 92, color: '#10B981' },
      { id: 'c2', name: 'Programación', exchanges: 128, hours: 164, rating: '4.9', pct: 84, color: '#0084FF' },
      { id: 'c3', name: 'Mecánica CLS', exchanges: 74, hours: 98, rating: '4.5', pct: 52, color: '#F59E0B' },
      { id: 'c4', name: 'Cocina', exchanges: 56, hours: 62, rating: '4.7', pct: 39, color: '#8B5CF6' },
      { id: 'c5', name: 'Física Cuántica', exchanges: 32, hours: 44, rating: '4.3', pct: 24, color: '#EF4444' },
    ],
  },
  partial: {
    kpis: { exchanges: '689', delta: '+24%', hours: '892 h', rating: '4.8', students: '240' },
    categories: [
      { id: 'c1', name: 'Matemáticas', exchanges: 220, hours: 284, rating: '4.8', pct: 95, color: '#10B981' },
      { id: 'c2', name: 'Programación', exchanges: 204, hours: 266, rating: '4.9', pct: 88, color: '#0084FF' },
      { id: 'c3', name: 'Mecánica CLS', exchanges: 118, hours: 152, rating: '4.6', pct: 54, color: '#F59E0B' },
      { id: 'c4', name: 'Cocina', exchanges: 92, hours: 110, rating: '4.7', pct: 42, color: '#8B5CF6' },
      { id: 'c5', name: 'Física Cuántica', exchanges: 55, hours: 80, rating: '4.4', pct: 28, color: '#EF4444' },
    ],
  },
  year: {
    kpis: { exchanges: '1,420', delta: '+31%', hours: '1,840 h', rating: '4.8', students: '412' },
    categories: [
      { id: 'c1', name: 'Matemáticas', exchanges: 460, hours: 590, rating: '4.8', pct: 96, color: '#10B981' },
      { id: 'c2', name: 'Programación', exchanges: 430, hours: 556, rating: '4.9', pct: 90, color: '#0084FF' },
      { id: 'c3', name: 'Mecánica CLS', exchanges: 245, hours: 315, rating: '4.6', pct: 56, color: '#F59E0B' },
      { id: 'c4', name: 'Cocina', exchanges: 175, hours: 224, rating: '4.7', pct: 40, color: '#8B5CF6' },
      { id: 'c5', name: 'Física Cuántica', exchanges: 110, hours: 155, rating: '4.4', pct: 26, color: '#EF4444' },
    ],
  },
};

const USERS_STATS = [
  {
    id: 'u1',
    rank: '01',
    initials: 'JR',
    name: 'Juan Ramirez',
    career: 'ITI · 6to Cuatrimestre',
    hoursShared: 28,
    credits: '8.5 cr',
    rating: '4.8',
    pct: 94,
    active: true,
    tint: '#DBEAFE',
    tintText: '#1D4ED8',
  },
  {
    id: 'u2',
    rank: '02',
    initials: 'RR',
    name: 'Ramiro Ramirez',
    career: 'Mecatrónica · 5to',
    hoursShared: 22,
    credits: '11.0 cr',
    rating: '4.6',
    pct: 76,
    active: true,
    tint: '#D1FAE5',
    tintText: '#047857',
  },
  {
    id: 'u3',
    rank: '03',
    initials: 'VH',
    name: 'Valeria Hernandez',
    career: 'Manufactura · 7mo',
    hoursShared: 19,
    credits: '9.5 cr',
    rating: '4.9',
    pct: 66,
    active: true,
    tint: '#EDE9FE',
    tintText: '#6D28D9',
  },
  {
    id: 'u4',
    rank: '04',
    initials: 'JG',
    name: 'Jason Gomez',
    career: 'ITI · 4to Cuatrimestre',
    hoursShared: 15,
    credits: '6.0 cr',
    rating: '4.4',
    pct: 52,
    active: true,
    tint: '#FEF3C7',
    tintText: '#B45309',
  },
  {
    id: 'u5',
    rank: '05',
    initials: 'CM',
    name: 'Carlos Mendoza',
    career: 'Sistemas Auto · 3ro',
    hoursShared: 7,
    credits: '2.0 cr',
    rating: '4.1',
    pct: 25,
    active: false,
    tint: '#F1F5F9',
    tintText: '#475569',
  },
];

const REQUESTS_BREAKDOWN = [
  { id: 'r1', label: 'Aceptadas y Completadas', count: 312, pct: 68, color: '#10B981' },
  { id: 'r2', label: 'En Espera / Pendientes', count: 68, pct: 15, color: '#F59E0B' },
  { id: 'r3', label: 'Rechazadas (Crédito Devuelto)', count: 46, pct: 10, color: '#EF4444' },
  { id: 'r4', label: 'Canceladas por Solicitante', count: 32, pct: 7, color: '#94A3B8' },
];

export const AdminReportsScreen = ({ onNavigate, onBack }) => {
  const [selectedPeriod, setSelectedPeriod] = useState('month');
  const [selectedModule, setSelectedModule] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyActive, setOnlyActive] = useState(false);

  const periodDataset = PERIOD_DATA[selectedPeriod];
  const query = searchQuery.trim().toLowerCase();

  const filteredCategories = periodDataset.categories.filter((cat) =>
    cat.name.toLowerCase().includes(query)
  );

  const filteredUsers = USERS_STATS.filter((u) => {
    if (onlyActive && !u.active) return false;
    if (!query) return true;
    return (
      u.name.toLowerCase().includes(query) ||
      u.career.toLowerCase().includes(query)
    );
  });

  const filteredRequests = REQUESTS_BREAKDOWN.filter((r) =>
    r.label.toLowerCase().includes(query)
  );

  const totalCatExchanges = filteredCategories.reduce((acc, c) => acc + c.exchanges, 0) || 1;
  const totalRequestsCount = filteredRequests.reduce((acc, r) => acc + r.count, 0);

  const showCategories = selectedModule === 'all' || selectedModule === 'categories';
  const showUsers = selectedModule === 'all' || selectedModule === 'users';
  const showRequests = selectedModule === 'all' || selectedModule === 'requests';

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <View style={styles.mainLayout}>
        {/* Left Sidebar */}
        <AdminSidebar activeScreen="adminReports" onNavigate={onNavigate} />

        {/* Main Content */}
        <ScrollView
          style={styles.contentScroll}
          contentContainerStyle={styles.scrollPadding}
          showsVerticalScrollIndicator={false}
        >
          {/* Clean Top Header */}
          <View style={styles.headerRow}>
            <View style={styles.headerLeft}>
              {onBack ? (
                <Pressable style={styles.backBtn} onPress={onBack}>
                  <Lucide name="chevron-left" size={22} color="#0F172A" />
                </Pressable>
              ) : null}
              <View style={{ flex: 1 }}>
                <Text style={styles.headerTitle}>Reportes</Text>
                <Text style={styles.headerSubtitle}>Analítica · VAICTAM UPQ</Text>
              </View>
            </View>
            <Pressable
              style={({ pressed }) => [styles.headerExportBtn, pressed && styles.pressed]}
              onPress={() => onNavigate && onNavigate('adminGenerateReport')}
            >
              <Text style={styles.headerExportText}>+ Exportar</Text>
            </Pressable>
          </View>

          {/* Period Selector Row */}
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

          {/* Global KPI 2x2 Summary Grid */}
          <View style={styles.kpiSection}>
            <View style={styles.kpiRow}>
              <View style={styles.kpiCard}>
                <Text style={styles.kpiLabel}>Intercambios</Text>
                <Text style={styles.kpiValue}>{periodDataset.kpis.exchanges}</Text>
                <Text style={styles.kpiMetaGreen}>{periodDataset.kpis.delta} vs periodo ant.</Text>
              </View>
              <View style={styles.kpiCard}>
                <Text style={styles.kpiLabel}>Horas Totales</Text>
                <Text style={[styles.kpiValue, { color: '#0F766E' }]}>{periodDataset.kpis.hours}</Text>
                <Text style={styles.kpiMeta}>1 hora = 1 crédito</Text>
              </View>
            </View>

            <View style={styles.kpiRow}>
              <View style={styles.kpiCard}>
                <Text style={styles.kpiLabel}>Calificación</Text>
                <View style={styles.ratingKpiRow}>
                  <Text style={[styles.kpiValue, { color: '#D97706' }]}>{periodDataset.kpis.rating}</Text>
                  <Lucide name="star" size={16} color="#D97706" />
                </View>
                <Text style={styles.kpiMeta}>Promedio general</Text>
              </View>
              <View style={styles.kpiCard}>
                <Text style={styles.kpiLabel}>Alumnos</Text>
                <Text style={[styles.kpiValue, { color: '#0084FF' }]}>{periodDataset.kpis.students}</Text>
                <Text style={styles.kpiMeta}>Participantes UPQ</Text>
              </View>
            </View>
          </View>

          {/* Ordered Module Tabs + Search Filter */}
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

          {/* Section 1: Categorías */}
          {showCategories ? (
            <View style={styles.sectionCard}>
              <View style={styles.sectionHeaderRow}>
                <View>
                  <Text style={styles.sectionTitle}>Rendimiento por Categoría</Text>
                  <Text style={styles.sectionSub}>Distribución de sesiones e impacto por área</Text>
                </View>
                <Text style={styles.sectionCountMeta}>{filteredCategories.length} áreas</Text>
              </View>

              {/* Stacked Proportion Bar */}
              {filteredCategories.length > 0 ? (
                <View style={styles.stackedTrack}>
                  {filteredCategories.map((cat) => (
                    <View
                      key={cat.id}
                      style={[
                        styles.stackedSegment,
                        {
                          flex: cat.exchanges / totalCatExchanges,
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
                          {cat.exchanges} interc. · {cat.hours} h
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

          {/* Section 2: Usuarios */}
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
                      onPress={() => onNavigate && onNavigate('adminUserDetail')}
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

          {/* Section 3: Solicitudes */}
          {showRequests ? (
            <View style={styles.sectionCard}>
              <View style={styles.sectionHeaderRow}>
                <View>
                  <Text style={styles.sectionTitle}>Estado de Solicitudes</Text>
                  <Text style={styles.sectionSub}>Resolución y flujo de créditos</Text>
                </View>
                <Text style={styles.sectionCountMeta}>{totalRequestsCount} total</Text>
              </View>

              {/* Segmented Status Distribution Bar */}
              {filteredRequests.length > 0 ? (
                <View style={styles.stackedTrack}>
                  {filteredRequests.map((req) => (
                    <View
                      key={req.id}
                      style={[
                        styles.stackedSegment,
                        { flex: req.pct, backgroundColor: req.color },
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

          {/* Action Footer */}
          <View style={styles.actionsRow}>
            <Pressable
              style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
              onPress={() => onNavigate && onNavigate('adminGenerateReport')}
            >
              <Text style={styles.primaryBtnText}>Generar Reporte</Text>
            </Pressable>

            <Pressable
              style={({ pressed }) => [styles.secondaryBtn, pressed && styles.pressed]}
              onPress={() => onNavigate && onNavigate('adminReportPreview')}
            >
              <Text style={styles.secondaryBtnText}>Vista Previa PDF</Text>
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
  sidebar: {
    width: 64,
    backgroundColor: '#F8FAFC',
    borderRightWidth: 1,
    borderRightColor: '#E2E8F0',
    paddingVertical: 14,
    alignItems: 'center',
    gap: 14,
  },
  sideItem: {
    alignItems: 'center',
    paddingVertical: 6,
    width: '100%',
  },
  sideItemActive: {
    borderLeftWidth: 3,
    borderLeftColor: '#0084FF',
    backgroundColor: '#EFF6FF',
  },
  sideIcon: {
    fontSize: 17,
    marginBottom: 2,
  },
  sideLabel: {
    fontSize: 8,
    color: '#64748B',
    textAlign: 'center',
  },
  sideLabelActive: {
    color: '#0084FF',
    fontWeight: '700',
  },
  sideItemBottom: {
    marginTop: 'auto',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    paddingTop: 10,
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
  backChevron: {
    fontSize: 26,
    color: '#0F172A',
    fontWeight: '300',
    lineHeight: 26,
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
  searchGlyph: {
    fontSize: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 12,
    color: '#0F172A',
  },
  clearBtn: {
    padding: 4,
  },
  clearBtnText: {
    fontSize: 11,
    color: '#94A3B8',
    fontWeight: '700',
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
