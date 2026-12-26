// nbase.js - hàm dùng chung cho các chương n1.js đến n6.js
const path = require('path');
const ox = require('../ox');
const { fit } = require('../figpt');
const FIG = path.join(__dirname, '..', 'figs'), OLD = path.join(__dirname, '..', 'x1_', 'word', 'media');
// sơ đồ: bề rộng theo cỡ chữ (xem figpt.js)
const D = (key, caption, name, w) => { const f = path.join(FIG, name + '.png'); return ox.figure(key, caption, f, { width: w || fit(f), maxH: 20 }); };
// ảnh chụp màn hình (imageN.png); hai ảnh điện thoại đặt cạnh nhau
const shot = n => path.join(OLD, `image${n}.png`);
// Ảnh máy tính: một ảnh một hàng để đọc được chữ. Ảnh điện thoại: gom 2 đến 4 ảnh một hàng.
const RONG = { 2: 5.0, 3: 4.8, 4: 3.8 };
const S = (key, caption, n, width) => {
  if (!Array.isArray(n)) return ox.figure(key, caption, shot(n), { width: width || 14.6, maxH: 13 });
  const inner = n.map(x => ox.drawing(shot(x), RONG[n.length], { alt: caption, maxHcm: 10.4 })).join(ox.run(n.length === 4 ? ' ' : '    '));
  return [ox.para('Thanbai', inner, { keepNext: true, align: 'center', ind: 'w:firstLine="0"', spacing: 'w:before="120" w:after="60"' }), ox.captionP('Hình', key, caption)];
};
// một ảnh máy tính và một ảnh điện thoại cạnh nhau, cùng chiều cao h (cm)
const S2 = (key, caption, pc, phone, h) => [ox.para('Thanbai', [pc, phone].map(x => ox.drawing(shot(x), 12, { alt: caption, maxHcm: h })).join(ox.run('   ')), { keepNext: true, align: 'center', ind: 'w:firstLine="0"', spacing: 'w:before="120" w:after="60"' }), ox.captionP('Hình', key, caption)];
// ảnh chụp trang của Advisor (figs/*.png)
const A = (key, caption, name, width) => ox.figure(key, caption, path.join(FIG, name + '.png'), { width, maxH: 20.4 });
module.exports = { ...ox, D, S, S2, A };
