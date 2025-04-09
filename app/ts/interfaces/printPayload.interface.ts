export interface CashPrintPayload {
  transaction_id: string;
  police_number?: string;
  staff?: string;
  check_in: string;
  check_out: string;
  rate: number;
  duration: string;
}

export interface UnikPrintPayload extends CashPrintPayload {
  card_number: string;
  bank: string;
  beginning_balance: number;
  ending_balance: number;
  mid: string;
  tid: string;
  discount?: number;
  after_discount?: number;
}
