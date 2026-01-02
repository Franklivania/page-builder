import { listProjects } from './project-storage-service';
import { useUserStore } from '@/stores/useUserStore';

export function getNextDefaultProjectName(): string {
  const userId = useUserStore.getState().getUserId();
  const projects = listProjects(userId);
  
  const defaultProjects = projects.filter(p => p.name.startsWith('Default Project'));
  
  if (defaultProjects.length === 0) {
    return 'Default Project 1';
  }
  
  const numbers = defaultProjects
    .map(p => {
      const match = p.name.match(/Default Project (\d+)/);
      return match ? parseInt(match[1], 10) : 0;
    })
    .filter(n => n > 0);
  
  if (numbers.length === 0) {
    return 'Default Project 1';
  }
  
  const maxNumber = Math.max(...numbers);
  return `Default Project ${maxNumber + 1}`;
}

