import type { OrderReportItemDTO } from '@repo/types';

export function dashboardOrderMetrics(data: { totalOrders: number; completedOrders: number; cancelledOrders: number }) {
  const activeCount = Math.max(0, data.totalOrders - data.completedOrders - data.cancelledOrders);
  const percent = (count: number) => data.totalOrders > 0 ? count * 100 / data.totalOrders : 0;
  return { completedRate: percent(data.completedOrders), cancelledRate: percent(data.cancelledOrders), activeCount, activeRate: percent(activeCount) };
}

/** Display-only summaries of the owner-scoped orders returned for the selected creation period. */
export function orderReportMetrics(orders: OrderReportItemDTO[]) {
  const hourlyDistribution = Array.from({ length: 24 }, (_, hour) => ({ hour: `${hour}:00`, count: 0 }));
  const payments = new Map<string, number>();
  const hourFormat = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', hourCycle: 'h23' });
  let delivered = 0, cancelled = 0, settledGmv = 0;
  for (const order of orders) {
    if (order.status === 'DELIVERED') delivered++;
    if (order.status === 'CANCELLED' || order.status === 'REJECTED') cancelled++;
    if (order.status === 'DELIVERED' && order.paymentStatus === 'PAID') settledGmv += order.totalAmount;
    const method = order.paymentMethod || 'Chưa xác định';
    payments.set(method, (payments.get(method) ?? 0) + 1);
    const hour = Number(hourFormat.format(new Date(order.orderTime)));
    hourlyDistribution[hour].count++;
  }
  const paymentDistribution = [...payments].map(([name, value]) => ({ name, value }));
  const peak = hourlyDistribution.reduce((best, row) => row.count > best.count ? row : best);
  return { total: orders.length, delivered, cancelled, settledGmv, paymentDistribution,
    hourlyDistribution, peak: peak.count ? peak : null };
}
