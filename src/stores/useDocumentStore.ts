import { create } from 'zustand';
import type { Document } from '../lib/types/Document';
import type { Frame } from '../lib/types/Frame';
import type { Command } from '../lib/types/Command';

interface DocumentStore {
  document: Document;
  undoStack: Command[];
  redoStack: Command[];
  executeCommand: (command: Command) => void;
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
  setDocument: (document: Document) => void;
  getFrames: () => Frame[];
}

export const useDocumentStore = create<DocumentStore>((set, get) => ({
  document: {
    frames: [],
    metadata: {
      createdAt: Date.now(),
      updatedAt: Date.now(),
    },
  },
  undoStack: [],
  redoStack: [],

  executeCommand: (command: Command) => {
    const state = get();
    try {
      const result = command.execute(state.document);
      set({
        document: result.newDocument,
        undoStack: [...state.undoStack, result.inverse],
        redoStack: [],
      });
    } catch (error) {
      console.error('Failed to execute command:', error);
    }
  },

  undo: () => {
    const state = get();
    if (state.undoStack.length === 0) return;

    const lastCommand = state.undoStack[state.undoStack.length - 1];
    try {
      const result = lastCommand.execute(state.document);
      set({
        document: result.newDocument,
        undoStack: state.undoStack.slice(0, -1),
        redoStack: [...state.redoStack, result.inverse],
      });
    } catch (error) {
      console.error('Failed to undo command:', error);
    }
  },

  redo: () => {
    const state = get();
    if (state.redoStack.length === 0) return;

    const lastCommand = state.redoStack[state.redoStack.length - 1];
    try {
      const result = lastCommand.execute(state.document);
      set({
        document: result.newDocument,
        undoStack: [...state.undoStack, result.inverse],
        redoStack: state.redoStack.slice(0, -1),
      });
    } catch (error) {
      console.error('Failed to redo command:', error);
    }
  },

  canUndo: () => {
    return get().undoStack.length > 0;
  },

  canRedo: () => {
    return get().redoStack.length > 0;
  },

  setDocument: (document: Document) => {
    set({ document, undoStack: [], redoStack: [] });
  },

  getFrames: () => {
    return get().document.frames;
  },
}));

