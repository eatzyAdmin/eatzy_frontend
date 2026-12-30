export interface VnpayReturn {
  /** `00` when it was paid, `24` when the customer went back. */
  code: string;
  /** Everything VNPay says about it, with its signature. */
  query: string;
}

/** VNPay sends the browser back to a page of ours, with the result behind the address. */
export function readVnpayReturn(search: string): VnpayReturn | null {
  const params = new URLSearchParams(search);
  const code = params.get("vnp_ResponseCode");
  if (!code || !params.has("vnp_SecureHash")) return null;
  const query = new URLSearchParams([...params].filter(([name]) => name.startsWith("vnp_")));
  return { code, query: query.toString() };
}

/** What the customer reads after coming back without having paid. */
export function describeFailure(code: string): { title: string; description: string } {
  switch (code) {
    case "24":
      return { title: "Đã huỷ thanh toán", description: "Bạn chưa bị trừ tiền cho đơn này." };
    case "11":
      return { title: "Hết thời gian thanh toán", description: "Bạn chưa bị trừ tiền cho đơn này." };
    case "51":
      return { title: "Tài khoản không đủ tiền", description: "Bạn chưa bị trừ tiền cho đơn này." };
    default:
      return { title: "Thanh toán chưa thành công", description: "VNPay không hoàn tất được giao dịch. Vui lòng thử lại." };
  }
}
