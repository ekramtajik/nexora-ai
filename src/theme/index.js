import { useColorScheme } from 'react-native';
import { useStore } from '../store';

export const palettes = {
  dark: {
    bg: ['#070B1A', '#14103A', '#0B1B3A'], text: '#F4F6FF', sub: '#9BA6CC',
    glass: 'rgba(255,255,255,0.07)', border: 'rgba(255,255,255,0.14)',
    input: 'rgba(255,255,255,0.08)', tint: 'dark',
  },
  light: {
    bg: ['#EAF2FF', '#F3EBFF', '#E6F7FF'], text: '#10162F', sub: '#5A6488',
    glass: 'rgba(255,255,255,0.6)', border: 'rgba(255,255,255,0.9)',
    input: 'rgba(16,22,47,0.06)', tint: 'light',
  },
};
// گرادیان‌های آبی و بنفش
export const accents = [['#2563EB', '#7C3AED'], ['#06B6D4', '#6366F1'], ['#3B82F6', '#A855F7']];
export const rtl = { textAlign: 'right', writingDirection: 'rtl' };

export function useTheme() {
  const pref = useStore((s) => s.settings.theme);
  const idx = useStore((s) => s.settings.accent);
  const sys = useColorScheme();
  const mode = pref === 'system' ? (sys === 'light' ? 'light' : 'dark') : pref;
  return { ...palettes[mode], mode, accent: accents[idx] || accents[0] };
}
