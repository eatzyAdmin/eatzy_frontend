import type { WalletTransactionResponse, WalletTransactionsBackendRes } from '@repo/types';

export const FINANCE_EXPORT_LIMIT = 500;
export const FINANCE_EXPORT_COLUMNS = {
  id: 'Reference ID', createdAt: 'Process Date', transactionType: 'Entry Type',
  status: 'Audit Status', userName: 'Owner Name', description: 'Audit Log',
  amount: 'Transferred Amount (VND)', balanceAfter: 'Running Balance (VND)',
} as const;
export type FinanceExportColumn = keyof typeof FINANCE_EXPORT_COLUMNS;
export type FinanceExportScope = 'current' | 'all';
type Query = { search?: string; filter?: string; sort?: string };
type FetchPage = (params: Query & { page: number; size: number }) => Promise<WalletTransactionsBackendRes>;

// Bound the export and fetch it fully before downloading. Pagination is not a DB snapshot.
export async function loadFinanceExport(fetchPage: FetchPage, query: Query) {
  const rows: WalletTransactionResponse[] = [];
  const ids = new Set<number>();
  let expectedTotal: number | undefined;
  for (let page = 1; page <= FINANCE_EXPORT_LIMIT / 100; page++) {
    const response = await fetchPage({ ...query, page, size: 100 });
    const data = response.data;
    if (!data || !Array.isArray(data.result) || !data.meta) throw new Error('Invalid ledger response. Please retry.');
    const total = data.meta.total;
    if (!Number.isSafeInteger(total) || total < 0 || data.meta.page !== page) throw new Error('Invalid ledger pagination.');
    if (total > FINANCE_EXPORT_LIMIT) throw new Error(`Export supports at most ${FINANCE_EXPORT_LIMIT} rows. Narrow your filters.`);
    if (expectedTotal !== undefined && total !== expectedTotal) throw new Error('Ledger changed during export. Please retry.');
    expectedTotal = total;
    for (const row of data.result) {
      if (ids.has(row.id)) throw new Error('Ledger changed during export. Please retry.');
      ids.add(row.id);
      rows.push(row);
    }
    if (rows.length === total) return rows;
    if (rows.length > total || data.result.length === 0) throw new Error('Incomplete ledger response. Please retry.');
  }
  throw new Error('Incomplete ledger response. Please retry.');
}

function cell(value: unknown): string {
  let text = value == null ? '' : String(value);
  // CSV quoting alone cannot prevent spreadsheet formula execution.
  if (typeof value !== 'number' && (/^\s*[=+@-]/.test(text) || /^[\t\r\n]/.test(text))) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

export function financeCsv(rows: WalletTransactionResponse[], columns: string[]): string {
  if (!columns.length || new Set(columns).size !== columns.length ||
      columns.some(key => !Object.prototype.hasOwnProperty.call(FINANCE_EXPORT_COLUMNS, key))) throw new Error('Select valid export columns.');
  const selected = columns as FinanceExportColumn[];
  const lines = [selected.map(key => cell(FINANCE_EXPORT_COLUMNS[key])).join(',')];
  for (const row of rows) lines.push(selected.map(key => cell(key === 'userName'
    ? row.wallet.user.name ?? `User #${row.wallet.user.id}` : row[key])).join(','));
  return '\uFEFF' + lines.join('\r\n') + '\r\n';
}

export function downloadFinanceCsv(csv: string) {
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `eatzy-ledger-${new Date().toISOString().replace(/[:.]/g, '-')}.csv`;
  document.body.appendChild(link);
  try { link.click(); } finally {
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}
