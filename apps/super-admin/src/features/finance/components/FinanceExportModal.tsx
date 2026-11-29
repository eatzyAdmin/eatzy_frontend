'use client';

import { useEffect, useRef, useState } from 'react';
import { FINANCE_EXPORT_COLUMNS, FINANCE_EXPORT_LIMIT, type FinanceExportScope } from '../financeExport';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onExport: (scope: FinanceExportScope, columns: string[]) => Promise<void>;
}

export default function FinanceExportModal({ isOpen, onClose, onExport }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [scope, setScope] = useState<FinanceExportScope>('current');
  const [columns, setColumns] = useState<string[]>(Object.keys(FINANCE_EXPORT_COLUMNS));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const exporting = useRef(false);
  useEffect(() => {
    if (isOpen) { setError(''); dialog.current?.showModal(); }
    else dialog.current?.close();
  }, [isOpen]);

  const submit = async () => {
    if (exporting.current || !columns.length) return;
    exporting.current = true;
    setBusy(true);
    setError('');
    try { await onExport(scope, columns); onClose(); }
    catch (failure) { setError(failure instanceof Error ? failure.message : 'Export failed. Please retry.'); }
    finally { exporting.current = false; setBusy(false); }
  };

  return (
    <dialog ref={dialog} aria-labelledby="finance-export-title"
      onCancel={event => { event.preventDefault(); if (!busy) onClose(); }}
      className="w-full max-w-xl rounded-3xl p-8 backdrop:bg-black/40">
      <h2 id="finance-export-title" className="text-2xl font-bold">Export ledger CSV</h2>
      <p className="mt-2 text-sm text-gray-600">UTF-8 CSV, opens in Excel. Maximum {FINANCE_EXPORT_LIMIT} rows; narrow filters for larger results. Values may change while the report is fetched.</p>
      <fieldset disabled={busy} className="my-5 space-y-2">
        <legend className="font-bold">Scope</legend>
        <label className="block"><input type="radio" name="ledger-export-scope" checked={scope === 'current'} onChange={() => setScope('current')} /> Current filters and search (including unloaded pages)</label>
        <label className="block"><input type="radio" name="ledger-export-scope" checked={scope === 'all'} onChange={() => setScope('all')} /> All history (up to {FINANCE_EXPORT_LIMIT} rows)</label>
      </fieldset>
      <fieldset disabled={busy} className="grid grid-cols-2 gap-3">
        <legend className="mb-2 font-bold">Columns</legend>
        {Object.entries(FINANCE_EXPORT_COLUMNS).map(([key, label]) => (
          <label key={key}><input type="checkbox" checked={columns.includes(key)} onChange={() => setColumns(previous => previous.includes(key) ? previous.filter(value => value !== key) : [...previous, key])} /> {label}</label>
        ))}
      </fieldset>
      {error && <p role="alert" className="mt-4 text-red-700">{error}</p>}
      <div className="mt-6 flex justify-end gap-4">
        <button disabled={busy} onClick={onClose} className="rounded-xl border px-4 py-2">Cancel</button>
        <button disabled={busy || !columns.length} onClick={submit} className="rounded-xl bg-gray-900 px-4 py-2 text-white disabled:opacity-50">{busy ? 'Exporting…' : 'Download CSV'}</button>
      </div>
    </dialog>
  );
}
