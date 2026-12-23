'use client';
import { useEffect } from 'react';
import { useSocket } from './SocketProvider';

/** Durable HTTP inbox is the source; socket messages only trigger a refresh. */
export function InboxRefreshBridge() {
  const { connected, subscribe } = useSocket();
  useEffect(() => {
    if (!connected) return;
    const refresh = () => window.dispatchEvent(new Event('eatzy:inbox-refresh'));
    const cleanups = ['/user/queue/orders', '/user/queue/system'].map(destination => subscribe(destination, refresh));
    refresh();
    return () => cleanups.forEach(cleanup => cleanup());
  }, [connected, subscribe]);
  return null;
}
