import { create } from 'zustand';
import { useProjectsStore } from './useProjectsStore';

function getUIStateKey(projectId: string | null): string {
  if (!projectId) return 'page-builder:ui-state:default';
  return `page-builder:ui-state:${projectId}`;
}

interface UIState {
  pageSectionManagerMinimized: boolean;
  editorControlsMinimized: boolean;
}

function loadUIStateForProject(projectId: string | null): UIState {
  const defaultState: UIState = {
    pageSectionManagerMinimized: false,
    editorControlsMinimized: false,
  };

  if (!projectId) {
    return defaultState;
  }

  try {
    const key = getUIStateKey(projectId);
    const stored = localStorage.getItem(key);
    if (stored) {
      const parsed = JSON.parse(stored) as Partial<UIState>;
      return {
        pageSectionManagerMinimized: parsed.pageSectionManagerMinimized ?? false,
        editorControlsMinimized: parsed.editorControlsMinimized ?? false,
      };
    }
  } catch (error) {
    console.error('Failed to load UI state from localStorage:', error);
  }
  return defaultState;
}

function saveUIStateForProject(projectId: string | null, state: UIState): void {
  if (!projectId) return;
  
  try {
    const key = getUIStateKey(projectId);
    localStorage.setItem(key, JSON.stringify(state));
  } catch (error) {
    console.error('Failed to save UI state to localStorage:', error);
  }
}

interface UIStore {
  panels: {
    left?: boolean;
    right?: boolean;
    top?: boolean;
    bottom?: boolean;
  };
  modals: {
    [key: string]: boolean;
  };
  inspectorVisible: boolean;
  pageSectionManagerMinimized: boolean;
  editorControlsAutoExpanded: boolean;
  selectedFrameTemplate: import('../lib/types/FrameTemplate').FrameTemplate | null;
  setSelectedFrameTemplate: (template: import('../lib/types/FrameTemplate').FrameTemplate | null) => void;
  setPanelVisibility: (panel: 'left' | 'right' | 'top' | 'bottom', visible: boolean) => void;
  setModalVisibility: (modal: string, visible: boolean) => void;
  setInspectorVisible: (visible: boolean) => void;
  togglePageSectionManagerMinimized: () => void;
  setEditorControlsAutoExpanded: (expanded: boolean) => void;
  getEditorControlsEffectiveState: () => boolean;
  loadProjectUIState: (projectId: string | null) => void;
}

export const useUIStore = create<UIStore>((set, get) => ({
  panels: {
    left: false,
    right: false,
    top: false,
    bottom: false,
  },
  modals: {},
  inspectorVisible: false,
  pageSectionManagerMinimized: false,
  editorControlsAutoExpanded: false,
  selectedFrameTemplate: null,

  setPanelVisibility: (panel: 'left' | 'right' | 'top' | 'bottom', visible: boolean) => {
    set((state) => ({
      panels: {
        ...state.panels,
        [panel]: visible,
      },
    }));
  },

  setModalVisibility: (modal: string, visible: boolean) => {
    set((state) => ({
      modals: {
        ...state.modals,
        [modal]: visible,
      },
    }));
  },

  setInspectorVisible: (visible: boolean) => {
    set({ inspectorVisible: visible });
  },

  togglePageSectionManagerMinimized: () => {
    set((state) => {
      const newState = !state.pageSectionManagerMinimized;
      const currentProjectId = useProjectsStore.getState().currentProjectId;
      saveUIStateForProject(currentProjectId, {
        pageSectionManagerMinimized: newState,
        editorControlsMinimized: newState,
      });
      return { pageSectionManagerMinimized: newState };
    });
  },

  setEditorControlsAutoExpanded: (expanded: boolean) => {
    set({ editorControlsAutoExpanded: expanded });
  },

  getEditorControlsEffectiveState: () => {
    const state = get();
    if (state.editorControlsAutoExpanded) {
      return false;
    }
    return state.pageSectionManagerMinimized;
  },

  setSelectedFrameTemplate: (template: import('../lib/types/FrameTemplate').FrameTemplate | null) => {
    set({ selectedFrameTemplate: template });
  },

  loadProjectUIState: (projectId: string | null) => {
    const uiState = loadUIStateForProject(projectId);
    set({
      pageSectionManagerMinimized: uiState.pageSectionManagerMinimized,
      editorControlsAutoExpanded: false,
      selectedFrameTemplate: null,
    });
  },
}));

