import { create } from "zustand";

interface State {
  showQris: boolean;
  setShowQris: (value: boolean) => void;
}

export const useQrisStore = create<State>((set) => ({
  showQris: false,
  setShowQris: (value) => set({ showQris: value }),
}));
