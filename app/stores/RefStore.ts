import { create } from "zustand";

interface Refs {
  refs: { [key: string]: React.RefObject<HTMLInputElement> }; // Can be adapted for other element types
  setRef: (key: string, ref: React.RefObject<HTMLInputElement>) => void;
  getRef: (key: string) => React.RefObject<HTMLInputElement> | undefined;
}

export const useRefStore = create<Refs>((set, get) => ({
  refs: {},
  setRef: (key, ref) =>
    set((state) => ({
      refs: { ...state.refs, [key]: ref },
    })),
  getRef: (key) => {
    return get().refs[key];
  },
}));
