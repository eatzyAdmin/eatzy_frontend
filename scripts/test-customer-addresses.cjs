const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const ts = require('typescript');

function hook(actor, getMyAddresses) {
  const file = path.resolve(__dirname, '../apps/customer/src/features/profile/hooks/useCustomerAddresses.ts');
  let query;
  const mod = new Module(file);
  const dependencies = {
    '@tanstack/react-query': { useQuery: config => { query = config; return {}; }, useMutation: () => ({}), useQueryClient: () => ({}) },
    '@repo/api': { addressApi: { getMyAddresses } },
    '@/components/DynamicIslandToast': { sileo: {} },
    '@/features/auth/hooks/useAuth': { useAuth: () => ({ user: actor, isAuthenticated: !!actor }) },
    react: { useCallback: fn => fn },
  };
  mod.require = id => { assert.ok(Object.hasOwn(dependencies, id), id); return dependencies[id]; };
  mod._compile(ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: {
    module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020,
  }}).outputText, file);
  mod.exports.useCustomerAddresses();
  return query;
}
test('address cache belongs to the authenticated actor and is disabled after logout', () => {
  const alice = hook({ id: 18 }, async () => ({ data: [] }));
  const bob = hook({ id: 19 }, async () => ({ data: [] }));
  assert.notDeepEqual(alice.queryKey, bob.queryKey);
  assert.equal(hook(null, async () => ({ data: [] })).enabled, false);
});
test('saved addresses use the actual response; malformed data is not an empty list', async () => {
  const rows = [{ id: 1, label: 'DEMO', latitude: 10.883, longitude: 106.7815 }];
  assert.equal(await hook({ id: 18 }, async () => ({ data: rows })).queryFn(), rows);
  for (const data of [undefined, null, { result: [] }])
    await assert.rejects(hook({ id: 18 }, async () => ({ data })).queryFn(), /Invalid address response/);
});
test('API denial stays an error so the UI can offer retry instead of claiming no addresses', async () => {
  const failure = new Error('Access denied');
  await assert.rejects(hook({ id: 18 }, async () => { throw failure; }).queryFn(), error => error === failure);
});
