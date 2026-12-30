"use client";
import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "@repo/ui/motion";
import { Check, Clock, Copy, Download, Landmark, LayoutGrid, TriangleAlert, X, Zap } from "@repo/ui/icons";
import { formatVnd } from "@repo/lib";
import type { BankTransferPayment } from "@repo/types";
import { sileo } from "@/components/DynamicIslandToast";
import { useMobileBackHandler } from "@/hooks/useMobileBackHandler";
import { FILLED_IN_APPS, OTHER_APPS, bankLink, type BankApp } from "./banks";
import { onOpenTransfer } from "./openTransfer";
import { isPhone, useBankTransfer } from "./useBankTransfer";

/** So long the window says that the money is there, before it goes. */
const PAID_MS = 2600;
const CARD = "rounded-[32px] border border-gray-100/50 bg-white shadow-[0_4px_20px_rgba(0,0,0,0.03)]";

async function copy(text: string, what: string) {
  try {
    await navigator.clipboard.writeText(text);
    sileo.success({ title: `Copied ${what}`, description: text });
    return true;
  } catch {
    sileo.error({ title: "Could not copy", description: "Please select the text and copy it yourself." });
    return false;
  }
}

/** The QR code of an order, the bank apps that can pay it, and the word that the money is there. */
export default function TransferModal() {
  const [orderId, setOrderId] = useState<number | null>(null);
  const close = useCallback(() => setOrderId(null), []);
  useEffect(() => onOpenTransfer(setOrderId), []);
  useMobileBackHandler(!!orderId, close);
  const payment = useBankTransfer(orderId);

  useEffect(() => {
    if (!orderId) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close, orderId]);

  return createPortal(
    <AnimatePresence>
      {orderId ? (
        <motion.div
          key="backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={close}
          className="fixed inset-0 z-[200] bg-black/50 backdrop-blur-sm"
        />
      ) : null}
      {orderId ? (
        <motion.div
          key="window"
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          exit={{ y: "100%" }}
          transition={{ type: "spring", damping: 26, stiffness: 220 }}
          className="pointer-events-none fixed inset-0 z-[201] flex items-end justify-center md:items-center"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Pay by bank transfer"
            className="pointer-events-auto flex h-[92vh] w-full flex-col overflow-hidden rounded-t-[40px] bg-[#F8F9FA] shadow-2xl md:h-auto md:max-h-[92vh] md:min-h-[480px] md:w-[860px] md:rounded-[40px]"
          >
            <div className="flex items-center justify-between gap-4 px-6 pb-4 pt-6 md:px-8">
              <div>
                <h2 className="text-[22px] font-extrabold leading-tight tracking-tight text-[#1A1A1A]">
                  Pay by bank transfer
                </h2>
                <p className="mt-0.5 text-[15px] font-medium text-gray-500">Order #{orderId}</p>
              </div>
              <button
                onClick={close}
                aria-label="Pay later"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-200/70 text-gray-500 transition hover:bg-gray-200 active:scale-95"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <Payment key={orderId} orderId={orderId} payment={payment} onDone={close} />
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}

interface PaymentProps {
  orderId: number;
  payment: BankTransferPayment | null;
  onDone: () => void;
}

function Payment({ orderId, payment, onDone }: PaymentProps) {
  const left = useSecondsLeft(payment?.expiresAt);
  const [hasBankApps] = useState(() => isPhone(navigator.userAgent));
  if (payment?.status === "PAID") return <Paid amount={payment.amount} onDone={onDone} />;
  if (payment && !payment.transfer) return <Over onClose={onDone} />;
  const isLate = left === 0;
  const transfer = payment?.transfer;

  return (
    <div className="no-scrollbar flex-1 overflow-y-auto px-4 pb-6 md:px-8 md:pb-8">
      {payment?.needsReview ? (
        <div className="mb-3 flex gap-3 rounded-[24px] border border-amber-200 bg-amber-50 p-4 text-[13px] font-medium leading-[19px] text-amber-800">
          <TriangleAlert className="h-5 w-5 shrink-0" />
          We got a transfer for this order, but not of the right amount. Our team will look at it and give the money back
          to your Eatzy wallet. To get your order, please pay the whole amount below.
        </div>
      ) : null}

      <div className="grid gap-3 md:grid-cols-2 md:items-start">
        <div className={`${CARD} flex flex-col items-center p-5`}>
          <QrPicture url={transfer?.qrUrl} />
          <div className="mt-3 text-[28px] font-extrabold leading-tight tracking-tight text-[#1A1A1A]">
            {payment ? formatVnd(payment.amount) : "\u00a0"}
          </div>
          <div className="mt-3 flex items-center gap-2">
            <span
              className={`flex h-10 items-center gap-1.5 rounded-full bg-gray-100 px-4 text-sm font-bold tabular-nums ${isLate ? "text-red-600" : "text-gray-700"}`}
            >
              <Clock className="h-[15px] w-[15px]" strokeWidth={2.5} />
              {left === null ? "--:--" : clock(left)}
            </span>
            {transfer ? (
              <a
                href={`${transfer.qrUrl}&download=true`}
                className="flex h-10 items-center gap-1.5 rounded-full bg-[#1A1A1A] px-4 text-sm font-bold text-white transition hover:bg-black active:scale-95"
              >
                <Download className="h-[15px] w-[15px]" strokeWidth={2.5} />
                Save QR
              </a>
            ) : null}
          </div>
          {isLate ? (
            <p className="mt-3 text-center text-[13px] font-medium leading-[19px] text-red-600">
              The time is up, so please do not pay any more. If you have paid already, the money goes to your order or to
              your Eatzy wallet.
            </p>
          ) : null}
        </div>

        <div className="grid gap-3">
          {hasBankApps ? <Banks orderId={orderId} payment={payment} isDisabled={isLate} /> : null}
          <div className={`${CARD} px-5 py-3`}>
            <Detail label="Bank" value={transfer?.bankName} />
            <Detail label="Account number" value={transfer?.accountNumber} what="the account number" />
            <Detail label="Account holder" value={transfer?.accountName} />
            <Detail
              label="Amount"
              value={payment ? formatVnd(payment.amount) : undefined}
              copied={payment ? String(Math.round(payment.amount)) : undefined}
              what="the amount"
            />
            <Detail label="Content" value={transfer?.content} what="the content" isLast />
          </div>
          <p className="px-4 text-center text-xs font-medium leading-[18px] text-gray-500">
            Please keep the amount and the content as they are: that is how we know that the transfer is yours. This page
            changes by itself once the money is there.
          </p>
        </div>
      </div>
    </div>
  );
}

const two = (value: number) => String(value).padStart(2, "0");
const clock = (seconds: number) => `${two(Math.floor(seconds / 60))}:${two(seconds % 60)}`;

/** `null` as long as the end is not known. */
function useSecondsLeft(endsAt?: string | null) {
  const end = endsAt ? Date.parse(endsAt) : null;
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  return end === null ? null : Math.max(0, Math.ceil((end - now) / 1000));
}

function QrPicture({ url }: { url?: string }) {
  const [state, setState] = useState<"loading" | "shown" | "failed">("loading");
  const [round, setRound] = useState(0);
  return (
    <div className="overflow-hidden rounded-[24px] border border-gray-100 bg-white p-2.5">
      <div className="relative h-[220px] w-[220px]">
        {url ? (
          // The code comes from another server, and is nothing to be made smaller on the way
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={round}
            src={url}
            alt="QR code of the transfer"
            onLoad={() => setState("shown")}
            onError={() => setState("failed")}
            className={`h-full w-full object-contain transition-opacity ${state === "shown" ? "opacity-100" : "opacity-0"}`}
          />
        ) : null}
        {state === "loading" ? <div className="absolute inset-0 animate-pulse rounded-[16px] bg-gray-100" /> : null}
        {state === "failed" ? (
          <button
            onClick={() => {
              setState("loading");
              setRound((n) => n + 1);
            }}
            className="absolute inset-0 rounded-[16px] bg-gray-50 px-4 text-[13px] font-bold leading-[19px] text-gray-600"
          >
            The QR code did not load. Tap to try again.
          </button>
        ) : null}
      </div>
    </div>
  );
}

interface BanksProps {
  orderId: number;
  payment: BankTransferPayment | null;
  isDisabled: boolean;
}

function Banks({ orderId, payment, isDisabled }: BanksProps) {
  const [areAllShown, setAreAllShown] = useState(false);

  const open = async (app: BankApp) => {
    if (!payment?.transfer) return;
    // Nothing is filled in there: at least the number can be pasted
    if (!app.isFilledIn && !(await copy(payment.transfer.accountNumber, "the account number"))) return;
    const back = `${window.location.origin}/home?openDrawer=true&drawerTab=detail&orderId=${orderId}`;
    window.location.href = bankLink(app, payment.transfer, payment.amount, back);
  };

  return (
    <div className={`${CARD} p-5 ${isDisabled ? "pointer-events-none opacity-40" : ""}`}>
      <div className="flex items-center gap-2">
        <Landmark className="h-[19px] w-[19px] text-gray-400" />
        <span className="flex-1 text-base font-bold tracking-tight text-[#1A1A1A]">Open bank app</span>
        <span className="flex items-center gap-1 rounded-full bg-lime-100 px-2 py-1 text-[10px] font-bold text-lime-700">
          <Zap className="h-[11px] w-[11px]" fill="currentColor" />
          Auto-filled
        </span>
      </div>
      <div className="mt-3 grid grid-cols-3">
        {FILLED_IN_APPS.map((app) => (
          <BankTile key={app.id} app={app} onPress={open} />
        ))}
        <Tile label={areAllShown ? "Fewer" : "Other banks"} onPress={() => setAreAllShown((is) => !is)}>
            <LayoutGrid className="h-[22px] w-[22px] text-gray-500" />
          </Tile>
      </div>
      {areAllShown ? (
        <>
          <p className="mb-1 mt-3 text-[13px] font-medium leading-[19px] text-gray-500">
            These cannot be filled in. Save the QR code first and choose it in the scanner of the bank, or paste the
            account number that we copy for you.
          </p>
          <div className="grid grid-cols-3">
            {OTHER_APPS.map((app) => (
              <BankTile key={app.id} app={app} onPress={open} />
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}

function BankTile({ app, onPress }: { app: BankApp; onPress: (app: BankApp) => Promise<void> }) {
  return (
    <Tile label={app.name} onPress={() => void onPress(app)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={app.logo} alt="" loading="lazy" className="h-9 w-[68px] object-contain" />
      {app.isFilledIn ? (
        <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-lime-500 text-white">
          <Zap className="h-[9px] w-[9px]" fill="currentColor" />
        </span>
      ) : null}
    </Tile>
  );
}

function Tile({ label, onPress, children }: { label: string; onPress: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onPress} className="flex min-w-0 flex-col items-center px-1 py-2 transition active:scale-95">
      <span className="relative flex h-14 w-20 items-center justify-center rounded-[18px] border border-gray-200 bg-white">
        {children}
      </span>
      <span className="mt-1.5 w-full truncate text-center text-[11px] font-bold text-gray-600">{label}</span>
    </button>
  );
}

interface DetailProps {
  label: string;
  value?: string;
  /** What is copied, when it is not the value itself. */
  copied?: string;
  /** Adds the button that copies. */
  what?: string;
  isLast?: boolean;
}

function Detail({ label, value, copied = value, what, isLast }: DetailProps) {
  return (
    <div className={`flex items-center gap-3 py-2.5 ${isLast ? "" : "border-b border-gray-100"}`}>
      <div className="min-w-0 flex-1">
        <div className="text-[10px] font-bold uppercase tracking-wider text-gray-400">{label}</div>
        <div className="mt-0.5 break-words text-[15px] font-bold text-[#1A1A1A]">{value ?? "…"}</div>
      </div>
      {what && copied ? (
        <button
          onClick={() => void copy(copied, what)}
          aria-label={`Copy ${what}`}
          className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-gray-600 transition hover:bg-gray-200 active:scale-90"
        >
          <Copy className="h-3.5 w-3.5" />
        </button>
      ) : null}
    </div>
  );
}

/** The money is there. */
function Paid({ amount, onDone }: { amount: number; onDone: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onDone, PAID_MS);
    return () => clearTimeout(timer);
  }, [onDone]);
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-8 pb-16 text-center">
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 16, mass: 0.8 }}
        className="flex h-24 w-24 items-center justify-center rounded-full bg-lime-500 text-white shadow-[0_16px_30px_-8px_rgba(132,204,22,0.55)]"
      >
        <Check className="h-12 w-12" strokeWidth={3.5} />
      </motion.div>
      <h3 className="mt-6 text-2xl font-extrabold tracking-tight text-[#1A1A1A]">Payment received</h3>
      <p className="mt-2 text-[15px] font-medium leading-[22px] text-gray-500">
        We got your {formatVnd(amount)}. Your order is on its way to the store.
      </p>
    </div>
  );
}

/** Cancelled, or not paid in time. */
function Over({ onClose }: { onClose: () => void }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-8 pb-16 text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gray-200 text-gray-500">
        <Clock className="h-9 w-9" />
      </div>
      <h3 className="mt-6 text-[22px] font-extrabold tracking-tight text-[#1A1A1A]">This order is over</h3>
      <p className="mt-2 max-w-md text-[15px] font-medium leading-[22px] text-gray-500">
        Please do not pay any more. If you have paid already, the money goes to your Eatzy wallet.
      </p>
      <button
        onClick={onClose}
        className="mt-6 h-12 rounded-[20px] bg-[#1A1A1A] px-8 text-base font-bold text-white transition hover:bg-black active:scale-95"
      >
        Close
      </button>
    </div>
  );
}
