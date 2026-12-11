export interface InboxEntry {
  id: number;
  notification: { notificationId: number; message: string; title?: string };
  createdAt: string;
  readAt: string | null;
}
interface Page { items: InboxEntry[]; nextBeforeId: number | null; hasMore: boolean }
export interface InboxSource {
  list: (beforeId?: number, size?: number) => Promise<{ data?: Page }>;
  markRead: (id: number) => Promise<void>;
  markAllRead: () => Promise<void>;
}
export interface InboxState {
  items: InboxEntry[]; cursor: number | null; hasMore: boolean; busy: boolean; error: string;
}

/** One instance per authenticated account. No persistence across sessions. */
export class InboxController {
  state: InboxState = { items: [], cursor: null, hasMore: false, busy: false, error: '' };
  private generation = 0;
  private disposed = false;
  private reading = new Set<number>();
  constructor(private source: InboxSource, private changed: (state: InboxState) => void) {}
  private update(patch: Partial<InboxState>) {
    if (!this.disposed) { this.state = { ...this.state, ...patch }; this.changed(this.state); }
  }
  dispose() { this.disposed = true; this.generation++; }
  async load(older = false) {
    if (this.disposed || (older && (this.state.busy || !this.state.hasMore || this.state.cursor == null))) return;
    const before = older ? this.state.cursor! : undefined;
    const generation = ++this.generation;
    this.update({ busy: true, error: '' });
    try {
      const { data } = await this.source.list(before, 50);
      if (this.disposed || generation !== this.generation) return;
      if (!data || !Array.isArray(data.items) ||
          (data.hasMore && (!data.nextBeforeId || (before !== undefined && data.nextBeforeId >= before))))
        throw new Error('Invalid notification page');
      const items = new Map<number, InboxEntry>();
      for (const item of older ? this.state.items : []) items.set(item.id, item);
      for (const item of data.items) {
        if (!Number.isSafeInteger(item.id) || item.id < 1 || item.notification?.notificationId !== item.id)
          throw new Error('Invalid notification identity');
        const existing = this.state.items.find(row => row.id === item.id);
        items.set(item.id, { ...item, readAt: item.readAt ?? existing?.readAt ?? null });
      }
      this.update({ items: Array.from(items.values()).sort((a, b) => b.id - a.id),
        cursor: data.nextBeforeId, hasMore: data.hasMore });
    } catch {
      if (generation === this.generation) this.update({ error: 'Không tải được thông báo. Vui lòng thử lại.' });
    } finally {
      if (generation === this.generation) this.update({ busy: false });
    }
  }
  async markRead(id: number) {
    if (this.disposed || this.reading.has(id) || !this.state.items.some(item => item.id === id && !item.readAt)) return;
    this.reading.add(id);
    try {
      await this.source.markRead(id);
      this.update({ items: this.state.items.map(item => item.id === id ? { ...item, readAt: item.readAt ?? new Date().toISOString() } : item) });
    } catch { this.update({ error: 'Không đánh dấu đã đọc được. Vui lòng thử lại.' }); }
    finally { this.reading.delete(id); }
  }

  async markAllRead() {
    if (this.disposed) return;
    try {
      await this.source.markAllRead();
    } catch {
      await this.load();
      this.update({ error: 'Không đánh dấu tất cả đã đọc được.' });
      return;
    }
    await this.load();
  }
}
