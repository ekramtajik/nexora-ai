import { requireOptionalNativeModule } from 'expo-modules-core';
import { router } from 'expo-router';
import * as Speech from 'expo-speech';
import { useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { GlassCard, GradientButton, H, P, Screen } from '../src/components/Glass';
import { askAI, buildMessages } from '../src/services/ai';
import { useStore } from '../src/store';
import { rtl, useTheme } from '../src/theme';

// ماژول تشخیص گفتار فقط در APK / Development Build وجود دارد.
let SR = null;
if (requireOptionalNativeModule('ExpoSpeechRecognition')) {
  SR = require('expo-speech-recognition');
}
const Module = SR ? SR.ExpoSpeechRecognitionModule : null;
const useSpeechEvent = SR ? SR.useSpeechRecognitionEvent : () => {};

export default function Voice() {
  const t = useTheme();
  const [listening, setListening] = useState(false);
  const [heard, setHeard] = useState('');
  const [answer, setAnswer] = useState('');
  const last = useRef('');

  useSpeechEvent('result', (e) => {
    last.current = e.results?.[0]?.transcript || '';
    setHeard(last.current);
  });
  useSpeechEvent('end', async () => {
    setListening(false);
    const input = last.current.trim();
    if (!input) return;
    try {
      const s = useStore.getState();
      const reply = await askAI({ settings: s.settings, messages: buildMessages({ history: [], memory: s.memory, input }) });
      setAnswer(reply);
      Speech.speak(reply, { language: 'fa-IR' });
    } catch (e) {
      setAnswer(e.message === 'NO_KEY' ? 'ابتدا کلید API را در تنظیمات وارد کنید.' : `خطا: ${e.message}`);
    }
  });

  const start = async () => {
    if (!Module) return;
    const p = await Module.requestPermissionsAsync();
    if (!p.granted) return;
    last.current = ''; setHeard(''); setAnswer('');
    Module.start({ lang: 'fa-IR', interimResults: true });
    setListening(true);
  };

  return (
    <Screen>
      <View style={{ flex: 1, padding: 24, gap: 16, justifyContent: 'center' }}>
        <H style={{ textAlign: 'center' }}>دستیار صوتی</H>
        {!Module ? (
          <GlassCard>
            <Text style={[{ color: t.text, fontSize: 15, lineHeight: 24 }, rtl]}>
              دستیار صوتی در Expo Go پشتیبانی نمی‌شود. برای استفاده از آن، برنامه را به‌صورت APK یا Development Build نصب کنید.
            </Text>
          </GlassCard>
        ) : (
          <>
            <P style={{ textAlign: 'center' }}>{listening ? 'در حال گوش دادن...' : 'دکمه را بزنید و صحبت کنید'}</P>
            {!!heard && <GlassCard><Text style={[{ color: t.text, fontSize: 16 }, rtl]}>{heard}</Text></GlassCard>}
            {!!answer && <GlassCard><Text style={[{ color: t.text, fontSize: 16, lineHeight: 26 }, rtl]}>{answer}</Text></GlassCard>}
            <GradientButton label={listening ? 'توقف' : 'شروع صحبت'} onPress={() => (listening ? Module.stop() : start())} />
          </>
        )}
        <GradientButton label="بستن" onPress={() => { Speech.stop(); if (router.canGoBack()) router.back(); else router.replace('/'); }} />
      </View>
    </Screen>
  );
}