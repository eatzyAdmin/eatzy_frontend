const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const ts = require('typescript');

function fixture(status, offlineFailure) {
  const calls = [], messages = [], cache = [];
  const source = path.resolve(__dirname, '../apps/driver/src/features/online/hooks/useDriverStatus.ts');
  const mod = new Module(source);
  mod.require = name => {
    if (name === 'react') return { useCallback: fn => fn };
    if (name === '@repo/api') return { driverApi: {
      goOnline: async () => { calls.push('online'); return { statusCode: 200, data: { status: 'AVAILABLE' } }; },
      goOffline: async () => {
        calls.push('offline');
        if (offlineFailure) throw offlineFailure;
        return { statusCode: 200, data: { status: 'OFFLINE' } };
      },
    } };
    if (name === '@tanstack/react-query') return {
      useQuery: () => ({ data: status, isLoading: false, error: null, refetch() {} }),
      useQueryClient: () => ({ setQueryData: (...args) => cache.push(args), invalidateQueries() {} }),
      useMutation: options => ({ isPending: false, error: null, mutateAsync: async () => {
        try { const data = await options.mutationFn(); options.onSuccess?.(data); return data; }
        catch (error) { options.onError?.(error); throw error; }
      } }),
    };
    if (name === '@/components/DynamicIslandToast') return { sileo: {
      success: data => messages.push({ type: 'success', ...data }),
      info: data => messages.push({ type: 'info', ...data }),
      error: data => messages.push({ type: 'error', ...data }),
    } };
    throw new Error(`Unexpected dependency: ${name}`);
  };
  mod._compile(ts.transpileModule(fs.readFileSync(source, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText, source);
  return { hook: mod.exports.useDriverStatus(), calls, messages, cache };
}

for (const status of ['AVAILABLE', 'UNAVAILABLE', 'BUSY']) {
  test(`${status} driver toggles offline, never submits an online/KYC command`, async () => {
    const { hook, calls } = fixture(status);
    assert.equal(hook.isOnline, true);
    await hook.toggleStatus();
    assert.deepEqual(calls, ['offline']);
  });
}

test('OFFLINE driver toggles online', async () => {
  const { hook, calls } = fixture('OFFLINE');
  assert.equal(hook.isOnline, false);
  await hook.toggleStatus();
  assert.deepEqual(calls, ['online']);
});

test('held-order validation is displayed without a success toast or optimistic offline cache write', async () => {
  const error = { statusCode: 400, message: 'Driver has an active order reservation' };
  const { hook, calls, cache, messages } = fixture('BUSY', error);
  await assert.rejects(hook.toggleStatus(), failure => failure === error);
  assert.deepEqual(calls, ['offline']);
  assert.deepEqual(cache, []);
  assert.equal(messages.length, 1);
  assert.equal(messages[0].type, 'error');
  assert.equal(messages[0].description, error.message);
});

test('background GPS uses the same online state, including BUSY deliveries', () => {
  const source = path.resolve(__dirname, '../apps/driver/src/app/(protected)/(normal)/context/DriverLocationContext.tsx');
  const tracking = [];
  let status;
  let isOnline;
  let pathname;
  const mod = new Module(source);
  mod.require = name => {
    if (name === '@repo/socket') return { useDriverLocationUpdate: (...args) => tracking.push(args) };
    if (name.includes('useDriverStatus')) return { useDriverStatus: () => ({ status, isOnline }) };
    if (name === 'next/navigation') return { usePathname: () => pathname };
    if (name === 'react') return { createContext: () => ({ Provider: Symbol() }) };
    if (name === 'react/jsx-runtime') return { jsx: () => null };
    throw new Error(name);
  };
  mod._compile(ts.transpileModule(fs.readFileSync(source, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX },
  }).outputText, source);
  for ([status, isOnline] of [['BUSY', true], ['AVAILABLE', true], ['UNAVAILABLE', true], ['OFFLINE', false]]) {
    for (pathname of ['/home', '/settings', '/history']) {
      mod.exports.DriverLocationProvider({ children: null });
      assert.deepEqual(tracking.pop(), [isOnline, undefined, pathname === '/home'], `${status} on ${pathname}`);
    }
  }
});
