// charts.js - vẽ biểu đồ cột từ results.json / weather_ablation.json -> figs/c-*.png (chạy lại khi số liệu đổi)
const fs = require('fs'), path = require('path');
const { chromium } = require('C:/Users/OWNER/source/Eatzy/StructPaper/node_modules/.pnpm/playwright-core@1.64.1/node_modules/playwright-core');
const res = require('./res'); const { R, W } = res;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const COL = ['#2f5bea', '#9aa5b4', '#1f8a5b', '#b4441c'];
// groups: [{label, values:[v1,v2..]}], series: [names]
function bars(id, title, groups, series, o = {}) {
  const W_ = 900, H = 420, L = 70, B = 70, T = 50, Rr = 20; const max = (o.max || Math.max(...groups.flatMap(g => g.values.filter(v => v != null)))) * 1.15;
  const gw = (W_ - L - Rr) / groups.length, bw = Math.min(60, gw * 0.7 / series.length);
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W_}" height="${H}" font-family="Arial, sans-serif"><rect width="100%" height="100%" fill="#fff"/><text x="${W_ / 2}" y="26" text-anchor="middle" font-size="17" font-weight="700">${esc(title)}</text>`;
  for (let i = 0; i <= 4; i++) { const y = T + (H - T - B) * (1 - i / 4); s += `<line x1="${L}" x2="${W_ - Rr}" y1="${y}" y2="${y}" stroke="#e1e5ea"/><text x="${L - 8}" y="${y + 4}" text-anchor="end" font-size="12" fill="#555">${(max * i / 4).toFixed(o.dec ?? 2)}</text>`; }
  groups.forEach((g, gi) => {
    const x0 = L + gi * gw + (gw - bw * series.length) / 2;
    g.values.forEach((v, si) => { if (v == null) return; const h = (H - T - B) * v / max, x = x0 + si * bw, y = H - B - h;
      s += `<rect x="${x}" y="${y}" width="${bw - 4}" height="${h}" fill="${COL[si % 4]}"/><text x="${x + (bw - 4) / 2}" y="${y - 5}" text-anchor="middle" font-size="12">${v.toFixed(o.dec ?? 2)}</text>`; });
    const lines = g.label.split('\n'); lines.forEach((ln, li) => { s += `<text x="${L + gi * gw + gw / 2}" y="${H - B + 20 + li * 15}" text-anchor="middle" font-size="12.5">${esc(ln)}</text>`; });
  });
  series.forEach((n, i) => { s += `<rect x="${L + i * 190}" y="${H - 22}" width="12" height="12" fill="${COL[i % 4]}"/><text x="${L + i * 190 + 18}" y="${H - 12}" font-size="12.5">${esc(n)}</text>`; });
  s += `<text x="16" y="${(H - B + T) / 2}" font-size="12.5" fill="#555" transform="rotate(-90 16 ${(H - B + T) / 2})" text-anchor="middle">${esc(o.y || '')}</text></svg>`;
  return { id, svg: s, w: W_, h: H };
}
(async () => {
  const f = R.forecast || {}, jobs = [];
  if (f.wape_model) jobs.push(bars('c-wape', 'Sai số WAPE trên 14 ngày cuối (thấp hơn là tốt hơn)', [{ label: 'Mô hình LightGBM', values: [f.wape_model] }, { label: 'Trung bình 7 ngày', values: [f.wape_roll7] }, { label: 'Trung bình cùng thứ', values: [f.wape_roll_dow] }], ['WAPE'], { dec: 4, y: 'WAPE' }));
  const g = (k, l) => W[k] && W[k].rows ? { label: l + '\n(' + W[k].rows + ' dòng)', values: [W[k].wape_with_weather, W[k].wape_without_weather] } : null;
  const wg = [g('all', 'Tất cả ngày'), g('dry', 'Ngày khô'), g('rain', 'Ngày mưa')].filter(Boolean);
  if (wg.length) jobs.push(bars('c-wx', 'WAPE có và không có đặc trưng thời tiết', wg, ['Có thời tiết', 'Không có thời tiết'], { dec: 4, y: 'WAPE' }));
  const sc = Object.entries((R.incident_detection || {}).scenarios || {}).filter(([, v]) => v.delay_days != null);
  if (sc.length) jobs.push(bars('c-delay', 'Độ trễ phát hiện sự cố chất lượng (ngày)', sc.map(([k, v]) => ({ label: k + '\n' + v.issue, values: [v.delay_days] })), ['Số ngày từ lúc bắt đầu đến cảnh báo đầu tiên'], { dec: 0, y: 'ngày' }));
  const pc = Object.entries(((R.extraction || {}).per_code) || {});
  if (pc.length) jobs.push(bars('c-f1', 'F1 theo từng mã vấn đề (bộ trích xuất bằng từ điển)', pc.map(([k, v]) => ({ label: k.replace('_', '\n'), values: [v.f1] })), ['F1'], { dec: 2, max: 1, y: 'F1' }));
  const b = await chromium.launch(); const p = await b.newPage({ deviceScaleFactor: 2 });
  for (const j of jobs) { await p.setViewportSize({ width: j.w, height: j.h }); await p.setContent(`<body style="margin:0">${j.svg}</body>`); await p.screenshot({ path: path.join(__dirname, 'figs', j.id + '.png'), clip: { x: 0, y: 0, width: j.w, height: j.h } }); console.log('ok', j.id); }
  await b.close();
})();
