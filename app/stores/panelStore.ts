import { create } from "zustand";

interface PanelState{
   vehicle: number
   visitor: number
   setVehicle: (vehicle: number) => void
   setVisitor: (visitor: number) => void
}

const usePanelStore = create<PanelState>()((set) => ({
   vehicle: 0,
   visitor: 0,
   setVehicle: (vehicle: number) => set({ vehicle }),
   setVisitor: (visitor: number) => set({ visitor }),
}))

export default usePanelStore