import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Lucide } from '@react-native-vector-icons/lucide';

const ADMIN_NAV_ITEMS = [
  { id: 'adminDashboard', icon: 'layout-dashboard', label: 'Dashboard' },
  { id: 'adminUsers', icon: 'users', label: 'Gestión\nUsuarios' },
  { id: 'adminServices', icon: 'settings', label: 'GesServ' },
  { id: 'adminCategorias', icon: 'tag', label: 'Categorías' },
  { id: 'adminReports', icon: 'clipboard-list', label: 'Reportes' },
  { id: 'adminTransactions', icon: 'zap', label: 'Transacc.' },
];

export const AdminSidebar = ({ activeScreen, onNavigate }) => {
  return (
    <View style={styles.sidebar}>
      {ADMIN_NAV_ITEMS.map((item) => {
        const isActive = activeScreen === item.id;
        return (
          <Pressable
            key={item.id}
            style={[styles.sideItem, isActive && styles.sideItemActive]}
            onPress={() => onNavigate && onNavigate(item.id)}
          >
            <View style={styles.sideIconWrap}>
              <Lucide
                name={item.icon}
                size={18}
                color={isActive ? '#0084FF' : '#64748B'}
              />
            </View>
            <Text style={[styles.sideLabel, isActive && styles.sideLabelActive]}>
              {item.label}
            </Text>
          </Pressable>
        );
      })}

      {onNavigate ? (
        <Pressable
          style={[styles.sideItem, styles.sideItemBottom]}
          onPress={() => onNavigate('home')}
        >
          <View style={styles.sideIconWrap}>
            <Lucide name="chevron-left" size={18} color="#64748B" />
          </View>
          <Text style={styles.sideLabel}>Volver</Text>
        </Pressable>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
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
  sideIconWrap: {
    marginBottom: 4,
    alignItems: 'center',
    justifyContent: 'center',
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
});

export default AdminSidebar;
