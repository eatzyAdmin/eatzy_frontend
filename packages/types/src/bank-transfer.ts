/** Where to send the money of an order, and what to write on it so that it is recognized. */
export type BankTransfer = {
  /** Short code of the bank at VietQR, such as `MB`. */
  bankCode: string;
  bankName: string;
  accountNumber: string;
  accountName: string;
  content: string;
  /** Picture of the VietQR code, with the amount and the content in it. */
  qrUrl: string;
};

/** GET /api/v1/payment/sepay/orders/:id */
export type BankTransferPayment = {
  orderId: number;
  status: string;
  amount: number;
  expiresAt: string | null;
  /** A transfer came in that is not what the order asks for; an admin looks at it. */
  needsReview: boolean;
  /** `null` once nobody should pay any more. */
  transfer: BankTransfer | null;
};
