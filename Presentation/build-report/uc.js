// uc.js - dựng sơ đồ use case (SVG -> PNG), đen trắng xám, từ diagrams/uc-specs.js ra figs/<tên>.png. Dùng: node uc.js [tên ...]
const fs = require('fs'), path = require('path');
const ROOT = 'C:/Users/OWNER/source/Eatzy';
const { chromium } = require(ROOT + '/StructPaper/node_modules/.pnpm/playwright-core@1.64.1/node_modules/playwright-core');
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
function wrap(s, n) { const w = s.split(' '), L = []; let c = ''; for (const x of w) { if ((c + ' ' + x).trim().length > n) { L.push(c); c = x; } else c = (c + ' ' + x).trim(); } if (c) L.push(c); return L; }
function svg(sp) {
  const H = sp.compact ? 42 : 60, GAP = sp.compact ? 19 : 20, UW = 350, UX = 200, TOP = 56, FS = 16, LH = 19, W = 820;
  const ucs = sp.ucs, y = {}, idx = {}; ucs.forEach((u, i) => { y[u.id] = TOP + 20 + i * (H + GAP) + H / 2; idx[u.id] = i; });
  const bottom = TOP + 20 + ucs.length * (H + GAP); const o = [];
  const hasR = (sp.right || []).length > 0, BW = UW + 30 + 78;
  o.push(`<rect x="${UX - 25}" y="${TOP - 24}" width="${BW}" height="${bottom - TOP + 18}" fill="#fff" stroke="#666" stroke-width="1.5"/>`);
  o.push(`<text x="${UX - 25 + BW / 2}" y="${TOP}" text-anchor="middle" font-size="${FS}" font-weight="bold" fill="#222">${esc(sp.title)}</text>`);
  const pos = {};
  const place = list => { list.forEach(a => { const ys = sp.assoc.filter(e => e[0] === a.id).map(e => y[e[1]]); a.y = ys.reduce((s, v) => s + v, 0) / (ys.length || 1); });
    list.sort((a, b) => a.y - b.y); for (let i = 1; i < list.length; i++) if (list[i].y - list[i - 1].y < 84) list[i].y = list[i - 1].y + 84; };
  const L = (sp.left || []).map(a => ({ ...a })), R = (sp.right || []).map(a => ({ ...a })); place(L); place(R);
  const actor = (a, x, w) => { const ls = wrap(a.label, 13), h = 20 + ls.length * LH;
    o.push(`<rect x="${x}" y="${a.y - h / 2}" width="${w}" height="${h}" rx="10" fill="#eaeaea" stroke="#444" stroke-width="1.6"/>`);
    ls.forEach((t, i) => o.push(`<text x="${x + w / 2}" y="${a.y - h / 2 + 25.5 + i * LH}" text-anchor="middle" font-size="${FS}">${esc(t)}</text>`)); pos[a.id] = { x, w, y: a.y }; };
  L.forEach(a => actor(a, 8, 128)); R.forEach(a => actor(a, W - 136, 128));
  sp.assoc.forEach(([a, u]) => { const p = pos[a], left = p.x < 100; o.push(`<line x1="${left ? p.x + p.w : p.x}" y1="${p.y}" x2="${left ? UX + 6 : UX + UW - 6}" y2="${y[u]}" stroke="#555" stroke-width="1.3"/>`); });
  // include/extend: hai use case kề nhau nối thẳng đứng, cách xa thì vòng bên phải
  const lab = [];
  (sp.rel || []).forEach(([f, t, k, dx]) => {
    const d = Math.abs(idx[f] - idx[t]), dn = idx[t] > idx[f];
    if (d === 1) { const x = UX + UW / 2 + (dx || 0), y1 = y[f] + (dn ? H / 2 : -H / 2), y2 = y[t] + (dn ? -H / 2 : H / 2);
      o.push(`<path d="M ${x} ${y1} L ${x} ${y2}" fill="none" stroke="#333" stroke-width="1.4" stroke-dasharray="5 3" marker-end="url(#ar)"/>`); lab.push([x + 9, (y1 + y2) / 2 + 5, k, 'start']); }
    else { const x0 = UX + UW, bx = x0 + 22 + d * 16, y1 = y[f] + 6, y2 = y[t] - (dn ? 6 : -10);
      o.push(`<path d="M ${x0 - 4} ${y1} C ${bx} ${y1}, ${bx} ${y2}, ${x0 - 4} ${y2}" fill="none" stroke="#333" stroke-width="1.4" stroke-dasharray="5 3" marker-end="url(#ar)"/>`); lab.push([x0 + 2 + 0.75 * (bx - x0) - 30, (y1 + y2) / 2 + 5, k, 'start']); }
  });
  ucs.forEach(u => { const ls = wrap(u.label, sp.compact ? 42 : 38), cx = UX + UW / 2; if (ls.length > 2) console.log('CẢNH BÁO nhãn quá 2 dòng:', u.label);
    o.push(`<ellipse cx="${cx}" cy="${y[u.id]}" rx="${UW / 2}" ry="${H / 2}" fill="#f7f7f7" stroke="#333" stroke-width="1.5"/>`);
    ls.forEach((t, i) => o.push(`<text x="${cx}" y="${y[u.id] + 5.5 - (ls.length - 1) * LH / 2 + i * LH}" text-anchor="middle" font-size="${FS}">${esc(t)}</text>`)); });
  lab.forEach(([x, yy, k, an]) => o.push(`<text x="${x}" y="${yy}" text-anchor="${an}" font-size="15" font-style="italic" fill="#222" paint-order="stroke" stroke="#fff" stroke-width="5">«${k}»</text>`));
  const Hh = bottom + 4;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Hh}" viewBox="0 0 ${W} ${Hh}" font-family="Arial, 'Segoe UI', sans-serif"><defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" orient="auto"><path d="M0 0L10 5L0 10" fill="none" stroke="#333" stroke-width="1.6"/></marker></defs><rect width="100%" height="100%" fill="#fff"/>${o.join('')}</svg>`;
}
module.exports = { svg };
if (require.main === module) (async () => {
  const specs = require('./diagrams/uc-specs.js'), want = process.argv.slice(2);
  const b = await chromium.launch(), p = await b.newPage({ deviceScaleFactor: 2 });
  for (const [name, sp] of Object.entries(specs)) { if (want.length && !want.includes(name)) continue;
    sp.compact = name.startsWith('n-'); // sơ đồ hệ thống nền: hàng thấp hơn để hai hình vừa một trang
    await p.setContent('<body style="margin:0">' + svg(sp) + '</body>'); await (await p.$('svg')).screenshot({ path: path.join(__dirname, 'figs', name + '.png') }); console.log('ok', name); }
  await b.close();
})();
