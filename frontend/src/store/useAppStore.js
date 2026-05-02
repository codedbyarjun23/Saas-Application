import { create } from 'zustand';
import axios from 'axios';
import useAuthStore from './useAuthStore';

const API_URL = 'http://localhost:5000/api';

const useAppStore = create((set, get) => ({
  subjects: [],
  plans: [],
  isLoading: false,
  error: null,

  // Helper for requests
  authConfig: () => ({
    headers: { Authorization: `Bearer ${useAuthStore.getState().user?.token}` }
  }),

  fetchSubjects: async () => {
    set({ isLoading: true, error: null });
    try {
      const { data } = await axios.get(`${API_URL}/subjects`, get().authConfig());
      set({ subjects: data, isLoading: false });
    } catch (error) {
      set({ error: error.response?.data?.message || 'Failed to fetch subjects', isLoading: false });
    }
  },

  createSubject: async (name) => {
    set({ isLoading: true, error: null });
    try {
      const { data } = await axios.post(`${API_URL}/subjects`, { name }, get().authConfig());
      set({ subjects: [...get().subjects, data], isLoading: false });
    } catch (error) {
      set({ error: error.response?.data?.message || 'Failed to create subject', isLoading: false });
      throw error;
    }
  },

  createTopic: async (subjectId, title, priority, deadline) => {
    set({ isLoading: true, error: null });
    try {
      const { data } = await axios.post(`${API_URL}/topics`, { subjectId, title, priority, deadline }, get().authConfig());
      
      // Update local state
      const subjects = get().subjects.map(sub => {
        if (sub.id === subjectId) {
          return { ...sub, topics: [...(sub.topics || []), data] };
        }
        return sub;
      });
      
      set({ subjects, isLoading: false });
    } catch (error) {
      set({ error: error.response?.data?.message || 'Failed to create task', isLoading: false });
      throw error;
    }
  },

  updateTopicStatus: async (topicId, status) => {
    try {
      const { data } = await axios.patch(`${API_URL}/topics/${topicId}/status`, { status }, get().authConfig());
      
      // Update local state
      const subjects = get().subjects.map(sub => ({
        ...sub,
        topics: (sub.topics || []).map(t => t.id === topicId ? data : t)
      }));
      
      set({ subjects });
    } catch (error) {
      console.error(error);
    }
  },

  fetchPlans: async () => {
    try {
      const { data } = await axios.get(`${API_URL}/ai`, get().authConfig());
      set({ plans: data });
    } catch (error) {
      console.error(error);
    }
  },

  generatePlan: async (subjectNames, examDate, difficulty) => {
    set({ isLoading: true, error: null });
    try {
      const { data } = await axios.post(`${API_URL}/ai`, {
        subjects: subjectNames,
        examDate,
        difficulty
      }, get().authConfig());
      
      set({ plans: [data, ...get().plans], isLoading: false });
    } catch (error) {
      set({ error: error.response?.data?.message || 'Failed to generate plan', isLoading: false });
      throw error;
    }
  },

  clearError: () => set({ error: null })
}));

export default useAppStore;
