import { create } from "zustand";


interface State{
   enableKeyListener: boolean
   setEnableKeyListener: (enable: boolean) => void
}

const useKeyListenerStore = create<State>((set) => ({
  enableKeyListener: false,
  setEnableKeyListener: (enable: boolean) => set({ enableKeyListener: enable }),
}));

export default useKeyListenerStore


