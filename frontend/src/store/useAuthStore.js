import { create } from 'zustand';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api/auth';

const useAuthStore = create((set) => ({
  user: JSON.parse(localStorage.getItem('user')) || null,
  isLoading: false,
  error: null,

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const response = await axios.post(`${API_URL}/login`, { email, password });
      localStorage.setItem('user', JSON.stringify(response.data));
      set({ user: response.data, isLoading: false });
    } catch (error) {
      set({ 
        error: error.response?.data?.message || 'Login failed', 
        isLoading: false 
      });
    }
  },

  signup: async (name, email, password) => {
    set({ isLoading: true, error: null });
    try {
      const response = await axios.post(`${API_URL}/signup`, { name, email, password });
      localStorage.setItem('user', JSON.stringify(response.data));
      set({ user: response.data, isLoading: false });
    } catch (error) {
      set({ 
        error: error.response?.data?.message || 'Signup failed', 
        isLoading: false 
      });
    }
  },

  logout: () => {
    localStorage.removeItem('user');
    set({ user: null });
  },
  
  clearError: () => set({ error: null })
}));

export default useAuthStore;
