import type { Document } from './Document';

export interface Project {
  id: string;
  name: string;
  userId: string;
  document: Document;
  metadata?: {
    createdAt?: number;
    updatedAt?: number;
  };
}

