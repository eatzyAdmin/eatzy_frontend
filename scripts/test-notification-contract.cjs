const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const ts = require('typescript');

test('inbox cursor and read commands preserve backend contracts and do not send an owner', async () => {
  const calls = [];
  const page = { data: { items: [], nextBeforeId: null, hasMore: false } };
  const source = path.resolve(__dirname, '../packages/api/src/notification.ts');
  const mod = new Module(source);
  mod.require = id => {
    assert.equal(id, './http');
    return { http: {
      get: async (...args) => { calls.push(['GET', ...args]); return page; },
      put: async (...args) => { calls.push(['PUT', ...args]); return ''; },
    } };
  };
  mod._compile(ts.transpileModule(fs.readFileSync(source, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText, source);
  const api = mod.exports.notificationApi;
  assert.equal(await api.list(), page);
  assert.equal(await api.list(42, 20), page);
  assert.equal(await api.markRead(17), undefined);
  assert.equal(await api.markAllRead(), undefined);
  assert.deepEqual(calls, [
    ['GET', '/api/v1/notifications', { params: { beforeId: undefined, size: 50 } }],
    ['GET', '/api/v1/notifications', { params: { beforeId: 42, size: 20 } }],
    ['PUT', '/api/v1/notifications/17/read'],
    ['PUT', '/api/v1/notifications/read-all'],
  ]);
});

test('private API routes precede default cache in each installed PWA worker', () => {
  for (const app of ['customer', 'driver', 'restaurant']) {
    const source = fs.readFileSync(path.resolve(__dirname, `../apps/${app}/src/sw.ts`), 'utf8');
    assert.ok(source.includes('handler: new NetworkOnly()'));
    assert.ok(source.indexOf('url.pathname.startsWith("/api/proxy/")') < source.indexOf('...defaultCache'));
  }
});
