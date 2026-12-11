const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const ts = require('typescript');
const file = path.resolve(__dirname, '../packages/ui/src/notifications/inbox-controller.ts');
const mod = new Module(file);
mod._compile(ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: {
  module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020,
}}).outputText, file);
const { InboxController } = mod.exports;
const item = id => ({ id, notification: { notificationId: id, message: `Order ${id}` }, createdAt: '2026-11-26T10:00:00Z', readAt: null });
const page = (ids, cursor = null) => ({ data: { items: ids.map(item), nextBeforeId: cursor, hasMore: cursor !== null } });
const deferred = () => { let resolve; const promise = new Promise(r => { resolve = r; }); return { promise, resolve }; };

test('opening as read displays confirmed read receipts and preserves newly arrived unread items', async () => {
  const calls = [];
  const latest = page([2, 1]);
  latest.data.items[1].readAt = '2026-11-26T10:01:00Z';
  const controller = new InboxController({
    list: async () => { calls.push('list'); return latest; },
    markAllRead: async () => { calls.push('mark-all'); },
  }, () => {});
  await controller.markAllRead();
  assert.deepEqual(calls, ['mark-all', 'list']);
  assert.deepEqual(controller.state.items.filter(row => !row.readAt).map(row => row.id), [2]);
});

test('login loads newest, cursor loads history, notification IDs deduplicate', async () => {
  const calls = [];
  const controller = new InboxController({ list: async before => {
    calls.push(before); return before ? page([8, 7]) : page([10, 9, 8], 8);
  }, markRead: async () => {} }, () => {});
  await controller.load(); await controller.load(true);
  assert.deepEqual(calls, [undefined, 8]);
  assert.deepEqual(controller.state.items.map(row => row.id), [10, 9, 8, 7]);
  assert.equal(controller.state.hasMore, false);
});
test('reconnect refresh wins over an older pagination request', async () => {
  const pending = deferred();
  let calls = 0;
  const controller = new InboxController({ list: async () => {
    calls++; return calls === 1 ? page([10], 10) : calls === 2 ? pending.promise : page([12, 11, 10]);
  }, markRead: async () => {} }, () => {});
  await controller.load(); const older = controller.load(true); await controller.load();
  pending.resolve(page([9, 8])); await older;
  assert.deepEqual(controller.state.items.map(row => row.id), [12, 11, 10]);
});
test('disposed account ignores pending list and read completions', async () => {
  const pendingList = deferred(), pendingRead = deferred();
  let changes = 0, calls = 0;
  const controller = new InboxController({ list: async () => ++calls === 1 ? page([1]) : pendingList.promise,
    markRead: () => pendingRead.promise }, () => changes++);
  await controller.load(); const read = controller.markRead(1); const load = controller.load();
  controller.dispose(); const before = changes;
  pendingList.resolve(page([2])); pendingRead.resolve(); await Promise.all([read, load]);
  assert.equal(changes, before);
  assert.deepEqual(controller.state.items.map(row => row.id), [1]);
});
test('read failures stay unread and allow retry; duplicate clicks issue one command', async () => {
  const pending = deferred(); let calls = 0;
  const controller = new InboxController({ list: async () => page([1]), markRead: async () => {
    calls++; if (calls === 1) throw new Error('offline'); return pending.promise;
  } }, () => {});
  await controller.load(); await controller.markRead(1);
  assert.equal(controller.state.items[0].readAt, null);
  assert.ok(controller.state.error);
  const read = controller.markRead(1); await controller.markRead(1);
  assert.equal(calls, 2); pending.resolve(); await read;
  assert.ok(controller.state.items[0].readAt);
});
test('read committed during stale refresh is not reverted to unread', async () => {
  const pending = deferred(); let calls = 0;
  const controller = new InboxController({ list: async () => ++calls === 1 ? page([1]) : pending.promise,
    markRead: async () => {} }, () => {});
  await controller.load(); const refresh = controller.load(); await controller.markRead(1);
  pending.resolve(page([1])); await refresh;
  assert.ok(controller.state.items[0].readAt);
});
test('invalid cursor and mismatched identity fail safely while preserving previous rows', async () => {
  const badPages = [page([1], 10), { data: { items: [{ ...item(9), notification: { notificationId: 99 } }], hasMore: false } }];
  for (const bad of badPages) {
    let calls = 0;
    const controller = new InboxController({ list: async () => ++calls === 1 ? page([10], 10) : bad, markRead: async () => {} }, () => {});
    await controller.load(); await controller.load(true);
    assert.ok(controller.state.error); assert.equal(controller.state.items[0].id, 10);
    assert.equal(controller.state.busy, false);
  }
});
