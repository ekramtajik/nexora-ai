import { FlatList, Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Screen, GlassCard, H, P } from '../src/components/Glass';
import { useStore } from '../src/store';
import { useTheme, rtl } from '../src/theme';

export default function History() {
  const t = useTheme();
  const chats = useStore((s) => s.chats);
  return (
    <Screen>
      <View style={{ padding: 20, gap: 14, flex: 1 }}>
        <H style={{ fontSize: 22 }}>تاریخچه مکالمات</H>
        <FlatList
          data={chats}
          keyExtractor={(c) => c.id}
          ListEmptyComponent={<P style={{ textAlign: 'center', marginTop: 40 }}>هنوز گفتگویی ندارید</P>}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => { useStore.getState().openChat(item.id); router.replace('/chat'); }}
              onLongPress={() => useStore.getState().deleteChat(item.id)}
            >
              <GlassCard style={{ marginBottom: 10 }}>
                <Text style={[{ color: t.text, fontSize: 15, fontWeight: '700' }, rtl]} numberOfLines={1}>{item.title}</Text>
                <P>{item.messages.length} پیام • {new Date(item.updated).toLocaleDateString('fa-IR')}</P>
              </GlassCard>
            </Pressable>
          )}
        />
        <P style={{ textAlign: 'center' }}>برای حذف، روی گفتگو نگه دارید</P>
      </View>
    </Screen>
  );
}
