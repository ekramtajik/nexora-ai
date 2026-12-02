import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import '../src/services/notify';
import { useTheme } from '../src/theme';

export const unstable_settings = { anchor: '(tabs)' };

export default function RootLayout() {
  const t = useTheme();
  return (
    <>
      <StatusBar style={t.mode === 'dark' ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="voice" options={{ presentation: 'modal' }} />
        <Stack.Screen name="history" />
      </Stack>
    </>
  );
}