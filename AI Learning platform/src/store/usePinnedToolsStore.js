import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const usePinnedToolsStore = create(
    persist(
        (set, get) => ({
            pinnedTools: [],

            pinTool: (tool) => set((state) => {
                if (state.pinnedTools.some(t => t.path === tool.path)) {
                    return state;
                }
                return {
                    pinnedTools: [...state.pinnedTools, tool]
                };
            }),

            unpinTool: (path) => set((state) => ({
                pinnedTools: state.pinnedTools.filter(t => t.path !== path)
            })),

            isPinned: (path) => {
                const state = get();
                return state.pinnedTools.some(t => t.path === path);
            },

            clearPinnedTools: () => set({ pinnedTools: [] })
        }),
        {
            name: 'pinned-tools-storage',
        }
    )
);
