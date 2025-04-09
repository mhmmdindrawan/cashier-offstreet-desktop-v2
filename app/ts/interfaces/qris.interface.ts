export interface QrisResponse {
  access_token: string;
  partnerReferenceNo: string;
  qrContent: string;
  referenceNo: string;
  responseCode: string;
  responseMessage: string;
  transaction_code: string;
}

export interface QrisPayload {
  transaction_code: string;
  total: string;
}

export interface QrisInquiryCheckResponse {
  currency: string;
  customerName: string;
  customerNumber: number;
  invoiceNumber: number;
  issuerName: string;
  latestTransactionStatus: number;
  mpan: number;
  originalReferenceNo: number;
  responseCode: string;
  responseMessageInquiry: string;
  serviceCode: number;
  status: "success" | "failed" | "pending" | "already";
  terminalId: number;
  transactionStatusDesc: string;
  value: number;
}

export interface QrisInquiryPayload {
  transaction_code: string;
  referenceNo: string;
}

export type QrisActionEmit =
  | "try-again"
  | "cancel"
  | "start-qris"
  | "show-qris"
  | "hidden-qris"
  | "check-status";

export type QrisResultEmit = "success" | "failed" | "pending" | "already";
