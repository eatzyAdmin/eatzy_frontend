import type { BankTransferPayment, IBackendRes } from "@repo/types";
import { http } from "./http";

/** Payment of an order by bank transfer. The backend hears of the money from SePay. */
export const bankTransferApi = {
  /** GET /api/v1/payment/sepay/orders/:id. 404 in the first moment, until the payment has been set up */
  getByOrder: (orderId: number) =>
    http.get<IBackendRes<BankTransferPayment>>(`/api/v1/payment/sepay/orders/${orderId}`) as unknown as Promise<
      IBackendRes<BankTransferPayment>
    >,
};
