import { create, StateCreator } from "zustand";
import { Indicator } from "@/app/ts/interfaces/indicator.interface";

interface IndicatorSlice {
  indicators: Indicator;
  updateIndicator: (payload: Indicator) => void;
}

// const initialState: Indicator = localStorage.getItem("indicators")
//   ? JSON.parse(localStorage.getItem("indicators") as string)
//   : ;

const createIndicatorSlice: StateCreator<
  IndicatorSlice,
  [],
  [],
  IndicatorSlice
> = (set) => ({
  indicators: {
    payment: "none",
    cam: "none",
    printer: "none",
    barrier: "none",
},
  updateIndicator: (payload) => set({ indicators: payload }),
});

export const useIndicatorStore = create<IndicatorSlice>()((...a) => ({
  ...createIndicatorSlice(...a),
}));
