import type { Project } from '../types/Project';
import { generateId } from '../utils/id';
import { getUserId } from './user-context-service';

const STORAGE_PREFIX = 'page-builder:project:';
const PROJECTS_LIST_KEY = 'page-builder:projects';
const USER_PROJECTS_PREFIX = 'page-builder:user-projects:';

function getProjectKey(id: string): string {
  return `${STORAGE_PREFIX}${id}`;
}

export function createProject(name: string, userId?: string): Project {
  const projectUserId = userId || getUserId();
  const project: Project = {
    id: generateId(),
    name,
    userId: projectUserId,
    document: {
      frames: [],
      metadata: {
        createdAt: Date.now(),
        updatedAt: Date.now(),
      },
    },
    metadata: {
      createdAt: Date.now(),
      updatedAt: Date.now(),
    },
  };

  saveProject(project);
  return project;
}

export function saveProject(project: Project): void {
  try {
    const key = getProjectKey(project.id);
    const projectData = JSON.stringify(project);
    localStorage.setItem(key, projectData);

    const projectsList = getProjectsList();
    if (!projectsList.includes(project.id)) {
      projectsList.push(project.id);
      localStorage.setItem(PROJECTS_LIST_KEY, JSON.stringify(projectsList));
    }

    const userProjectsList = getUserProjectsList(project.userId);
    if (!userProjectsList.includes(project.id)) {
      userProjectsList.push(project.id);
      setUserProjectsList(project.userId, userProjectsList);
    }
  } catch (error) {
    if (error instanceof DOMException && error.name === 'QuotaExceededError') {
      console.error('Storage quota exceeded. Cannot save project.');
      throw new Error('Storage quota exceeded. Please free up space and try again.');
    }
    console.error('Failed to save project:', error);
    throw error;
  }
}

export function loadProject(id: string): Project | null {
  try {
    const key = getProjectKey(id);
    const projectData = localStorage.getItem(key);
    if (!projectData) {
      return null;
    }

    const project = JSON.parse(projectData) as Project;
    // Backward compatibility: assign userId if missing
    if (!project.userId) {
      project.userId = getUserId();
      try {
        saveProject(project);
      } catch (error) {
        console.warn('Failed to save project during migration:', error);
      }
    }
    return project;
  } catch (error) {
    console.error(`Failed to load project ${id}:`, error);
    return null;
  }
}

export function deleteProject(id: string): void {
  try {
    const project = loadProject(id);
    const key = getProjectKey(id);
    localStorage.removeItem(key);

    const projectsList = getProjectsList();
    const filteredList = projectsList.filter((projectId) => projectId !== id);
    localStorage.setItem(PROJECTS_LIST_KEY, JSON.stringify(filteredList));

    if (project) {
      const userProjectsList = getUserProjectsList(project.userId);
      const filteredUserList = userProjectsList.filter((projectId) => projectId !== id);
      setUserProjectsList(project.userId, filteredUserList);
    }
  } catch (error) {
    console.error(`Failed to delete project ${id}:`, error);
    throw error;
  }
}

export function listProjects(userId?: string): Project[] {
  try {
    const targetUserId = userId || getUserId();
    const userProjectsList = getUserProjectsList(targetUserId);
    const projects: Project[] = [];

    for (const projectId of userProjectsList) {
      try {
        const project = loadProject(projectId);
        if (project && project.userId === targetUserId) {
          projects.push(project);
        }
      } catch (error) {
        console.warn(`Failed to load project ${projectId} during listing:`, error);
      }
    }

    return projects.sort((a, b) => {
      const aTime = a.metadata?.updatedAt || a.metadata?.createdAt || 0;
      const bTime = b.metadata?.updatedAt || b.metadata?.createdAt || 0;
      return bTime - aTime;
    });
  } catch (error) {
    console.error('Failed to list projects:', error);
    return [];
  }
}

function getProjectsList(): string[] {
  const listData = localStorage.getItem(PROJECTS_LIST_KEY);
  if (!listData) {
    return [];
  }

  try {
    return JSON.parse(listData) as string[];
  } catch {
    return [];
  }
}

function getUserProjectsList(userId: string): string[] {
  const key = `${USER_PROJECTS_PREFIX}${userId}`;
  const listData = localStorage.getItem(key);
  if (!listData) {
    return [];
  }

  try {
    return JSON.parse(listData) as string[];
  } catch {
    return [];
  }
}

function setUserProjectsList(userId: string, projectIds: string[]): void {
  const key = `${USER_PROJECTS_PREFIX}${userId}`;
  localStorage.setItem(key, JSON.stringify(projectIds));
}

