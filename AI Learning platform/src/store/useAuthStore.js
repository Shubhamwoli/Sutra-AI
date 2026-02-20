import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      
      login: (userData) => set({ 
        user: { 
          ...userData, 
          bio: userData.bio || 'AI Learning Enthusiast',
          joinedDate: userData.joinedDate || new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
        }, 
        isAuthenticated: true 
      }),
      
      logout: () => set({ user: null, isAuthenticated: false }),
      
      updateProfile: (updates) => set((state) => ({
        user: { ...state.user, ...updates }
      })),
      
      signup: (userData) => set({ user: userData, isAuthenticated: true }),
    }),
    {
      name: 'readvad-auth-storage',
    }
  )
);

export default useAuthStore;
