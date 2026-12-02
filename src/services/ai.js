import * as SecureStore from 'expo-secure-store';

const KEY = 'nexora_api_key';
export const saveApiKey = (v) => SecureStore.setItemAsync(KEY, v);
export const loadApiKey = () => SecureStore.getItemAsync(KEY);

export function buildMessages({ history, memory, input, imageBase64 }) {
  const facts = memory.length ? '\nKnown facts about the user:\n- ' + memory.map((m) => m.text).join('\n- ') : '';
  const system = { role: 'system', content: "You are NEXORA AI, a helpful assistant. Reply in the user's language." + facts };
  const content = imageBase64
    ? [{ type: 'text', text: input }, { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${imageBase64}` } }]
    : input;
  const past = history.slice(-12).map(({ role, content: c }) => ({ role, content: c }));
  return [system, ...past, { role: 'user', content }];
}

// حالت نمایشی: وقتی کلید API وارد نشده باشد، پاسخ‌های آماده می‌دهد
function demoReply(messages) {
  const last = messages[messages.length - 1].content;
  const isImage = Array.isArray(last);
  const q = (isImage ? last.find((p) => p.type === 'text')?.text || '' : last).toLowerCase();
  const facts = (messages[0].content.split('Known facts about the user:\n')[1] || '').trim();
  let r;
  if (isImage) r = 'تصویر دریافت شد. در حالت واقعی، مدل هوش مصنوعی محتوای عکس را توضیح می‌دهد.';
  else if (/سلام|hi|hello/.test(q)) r = 'سلام! من NEXORA AI هستم. چطور می‌توانم کمکتان کنم؟';
  else if (/برنامه|plan/.test(q)) r = 'پیشنهاد برنامه امروز:\n۱. مهم‌ترین کار را اول انجام بده\n۲. هر ۵۰ دقیقه ۱۰ دقیقه استراحت کن\n۳. شب کارهای فردا را بنویس';
  else if (/react native|ری‌اکت|ریکت/.test(q)) r = 'React Native یک فریم‌ورک متن‌باز Meta برای ساخت اپلیکیشن موبایل با JavaScript و React است.';
  else if (/اسم|نام|حافظه|یادت/.test(q) && facts) r = 'طبق حافظه‌ام:\n' + facts;
  else r = 'این یک پاسخ نمایشی است. برای پاسخ واقعی، کلید API را در تنظیمات وارد کنید.';
  return r + '\n\n(حالت نمایشی)';
}

export async function askAI({ settings, messages, signal }) {
  const key = await loadApiKey();
  if (!key) {
    await new Promise((r) => setTimeout(r, 700));
    return demoReply(messages);
  }
  const headers = { 'Content-Type': 'application/json' };
  if (key !== 'free') headers.Authorization = `Bearer ${key}`;
  const res = await fetch(`${settings.baseUrl}/chat/completions`, {
    method: 'POST',
    signal,
    headers,
    body: JSON.stringify({ model: settings.model, messages }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  return data.choices?.[0]?.message?.content?.trim() || '';
}