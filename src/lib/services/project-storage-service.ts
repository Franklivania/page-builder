import type { Project } from '../types/Project';
import { generateId } from '../utils/id';

const STORAGE_PREFIX = 'page-builder:project:';
const PROJECTS_LIST_KEY = 'page-builder:projects';

function getProjectKey(id: string): string {
  return `${STORAGE_PREFIX}${id}`;
}

export function createProject(name: string): Project {
  const project: Project = {
    id: generateId(),
    name,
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
  const key = getProjectKey(project.id);
  const projectData = JSON.stringify(project);
  localStorage.setItem(key, projectData);

  const projectsList = getProjectsList();
  if (!projectsList.includes(project.id)) {
    projectsList.push(project.id);
    localStorage.setItem(PROJECTS_LIST_KEY, JSON.stringify(projectsList));
  }
}

export function loadProject(id: string): Project | null {
  const key = getProjectKey(id);
  const projectData = localStorage.getItem(key);
  if (!projectData) {
    return null;
  }

  try {
    return JSON.parse(projectData) as Project;
  } catch {
    return null;
  }
}

export function deleteProject(id: string): void {
  const key = getProjectKey(id);
  localStorage.removeItem(key);

  const projectsList = getProjectsList();
  const filteredList = projectsList.filter((projectId) => projectId !== id);
  localStorage.setItem(PROJECTS_LIST_KEY, JSON.stringify(filteredList));
}

export function listProjects(): Project[] {
  const projectsList = getProjectsList();
  const projects: Project[] = [];

  for (const projectId of projectsList) {
    const project = loadProject(projectId);
    if (project) {
      projects.push(project);
    }
  }

  return projects;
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

