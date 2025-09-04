import {create} from "zustand";
import { TransactionPayload } from "../ts/interfaces/transactionPayload.interface";

interface TransactionPayloadSlice {
   payload: TransactionPayload
   setPayload: (payload: TransactionPayload) => void
}

const getPoliceNumber = (): string => {
   return typeof window !== "undefined"
     ? JSON.parse(localStorage.getItem("config") || "{}").prefix_police_number || "DD9000KD"
     : "";
 };

const useTransactionPayloadStore = create<TransactionPayloadSlice>()((set) => ({
   payload: {
      transaction_code: "",
      police_number: getPoliceNumber(),
      vehicle_id: 0,
      vehicle_name: "",
      admin_id: 0,
      shift_id: "1",
      ipcam: "",
      cashier_code: "",
   },
   setPayload: (payload) => set({payload})
}));


export default useTransactionPayloadStore