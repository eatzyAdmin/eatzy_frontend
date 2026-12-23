const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const ts = require('typescript');
function load(name, http) {
  const file = path.resolve(__dirname, '../packages/api/src', name);
  const mod = new Module(file);
  mod.filename = file;
  mod.require = id => { if (id === './http') return { http }; throw new Error(`Unexpected dependency ${id}`); };
  mod._compile(ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: {
    module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020,
  }}).outputText, file);
  return mod.exports;
}
const write = load('voucher-write.ts').toVoucherWriteRequest;
test('restricted restaurant scope uses IDs and strips response/server-owned fields', () => {
  const body = write({ id: 3, code: 'TEST', applyToAll: false, restaurantIds: [7],
    restaurants: [{ id: 9 }], remainingQuantity: 99, version: 500, totalQuantity: 100 }, false);
  assert.deepEqual(body.restaurantIds, [7]);
  for (const key of ['id', 'restaurants', 'remainingQuantity', 'version', 'applyToAll']) assert.equal(key in body, false);
});
test('editing quantity uses the signed adjustment rather than the displayed new total', () => {
  assert.equal(write({ id: 3, totalQuantity: 105, adjustment: 5 }, true).totalQuantity, 5);
  assert.equal(write({ id: 3, totalQuantity: 95, adjustment: -5 }, true).totalQuantity, -5);
  assert.equal(write({ id: 3, totalQuantity: 100 }, true).totalQuantity, 0);
});
test('global scope and optional dates keep the backend contract', () => {
  const body = JSON.parse(JSON.stringify(write({ applyToAll: true, restaurantIds: [7], startDate: '', endDate: '' }, false)));
  assert.deepEqual(body.restaurantIds, []);
  assert.equal('startDate' in body, false); assert.equal('endDate' in body, false);
});
test('missing or invalid restricted scope cannot silently become global', () => {
  for (const ids of [undefined, [], [0], [2, 2], [1.5]])
    assert.throws(() => write({ applyToAll: false, restaurantIds: ids }, false), RangeError);
});
test('invalid quantity and missing update identity are rejected locally', () => {
  for (const adjustment of [NaN, Infinity, 1.1, 2147483648])
    assert.throws(() => write({ id: 3, adjustment }, true), RangeError);
  assert.throws(() => write({ totalQuantity: -1 }, false), RangeError);
  assert.throws(() => write({}, true), RangeError);
});
test('active toggle uses GET then explicit PUT without replaying other fields', async () => {
  const calls = [];
  const http = { get: async path => { calls.push(['GET', path]); return { data: { id: 3, active: false, totalQuantity: 100 } }; },
    put: async (path, body) => { calls.push(['PUT', path, body]); return { data: body }; } };
  await load('voucher.ts', http).voucherApi.toggleVoucherActive(3);
  assert.deepEqual(calls, [['GET', '/api/v1/vouchers/3'], ['PUT', '/api/v1/vouchers', { id: 3, active: true }]]);
});
