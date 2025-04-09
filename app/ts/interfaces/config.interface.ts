export interface BalanceCheckRes {
  bank: string;
  balance: number;
  response_as_hex: string;
}

export interface ConfigProps {
  aino_port?: string;
  cam_ip_address?: string;
  server_ip_address?: string;
  printer_ip_address?: string;
  printer_name?: string;
  barrier_gate_port?: string;

  location_name?: string;

  cashier?: number;
  staff?: string;
  vehicle?: string;
  pos_id?: number;
  prefix_police_number?: string;

  header_1?: string;
  header_2?: string;
  header_3?: string;
  footer_1?: string;
  footer_2?: string;
  footer_3?: string;

  username?: string;

  admin_id?: string;
  shift_id?: string;

  is_discount?: boolean;

  cash_payment?: boolean;
  unik_payment?: boolean;
  qris_payment?: boolean;

  video_url?: string
}
