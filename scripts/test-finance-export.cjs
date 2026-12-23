const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const ts = require('typescript');
const filename = path.resolve(__dirname, '../apps/super-admin/src/features/finance/financeExport.ts');
const mod = new Module(filename);
mod.filename = filename;
mod._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), { compilerOptions: {
  module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020,
}}).outputText, filename);
const { loadFinanceExport, financeCsv } = mod.exports;
const row = id => ({ id, wallet: { user: { id: 7, name: null } }, amount: -12000,
  balanceAfter: 34000, description: 'Món "mì", ngon\nDòng hai', createdAt: '2026-11-26T10:00:00Z',
  transactionType: 'PAYMENT', status: 'SUCCESS' });
const response = (page, total, result) => ({ data: { result, meta: { page, total } } });

test('filtered export includes unloaded pages and forwards literal search and sort', async () => {
  const calls = [];
  const rows = await loadFinanceExport(async params => {
    calls.push(params);
    return response(params.page, 101, params.page === 1
      ? Array.from({ length: 100 }, (_, i) => row(i + 1)) : [row(101)]);
  }, { search: "O'Reilly 100%_", filter: "status:'SUCCESS'", sort: 'createdAt,desc' });
  assert.equal(rows.length, 101);
  assert.deepEqual(calls.map(call => call.page), [1, 2]);
  assert.ok(calls.every(call => call.size === 100 && call.search === "O'Reilly 100%_" && call.filter === "status:'SUCCESS'"));
});
test('over-limit report fails before fetching further pages, never truncates', async () => {
  let calls = 0;
  await assert.rejects(loadFinanceExport(async () => { calls++; return response(1, 501, [row(1)]); }, {}), /at most 500/);
  assert.equal(calls, 1);
});
test('changing pages, duplicate rows and failed requests do not produce partial exports', async () => {
  for (const mode of ['total', 'duplicate', 'denied', 'empty']) {
    await assert.rejects(loadFinanceExport(async ({ page }) => {
      if (page === 1) return response(page, 101, Array.from({ length: 100 }, (_, i) => row(i + 1)));
      if (mode === 'denied') throw new Error('Access denied');
      return response(page, mode === 'total' ? 102 : 101, mode === 'empty' ? [] : [row(1)]);
    }, {}));
  }
});
test('CSV preserves Vietnamese, quotes, line breaks, numeric signs and ID fallback', () => {
  const csv = financeCsv([row(8)], ['description', 'amount', 'userName']);
  assert.equal(csv, '\uFEFF"Audit Log","Transferred Amount (VND)","Owner Name"\r\n"Món ""mì"", ngon\nDòng hai","-12000","User #7"\r\n');
});
test('CSV neutralizes spreadsheet formulas supplied in text cells', () => {
  for (const value of ['=HYPERLINK("bad")', '+SUM(1)', '-1+2', '@SUM(1)', '  =1', '\tcommand', '\rcommand']) {
    const csv = financeCsv([{ ...row(1), description: value }], ['description']);
    assert.ok(csv.split('\r\n')[1].startsWith('"\''), value);
  }
});
test('empty report is a valid header-only CSV and invalid columns are refused', async () => {
  assert.deepEqual(await loadFinanceExport(async () => response(1, 0, []), {}), []);
  assert.equal(financeCsv([], ['id']), '\uFEFF"Reference ID"\r\n');
  for (const columns of [[], ['__proto__'], ['id', 'id']]) assert.throws(() => financeCsv([], columns));
});
