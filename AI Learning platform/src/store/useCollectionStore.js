import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const store = create(
    persist(
        (set, get) => ({
            collection: [],
            
            addToCollection: (item) => set((state) => ({
                collection: [...state.collection, {
                    ...item,
                    id: Date.now().toString(),
                    createdAt: new Date().toISOString(),
                }]
            })),
            
            removeFromCollection: (id) => set((state) => ({
                collection: state.collection.filter(c => c.id !== id)
            })),
            
            updateCollection: (id, updates) => set((state) => ({
                collection: state.collection.map(c => 
                    c.id === id ? { ...c, ...updates } : c
                )
            })),
            
            clearCollection: () => set({ collection: [] }),
            
            removeGeneratingItems: () => set((state) => ({
                collection: state.collection.filter(c => c.status !== 'generating')
            })),

            removeDuplicateGenerating: () => set((state) => {
                const seen = new Set();
                return {
                    collection: state.collection.filter(item => {
                        if (item.status === 'generating') {
                            if (seen.has(item.topic)) {
                            }
                            seen.add(item.topic);
                        }
                        return true;
                    })
                };
            }),
        }),
        {
            name: 'collection-storage',
            partialize: (state) => ({
                collection: state.collection,
            }),
        }
    )
);

export const useCollectionStore = store;
export default store;
