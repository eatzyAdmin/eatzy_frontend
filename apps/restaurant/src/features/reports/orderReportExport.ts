import type { OrderReportItemDTO } from '@repo/types';

function cell(value: unknown): string {
  if (typeof value === 'number' && !Number.isFinite(value)) throw new Error('Report contains an invalid number');
  let text = value == null ? '' : String(value);
  if (typeof value === 'string' && (/^[\s\u0000-\u001f\u200b-\u200f]*[=+@-]/.test(text) || /^[\t\r\n]/.test(text))) text = "'" + text;
  return '"' + text.replace(/"/g, '""') + '"';
}

/** Exports the bounded, owner-scoped order details API, never a visible UI page or a fake PDF. */
export function orderReportCsv(orders: OrderReportItemDTO[]): string {
  if (!Array.isArray(orders) || orders.length > 500) throw new Error('Report must contain at most 500 orders');
  const ids = new Set<string>();
  const rows: unknown[][] = [['Order ID', 'Order code', 'Customer', 'Phone', 'Created at', 'Delivered at', 'Status', 'Payment method', 'Payment status', 'Food subtotal', 'Delivery fee', 'Discount', 'Total', 'Items', 'Cancellation reason']];
  for (const order of orders) {
    const id = String(order?.id ?? '');
    if (!/^[1-9][0-9]*$/.test(id) || ids.has(id)) throw new Error('Report contains an invalid or duplicate order');
    ids.add(id);
    rows.push([id, order.orderCode, order.customerName, order.customerPhone, order.orderTime, order.deliveredTime,
      order.status, order.paymentMethod, order.paymentStatus, order.subtotal, order.deliveryFee,
      order.discountAmount, order.totalAmount, order.itemsCount, order.cancellationReason]);
  }
  return '\uFEFF' + rows.map(row => row.map(cell).join(',')).join('\r\n') + '\r\n';
}
