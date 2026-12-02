jest.mock('expo-secure-store', () => ({ getItemAsync: jest.fn(async () => 'k'), setItemAsync: jest.fn() }));
import { askAI, buildMessages } from '../src/services/ai';

test('حافظه در دستور سیستم می‌آید', () => {
  const m = buildMessages({ history: [], memory: [{ text: 'Ali' }], input: 'hi' });
  expect(m[0].content).toContain('Ali');
  expect(m[m.length - 1].content).toBe('hi');
});

test('askAI متن پاسخ را برمی‌گرداند', async () => {
  global.fetch = jest.fn(async () => ({ ok: true, json: async () => ({ choices: [{ message: { content: ' hello ' } }] }) }));
  const r = await askAI({ settings: { baseUrl: 'x', model: 'm' }, messages: [] });
  expect(r).toBe('hello');
});
