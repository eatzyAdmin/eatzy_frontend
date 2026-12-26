// Dựng sơ đồ Mermaid (diagrams/*.mmd) thành PNG (figs/*.png) bằng Playwright + mermaid cục bộ.
// Dùng: node mmd.js [tên-không-đuôi ...]   (bỏ trống = dựng lại tất cả sơ đồ đã đổi)
const fs = require('fs'), path = require('path');
const ROOT = 'C:/Users/OWNER/source/Eatzy';
const { chromium } = require(ROOT + '/StructPaper/node_modules/.pnpm/playwright-core@1.64.1/node_modules/playwright-core');
const MERMAID = ROOT + '/Seminar các vấn đề hiện đại/ai-assisted-coding-slides/node_modules/mermaid/dist/mermaid.min.js';
const dDir = path.join(__dirname, 'diagrams'), fDir = path.join(__dirname, 'figs');
(async () => {
  const want = process.argv.slice(2);
  const files = fs.readdirSync(dDir).filter(f => f.endsWith('.mmd')).filter(f => !want.length || want.includes(f.replace('.mmd', '')));
  const todo = files.filter(f => want.length || !fs.existsSync(path.join(fDir, f.replace('.mmd', '.png'))) || fs.statSync(path.join(dDir, f)).mtimeMs > fs.statSync(path.join(fDir, f.replace('.mmd', '.png'))).mtimeMs);
  if (!todo.length) { console.log('không có sơ đồ nào cần dựng'); return; }
  const b = await chromium.launch();
  const p = await b.newPage({ deviceScaleFactor: 2, viewport: { width: 1400, height: 1000 } });
  await p.setContent('<html><body style="margin:0;background:#fff"><div id="o" style="display:inline-block;padding:12px;background:#fff"></div></body></html>');
  // mermaid 12 xếp bằng ELK với khoảng cách cố định 40; dòng "%% sp <n>" trong .mmd đổi khoảng cách đó để hình gọn hơn
  const js = fs.readFileSync(MERMAID, 'utf8').replace('"elk.direction":"DOWN","spacing.baseValue":40', '"elk.direction":"DOWN","spacing.baseValue":window.__sp||40');
  await p.addScriptTag({ content: js });
  await p.evaluate(() => mermaid.initialize({ startOnLoad: false, theme: 'neutral', securityLevel: 'loose', fontFamily: 'Arial, "Segoe UI", sans-serif', themeVariables: { noteBkgColor: '#f2f2f2', noteTextColor: '#222', noteBorderColor: '#888' }, themeCSS: '.messageText,.loopText,.loopText>tspan{paint-order:stroke;stroke:#fff;stroke-width:4px;} .actor-line{stroke:#999;}', flowchart: { htmlLabels: true, useMaxWidth: false, curve: 'basis' }, sequence: { useMaxWidth: false, mirrorActors: false, wrap: true }, class: { useMaxWidth: false }, er: { useMaxWidth: false }, state: { useMaxWidth: false } }));
  for (const f of todo) {
    const id = f.replace('.mmd', ''); const src = fs.readFileSync(path.join(dDir, f), 'utf8');
    try {
      await p.evaluate(async ([src, id]) => { const sp = src.match(/^%% sp (\d+)/m); window.__sp = sp ? +sp[1] : 0; const { svg } = await mermaid.render('m_' + id.replace(/[^a-z0-9]/gi, '_'), src); document.getElementById('o').innerHTML = svg; }, [src, id]);
      const el = await p.$('#o');
      await el.screenshot({ path: path.join(fDir, id + '.png') });
      console.log('ok', id);
    } catch (e) { console.log('LỖI', id, String(e.message).slice(0, 300)); }
  }
  await b.close();
})();
