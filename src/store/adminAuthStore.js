import { create } from 'zustand';
import axiosInstance from '../services/axiosInstance.js';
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
      set({ user, isAuthenticated: true, isLoading: false });
      return res.data;
    } catch (error) {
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
      set({ user: null, isAuthenticated: false });
    }
  },

  checkAuth: async () => {
    try {
      const res = await axiosInstance.get('/auth/me');
      const user = res.data?.user;
      if (isStaffRole(user?.role)) {
        set({ user, isAuthenticated: true, isLoading: false });
      } else {
        set({ user: null, isAuthenticated: false, isLoading: false });
      }
    } catch (error) {
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },
}));
