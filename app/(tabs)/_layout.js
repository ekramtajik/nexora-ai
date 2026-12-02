import { Tabs } from 'expo-router';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet } from 'react-native';
import { useTheme } from '../../src/theme';

const TABS = [
  ['index', 'داشبورد', 'grid'],
  ['chat', 'گفتگو', 'chatbubbles'],
  ['tasks', 'کارها', 'checkmark-done'],
  ['vision', 'تصویر', 'scan'],
  ['settings', 'تنظیمات', 'settings'],
];

export default function TabsLayout() {
  const t = useTheme();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: t.accent[0],
        tabBarInactiveTintColor: t.sub,
        tabBarStyle: { position: 'absolute', borderTopWidth: 0, backgroundColor: 'transparent' },
        tabBarBackground: () => <BlurView intensity={60} tint={t.tint} style={StyleSheet.absoluteFill} />,
      }}
    >
      {TABS.map(([name, title, icon]) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{ title, tabBarIcon: ({ color, size }) => <Ionicons name={icon} size={size} color={color} /> }}
        />
      ))}
    </Tabs>
  );
}
