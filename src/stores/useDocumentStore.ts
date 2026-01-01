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
    const inverseCommand = command.execute();
    const newDocument = { ...state.document };
    newDocument.metadata = {
      ...newDocument.metadata,
      updatedAt: Date.now(),
    };

    set({
      document: newDocument,
      undoStack: [...state.undoStack, inverseCommand],
      redoStack: [],
    });
  },

  undo: () => {
    const state = get();
    if (state.undoStack.length === 0) return;

    const lastCommand = state.undoStack[state.undoStack.length - 1];
    const inverseCommand = lastCommand.execute();
    const newDocument = { ...state.document };
    newDocument.metadata = {
      ...newDocument.metadata,
      updatedAt: Date.now(),
    };

    set({
      document: newDocument,
      undoStack: state.undoStack.slice(0, -1),
      redoStack: [...state.redoStack, inverseCommand],
    });
  },

  redo: () => {
    const state = get();
    if (state.redoStack.length === 0) return;

    const lastCommand = state.redoStack[state.redoStack.length - 1];
    const inverseCommand = lastCommand.execute();
    const newDocument = { ...state.document };
    newDocument.metadata = {
      ...newDocument.metadata,
      updatedAt: Date.now(),
    };

    set({
      document: newDocument,
      undoStack: [...state.undoStack, inverseCommand],
      redoStack: state.redoStack.slice(0, -1),
    });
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

