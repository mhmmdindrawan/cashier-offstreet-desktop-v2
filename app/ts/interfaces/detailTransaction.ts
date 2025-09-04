interface DiscountResponse {
  id: number;
  diskon: boolean;
  nama: string;
  type: string;
  max_qty: number;
  discount_amount: number;
}

export interface DetailTransaction {
  transaction_code: string;
  vehicle_id: string;
  vehicle_name: string;
  cam_in: string;
  cam_out: string;
  time_checkin: string;
  time_checkout: string;
  duration: string;
  total: number;
  name?: string;
  member_code?: string;
  time_limit?: string;
  discount?: DiscountResponse;
}
