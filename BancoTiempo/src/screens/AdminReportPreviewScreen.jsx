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
} from 'react-native';
import { Lucide } from '@react-native-vector-icons/lucide';
import AdminSidebar from '../../components/AdminSidebar.jsx';
import { useApp } from '../../components/AppContext.jsx';

export const AdminReportPreviewScreen = ({ onNavigate, onBack }) => {
  const app = useApp();
  const [downloaded, setDownloaded] = useState(false);

  const cfg = app?.reportConfig || {
    period: '1er Parcial 2026',
    reportType: 'Actividad y Créditos',
    format: 'PDF Ejecutivo',
    includeCharts: true,
    includeAudit: true,
    folio: 'REP-2026-004',
  };

  const users = app?.users || [];
  const services = app?.services || [];
  const requests = app?.requests || [];
  const transactions = app?.transactions || [];
  const categories = app?.categories || [];

  const stats = useMemo(() => {
    const completedTx = transactions.filter((t) => t.status === 'Completado');
    const totalHours = completedTx.reduce((sum, t) => sum + (Number(t.credits) || 1), 0);
    const avgRating =
      services.length > 0
        ? (
            services.reduce((sum, s) => sum + (Number(s.rating) || 4.5), 0) /
            services.length
          ).toFixed(1)
        : '4.8';
    const totalReviews = services.reduce((sum, s) => sum + (s.reviewsCount || 0), 0);
    const satisfactionPct = Math.min(99.5, Math.round(Number(avgRating) * 20));
    const inactiveUsersCount = users.filter((u) => !u.isActive).length;
    const inactiveServicesCount = services.filter((s) => s.status === 'Inactivo').length;

    return {
      sessionsCount: transactions.length + requests.length,
      totalHours: totalHours.toFixed(1),
      satisfactionPct,
      avgRating,
      totalReviews,
      inactiveUsersCount,
      inactiveServicesCount,
    };
  }, [transactions, services, requests, users]);

  const categoryBars = useMemo(() => {
    if (categories.length === 0) return [];
    const items = categories.slice(0, 5).map((cat) => {
      const catServices = services.filter((s) => s.category === cat.name);
      const count = catServices.reduce(
        (sum, s) => sum + (s.solicitudesCount || 1),
        0
      );
      return {
        id: cat.id,
        name: cat.name,
        count,
        color: cat.colorHex || '#0084FF',
      };
    });
    const maxCount = Math.max(...items.map((i) => i.count), 1);
    return items.map((i) => ({
      ...i,
      pct: Math.max(15, Math.round((i.count / maxCount) * 100)),
    }));
  }, [categories, services]);

  const handleDownload = () => {
    setDownloaded(true);
    if (Platform.OS !== 'web') {
      Alert.alert(
        'Descarga',
        `Exportando reporte ${cfg.folio} en formato ${cfg.format}...`
      );
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <View style={styles.mainLayout}>
        <AdminSidebar activeScreen="adminReports" onNavigate={onNavigate} />

        <ScrollView
          style={styles.contentScroll}
          contentContainerStyle={styles.scrollContent}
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
              <Text style={styles.headerTitle}>Vista Previa</Text>
              <Text style={styles.headerSub}>Documento · {cfg.format}</Text>
            </View>
          </View>

          {downloaded ? (
            <View style={styles.downloadNotice}>
              <Text style={styles.downloadNoticeText}>
                Reporte {cfg.folio} ({cfg.reportType}) exportado correctamente en {cfg.format}.
              </Text>
            </View>
          ) : null}

          {/* Report Document Card */}
          <View style={styles.reportDoc}>
            <View style={styles.reportDocHeader}>
              <Text style={styles.docEyebrow}>VAICTAM · UNIVERSIDAD POLITÉCNICA DE QUERÉTARO</Text>
              <Text style={styles.docTitle}>Reporte: {cfg.reportType}</Text>
              <Text style={styles.docPeriod}>
                {cfg.period} · Folio {cfg.folio}
              </Text>
            </View>

            {/* KPI Summary */}
            <View style={styles.kpiRow}>
              <View style={styles.kpiBox}>
                <Text style={styles.kpiVal}>{stats.sessionsCount}</Text>
                <Text style={styles.kpiLbl}>Registros</Text>
              </View>
              <View style={styles.kpiBox}>
                <Text style={[styles.kpiVal, { color: '#059669' }]}>{stats.totalHours} h</Text>
                <Text style={styles.kpiLbl}>Créditos mov.</Text>
              </View>
              <View style={styles.kpiBox}>
                <Text style={[styles.kpiVal, { color: '#D97706' }]}>
                  {stats.satisfactionPct}%
                </Text>
                <Text style={styles.kpiLbl}>Satisfacción</Text>
              </View>
            </View>

            {/* Section: Intercambios por categoría */}
            {cfg.includeCharts && categoryBars.length > 0 ? (
              <View style={styles.docSection}>
                <Text style={styles.sectionHeading}>Demanda por Categoría</Text>
                <View style={styles.catBars}>
                  {categoryBars.map((cat) => (
                    <View key={cat.id} style={styles.catRow}>
                      <View style={styles.catLabelRow}>
                        <Text style={styles.catName} numberOfLines={1}>
                          {cat.name}
                        </Text>
                        <Text style={styles.catCount}>{cat.count} solic.</Text>
                      </View>
                      <View style={styles.catBarTrack}>
                        <View
                          style={[
                            styles.catBarFill,
                            { width: `${cat.pct}%`, backgroundColor: cat.color },
                          ]}
                        />
                      </View>
                    </View>
                  ))}
                </View>
              </View>
            ) : null}

            {/* Audit Section (R13) */}
            {cfg.includeAudit ? (
              <View style={styles.auditBox}>
                <Text style={styles.auditTitle}>Auditoría de Registros Inactivos</Text>
                <Text style={styles.auditSub}>
                  {stats.inactiveUsersCount} usuario(s) inactivo(s) · {stats.inactiveServicesCount} servicio(s) inactivo(s) preservados en historial.
                </Text>
              </View>
            ) : null}

            {/* Section: Resumen de Calificaciones */}
            <View style={styles.ratingSummaryRow}>
              <View style={styles.starsRow}>
                <Lucide name="star" size={15} color="#D97706" />
                <Text style={styles.starsVal}>{stats.avgRating} / 5.0</Text>
              </View>
              <Text style={styles.ratingNote}>
                Basado en {stats.totalReviews} evaluaciones registradas
              </Text>
            </View>
          </View>

          {/* Actions */}
          <View style={styles.actionsStack}>
            <Pressable
              style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
              onPress={handleDownload}
            >
              <Text style={styles.primaryBtnText}>
                Descargar Reporte ({cfg.format})
              </Text>
            </Pressable>

            {onNavigate ? (
              <Pressable
                style={({ pressed }) => [styles.secondaryBtn, pressed && styles.pressed]}
                onPress={() => onNavigate('adminReports')}
              >
                <Text style={styles.secondaryBtnText}>Volver a Reportes</Text>
              </Pressable>
            ) : null}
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
  scrollContent: {
    padding: 14,
    paddingBottom: 32,
    gap: 12,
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
  headerSub: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 1,
  },
  downloadNotice: {
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    borderRadius: 12,
    padding: 10,
  },
  downloadNoticeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#065F46',
  },
  reportDoc: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 14,
  },
  reportDocHeader: {
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingBottom: 12,
    gap: 3,
  },
  docEyebrow: {
    fontSize: 9,
    fontWeight: '700',
    color: '#0084FF',
    letterSpacing: 0.4,
  },
  docTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0F172A',
  },
  docPeriod: {
    fontSize: 11,
    color: '#64748B',
  },
  kpiRow: {
    flexDirection: 'row',
    gap: 8,
  },
  kpiBox: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 6,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  kpiVal: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0084FF',
  },
  kpiLbl: {
    fontSize: 10,
    color: '#64748B',
    marginTop: 2,
    fontWeight: '600',
  },
  docSection: {
    gap: 10,
  },
  sectionHeading: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0F172A',
  },
  catBars: {
    gap: 10,
  },
  catRow: {
    gap: 4,
  },
  catLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  catName: {
    fontSize: 11,
    color: '#334155',
    fontWeight: '600',
    flex: 1,
  },
  catCount: {
    fontSize: 11,
    color: '#0F172A',
    fontWeight: '700',
  },
  catBarTrack: {
    height: 7,
    backgroundColor: '#F1F5F9',
    borderRadius: 4,
    overflow: 'hidden',
  },
  catBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  auditBox: {
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#FDE68A',
    borderRadius: 12,
    padding: 10,
    gap: 3,
  },
  auditTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#92400E',
  },
  auditSub: {
    fontSize: 10,
    color: '#B45309',
    lineHeight: 14,
  },
  ratingSummaryRow: {
    backgroundColor: '#F8FAFC',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    gap: 3,
  },
  starsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  starsVal: {
    fontSize: 16,
    fontWeight: '800',
    color: '#D97706',
  },
  ratingNote: {
    fontSize: 10,
    color: '#64748B',
    textAlign: 'center',
  },
  actionsStack: {
    gap: 8,
  },
  primaryBtn: {
    backgroundColor: '#0084FF',
    borderRadius: 14,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  secondaryBtn: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    height: 42,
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

export default AdminReportPreviewScreen;
