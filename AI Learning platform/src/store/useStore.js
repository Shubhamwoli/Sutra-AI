import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const API_KEYS = [
    'AIzaSyDXdpCOHZBL4Ewzdx193rKhnwMUnQHPyWs',
    'AIzaSyDmjqkwefgGRVeNxj4os2LdyDRwTz-KMkA'
];

export const useStore = create(
    persist(
        (set, get) => ({
            apiKeys: [...API_KEYS, import.meta.env.VITE_GEMINI_API_KEY].filter(Boolean),
            activeKeyIndex: 0,

            setApiKeys: (keys) => set({ apiKeys: keys, activeKeyIndex: 0 }),

            rotateKey: () => set((state) => ({
                activeKeyIndex: (state.activeKeyIndex + 1) % state.apiKeys.length
            })),

            getActiveKey: () => {
                const state = get();
                return state.apiKeys[state.activeKeyIndex];
            },

            theme: 'light',
            toggleTheme: () => set((state) => ({
                theme: state.theme === 'light' ? 'dark' : 'light'
            })),

            history: [],
            addToHistory: (item) => set((state) => ({
                history: [item, ...state.history].slice(0, 50)
            })),
            clearHistory: () => set({ history: [] }),

            educationLevel: 'General',
            setEducationLevel: (level) => set({ educationLevel: level }),
        }),
        {
            name: 'ai-learning-platform-storage',
            partialize: (state) => ({
                apiKeys: state.apiKeys,
                activeKeyIndex: state.activeKeyIndex,
                theme: state.theme,
                history: state.history,
                educationLevel: state.educationLevel,
            }),
        }
    )
);
