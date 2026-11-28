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
  '1er Parcial 2026',
  'Octubre 2026',
  'Últimos 7 días',
  'Anual 2026',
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

  const [period, setPeriod] = useState(initialCfg.period || PERIOD_OPTIONS[0]);
  const [reportType, setReportType] = useState(initialCfg.reportType || REPORT_TYPES[0]);
  const [format, setFormat] = useState(initialCfg.format || FORMAT_OPTIONS[0]);
  const [includeCharts, setIncludeCharts] = useState(
    initialCfg.includeCharts !== undefined ? initialCfg.includeCharts : true
  );
  const [includeAudit, setIncludeAudit] = useState(
    initialCfg.includeAudit !== undefined ? initialCfg.includeAudit : true
  );
  const [isGenerating, setIsGenerating] = useState(false);
  const [generated, setGenerated] = useState(true);
  const [statusNotice, setStatusNotice] = useState('');

  const previewBars = useMemo(() => {
    const categories = app?.categories || [];
    const services = app?.services || [];
    if (categories.length === 0) {
      return [
        { label: 'Mat', pct: 88, color: '#10B981' },
        { label: 'Prog', pct: 82, color: '#0084FF' },
        { label: 'Mec', pct: 54, color: '#F59E0B' },
        { label: 'Coc', pct: 40, color: '#8B5CF6' },
      ];
    }
    const counts = categories.slice(0, 4).map((cat, idx) => {
      const catServices = services.filter((s) => s.category === cat.name);
      const demand = catServices.reduce(
        (sum, s) => sum + (s.solicitudesCount || 1),
        0
      );
      return {
        label: cat.name.slice(0, 4),
        demand,
        color: cat.colorHex || CATEGORY_COLORS[idx % CATEGORY_COLORS.length],
      };
    });
    const maxDemand = Math.max(...counts.map((c) => c.demand), 1);
    return counts.map((c) => ({
      label: c.label,
      pct: Math.max(20, Math.round((c.demand / maxDemand) * 95)),
      color: c.color,
    }));
  }, [app?.categories, app?.services]);

  const recentExchanges = useMemo(() => {
    const txs = app?.transactions || [];
    return txs.slice(0, 4).map((tx) => ({
      id: tx.id,
      title: tx.serviceTitle || tx.name,
      meta: `${tx.status === 'Completado' ? '+' : ''}${tx.credits || 1} cr · ${tx.status}`,
    }));
  }, [app?.transactions]);

  const syncConfig = () => {
    if (app?.setReportConfig) {
      app.setReportConfig({
        period,
        reportType,
        format,
        includeCharts,
        includeAudit,
        folio: initialCfg.folio || 'REP-2026-004',
      });
    }
  };

  const handleGenerate = () => {
    setIsGenerating(true);
    setStatusNotice('');
    syncConfig();
    setTimeout(() => {
      setIsGenerating(false);
      setGenerated(true);
      const msg = `Reporte "${reportType}" (${period}) generado en ${format}.`;
      setStatusNotice(msg);
      if (Platform.OS !== 'web') Alert.alert('Reporte Generado', msg);
    }, 350);
  };

  const handleOpenFullPreview = () => {
    syncConfig();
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
          {/* Header */}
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

          {/* Form Parameters Card */}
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

            {/* Switches */}
            <View style={styles.switchRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.switchLabel}>Incluir gráficas estadísticas</Text>
                <Text style={styles.switchSub}>Barras comparativas por categoría</Text>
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
                <Text style={styles.switchSub}>Preservar historial de servicios inactivos</Text>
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

          {/* Vista previa rápida */}
          {generated ? (
            <View style={styles.previewCard}>
              <View style={styles.previewHeaderRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.previewCardTitle}>Resumen de Vista Previa</Text>
                  <Text style={styles.previewCardSub}>
                    {reportType} · {period}
                  </Text>
                </View>
                <Text style={styles.previewFormatLabel}>{format}</Text>
              </View>

              {includeCharts ? (
                <View style={styles.chartBox}>
                  <Text style={styles.previewSectionHeader}>Demanda por categoría</Text>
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
                <Text style={styles.previewSectionHeader}>Últimos intercambios incluidos</Text>
                {recentExchanges.map((tx, idx) => (
                  <View
                    key={tx.id}
                    style={[styles.txRow, idx < recentExchanges.length - 1 && styles.txDivider]}
                  >
                    <Text style={styles.txTitle} numberOfLines={1}>
                      {tx.title}
                    </Text>
                    <Text style={styles.txMeta}>{tx.meta}</Text>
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
