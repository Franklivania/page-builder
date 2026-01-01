import type { Frame } from './Frame';

export interface Document {
  frames: Frame[];
  metadata?: {
    createdAt?: number;
    updatedAt?: number;
    version?: string;
  };
}

