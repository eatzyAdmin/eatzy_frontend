'use client';

import { useEffect, useRef, useState } from 'react';
import { Bell, X } from 'lucide-react';
import { InboxController, type InboxSource, type InboxState } from './inbox-controller';

/** Mount with key={user.id} only after account validation. */
export function NotificationInboxButton({ source }: { source: InboxSource }) {
  const [state, setState] = useState<InboxState>({ items: [], cursor: null, hasMore: false, busy: false, error: '' });
  const [open, setOpen] = useState(false);
  const controller = useRef<InboxController | undefined>(undefined);
  const panel = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const current = new InboxController(source, setState);
    controller.current = current;
    const refresh = () => { if (document.visibilityState === 'visible') void current.load(); };
    refresh();
    window.addEventListener('online', refresh);
    window.addEventListener('focus', refresh);
    window.addEventListener('eatzy:inbox-refresh', refresh);
    document.addEventListener('visibilitychange', refresh);
    const timer = window.setInterval(refresh, 30000);
    return () => {
      current.dispose();
      window.clearInterval(timer);
      window.removeEventListener('online', refresh);
      window.removeEventListener('focus', refresh);
      window.removeEventListener('eatzy:inbox-refresh', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [source]);
  useEffect(() => { if (open) { panel.current?.showModal(); void controller.current?.load(); } else panel.current?.close(); }, [open]);
  const unread = state.items.filter(item => !item.readAt).length;
  return <>
    <button onClick={() => setOpen(true)} aria-label="Mở hộp thông báo" className="fixed right-4 top-24 z-[70] flex items-center gap-1 rounded-full border bg-white p-3 text-gray-900 shadow-lg">
      <Bell size={20} />{unread > 0 && <span className="rounded-full bg-lime-200 px-2 text-xs">{unread}+</span>}
    </button>
    <dialog ref={panel} aria-labelledby="inbox-title" onCancel={event => { event.preventDefault(); setOpen(false); }} className="max-h-[80vh] w-full max-w-lg rounded-3xl p-6 backdrop:bg-black/40">
      <div className="flex items-center justify-between"><h2 id="inbox-title" className="text-xl font-bold">Thông báo</h2><button aria-label="Đóng thông báo" onClick={() => setOpen(false)}><X size={22} /></button></div>
      <p className="mt-2 text-sm text-gray-500">Thông báo trong 30 ngày. Số chưa đọc tính trên các dòng đã tải.</p>
      {state.error && <p role="alert" className="my-3 text-red-700">{state.error}</p>}
      <button disabled={state.busy} onClick={() => void controller.current?.load()} className="my-3 underline disabled:opacity-50">{state.busy ? 'Đang tải…' : 'Làm mới'}</button>
      {!state.busy && !state.error && state.items.length === 0 && <p>Chưa có thông báo.</p>}
      <ul className="space-y-3">{state.items.map(item => <li key={item.id} className={`rounded-xl border p-3 ${item.readAt ? 'bg-gray-50' : 'bg-lime-50'}`}>
        {item.notification.title && <h3 className="font-bold">{item.notification.title}</h3>}
        <p className="whitespace-pre-wrap">{item.notification.message}</p>
        <time dateTime={item.createdAt} className="text-xs text-gray-500">{new Date(item.createdAt).toLocaleString('vi-VN')}</time>
        {!item.readAt && <button onClick={() => void controller.current?.markRead(item.id)} className="ml-3 text-sm underline">Đánh dấu đã đọc</button>}
      </li>)}</ul>
      {state.hasMore && <button disabled={state.busy} onClick={() => void controller.current?.load(true)} className="mt-4 rounded-xl border px-4 py-2 disabled:opacity-50">Tải thông báo cũ hơn</button>}
    </dialog>
  </>;
}
