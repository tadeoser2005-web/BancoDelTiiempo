import React from 'react';
import { useRouter } from 'expo-router';
import HomeScreen from '../../src/screens/HomeScreen.jsx';
import { getExpoRoute } from '../../src/navigation/routes.js';

export default function HomeTabRoute() {
  const router = useRouter();

  return (
    <HomeScreen
      onNavigate={(screen) => router.push(getExpoRoute(screen))}
    />
  );
}
