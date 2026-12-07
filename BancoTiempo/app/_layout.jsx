import React, { useEffect } from 'react';
import { Stack, usePathname, useRouter } from 'expo-router';
import { AppProvider, useApp } from '../components/AppContext.jsx';

function AppNavigator() {
  const { currentUserId } = useApp();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const publicRoute =
      pathname === '/' ||
      pathname === '/login' ||
      pathname === '/register' ||
      pathname === '/splash';
    if (!currentUserId && !publicRoute) {
      router.replace('/login');
    }
  }, [currentUserId, pathname, router]);

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="register" />
      <Stack.Screen name="splash" />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="explorar" />
      <Stack.Screen name="publicar" />
      <Stack.Screen name="detalle-servicio" />
      <Stack.Screen name="solicitudes" />
      <Stack.Screen name="detalle-solicitud" />
      <Stack.Screen name="intercambio-activo" />
      <Stack.Screen name="creditos" />
      <Stack.Screen name="editar-perfil" />
      <Stack.Screen name="calificar" />
      <Stack.Screen name="admin" />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AppProvider>
      <AppNavigator />
    </AppProvider>
  );
}
