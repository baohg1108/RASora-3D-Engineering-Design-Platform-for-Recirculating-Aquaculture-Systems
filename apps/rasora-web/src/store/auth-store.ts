import { create } from 'zustand';
import Cookies from 'js-cookie';
import { apiClient } from '@/lib/api-client';
import { User } from '@/config/role-config';

interface AuthState {
  user: User | null;
  isLoading: boolean;
  setAuth: (user: User, accessToken: string, refreshToken?: string) => void;
  fetchMe: () => Promise<void>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: true,

  setAuth: (user, accessToken, refreshToken) => {
    Cookies.set('accessToken', accessToken, { sameSite: 'lax' });
    if (refreshToken) {
      Cookies.set('refreshToken', refreshToken, { sameSite: 'lax' });
    }
    set({ user, isLoading: false });
  },

  fetchMe: async () => {
    const token = Cookies.get('accessToken');
    if (!token) {
      set({ user: null, isLoading: false });
      return;
    }

    try {
      set({ isLoading: true });
      const res = await apiClient.get<User>('/auth/me');
      set({ user: res.data, isLoading: false });
    } catch {
      set({ user: null, isLoading: false });
    }
  },

  logout: () => {
    Cookies.remove('accessToken');
    Cookies.remove('refreshToken');
    set({ user: null, isLoading: false });
    if (typeof window !== 'undefined') {
      window.location.href = '/login';
    }
  },
}));
