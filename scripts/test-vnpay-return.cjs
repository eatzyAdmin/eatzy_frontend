const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const ts = require('typescript');
const file = path.resolve(__dirname, '../apps/customer/src/features/payment/vnpayReturn.ts');
const mod = new Module(file);
mod._compile(ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: {
  module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022,
}}).outputText, file);
const { readVnpayReturn, describeFailure } = mod.exports;
test('the result of VNPay is read from the address, without what belongs to the page', () => {
  const query = 'vnp_OrderInfo=Order+1%2F2&vnp_ResponseCode=24&vnp_SecureHash=ab';
  assert.deepEqual(readVnpayReturn(`?${query}&openDrawer=true`), { code: '24', query });
  for (const other of ['', '?openDrawer=true', '?vnp_ResponseCode=00']) assert.equal(readVnpayReturn(other), null);
});
test('a payment that was not made always has words for the customer', () => {
  for (const code of ['24', '11', '51', '99']) assert.ok(describeFailure(code).title);
});
