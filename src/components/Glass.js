import { memo, useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { useTheme, rtl } from '../theme';
import { useStore } from '../store';

// پس‌زمینه گرادیانی با دو هاله رنگی
export function Screen({ children }) {
  const t = useTheme();
  return (
    <LinearGradient colors={t.bg} style={st.flex}>
      <View pointerEvents="none" style={[st.orb, { backgroundColor: t.accent[0], top: -80, right: -60 }]} />
      <View pointerEvents="none" style={[st.orb, { backgroundColor: t.accent[1], bottom: 80, left: -90 }]} />
      <SafeAreaView style={st.flex} edges={['top']}>{children}</SafeAreaView>
    </LinearGradient>
  );
}

// کارت شیشه‌ای (Glassmorphism)
export const GlassCard = memo(function GlassCard({ children, style }) {
  const t = useTheme();
  return (
    <View style={[st.card, { borderColor: t.border }, style]}>
      <BlurView intensity={35} tint={t.tint} style={[st.pad, { backgroundColor: t.glass }]}>{children}</BlurView>
    </View>
  );
});

// انیمیشن ورود نرم
export function FadeIn({ children, delay = 0, style }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(v, { toValue: 1, duration: 450, delay, useNativeDriver: true }).start();
  }, [v, delay]);
  const y = v.interpolate({ inputRange: [0, 1], outputRange: [14, 0] });
  return <Animated.View style={[style, { opacity: v, transform: [{ translateY: y }] }]}>{children}</Animated.View>;
}

export function GradientButton({ label, onPress, style, disabled }) {
  const t = useTheme();
  const haptics = useStore((s) => s.settings.haptics);
  const sc = useRef(new Animated.Value(1)).current;
  const to = (v) => Animated.spring(sc, { toValue: v, useNativeDriver: true, speed: 30 }).start();
  return (
    <Animated.View style={[{ transform: [{ scale: sc }], opacity: disabled ? 0.5 : 1 }, style]}>
      <Pressable
        disabled={disabled}
        onPressIn={() => to(0.96)}
        onPressOut={() => to(1)}
        onPress={() => { if (haptics) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); onPress?.(); }}
      >
        <LinearGradient colors={t.accent} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={st.btn}>
          <Text style={st.btnTxt}>{label}</Text>
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
}

export function H({ children, style }) {
  const t = useTheme();
  return <Text style={[{ color: t.text, fontSize: 26, fontWeight: '700' }, rtl, style]}>{children}</Text>;
}
export function P({ children, style, ...rest }) {
  const t = useTheme();
  return <Text {...rest} style={[{ color: t.sub, fontSize: 14, lineHeight: 22 }, rtl, style]}>{children}</Text>;
}

const st = StyleSheet.create({
  flex: { flex: 1 },
  orb: { position: 'absolute', width: 240, height: 240, borderRadius: 120, opacity: 0.35 },
  card: { borderRadius: 22, overflow: 'hidden', borderWidth: 1 },
  pad: { padding: 16 },
  btn: { paddingVertical: 14, paddingHorizontal: 22, borderRadius: 16, alignItems: 'center' },
  btnTxt: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
