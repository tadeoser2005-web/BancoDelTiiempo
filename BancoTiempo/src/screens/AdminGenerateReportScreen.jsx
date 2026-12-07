import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  SafeAreaView,
  StatusBar,
  ScrollView,
  Alert,
  Platform,
  Switch,
  ActivityIndicator,
} from 'react-native';
import { Lucide } from '@react-native-vector-icons/lucide';
import AdminSidebar from '../../components/AdminSidebar.jsx';
import { useApp } from '../../components/AppContext.jsx';

const PERIOD_OPTIONS = [
  'Todo el Historial 2026',
  'Anual 2026',
  'Últimos 30 Días',
  'Últimos 7 Días',
];

const REPORT_TYPES = [
  'Actividad y Créditos',
  'Categorías y Demanda',
  'Ranking de Alumnos',
];

const FORMAT_OPTIONS = [
  'PDF Ejecutivo',
  'Hoja de Cálculo (CSV)',
];

const CATEGORY_COLORS = ['#10B981', '#0084FF', '#F59E0B', '#8B5CF6', '#EF4444'];

export const AdminGenerateReportScreen = ({ onNavigate, onBack }) => {
  const app = useApp();
  const initialCfg = app?.reportConfig || {};
  const users = app?.users || [];
  const categories = app?.categories || [];
  const services = app?.services || [];
  const requests = app?.requests || [];
  const transactions = app?.transactions || [];

  const [period, setPeriod] = useState(
    PERIOD_OPTIONS.includes(initialCfg.period) ? initialCfg.period : PERIOD_OPTIONS[0]
  );
  const [reportType, setReportType] = useState(
    REPORT_TYPES.includes(initialCfg.reportType) ? initialCfg.reportType : REPORT_TYPES[0]
  );
  const [format, setFormat] = useState(
    FORMAT_OPTIONS.includes(initialCfg.format) ? initialCfg.format : FORMAT_OPTIONS[0]
  );
  const [includeCharts, setIncludeCharts] = useState(
    initialCfg.includeCharts !== undefined ? initialCfg.includeCharts : true
  );
  const [includeAudit, setIncludeAudit] = useState(
    initialCfg.includeAudit !== undefined ? initialCfg.includeAudit : true
  );
  const [folio, setFolio] = useState(
    initialCfg.folio ||
      `REP-2026-${String(transactions.length + requests.length + 1).padStart(3, '0')}`
  );
  const [isGenerating, setIsGenerating] = useState(false);
  const [generated, setGenerated] = useState(true);
  const [statusNotice, setStatusNotice] = useState('');

  const previewBars = useMemo(() => {
    if (reportType === 'Ranking de Alumnos') {
      const sortedUsers = [...users]
        .filter((u) => includeAudit || u.isActive)
        .sort((a, b) => (Number(b.earnedCredits) || 0) - (Number(a.earnedCredits) || 0))
        .slice(0, 4);
      const maxVal = Math.max(...sortedUsers.map((u) => Number(u.earnedCredits) || 1), 1);
      return sortedUsers.map((u, idx) => ({
        label: (u.name || 'UPQ').split(' ')[0].slice(0, 6),
        pct: Math.max(20, Math.round(((Number(u.earnedCredits) || 0) / maxVal) * 95)),
        color: CATEGORY_COLORS[idx % CATEGORY_COLORS.length],
      }));
    }

    if (categories.length === 0) return [];
    const counts = categories.slice(0, 5).map((cat, idx) => {
      const catServices = services.filter(
        (s) =>
          (s.category || '').toLowerCase() === (cat.name || '').toLowerCase() &&
          (includeAudit || s.status !== 'Inactivo')
      );
      const demand = catServices.reduce(
        (sum, s) => sum + (Number(s.solicitudesCount) || 1),
        0
      );
      return {
        label: (cat.name || '').slice(0, 4),
        demand,
        color: cat.colorHex || CATEGORY_COLORS[idx % CATEGORY_COLORS.length],
      };
    });
    const maxDemand = Math.max(...counts.map((c) => c.demand), 1);
    return counts.map((c) => ({
      label: c.label,
      pct: Math.max(18, Math.round((c.demand / maxDemand) * 95)),
      color: c.color,
    }));
  }, [reportType, users, categories, services, includeAudit]);

  const previewRows = useMemo(() => {
    if (reportType === 'Ranking de Alumnos') {
      return [...users]
        .filter((u) => includeAudit || u.isActive)
        .sort((a, b) => (Number(b.earnedCredits) || 0) - (Number(a.earnedCredits) || 0))
        .slice(0, 4)
        .map((u) => ({
          id: u.id,
          title: u.name,
          meta: `${Number(u.earnedCredits || 0).toFixed(1)} h · ★ ${Number(u.rating || 5).toFixed(1)}`,
        }));
    }

    if (reportType === 'Categorías y Demanda') {
      return categories
        .filter((c) => includeAudit || c.isActive)
        .slice(0, 4)
        .map((c) => {
          const count = services.filter(
            (s) => (s.category || '').toLowerCase() === (c.name || '').toLowerCase()
          ).length;
          return {
            id: c.id,
            title: c.name,
            meta: `${count} serv. · ${c.isActive ? 'Activa' : 'Inactiva'}`,
          };
        });
    }

    return transactions.slice(0, 4).map((tx) => ({
      id: tx.id,
      title: tx.serviceTitle || tx.name,
      meta: `${tx.status === 'Completado' ? '+' : ''}${tx.credits || 1} cr · ${tx.status}`,
    }));
  }, [reportType, users, categories, services, transactions, includeAudit]);

  const syncConfig = (nextFolio = folio) => {
    if (app?.setReportConfig) {
      app.setReportConfig({
        period,
        reportType,
        format,
        includeCharts,
        includeAudit,
        folio: nextFolio,
      });
    }
  };

  const handleGenerate = () => {
    const nextFolio = `REP-2026-${String(
      transactions.length + requests.length + Math.floor((Date.now() / 1000) % 90) + 10
    ).padStart(3, '0')}`;
    setIsGenerating(true);
    setStatusNotice('');
    setFolio(nextFolio);
    syncConfig(nextFolio);
    setTimeout(() => {
      setIsGenerating(false);
      setGenerated(true);
      const msg = `Reporte ${nextFolio} "${reportType}" (${period}) listo en ${format}.`;
      setStatusNotice(msg);
      if (Platform.OS !== 'web') Alert.alert('Reporte Generado', msg);
    }, 300);
  };

  const handleOpenFullPreview = () => {
    syncConfig(folio);
    if (onNavigate) onNavigate('adminReportPreview');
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
            {onBack ? (
              <Pressable style={styles.backBtn} onPress={onBack}>
                <Lucide name="chevron-left" size={22} color="#0F172A" />
              </Pressable>
            ) : null}
            <View style={{ flex: 1 }}>
              <Text style={styles.headerTitle}>Generar Reporte</Text>
              <Text style={styles.headerSubtitle}>Configura periodo, alcance y formato</Text>
            </View>
          </View>

          {statusNotice ? (
            <View style={styles.successBanner}>
              <Text style={styles.successBannerText}>{statusNotice}</Text>
            </View>
          ) : null}

          <View style={styles.paramsCard}>
            <View style={styles.paramGroup}>
              <Text style={styles.paramLabel}>Periodo del reporte</Text>
              <View style={styles.chipsWrap}>
                {PERIOD_OPTIONS.map((opt) => {
                  const active = period === opt;
                  return (
                    <Pressable
                      key={opt}
                      style={[styles.optionChip, active && styles.optionChipActive]}
                      onPress={() => setPeriod(opt)}
                    >
                      <Text style={[styles.optionChipText, active && styles.optionChipTextActive]}>
                        {opt}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.paramGroup}>
              <Text style={styles.paramLabel}>Tipo de reporte</Text>
              <View style={styles.chipsWrap}>
                {REPORT_TYPES.map((opt) => {
                  const active = reportType === opt;
                  return (
                    <Pressable
                      key={opt}
                      style={[styles.optionChip, active && styles.optionChipActive]}
                      onPress={() => setReportType(opt)}
                    >
                      <Text style={[styles.optionChipText, active && styles.optionChipTextActive]}>
                        {opt}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.paramGroup}>
              <Text style={styles.paramLabel}>Formato de salida</Text>
              <View style={styles.formatRow}>
                {FORMAT_OPTIONS.map((opt) => {
                  const active = format === opt;
                  return (
                    <Pressable
                      key={opt}
                      style={[styles.formatBtn, active && styles.formatBtnActive]}
                      onPress={() => setFormat(opt)}
                    >
                      <Text style={[styles.formatBtnText, active && styles.formatBtnTextActive]}>
                        {opt}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.switchRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.switchLabel}>Incluir gráficas estadísticas</Text>
                <Text style={styles.switchSub}>Barras comparativas según tipo de reporte</Text>
              </View>
              <Switch
                value={includeCharts}
                onValueChange={setIncludeCharts}
                trackColor={{ false: '#CBD5E1', true: '#10B981' }}
                thumbColor="#FFFFFF"
              />
            </View>

            <View style={styles.switchRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.switchLabel}>Auditoría de registros inactivos</Text>
                <Text style={styles.switchSub}>Preservar historial de usuarios y servicios inactivos</Text>
              </View>
              <Switch
                value={includeAudit}
                onValueChange={setIncludeAudit}
                trackColor={{ false: '#CBD5E1', true: '#10B981' }}
                thumbColor="#FFFFFF"
              />
            </View>

            <Pressable
              style={({ pressed }) => [styles.btnPrimary, pressed && styles.btnPressed]}
              onPress={handleGenerate}
              disabled={isGenerating}
            >
              {isGenerating ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <Text style={styles.btnPrimaryText}>Generar Reporte</Text>
              )}
            </Pressable>
          </View>

          {generated ? (
            <View style={styles.previewCard}>
              <View style={styles.previewHeaderRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.previewCardTitle}>Resumen de Vista Previa · {folio}</Text>
                  <Text style={styles.previewCardSub}>
                    {reportType} · {period}
                  </Text>
                </View>
                <Text style={styles.previewFormatLabel}>{format}</Text>
              </View>

              {includeCharts && previewBars.length > 0 ? (
                <View style={styles.chartBox}>
                  <Text style={styles.previewSectionHeader}>
                    {reportType === 'Ranking de Alumnos'
                      ? 'Horas ganadas por alumno'
                      : 'Demanda por categoría'}
                  </Text>
                  <View style={styles.miniBarChart}>
                    {previewBars.map((b) => (
                      <View key={b.label} style={styles.barCol}>
                        <View style={styles.barTrack}>
                          <View
                            style={[
                              styles.barFill,
                              { height: `${b.pct}%`, backgroundColor: b.color },
                            ]}
                          />
                        </View>
                        <Text style={styles.barLbl}>{b.label}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              ) : null}

              <View style={styles.txBox}>
                <Text style={styles.previewSectionHeader}>
                  {reportType === 'Ranking de Alumnos'
                    ? 'Top alumnos incluidos'
                    : reportType === 'Categorías y Demanda'
                      ? 'Categorías incluidas'
                      : 'Últimos intercambios incluidos'}
                </Text>
                {previewRows.map((row, idx) => (
                  <View
                    key={row.id}
                    style={[styles.txRow, idx < previewRows.length - 1 && styles.txDivider]}
                  >
                    <Text style={styles.txTitle} numberOfLines={1}>
                      {row.title}
                    </Text>
                    <Text style={styles.txMeta}>{row.meta}</Text>
                  </View>
                ))}
              </View>

              <Pressable
                style={({ pressed }) => [styles.previewActionBtn, pressed && styles.btnPressed]}
                onPress={handleOpenFullPreview}
              >
                <Text style={styles.previewActionText}>Abrir Vista Previa Completa →</Text>
              </Pressable>
            </View>
          ) : null}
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
    paddingBottom: 36,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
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
  successBanner: {
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    borderRadius: 12,
    padding: 10,
  },
  successBannerText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#065F46',
  },
  paramsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 12,
  },
  paramGroup: {
    gap: 6,
  },
  paramLabel: {
    fontSize: 11,
    color: '#334155',
    fontWeight: '700',
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  optionChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  optionChipActive: {
    backgroundColor: '#0F172A',
    borderColor: '#0F172A',
  },
  optionChipText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#475569',
  },
  optionChipTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  formatRow: {
    flexDirection: 'row',
    gap: 6,
  },
  formatBtn: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderRadius: 10,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
  },
  formatBtnActive: {
    backgroundColor: '#EFF6FF',
    borderColor: '#0084FF',
  },
  formatBtnText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#475569',
    textAlign: 'center',
  },
  formatBtnTextActive: {
    color: '#0084FF',
    fontWeight: '700',
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F5F9',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  switchLabel: {
    fontSize: 11,
    color: '#1E293B',
    fontWeight: '600',
  },
  switchSub: {
    fontSize: 9,
    color: '#64748B',
    marginTop: 1,
  },
  btnPrimary: {
    backgroundColor: '#10B981',
    borderRadius: 14,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  btnPrimaryText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  previewCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 16,
    padding: 14,
    gap: 12,
  },
  previewHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  previewCardTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0F172A',
  },
  previewCardSub: {
    fontSize: 10,
    color: '#64748B',
    marginTop: 1,
  },
  previewFormatLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#0084FF',
  },
  chartBox: {
    gap: 8,
  },
  previewSectionHeader: {
    fontSize: 11,
    fontWeight: '700',
    color: '#334155',
  },
  miniBarChart: {
    height: 82,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    paddingVertical: 10,
    paddingHorizontal: 10,
  },
  barCol: {
    alignItems: 'center',
    gap: 4,
    flex: 1,
  },
  barTrack: {
    width: 14,
    height: 46,
    backgroundColor: '#E2E8F0',
    borderRadius: 4,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    borderRadius: 4,
  },
  barLbl: {
    fontSize: 9,
    fontWeight: '600',
    color: '#64748B',
  },
  txBox: {
    gap: 4,
  },
  txRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
    gap: 8,
  },
  txDivider: {
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  txTitle: {
    fontSize: 11,
    fontWeight: '600',
    color: '#1E293B',
    flex: 1,
  },
  txMeta: {
    fontSize: 10,
    color: '#64748B',
    fontWeight: '600',
  },
  previewActionBtn: {
    backgroundColor: '#0084FF',
    borderRadius: 12,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewActionText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  btnPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
});

export default AdminGenerateReportScreen;
