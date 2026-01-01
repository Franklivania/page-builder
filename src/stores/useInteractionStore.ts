import { create } from 'zustand';

interface InteractionStore {
  selectedFrameIds: string[];
  hoveredFrameId: string | null;
  isDragging: boolean;
  isPanning: boolean;
  activeTool: string | null;
  setSelectedFrameIds: (ids: string[]) => void;
  addSelectedFrameId: (id: string) => void;
  removeSelectedFrameId: (id: string) => void;
  toggleSelectedFrameId: (id: string) => void;
  clearSelection: () => void;
  setHoveredFrameId: (id: string | null) => void;
  setIsDragging: (isDragging: boolean) => void;
  setIsPanning: (isPanning: boolean) => void;
  setActiveTool: (tool: string | null) => void;
}

export const useInteractionStore = create<InteractionStore>((set) => ({
  selectedFrameIds: [],
  hoveredFrameId: null,
  isDragging: false,
  isPanning: false,
  activeTool: null,

  setSelectedFrameIds: (ids: string[]) => {
    set({ selectedFrameIds: ids });
  },

  addSelectedFrameId: (id: string) => {
    set((state) => ({
      selectedFrameIds: state.selectedFrameIds.includes(id) ? state.selectedFrameIds : [...state.selectedFrameIds, id],
    }));
  },

  removeSelectedFrameId: (id: string) => {
    set((state) => ({
      selectedFrameIds: state.selectedFrameIds.filter((frameId) => frameId !== id),
    }));
  },

  toggleSelectedFrameId: (id: string) => {
    set((state) => {
      if (state.selectedFrameIds.includes(id)) {
        return {
          selectedFrameIds: state.selectedFrameIds.filter((frameId) => frameId !== id),
        };
      } else {
        return {
          selectedFrameIds: [...state.selectedFrameIds, id],
        };
      }
    });
  },

  clearSelection: () => {
    set({ selectedFrameIds: [] });
  },

  setHoveredFrameId: (id: string | null) => {
    set({ hoveredFrameId: id });
  },

  setIsDragging: (isDragging: boolean) => {
    set({ isDragging });
  },

  setIsPanning: (isPanning: boolean) => {
    set({ isPanning });
  },

  setActiveTool: (tool: string | null) => {
    set({ activeTool: tool });
  },
}));

