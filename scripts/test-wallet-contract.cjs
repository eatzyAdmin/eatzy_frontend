const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const ts = require('typescript');

function load(file, dependencies) {
  const filename = path.resolve(__dirname, '..', file);
  const mod = new Module(filename);
  mod.filename = filename;
  mod.require = id => {
    if (Object.hasOwn(dependencies, id)) return dependencies[id];
    throw new Error(`Unexpected dependency ${id}`);
  };
  mod._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), { compilerOptions: {
    module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020,
  }}).outputText, filename);
  return mod.exports;
}
const apiFile = 'packages/api/src/wallet/wallet.api.ts';
const hookFile = 'apps/super-admin/src/features/finance/hooks/useTransactions.ts';

test('wallet client exposes only supported read contracts and no arbitrary money mutation', () => {
  const { walletApi } = load(apiFile, { '../http': { http: {} } });
  assert.deepEqual(Object.keys(walletApi).sort(),
    ['getAllTransactions', 'getMyWallet', 'getMyWalletTransactions', 'getWalletByUserId']);
});
test('admin wallet lookup preserves a missing wallet as null', async () => {
  const calls = [];
  const { walletApi } = load(apiFile, { '../http': { http: { get: async url => {
    calls.push(url); return { statusCode: 200, data: null };
  } } } });
  assert.equal((await walletApi.getWalletByUserId(33)).data, null);
  assert.deepEqual(calls, ['/api/v1/wallets/user/33']);
});
test('my history forwards the type filter and literal search as separate query parameters', async () => {
  const calls = [];
  const { walletApi } = load(apiFile, { '../http': { http: { get: async (url, options) => {
    calls.push([url, options.params]); return { data: { result: [] } };
  } } } });
  const params = { page: 1, filter: "transactionType:'PAYMENT'", search: "O'Reilly 100%_", transactionId: 9 };
  await walletApi.getMyWalletTransactions(params);
  assert.deepEqual(calls, [['/api/v1/wallet-transactions/my-transactions', params]]);
});

function hook(walletApi) {
  return load(hookFile, { '@tanstack/react-query': { useInfiniteQuery: config => config },
    '@repo/api': { walletApi } }).useTransactions;
}
test('ledger pagination begins at one and advances without repeating the first page', async () => {
  const pages = [];
  const useTransactions = hook({ getAllTransactions: async params => {
    pages.push(params.page); return { data: { result: [], meta: { page: params.page, pages: 3 } } };
  } });
  const query = useTransactions({ pageSize: 15 });
  assert.equal(query.initialPageParam, 1);
  let next = query.initialPageParam;
  while (next !== undefined) next = query.getNextPageParam(await query.queryFn({ pageParam: next }));
  assert.deepEqual(pages, [1, 2, 3]);
  assert.notDeepEqual(query.queryKey, useTransactions({ pageSize: 20 }).queryKey);
});
test('search is sent as literal text separately from the advanced filter', async () => {
  const calls = [];
  const useTransactions = hook({ getAllTransactions: async params => {
    calls.push(params); return { data: { result: [], meta: { page: 1, pages: 1 } } };
  } });
  const text = "O'Reilly 100%_";
  await useTransactions({ searchTerm: text, filter: "status : 'SUCCESS'" }).queryFn({});
  assert.deepEqual(calls, [{ page: 1, size: 10, search: text, filter: "status : 'SUCCESS'", sort: 'createdAt,desc' }]);
});
