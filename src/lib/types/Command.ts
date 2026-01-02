import type { Document } from './Document';

export interface Command {
  execute(document: Document): { newDocument: Document; inverse: Command };
  inverse(): Command;
}

