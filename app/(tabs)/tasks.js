import { memo, useCallback, useState } from 'react';
import { Alert, FlatList, Pressable, Text, TextInput, View } from 'react-native';
import { Screen, GlassCard, GradientButton, H } from '../../src/components/Glass';
import { useStore } from '../../src/store';
import { useTheme, rtl } from '../../src/theme';
import { remindIn } from '../../src/services/notify';

const Row = memo(function Row({ item, onPress, onLong, onBell }) {
  const t = useTheme();
  return (
    <Pressable onPress={onPress} onLongPress={onLong}>
      <GlassCard style={{ marginBottom: 10 }}>
        <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 10 }}>
          <Text style={[{ flex: 1, color: item.done ? t.sub : t.text, fontSize: 15, textDecorationLine: item.done ? 'line-through' : 'none' }, rtl]}>
            {item.title ?? item.text}
          </Text>
          {onBell && <Pressable onPress={onBell}><Text style={{ color: t.accent[0] }}>یادآوری</Text></Pressable>}
        </View>
      </GlassCard>
    </Pressable>
  );
});

export default function Tasks() {
  const t = useTheme();
  const [tab, setTab] = useState('tasks');
  const [text, setText] = useState('');
  const tasks = useStore((s) => s.tasks);
  const notes = useStore((s) => s.notes);
  const st = useStore.getState;

  const add = () => {
    const v = text.trim();
    if (!v) return;
    tab === 'tasks' ? st().addTask(v) : st().addNote(v);
    setText('');
  };
  const bell = useCallback(async (title) => {
    const ok = await remindIn(30, title);
    Alert.alert(ok ? 'یادآوری ۳۰ دقیقه بعد تنظیم شد' : 'دسترسی اعلان داده نشد');
  }, []);
  const renderTask = useCallback(({ item }) => (
    <Row item={item} onPress={() => st().toggleTask(item.id)} onLong={() => st().removeTask(item.id)} onBell={() => bell(item.title)} />
  ), [bell, st]);
  const renderNote = useCallback(({ item }) => <Row item={item} onLong={() => st().removeNote(item.id)} />, [st]);

  return (
    <Screen>
      <View style={{ padding: 20, gap: 14, flex: 1 }}>
        <H style={{ fontSize: 22 }}>کارها و یادداشت‌ها</H>
        <View style={{ flexDirection: 'row-reverse', gap: 8 }}>
          {[['tasks', 'وظایف'], ['notes', 'یادداشت‌ها']].map(([id, label]) => (
            <Pressable key={id} onPress={() => setTab(id)} style={{ paddingHorizontal: 16, paddingVertical: 8, borderRadius: 14, backgroundColor: tab === id ? t.accent[0] : t.input }}>
              <Text style={{ color: tab === id ? '#fff' : t.sub }}>{label}</Text>
            </Pressable>
          ))}
        </View>
        <View style={{ flexDirection: 'row-reverse', gap: 8 }}>
          <TextInput
            value={text}
            onChangeText={setText}
            onSubmitEditing={add}
            placeholder={tab === 'tasks' ? 'کار جدید...' : 'یادداشت جدید...'}
            placeholderTextColor={t.sub}
            style={[{ flex: 1, backgroundColor: t.input, color: t.text, borderRadius: 16, paddingHorizontal: 14, height: 48 }, rtl]}
          />
          <GradientButton label="افزودن" onPress={add} />
        </View>
        <FlatList
          data={tab === 'tasks' ? tasks : notes}
          keyExtractor={(i) => i.id}
          renderItem={tab === 'tasks' ? renderTask : renderNote}
          contentContainerStyle={{ paddingBottom: 110 }}
          windowSize={7}
          removeClippedSubviews
        />
      </View>
    </Screen>
  );
}
