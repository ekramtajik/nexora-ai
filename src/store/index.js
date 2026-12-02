import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

// یک store مرکزی (Zustand) که همه داده‌ها را به‌صورت محلی ذخیره می‌کند
export const useStore = create(
  persist(
    (set) => ({
      settings: {
        theme: 'system', accent: 0, haptics: true, notifications: true,
        baseUrl: 'https://api.openai.com/v1', model: 'gpt-4o-mini',
      },
      setSetting: (k, v) => set((s) => ({ settings: { ...s.settings, [k]: v } })),

      chats: [], activeId: null,
      newChat: () => {
        const id = uid();
        set((s) => ({
          chats: [{ id, title: 'گفتگوی جدید', messages: [], updated: Date.now() }, ...s.chats],
          activeId: id,
        }));
        return id;
      },
      openChat: (id) => set({ activeId: id }),
      addMessage: (id, m) =>
        set((s) => ({
          chats: s.chats.map((c) =>
            c.id !== id ? c : {
              ...c,
              title: c.messages.length === 0 && m.role === 'user' ? m.content.slice(0, 30) : c.title,
              messages: [...c.messages, { id: uid(), ...m }],
              updated: Date.now(),
            }),
        })),
      deleteChat: (id) =>
        set((s) => ({ chats: s.chats.filter((c) => c.id !== id), activeId: s.activeId === id ? null : s.activeId })),

      tasks: [],
      addTask: (title) => set((s) => ({ tasks: [{ id: uid(), title, done: false }, ...s.tasks] })),
      toggleTask: (id) => set((s) => ({ tasks: s.tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)) })),
      removeTask: (id) => set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) })),

      notes: [],
      addNote: (text) => set((s) => ({ notes: [{ id: uid(), text, at: Date.now() }, ...s.notes] })),
      removeNote: (id) => set((s) => ({ notes: s.notes.filter((n) => n.id !== id) })),

      memory: [], // حافظه هوشمند محلی: واقعیت‌هایی که دستیار درباره کاربر می‌داند
      addMemory: (text) => set((s) => ({ memory: [{ id: uid(), text }, ...s.memory] })),
      removeMemory: (id) => set((s) => ({ memory: s.memory.filter((m) => m.id !== id) })),

      clearAll: () => set({ chats: [], activeId: null, tasks: [], notes: [], memory: [] }),
    }),
    { name: 'nexora-store', storage: createJSONStorage(() => AsyncStorage) }
  )
);
