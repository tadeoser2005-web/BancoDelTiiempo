import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Lucide } from '@react-native-vector-icons/lucide';
import { useApp } from '../../components/AppContext.jsx';

export default function AdminLayout() {
  const router = useRouter();
  const app = useApp();
  const isAdmin = Boolean(app?.currentUser?.isAdmin);

  if (!isAdmin) {
    return (
      <SafeAreaView style={styles.guardContainer}>
        <View style={styles.guardCard}>
          <Lucide name="lock" size={32} color="#0084FF" />
          <Text style={styles.guardTitle}>Acceso Restringido</Text>
          <Text style={styles.guardSub}>
            El panel administrativo está reservado exclusivamente para cuentas con rol de Administrador.
          </Text>
          <TouchableOpacity
            style={styles.guardBtn}
            onPress={() => router.replace(app?.currentUser ? '/(tabs)' : '/')}
          >
            <Text style={styles.guardBtnText}>
              {app?.currentUser ? 'Volver al Inicio' : 'Ir a Iniciar Sesión'}
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="usuarios" />
      <Stack.Screen name="usuario-detalle" />
      <Stack.Screen name="servicios" />
      <Stack.Screen name="categorias" />
      <Stack.Screen name="reportes" />
      <Stack.Screen name="transacciones" />
      <Stack.Screen name="generar-reporte" />
      <Stack.Screen name="vista-previa" />
    </Stack>
  );
}

const styles = StyleSheet.create({
  guardContainer: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  guardCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    width: '100%',
    gap: 10,
  },
  guardIcon: {
    fontSize: 36,
  },
  guardTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
  },
  guardSub: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 18,
  },
  guardBtn: {
    backgroundColor: '#0084FF',
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingVertical: 11,
    marginTop: 6,
  },
  guardBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
});
