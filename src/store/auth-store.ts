import { create } from 'zustand';
import api from '@/services/api';

export interface UserProfile {
  id: string;
  email: string;
  role: 'OPS' | 'FINANCE';
  name: string;
}

interface AuthState {
  user: UserProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setUser: (user: UserProfile | null) => void;
  checkSession: () => Promise<UserProfile | null>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,

  setUser: (user) => set({ user, isAuthenticated: !!user, isLoading: false }),

  checkSession: async () => {
    set({ isLoading: true });
    try {
      const response: any = await api.get('/auth/me');
      if (response?.success && response?.data?.user) {
        const profile = response.data.user;
        set({ user: profile, isAuthenticated: true, isLoading: false });
        return profile;
      }
      throw new Error('No session active');
    } catch (error) {
      set({ user: null, isAuthenticated: false, isLoading: false });
      return null;
    }
  },

  logout: async () => {
    set({ isLoading: true });
    try {
      await api.post('/auth/logout');
    } catch (error) {
      console.error('Logout request failed:', error);
    } finally {
      // Always clear local state on logout
      set({ user: null, isAuthenticated: false, isLoading: false });
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
      }
    }
  },
}));
