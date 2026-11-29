import { http } from "../http";
import { IBackendRes, WalletResponse, WalletTransactionsBackendRes } from "../../../types/src";

export const walletApi = {
  getMyWallet: () => {
    return http.get<IBackendRes<WalletResponse>>("/api/v1/wallets/my-wallet") as unknown as Promise<IBackendRes<WalletResponse>>;
  },
  getMyWalletTransactions: (params?: {
    search?: string;
    transactionId?: number;
    filter?: string;
    page?: number;
    size?: number;
    sort?: string;
  }) => {
    return http.get<WalletTransactionsBackendRes>("/api/v1/wallet-transactions/my-transactions", {
      params,
    }) as unknown as Promise<WalletTransactionsBackendRes>;
  },
  getWalletByUserId: (userId: number) => {
    return http.get<IBackendRes<WalletResponse | null>>(`/api/v1/wallets/user/${userId}`) as unknown as Promise<IBackendRes<WalletResponse | null>>;
  },
  getAllTransactions: (params?: {
    search?: string;
    filter?: string;
    page?: number;
    size?: number;
    sort?: string;
  }) => {
    return http.get<WalletTransactionsBackendRes>("/api/v1/wallet-transactions", {
      params,
    }) as unknown as Promise<WalletTransactionsBackendRes>;
  },
};
