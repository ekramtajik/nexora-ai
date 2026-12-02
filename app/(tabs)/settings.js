import { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, Switch, Text, TextInput, View } from 'react-native';
import { Screen, GlassCard, GradientButton, H, P } from '../../src/components/Glass';
import { useStore } from '../../src/store';
import { useTheme, accents, rtl } from '../../src/theme';
import { loadApiKey, saveApiKey } from '../../src/services/ai';

function Seg({ value, options, onChange }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row-reverse', gap: 8 }}>
      {options.map(([id, label]) => (
        <Pressable key={id} onPress={() => onChange(id)} style={{ paddingHorizontal: 14, paddingVertical: 8, borderRadius: 12, backgroundColor: value === id ? t.accent[0] : t.input }}>
          <Text style={{ color: value === id ? '#fff' : t.sub }}>{label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

export default function Settings() {
  const t = useTheme();
  const settings = useStore((s) => s.settings);
  const memory = useStore((s) => s.memory);
  const set = useStore.getState().setSetting;
  const [key, setKey] = useState('');
  const [fact, setFact] = useState('');
  useEffect(() => { loadApiKey().then((k) => k && setKey(k)); }, []);
  const input = [{ backgroundColor: t.input, color: t.text, borderRadius: 14, padding: 12 }, rtl];

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 120, gap: 14 }}>
        <H style={{ fontSize: 22 }}>تنظیمات</H>
        <GlassCard style={{ gap: 10 }}>
          <P>پوسته</P>
          <Seg value={settings.theme} onChange={(v) => set('theme', v)} options={[['system', 'خودکار'], ['dark', 'تیره'], ['light', 'روشن']]} />
          <P>رنگ اصلی</P>
          <View style={{ flexDirection: 'row-reverse', gap: 10 }}>
            {accents.map((a, i) => (
              <Pressable key={i} onPress={() => set('accent', i)} style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: a[0], borderWidth: 3, borderColor: settings.accent === i ? t.text : 'transparent' }} />
            ))}
          </View>
        </GlassCard>
        <GlassCard style={{ gap: 10 }}>
          <P>اتصال به API هوش مصنوعی (سازگار با OpenAI)</P>
          <TextInput style={input} value={settings.baseUrl} onChangeText={(v) => set('baseUrl', v)} autoCapitalize="none" />
          <TextInput style={input} value={settings.model} onChangeText={(v) => set('model', v)} autoCapitalize="none" />
          <TextInput style={input} value={key} onChangeText={setKey} placeholder="API Key" placeholderTextColor={t.sub} secureTextEntry autoCapitalize="none" />
          <GradientButton label="ذخیره امن کلید" onPress={() => saveApiKey(key).then(() => Alert.alert('ذخیره شد'))} />
        </GlassCard>
        <GlassCard style={{ gap: 12 }}>
          {[['haptics', 'لرزش لمسی'], ['notifications', 'اعلان‌ها']].map(([k, label]) => (
            <View key={k} style={{ flexDirection: 'row-reverse', justifyContent: 'space-between' }}>
              <Text style={[{ color: t.text }, rtl]}>{label}</Text>
              <Switch value={settings[k]} onValueChange={(v) => set(k, v)} />
            </View>
          ))}
        </GlassCard>
        <GlassCard style={{ gap: 10 }}>
          <P>حافظه هوشمند (دستیار این موارد را همیشه به خاطر دارد)</P>
          {memory.map((m) => (
            <Pressable key={m.id} onLongPress={() => useStore.getState().removeMemory(m.id)}>
              <Text style={[{ color: t.text }, rtl]}>• {m.text}</Text>
            </Pressable>
          ))}
          <TextInput style={input} value={fact} onChangeText={setFact} placeholder="مثلاً: اسم من علی است" placeholderTextColor={t.sub}
            onSubmitEditing={() => { if (fact.trim()) { useStore.getState().addMemory(fact.trim()); setFact(''); } }} />
        </GlassCard>
        <GradientButton label="پاک‌کردن همه داده‌ها" onPress={() => Alert.alert('مطمئنید؟', '', [{ text: 'لغو' }, { text: 'پاک کن', style: 'destructive', onPress: () => useStore.getState().clearAll() }])} />
      </ScrollView>
    </Screen>
  );
}
