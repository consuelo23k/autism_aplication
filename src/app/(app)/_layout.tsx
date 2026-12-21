import { Stack } from 'expo-router';

// Sem abas: durante uma atividade a criança não tem para onde navegar.
export default function AppLayout() {
  return <Stack screenOptions={{ headerShown: false, gestureEnabled: false }} />;
}
