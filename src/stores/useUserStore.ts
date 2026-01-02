import { create } from 'zustand';
import { getUserId as getUserContextId } from '../lib/services/user-context-service';
import { useProjectsStore } from './useProjectsStore';

interface UserStore {
  userId: string | null;
  isInitialized: boolean;
  initializeUser: () => void;
  getUserId: () => string;
  getProjects: () => import('../lib/types/Project').Project[];
}

export const useUserStore = create<UserStore>((set, get) => ({
  userId: null,
  isInitialized: false,

  initializeUser: () => {
    if (!get().isInitialized) {
      const userId = getUserContextId();
      set({ userId, isInitialized: true });
    }
  },

  getUserId: () => {
    const state = get();
    if (!state.isInitialized) {
      state.initializeUser();
      return get().userId || getUserContextId();
    }
    return state.userId || getUserContextId();
  },

  getProjects: () => {
    return useProjectsStore.getState().projects;
  },
}));

