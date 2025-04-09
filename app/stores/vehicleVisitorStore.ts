import { create } from "zustand";
import { PanelItem } from "../ts/interfaces/menu.interface";
import axios from "axios";

interface VehicleState {
  vehitors: PanelItem[];
  setVehitors: (vehitors: PanelItem[]) => void;
}

const getData = async () => {
  try {
    const localdata = localStorage.getItem("config") || "{}";
    const config = JSON.parse(localdata);
    const { server_ip_address } = config;
    const { data }: { data: [] } = await axios.get(
      `http://${server_ip_address}/api/master/vehicle`
    );
    const vehitors: PanelItem[] = data.map((item: any) => {
      return {
        id: item.vehicle_id,
        type: item.vehicle_id === 8 ? "vehicle" : item.type, //TODO change later in database
        label: `F${item.vehicle_id}`,
        name: item.name,
        isActive: item.actived === "true",
      };
    });

    return { vehitors };
  } catch (error) {
    console.log("Failed to fetch vehicles:", error);
    return { vehicles: [], visitors: [] };
  }
};

const useVehicleVisitorStore = create<VehicleState>()((set) => {
  getData().then(({ vehitors }) => {
    set({vehitors});
  });

  return {
    vehitors: [],
    setVehitors: (vehitors) => set({ vehitors }),
  };
});

export default useVehicleVisitorStore;
