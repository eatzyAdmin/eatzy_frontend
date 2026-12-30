import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { bankTransferApi } from "@repo/api";

const LOOK_MS = 3000;

/** What the customer has to pay, looked at again until the money is there. */
export function useBankTransfer(orderId: number | null) {
  const client = useQueryClient();
  const { data } = useQuery({
    queryKey: ["payment", "transfer", orderId],
    queryFn: async () => (await bankTransferApi.getByOrder(orderId!)).data ?? null,
    enabled: !!orderId,
    staleTime: 0,
    retry: false,
    // Back from the app of the bank
    refetchOnWindowFocus: "always",
    // Also after an error: in the first moment the payment is not set up yet
    refetchInterval: ({ state }) => (!state.data || state.data.status === "WAITING_PAYMENT" ? LOOK_MS : false),
  });
  const status = data?.status;
  useEffect(() => {
    if (status) void client.invalidateQueries({ queryKey: ["orders"] });
  }, [client, status]);
  return data ?? null;
}

/** Bank apps can only be opened on a phone. */
export const isPhone = (userAgent: string) => /iPhone|iPad|iPod|Android/.test(userAgent);
