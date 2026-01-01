import { create } from 'zustand';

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
  setPanelVisibility: (panel: 'left' | 'right' | 'top' | 'bottom', visible: boolean) => void;
  setModalVisibility: (modal: string, visible: boolean) => void;
  setInspectorVisible: (visible: boolean) => void;
}

export const useUIStore = create<UIStore>((set) => ({
  panels: {
    left: false,
    right: false,
    top: false,
    bottom: false,
  },
  modals: {},
  inspectorVisible: false,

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
}));

