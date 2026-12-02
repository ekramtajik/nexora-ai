import { useState } from 'react';
import { ActivityIndicator, Image, ScrollView, Text, TextInput } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Speech from 'expo-speech';
import { Screen, GlassCard, GradientButton, H, P } from '../../src/components/Glass';
import { useStore } from '../../src/store';
import { useTheme, rtl } from '../../src/theme';
import { askAI, buildMessages } from '../../src/services/ai';

export default function Vision() {
  const t = useTheme();
  const [img, setImg] = useState(null);
  const [prompt, setPrompt] = useState('این تصویر را توضیح بده');
  const [out, setOut] = useState('');
  const [busy, setBusy] = useState(false);

  const pick = async () => {
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], base64: true, quality: 0.5 });
    if (!r.canceled) { setImg(r.assets[0]); setOut(''); }
  };
  const analyze = async () => {
    if (!img || busy) return;
    setBusy(true);
    try {
      const messages = buildMessages({ history: [], memory: [], input: prompt, imageBase64: img.base64 });
      setOut(await askAI({ settings: useStore.getState().settings, messages }));
    } catch (e) {
      setOut(e.message === 'NO_KEY' ? 'ابتدا کلید API را در تنظیمات وارد کنید.' : `خطا: ${e.message}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 120, gap: 14 }}>
        <H style={{ fontSize: 22 }}>تحلیل تصویر</H>
        <GradientButton label={img ? 'تغییر تصویر' : 'انتخاب تصویر'} onPress={pick} />
        {img && <Image source={{ uri: img.uri }} style={{ width: '100%', height: 240, borderRadius: 20 }} resizeMode="cover" />}
        <TextInput value={prompt} onChangeText={setPrompt} placeholderTextColor={t.sub}
          style={[{ backgroundColor: t.input, color: t.text, borderRadius: 16, padding: 14 }, rtl]} />
        <GradientButton label="تحلیل کن" onPress={analyze} disabled={!img || busy} />
        {busy && <ActivityIndicator color={t.accent[0]} />}
        {!!out && (
          <GlassCard>
            <Text style={[{ color: t.text, fontSize: 15, lineHeight: 24 }, rtl]}>{out}</Text>
            <P onPress={() => Speech.speak(out, { language: 'fa-IR' })} style={{ color: t.accent[0], marginTop: 8 }}>خواندن با صدا</P>
          </GlassCard>
        )}
      </ScrollView>
    </Screen>
  );
}
