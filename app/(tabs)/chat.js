import { memo, useCallback, useRef, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, Pressable, Text, TextInput, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Speech from 'expo-speech';
import { router } from 'expo-router';
import { Screen, GlassCard, FadeIn, GradientButton, H } from '../../src/components/Glass';
import { useStore } from '../../src/store';
import { useTheme, rtl } from '../../src/theme';
import { askAI, buildMessages } from '../../src/services/ai';

const Bubble = memo(function Bubble({ m }) {
  const t = useTheme();
  const mine = m.role === 'user';
  const txt = { fontSize: 15, lineHeight: 24, ...rtl };
  return (
    <FadeIn style={{ alignSelf: mine ? 'flex-end' : 'flex-start', maxWidth: '86%' }}>
      {mine ? (
        <LinearGradient colors={t.accent} style={{ borderRadius: 18, padding: 12 }}>
          <Text style={[txt, { color: '#fff' }]}>{m.content}</Text>
        </LinearGradient>
      ) : (
        <Pressable onLongPress={() => Speech.speak(m.content, { language: 'fa-IR' })}>
          <GlassCard><Text style={[txt, { color: t.text }]}>{m.content}</Text></GlassCard>
        </Pressable>
      )}
    </FadeIn>
  );
});

export default function Chat() {
  const t = useTheme();
  const listRef = useRef(null);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const activeId = useStore((s) => s.activeId);
  const chat = useStore((s) => s.chats.find((c) => c.id === s.activeId));
  const renderItem = useCallback(({ item }) => <Bubble m={item} />, []);

  const send = async () => {
    const input = text.trim();
    if (!input || busy) return;
    setText('');
    const s = useStore.getState();
    const id = activeId && chat ? activeId : s.newChat();
    if (input.startsWith('/remember ')) { // دستور حافظه هوشمند
      s.addMemory(input.slice(10));
      s.addMessage(id, { role: 'assistant', content: 'در حافظه ذخیره شد.' });
      return;
    }
    const history = useStore.getState().chats.find((c) => c.id === id)?.messages || [];
    s.addMessage(id, { role: 'user', content: input });
    setBusy(true);
    try {
      const reply = await askAI({ settings: s.settings, messages: buildMessages({ history, memory: s.memory, input }) });
      s.addMessage(id, { role: 'assistant', content: reply || 'پاسخی دریافت نشد.' });
    } catch (e) {
      const msg = e.message === 'NO_KEY' ? 'ابتدا کلید API را در تنظیمات وارد کنید.' : `خطا: ${e.message}`;
      s.addMessage(id, { role: 'assistant', content: msg });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={{ flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', padding: 20 }}>
          <H style={{ fontSize: 22 }}>گفتگو</H>
          <View style={{ flexDirection: 'row-reverse', gap: 16 }}>
            <Pressable onPress={() => useStore.getState().newChat()}><Text style={{ color: t.accent[0] }}>جدید</Text></Pressable>
            <Pressable onPress={() => router.push('/history')}><Text style={{ color: t.accent[0] }}>تاریخچه</Text></Pressable>
          </View>
        </View>
        <FlatList
          ref={listRef}
          data={chat?.messages || []}
          keyExtractor={(m) => m.id}
          renderItem={renderItem}
          contentContainerStyle={{ padding: 16, gap: 10, paddingBottom: 12 }}
          onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
          initialNumToRender={12}
          windowSize={7}
          removeClippedSubviews
        />
        <View style={{ flexDirection: 'row-reverse', gap: 8, padding: 12, paddingBottom: 96 }}>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder={busy ? 'در حال پاسخ...' : 'پیام خود را بنویسید...'}
            placeholderTextColor={t.sub}
            style={[{ flex: 1, backgroundColor: t.input, color: t.text, borderRadius: 16, paddingHorizontal: 14, height: 48 }, rtl]}
          />
          <GradientButton label="ارسال" onPress={send} disabled={busy} />
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}
