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

function escapeCsvCell(val) {
  const s = String(val ?? '');
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function escapeHtml(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

export const AdminReportPreviewScreen = ({ onNavigate, onBack }) => {
  const app = useApp();
  const [downloaded, setDownloaded] = useState(false);

  const users = app?.users || [];
  const services = app?.services || [];
  const requests = app?.requests || [];
  const transactions = app?.transactions || [];
  const categories = app?.categories || [];

  const cfg = app?.reportConfig || {
    period: 'Todo el Historial 2026',
    reportType: 'Actividad y Créditos',
    format: 'PDF Ejecutivo',
    includeCharts: true,
    includeAudit: true,
    folio: `REP-2026-${String(transactions.length + requests.length + 1).padStart(3, '0')}`,
  };

  const stats = useMemo(() => {
    const completedTx = transactions.filter((t) => t.status === 'Completado');
    const completedReq = requests.filter((r) => r.status === 'Completada');
    const totalHours =
      completedTx.reduce((sum, t) => sum + (Number(t.credits) || 1), 0) +
      completedReq.reduce((sum, r) => sum + (Number(r.creditsCost) || 1), 0);

    const avgRating =
      services.length > 0
        ? (
            services.reduce((sum, s) => sum + (Number(s.rating) || 4.5), 0) /
            services.length
          ).toFixed(1)
        : '5.0';
    const totalReviews = services.reduce((sum, s) => sum + (s.reviewsCount || 0), 0);
    const satisfactionPct = Math.min(100, Math.round(Number(avgRating) * 20));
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
    const items = categories.map((cat) => {
      const catServices = services.filter(
        (s) =>
          (s.category || '').toLowerCase() === (cat.name || '').toLowerCase() &&
          (cfg.includeAudit || s.status !== 'Inactivo')
      );
      const count = catServices.reduce(
        (sum, s) => sum + (Number(s.solicitudesCount) || 1),
        0
      );
      return {
        id: cat.id,
        name: cat.name,
        count,
        servicesCount: catServices.length,
        color: cat.colorHex || '#0084FF',
      };
    });
    const maxCount = Math.max(...items.map((i) => i.count), 1);
    return items.map((i) => ({
      ...i,
      pct: Math.max(12, Math.round((i.count / maxCount) * 100)),
    }));
  }, [categories, services, cfg.includeAudit]);

  const rankedUsers = useMemo(() => {
    const visible = users.filter((u) => cfg.includeAudit || u.isActive);
    const sorted = [...visible].sort(
      (a, b) => (Number(b.earnedCredits) || 0) - (Number(a.earnedCredits) || 0)
    );
    const maxHours = Math.max(...sorted.map((u) => Number(u.earnedCredits) || 1), 1);
    return sorted.map((u, idx) => ({
      id: u.id,
      rank: idx + 1,
      name: u.name,
      career: u.career || 'UPQ',
      earnedCredits: Number(u.earnedCredits || 0).toFixed(1),
      credits: Number(u.credits || 0).toFixed(1),
      rating: Number(u.rating || 5).toFixed(1),
      isActive: Boolean(u.isActive),
      pct: Math.max(10, Math.round(((Number(u.earnedCredits) || 0) / maxHours) * 100)),
    }));
  }, [users, cfg.includeAudit]);

  const handleDownload = () => {
    const isCsv = (cfg.format || '').toLowerCase().includes('csv');
    const safeFolio = String(cfg.folio || 'REP-2026').replace(/[^a-zA-Z0-9_-]/g, '_');

    if (Platform.OS === 'web') {
      if (isCsv) {
        const lines = [
          ['VAICTAM - Banco de Tiempo UPQ', cfg.reportType, cfg.period, cfg.folio].map(escapeCsvCell).join(','),
          '',
        ];

        if (cfg.reportType === 'Ranking de Alumnos') {
          lines.push(['Posicion', 'Nombre', 'Carrera', 'Horas Ganadas', 'Saldo Actual', 'Calificacion', 'Estado'].join(','));
          rankedUsers.forEach((u) => {
            lines.push(
              [
                u.rank,
                u.name,
                u.career,
                u.earnedCredits,
                u.credits,
                u.rating,
                u.isActive ? 'Activo' : 'Inactivo',
              ]
                .map(escapeCsvCell)
                .join(',')
            );
          });
        } else if (cfg.reportType === 'Categorías y Demanda') {
          lines.push(['Categoria', 'Servicios', 'Solicitudes Acumuladas', 'Participacion %'].join(','));
          categoryBars.forEach((c) => {
            lines.push([c.name, c.servicesCount, c.count, `${c.pct}%`].map(escapeCsvCell).join(','));
          });
        } else {
          lines.push(['Folio', 'Usuario', 'Correo', 'Servicio', 'Creditos', 'Fecha', 'Estado'].join(','));
          transactions.forEach((tx) => {
            lines.push(
              [tx.id, tx.name, tx.email, tx.serviceTitle, tx.credits, tx.date, tx.status]
                .map(escapeCsvCell)
                .join(',')
            );
          });
        }

        const csvContent = '\uFEFF' + lines.join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        downloadBlob(blob, `VAICTAM_${safeFolio}.csv`);
      } else {
        const sectionRows =
          cfg.reportType === 'Ranking de Alumnos'
            ? rankedUsers
                .map(
                  (u) =>
                    `<tr><td>#${u.rank}</td><td>${escapeHtml(u.name)}</td><td>${escapeHtml(u.career)}</td><td>${u.earnedCredits} h</td><td>${u.credits} cr</td><td>${u.rating}</td></tr>`
                )
                .join('')
            : cfg.reportType === 'Categorías y Demanda'
              ? categoryBars
                  .map(
                    (c) =>
                      `<tr><td>${escapeHtml(c.name)}</td><td>${c.servicesCount}</td><td>${c.count}</td><td>${c.pct}%</td></tr>`
                  )
                  .join('')
              : transactions
                  .map(
                    (tx) =>
                      `<tr><td>${escapeHtml(tx.id)}</td><td>${escapeHtml(tx.name)}</td><td>${escapeHtml(tx.serviceTitle)}</td><td>${tx.credits} cr</td><td>${escapeHtml(tx.date)}</td><td>${escapeHtml(tx.status)}</td></tr>`
                  )
                  .join('');

        const headers =
          cfg.reportType === 'Ranking de Alumnos'
            ? '<th>#</th><th>Alumno</th><th>Carrera</th><th>Horas Ganadas</th><th>Saldo</th><th>Calif.</th>'
            : cfg.reportType === 'Categorías y Demanda'
              ? '<th>Categoría</th><th>Servicios</th><th>Solicitudes</th><th>Demanda</th>'
              : '<th>Folio</th><th>Alumno</th><th>Servicio</th><th>Créditos</th><th>Fecha</th><th>Estado</th>';

        const html = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8" />
<title>VAICTAM ${escapeHtml(cfg.folio)}</title>
<style>
  body { font-family: system-ui, -apple-system, sans-serif; padding: 32px; color: #0f172a; }
  .eyebrow { color: #0084ff; font-size: 11px; font-weight: 700; letter-spacing: 0.08em; }
  h1 { margin: 4px 0; font-size: 22px; }
  .meta { color: #64748b; font-size: 13px; margin-bottom: 20px; }
  .kpis { display: flex; gap: 12px; margin-bottom: 24px; }
  .kpi { flex: 1; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 12px; text-align: center; }
  .kpi strong { display: block; font-size: 18px; color: #0084ff; }
  table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 13px; }
  th, td { border-bottom: 1px solid #e2e8f0; padding: 8px 10px; text-align: left; }
  th { background: #f1f5f9; font-weight: 700; }
  .audit { margin-top: 20px; background: #fffbeb; border: 1px solid #fde68a; border-radius: 10px; padding: 12px; font-size: 12px; color: #92400e; }
</style>
</head>
<body>
  <div class="eyebrow">VAICTAM · UNIVERSIDAD POLITÉCNICA DE QUERÉTARO</div>
  <h1>Reporte: ${escapeHtml(cfg.reportType)}</h1>
  <div class="meta">Periodo: ${escapeHtml(cfg.period)} · Folio: ${escapeHtml(cfg.folio)}</div>
  <div class="kpis">
    <div class="kpi"><strong>${stats.sessionsCount}</strong>Registros</div>
    <div class="kpi"><strong>${stats.totalHours} h</strong>Horas Movilizadas</div>
    <div class="kpi"><strong>${stats.satisfactionPct}%</strong>Satisfacción (${stats.avgRating}/5)</div>
  </div>
  <table>
    <thead><tr>${headers}</tr></thead>
    <tbody>${sectionRows}</tbody>
  </table>
  ${
    cfg.includeAudit
      ? `<div class="audit"><strong>Auditoría de Registros Inactivos:</strong> ${stats.inactiveUsersCount} usuario(s) inactivo(s) y ${stats.inactiveServicesCount} servicio(s) inactivo(s) preservados en historial.</div>`
      : ''
  }
</body>
</html>`;
        const blob = new Blob([html], { type: 'text/html;charset=utf-8;' });
        downloadBlob(blob, `VAICTAM_${safeFolio}.html`);
      }
    } else {
      Alert.alert(
        'Descarga',
        `Exportando reporte ${cfg.folio} en formato ${cfg.format}...`
      );
    }
    setDownloaded(true);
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
                Archivo del reporte {cfg.folio} ({cfg.reportType}) descargado en {cfg.format}.
              </Text>
            </View>
          ) : null}

          <View style={styles.reportDoc}>
            <View style={styles.reportDocHeader}>
              <Text style={styles.docEyebrow}>VAICTAM · UNIVERSIDAD POLITÉCNICA DE QUERÉTARO</Text>
              <Text style={styles.docTitle}>Reporte: {cfg.reportType}</Text>
              <Text style={styles.docPeriod}>
                {cfg.period} · Folio {cfg.folio}
              </Text>
            </View>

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

            {cfg.reportType === 'Ranking de Alumnos' ? (
              <View style={styles.docSection}>
                <Text style={styles.sectionHeading}>Ranking de Alumnos por Horas Compartidas</Text>
                <View style={styles.catBars}>
                  {rankedUsers.map((u) => (
                    <View key={u.id} style={styles.catRow}>
                      <View style={styles.catLabelRow}>
                        <Text style={styles.catName} numberOfLines={1}>
                          #{u.rank} {u.name} {!u.isActive ? '(Inactivo)' : ''}
                        </Text>
                        <Text style={styles.catCount}>
                          {u.earnedCredits} h · ★ {u.rating}
                        </Text>
                      </View>
                      {cfg.includeCharts ? (
                        <View style={styles.catBarTrack}>
                          <View
                            style={[
                              styles.catBarFill,
                              {
                                width: `${u.pct}%`,
                                backgroundColor: u.isActive ? '#0084FF' : '#94A3B8',
                              },
                            ]}
                          />
                        </View>
                      ) : null}
                    </View>
                  ))}
                </View>
              </View>
            ) : (
              <>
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
                            <Text style={styles.catCount}>
                              {cat.count} solic. ({cat.servicesCount} serv.)
                            </Text>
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

                {cfg.reportType === 'Actividad y Créditos' ? (
                  <View style={styles.docSection}>
                    <Text style={styles.sectionHeading}>Movimientos Recientes ({transactions.length})</Text>
                    <View style={styles.txPreviewList}>
                      {transactions.slice(0, 5).map((tx) => (
                        <View key={tx.id} style={styles.txPreviewRow}>
                          <View style={{ flex: 1 }}>
                            <Text style={styles.txPreviewTitle} numberOfLines={1}>
                              {tx.serviceTitle}
                            </Text>
                            <Text style={styles.txPreviewSub}>
                              {tx.name} · {tx.date}
                            </Text>
                          </View>
                          <Text style={styles.txPreviewVal}>
                            {tx.credits} cr · {tx.status}
                          </Text>
                        </View>
                      ))}
                    </View>
                  </View>
                ) : null}
              </>
            )}

            {cfg.includeAudit ? (
              <View style={styles.auditBox}>
                <Text style={styles.auditTitle}>Auditoría de Registros Inactivos</Text>
                <Text style={styles.auditSub}>
                  {stats.inactiveUsersCount} usuario(s) inactivo(s) · {stats.inactiveServicesCount} servicio(s) inactivo(s) preservados en historial.
                </Text>
              </View>
            ) : null}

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
  txPreviewList: {
    gap: 8,
  },
  txPreviewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingBottom: 6,
    gap: 8,
  },
  txPreviewTitle: {
    fontSize: 11,
    fontWeight: '600',
    color: '#1E293B',
  },
  txPreviewSub: {
    fontSize: 10,
    color: '#64748B',
  },
  txPreviewVal: {
    fontSize: 10,
    fontWeight: '700',
    color: '#0F172A',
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
