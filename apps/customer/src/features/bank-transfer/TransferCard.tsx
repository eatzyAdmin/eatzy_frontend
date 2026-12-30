"use client";
import { formatVnd } from "@repo/lib";
import type { OrderResponse } from "@repo/types";
import { ChevronRight, QrCode } from "@repo/ui/icons";
import { openTransfer } from "./openTransfer";

/** On an order that is not paid yet: the way back to its QR code. */
export default function TransferCard({ order }: { order: OrderResponse }) {
  return (
    <button
      onClick={() => openTransfer(order.id)}
      className="flex w-full items-center gap-4 rounded-[28px] bg-[#1A1A1A] p-4 text-left shadow-[0_10px_20px_-6px_rgba(0,0,0,0.25)] transition-transform hover:scale-[1.01] active:scale-[0.98]"
    >
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-lime-400 text-[#1A2E05]">
        <QrCode className="h-6 w-6" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-base font-bold text-white">Pay {formatVnd(order.totalAmount)}</span>
        <span className="mt-0.5 block truncate text-xs font-medium text-gray-400">
          Scan the QR code with your bank app
        </span>
      </span>
      <ChevronRight className="h-5 w-5 text-lime-400" strokeWidth={3} />
    </button>
  );
}
