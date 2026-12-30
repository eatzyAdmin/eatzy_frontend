const EVENT = "openBankTransfer";
/** For the page that comes next: the window with the QR code is not on the checkout. */
const PENDING = "pending_bank_transfer";

/** Shows the QR code of an order that was just placed, or of one that is still to be paid. */
export function openTransfer(orderId: number) {
  sessionStorage.setItem(PENDING, String(orderId));
  window.dispatchEvent(new Event(EVENT));
}

/** Runs `onOpen` for the order that is waiting to be shown, and for each one after that. */
export function onOpenTransfer(onOpen: (orderId: number) => void) {
  const take = () => {
    const orderId = Number(sessionStorage.getItem(PENDING));
    sessionStorage.removeItem(PENDING);
    if (orderId) onOpen(orderId);
  };
  take();
  window.addEventListener(EVENT, take);
  return () => window.removeEventListener(EVENT, take);
}
