export interface TransactionPayload {
   transaction_code: string
   police_number: string
   vehicle_id: number
   admin_id: number
   shift_id: "1" | "2" | "3" | string
   ipcam: string
   cashier_code: string
}

export interface UnikTransactionPayload extends TransactionPayload {
   gate_out: string
   transaction_data: string
   transaction_status: string
}