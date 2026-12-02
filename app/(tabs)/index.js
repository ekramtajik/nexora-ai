import { ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Screen, GlassCard, FadeIn, GradientButton, H, P } from '../../src/components/Glass';
import { useStore } from '../../src/store';
import { useTheme } from '../../src/theme';

const greet = () => {
  const h = new Date().getHours();
  return h < 12 ? 'صبح بخیر' : h < 18 ? 'ظهر بخیر' : 'عصر بخیر';
};

export default function Dashboard() {
  const t = useTheme();
  const tasks = useStore((s) => s.tasks);
  const notes = useStore((s) => s.notes);
  const chats = useStore((s) => s.chats);
  const memory = useStore((s) => s.memory);
  const pending = tasks.filter((x) => !x.done);
  const stats = [['وظایف باز', pending.length], ['یادداشت', notes.length], ['گفتگو', chats.length], ['حافظه', memory.length]];
  const tip = pending.length
    ? `${pending.length} کار باز داری؛ «${pending[0].title}» را اول انجام بده.`
    : 'کار بازی نداری. از دستیار بخواه برنامه فردا را بچیند.';

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 120, gap: 16 }}>
        <FadeIn><H>{greet()}</H><P>NEXORA AI آماده کمک به شماست</P></FadeIn>
        <FadeIn delay={80}>
          <View style={{ flexDirection: 'row-reverse', gap: 10 }}>
            {stats.map(([label, v]) => (
              <GlassCard key={label} style={{ flex: 1 }}>
                <Text style={{ color: t.text, fontSize: 24, fontWeight: '700', textAlign: 'center' }}>{v}</Text>
                <P style={{ textAlign: 'center', fontSize: 11 }}>{label}</P>
              </GlassCard>
            ))}
          </View>
        </FadeIn>
        <FadeIn delay={160}>
          <GlassCard><P style={{ color: t.text, fontWeight: '700' }}>پیشنهاد هوشمند</P><P>{tip}</P></GlassCard>
        </FadeIn>
        {chats[0] && (
          <FadeIn delay={240}>
            <GlassCard><P style={{ color: t.text, fontWeight: '700' }}>آخرین گفتگو</P><P numberOfLines={1}>{chats[0].title}</P></GlassCard>
          </FadeIn>
        )}
        <FadeIn delay={320} style={{ gap: 10 }}>
          <GradientButton label="گفتگو با هوش مصنوعی" onPress={() => router.push('/chat')} />
          <GradientButton label="دستیار صوتی" onPress={() => router.push('/voice')} />
        </FadeIn>
      </ScrollView>
    </Screen>
  );
}
