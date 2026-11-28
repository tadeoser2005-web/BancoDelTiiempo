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
} from 'react-native';
import { Lucide } from '@react-native-vector-icons/lucide';
import AdminSidebar from '../../components/AdminSidebar.jsx';
import { useApp } from '../../components/AppContext.jsx';

function getInitials(name = '') {
  return name
    .replace(/→/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('') || 'TX';
}

export const AdminTransactionsScreen = ({ onNavigate }) => {
  const app = useApp();
  const transactions = app?.transactions || [];

  const [idOrStatusFilter, setIdOrStatusFilter] = useState('');
  const [nameOrServiceFilter, setNameOrServiceFilter] = useState('');
  const [statusTab, setStatusTab] = useState('Todos');

  const idQuery = idOrStatusFilter.trim().toLowerCase();
  const nameQuery = nameOrServiceFilter.trim().toLowerCase();

  const completedCount = transactions.filter((t) => t.status === 'Completado').length;
  const canceledCount = transactions.filter((t) => t.status === 'Cancelado').length;

  const filteredTx = transactions.filter((t) => {
    if (statusTab !== 'Todos' && t.status !== statusTab) return false;
    if (idQuery) {
      const matchesId =
        (t.id || '').toLowerCase().includes(idQuery) ||
        (t.status || '').toLowerCase().includes(idQuery);
      if (!matchesId) return false;
    }
    if (nameQuery) {
      const matchesName =
        (t.name || '').toLowerCase().includes(nameQuery) ||
        (t.email || '').toLowerCase().includes(nameQuery) ||
        (t.serviceTitle || '').toLowerCase().includes(nameQuery);
      if (!matchesName) return false;
    }
    return true;
  });

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <View style={styles.mainLayout}>
        <AdminSidebar activeScreen="adminTransactions" onNavigate={onNavigate} />

        <ScrollView
          style={styles.contentScroll}
          contentContainerStyle={styles.scrollPadding}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.headerRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.headerTitle}>Transacciones</Text>
              <Text style={styles.headerSubtitle}>
                Registros inmutables de intercambios
              </Text>
            </View>
            <View style={styles.immutablePill}>
              <Text style={styles.immutableText}>Solo lectura</Text>
            </View>
          </View>

          <TextInput
            style={styles.input}
            placeholder="Buscar por ID (ej. TX-2026) o estado..."
            placeholderTextColor="#94A3B8"
            value={idOrStatusFilter}
            onChangeText={setIdOrStatusFilter}
          />

          <TextInput
            style={styles.input}
            placeholder="Buscar por nombre, correo o servicio..."
            placeholderTextColor="#94A3B8"
            value={nameOrServiceFilter}
            onChangeText={setNameOrServiceFilter}
          />

          <View style={styles.filterRow}>
            {[
              { key: 'Todos', label: `Todos (${transactions.length})` },
              { key: 'Completado', label: `Completados (${completedCount})` },
              { key: 'Cancelado', label: `Cancelados (${canceledCount})` },
            ].map((tab) => {
              const active = statusTab === tab.key;
              return (
                <Pressable
                  key={tab.key}
                  style={[styles.filterPill, active && styles.filterPillActive]}
                  onPress={() => setStatusTab(tab.key)}
                >
                  <Text
                    style={[
                      styles.filterPillText,
                      active && styles.filterPillTextActive,
                    ]}
                  >
                    {tab.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.txList}>
            {filteredTx.length === 0 ? (
              <View style={styles.emptyCard}>
                <Text style={styles.emptyText}>
                  No se encontraron transacciones con los filtros actuales.
                </Text>
              </View>
            ) : (
              filteredTx.map((tx) => {
                const isDone = tx.status === 'Completado';
                return (
                  <View key={tx.id} style={styles.txCard}>
                    <View
                      style={[
                        styles.avatarCircle,
                        { backgroundColor: isDone ? '#DBEAFE' : '#FEE2E2' },
                      ]}
                    >
                      <Text
                        style={[
                          styles.avatarInitials,
                          { color: isDone ? '#1D4ED8' : '#B91C1C' },
                        ]}
                      >
                        {getInitials(tx.name)}
                      </Text>
                    </View>
                    <View style={styles.txInfo}>
                      <View style={styles.txTopLine}>
                        <Text style={styles.txId}>{tx.id}</Text>
                        <Text style={styles.txCredits}>{tx.credits || 1} cr</Text>
                      </View>
                      <Text style={styles.txName} numberOfLines={1}>
                        {tx.name}
                      </Text>
                      {tx.serviceTitle ? (
                        <Text style={styles.txService} numberOfLines={1}>
                          {tx.serviceTitle}
                        </Text>
                      ) : null}
                      <View style={styles.txDateRow}>
                        <Text style={styles.txEmail} numberOfLines={1}>
                          {tx.email} ·
                        </Text>
                        <Lucide name="calendar" size={10} color="#64748B" />
                        <Text style={styles.txEmail}>{tx.date}</Text>
                      </View>
                    </View>
                    <View
                      style={[
                        styles.statusBadge,
                        isDone ? styles.statusCompleted : styles.statusCanceled,
                      ]}
                    >
                      <Text style={styles.statusBadgeText}>{tx.status}</Text>
                    </View>
                  </View>
                );
              })
            )}
          </View>

          <Pressable
            style={({ pressed }) => [styles.btnGreen, pressed && { opacity: 0.85 }]}
            onPress={() => onNavigate && onNavigate('adminGenerateReport')}
          >
            <Text style={styles.btnGreenText}>Generar reporte</Text>
          </Pressable>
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
    padding: 16,
    gap: 10,
    paddingBottom: 40,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 2,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1E293B',
  },
  headerSubtitle: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  immutablePill: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 10,
  },
  immutableText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#0084FF',
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    height: 40,
    paddingHorizontal: 14,
    fontSize: 12,
    color: '#1E293B',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  filterRow: {
    flexDirection: 'row',
    gap: 6,
  },
  filterPill: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 12,
    backgroundColor: '#E2E8F0',
    alignItems: 'center',
  },
  filterPillActive: {
    backgroundColor: '#0084FF',
  },
  filterPillText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#475569',
  },
  filterPillTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  txList: {
    gap: 10,
    marginTop: 4,
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 18,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  emptyText: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
  },
  txCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 10,
  },
  avatarCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    fontSize: 12,
    fontWeight: '800',
  },
  txInfo: {
    flex: 1,
    gap: 2,
  },
  txTopLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  txId: {
    fontSize: 10,
    fontWeight: '700',
    color: '#0084FF',
  },
  txCredits: {
    fontSize: 10,
    fontWeight: '800',
    color: '#0F172A',
  },
  txName: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1E293B',
  },
  txService: {
    fontSize: 11,
    fontWeight: '600',
    color: '#334155',
  },
  txDateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flexWrap: 'wrap',
  },
  txEmail: {
    fontSize: 10,
    color: '#64748B',
  },
  statusBadge: {
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  statusCompleted: {
    backgroundColor: '#10B981',
  },
  statusCanceled: {
    backgroundColor: '#EF4444',
  },
  statusBadgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '700',
  },
  btnGreen: {
    backgroundColor: '#22C55E',
    borderRadius: 16,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  btnGreenText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
});

export default AdminTransactionsScreen;
