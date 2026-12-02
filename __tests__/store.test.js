jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
import { useStore } from '../src/store';

beforeEach(() => useStore.getState().clearAll());

test('افزودن و تیک‌زدن وظیفه', () => {
  useStore.getState().addTask('Test');
  const t = useStore.getState().tasks[0];
  expect(t.done).toBe(false);
  useStore.getState().toggleTask(t.id);
  expect(useStore.getState().tasks[0].done).toBe(true);
});

test('گفتگو: عنوان از اولین پیام ساخته می‌شود', () => {
  const id = useStore.getState().newChat();
  useStore.getState().addMessage(id, { role: 'user', content: 'سلام دنیا' });
  const c = useStore.getState().chats[0];
  expect(c.messages).toHaveLength(1);
  expect(c.title).toBe('سلام دنیا');
});

test('حافظه هوشمند', () => {
  useStore.getState().addMemory('اسم من علی است');
  expect(useStore.getState().memory).toHaveLength(1);
});
