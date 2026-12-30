import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { paymentApi } from "@repo/api";
import { sileo } from "@/components/DynamicIslandToast";
import { useUIStore } from "@/store/uiStore";
import { describeFailure, readVnpayReturn } from "./vnpayReturn";

/** Says how a payment at VNPay ended when the customer comes back from there, and shows the order. */
export function useVnpayReturn() {
  const queryClient = useQueryClient();
  const setOrdersDrawerOpen = useUIStore((s) => s.setOrdersDrawerOpen);
  useEffect(() => {
    const result = readVnpayReturn(window.location.search);
    if (!result) return;
    // Not said once more after a reload
    window.history.replaceState(null, "", window.location.pathname);
    if (result.code === "00")
      sileo.success({ title: "Thanh toán thành công", description: "Nhà hàng sẽ sớm xác nhận đơn của bạn." });
    else sileo.error(describeFailure(result.code));
    setOrdersDrawerOpen(true);
    // VNPay tells the server too; this only makes sure that the order is not shown as unpaid until then
    void Promise.resolve(paymentApi.confirmVnpay(result.query))
      .catch(() => undefined)
      .then(() => queryClient.invalidateQueries({ queryKey: ["orders"] }));
  }, [queryClient, setOrdersDrawerOpen]);
}
