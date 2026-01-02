import { create } from 'zustand';
import type { Project } from '../lib/types/Project';
import { listProjects, createProject, saveProject, deleteProject as deleteProjectService } from '../lib/services/project-storage-service';
import { getNextDefaultProjectName } from '../lib/services/project-utils';
import { useUserStore } from './useUserStore';

interface ProjectsStore {
  projects: Project[];
  currentProjectId: string | null;
  isLoading: boolean;
  loadProjects: () => void;
  createNewProject: () => Project;
  updateProject: (project: Project) => void;
  deleteProject: (id: string) => void;
  setCurrentProjectId: (id: string | null) => void;
  getCurrentProject: () => Project | null;
}

export const useProjectsStore = create<ProjectsStore>((set, get) => ({
  projects: [],
  currentProjectId: null,
  isLoading: false,

  loadProjects: () => {
    set({ isLoading: true });
    try {
      const userId = useUserStore.getState().getUserId();
      const userProjects = listProjects(userId);
      set({ projects: userProjects, isLoading: false });
    } catch (error) {
      console.error('Failed to load projects:', error);
      set({ projects: [], isLoading: false });
    }
  },

  createNewProject: () => {
    try {
      const userId = useUserStore.getState().getUserId();
      const projectName = getNextDefaultProjectName();
      const project = createProject(projectName, userId);
      
      set((state) => ({
        projects: [project, ...state.projects],
      }));
      
      return project;
    } catch (error) {
      console.error('Failed to create new project:', error);
      throw error;
    }
  },

  updateProject: (project: Project) => {
    try {
      saveProject(project);
      
      set((state) => ({
        projects: state.projects.map((p) => (p.id === project.id ? project : p)).sort((a, b) => {
          const aTime = a.metadata?.updatedAt || a.metadata?.createdAt || 0;
          const bTime = b.metadata?.updatedAt || b.metadata?.createdAt || 0;
          return bTime - aTime;
        }),
      }));
    } catch (error) {
      console.error('Failed to update project:', error);
      throw error;
    }
  },

  deleteProject: (id: string) => {
    try {
      deleteProjectService(id);
      
      set((state) => ({
        projects: state.projects.filter((p) => p.id !== id),
        currentProjectId: state.currentProjectId === id ? null : state.currentProjectId,
      }));
    } catch (error) {
      console.error(`Failed to delete project ${id}:`, error);
      throw error;
    }
  },

  setCurrentProjectId: (id: string | null) => {
    set({ currentProjectId: id });
  },

  getCurrentProject: () => {
    const state = get();
    if (!state.currentProjectId) return null;
    return state.projects.find((p) => p.id === state.currentProjectId) || null;
  },
}));

