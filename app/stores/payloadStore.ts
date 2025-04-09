import {create} from "zustand"
import useTransactionPayloadStore from "./transactionPayloadStore"


interface PayloadState{
   policeNumber?: string
   parkingTicket?: string

   setPoliceNumber?: (value: string) => void
   setParkingTicket?: (value: string) => void
}

const usePayloadStore = create<PayloadState>()((set) =>({
   policeNumber: "",
   parkingTicket: "",
   setPoliceNumber: (policeNumber) => set({policeNumber}),
   setParkingTicket: (parkingTicket) => set({parkingTicket}),
   
}))


export default useTransactionPayloadStore