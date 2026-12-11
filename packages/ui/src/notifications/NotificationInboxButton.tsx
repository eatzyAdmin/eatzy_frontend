'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { BellRing, MessageSquare, X } from 'lucide-react';
import { InboxController, type InboxSource, type InboxState } from './inbox-controller';

interface NotificationInboxButtonProps {
  source: InboxSource;
  className?: string;
  messages?: { onOpen: () => void; unreadCount?: number };
}

/** Mount with key={user.id} only after account validation. */
export function NotificationInboxButton({ source, className, messages }: NotificationInboxButtonProps) {
  const [state, setState] = useState<InboxState>({ items: [], cursor: null, hasMore: false, busy: false, error: '' });
  const [open, setOpen] = useState(false);
  const controller = useRef<InboxController | undefined>(undefined);
  const panel = useRef<HTMLDialogElement>(null);
  const titleId = useId();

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

  useEffect(() => {
    if (open) {
      panel.current?.showModal();
      void controller.current?.markAllRead();
    } else {
      panel.current?.close();
    }
  }, [open]);

  const unreadMessages = messages?.unreadCount ?? 0;
  const unread = state.items.filter(item => !item.readAt).length + unreadMessages;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={unread ? `Mở thông báo, ${unread} mục chưa đọc đã tải` : 'Mở thông báo'}
        aria-haspopup="dialog"
        aria-expanded={open}
        className={`isolate grid shrink-0 place-items-center border transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${className ?? 'fixed right-4 top-24 z-[70] h-11 w-11 rounded-full bg-white text-gray-900 shadow-lg'}`}
      >
        <BellRing aria-hidden="true" size={20} strokeWidth={2.3} />
        {unread > 0 && (
          <span aria-hidden="true" className="absolute -right-1 -top-1 min-w-5 rounded-full border border-white bg-lime-300 px-1 text-center text-[10px] font-bold leading-[18px] tabular-nums text-gray-950">
            {unread > 99 ? '99+' : unread}
          </span>
        )}
      </button>

      <dialog
        ref={panel}
        aria-labelledby={titleId}
        onCancel={event => { event.preventDefault(); setOpen(false); }}
        onClick={event => { if (event.target === event.currentTarget) setOpen(false); }}
        className="m-auto max-h-[85dvh] w-[calc(100%-2rem)] max-w-md overflow-hidden rounded-[28px] border border-white bg-white p-0 text-gray-900 shadow-2xl backdrop:bg-black/40"
      >
        <div className="flex max-h-[85dvh] flex-col">
          <div className="flex shrink-0 items-center justify-between border-b border-gray-100 px-5 py-4">
            <h2 id={titleId} className="text-xl font-bold">Thông báo</h2>
            <button type="button" aria-label="Đóng thông báo" className="grid h-9 w-9 place-items-center rounded-full bg-gray-100 hover:bg-gray-200" onClick={() => setOpen(false)}>
              <X size={18} aria-hidden="true" />
            </button>
          </div>

          <div className="min-h-0 overflow-y-auto px-5 pb-5">
            {messages && (
              <button
                type="button"
                className="my-4 flex w-full items-center gap-3 rounded-2xl bg-gray-100 px-4 py-3 text-left text-sm font-semibold hover:bg-gray-200"
                onClick={() => { setOpen(false); messages.onOpen(); }}
              >
                <MessageSquare size={18} aria-hidden="true" />
                Tin nhắn
                {unreadMessages > 0 && <span className="ml-auto rounded-full bg-lime-200 px-2 text-xs">{unreadMessages}</span>}
              </button>
            )}
            {state.error && (
              <div role="alert" className="mt-4 text-sm text-red-700">
                {state.error}{' '}
                <button type="button" disabled={state.busy} onClick={() => void controller.current?.markAllRead()} className="font-semibold underline">Thử lại</button>
              </div>
            )}
            {state.items.length === 0 && !state.error && (
              <p role="status" className="py-8 text-center text-sm text-gray-500">
                {state.busy ? 'Đang tải thông báo…' : 'Chưa có thông báo.'}
              </p>
            )}
            <ul className="mt-4 space-y-2">
              {state.items.map(item => (
                <li key={item.id} className={`rounded-2xl border px-4 py-3 text-sm ${item.readAt ? 'border-gray-100 bg-gray-50' : 'border-lime-100 bg-lime-50'}`}>
                  {item.notification.title && <h3 className="font-bold">{item.notification.title}</h3>}
                  <p className="whitespace-pre-wrap break-words">{item.notification.message}</p>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <time dateTime={item.createdAt} className="text-gray-600">{new Date(item.createdAt).toLocaleString('vi-VN')}</time>
                    {!item.readAt && (
                      <button type="button" onClick={() => void controller.current?.markRead(item.id)} className="font-semibold text-lime-800 underline underline-offset-2">
                        Đánh dấu đã đọc
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
            {state.hasMore && (
              <button type="button" disabled={state.busy} onClick={() => void controller.current?.load(true)} className="mt-4 w-full rounded-2xl border px-4 py-2 text-sm font-semibold hover:bg-gray-50 disabled:opacity-50">
                {state.busy ? 'Đang tải…' : 'Tải thông báo cũ hơn'}
              </button>
            )}
          </div>
        </div>
      </dialog>
    </>
  );
}
