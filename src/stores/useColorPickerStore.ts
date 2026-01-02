import { create } from 'zustand';

interface ColorPickerStore {
  openPickerId: string | null;
  setOpenPickerId: (id: string | null) => void;
}

export const useColorPickerStore = create<ColorPickerStore>((set) => ({
  openPickerId: null,
  setOpenPickerId: (id: string | null) => {
    set({ openPickerId: id });
  },
}));

