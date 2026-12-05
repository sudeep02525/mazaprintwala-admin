import { create } from 'zustand';
import axiosInstance, {
  setAdminAuthToken,
  clearAdminAuthState,
} from '../services/axiosInstance.js';
import { isStaffRole } from '../utils/permissions.js';

export const useAdminAuthStore = create((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const res = await axiosInstance.post('/auth/login', { email, password });
      const user = res.data?.user;
      if (!isStaffRole(user?.role)) {
        throw new Error('Access denied: Staff privileges required');
      }
      if (typeof window !== 'undefined') {
        try {
          window.localStorage.setItem('admin_has_session', '1');
        } catch {
          // ignore storage errors
        }
      }
      setAdminAuthToken(res.data?.accessToken);
      set({ user, isAuthenticated: true, isLoading: false });
      return res.data;
    } catch (error) {
      clearAdminAuthState();
      set({ error: error.message, isLoading: false, isAuthenticated: false });
      throw error;
    }
  },

  logout: async () => {
    try {
      await axiosInstance.post('/auth/logout');
    } catch (e) {
      console.error('Logout error', e);
    } finally {
      clearAdminAuthState();
      set({ user: null, isAuthenticated: false });
    }
  },

  checkAuth: async () => {
    // Avoid spurious 401 (/auth/me -> /auth/refresh) noise before first admin login
    if (typeof window !== 'undefined') {
      try {
        const hasSessionHint =
          window.localStorage.getItem('admin_has_session') ||
          window.sessionStorage.getItem('admin_access_token');
        if (!hasSessionHint) {
          set({ user: null, isAuthenticated: false, isLoading: false });
          return;
        }
      } catch {
        // continue with probe if storage is unavailable
      }
    }

    try {
      const res = await axiosInstance.get('/auth/me');
      const user = res.data?.user;
      if (isStaffRole(user?.role)) {
        set({ user, isAuthenticated: true, isLoading: false });
      } else {
        clearAdminAuthState();
        set({ user: null, isAuthenticated: false, isLoading: false });
      }
    } catch (error) {
      clearAdminAuthState();
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },
}));
