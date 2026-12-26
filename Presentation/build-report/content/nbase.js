// nbase.js - hàm dùng chung cho các chương hệ thống nền (n1.js đến n6.js)
const path = require('path');
const ox = require('../ox');
const { fit } = require('../figpt');
const FIG = path.join(__dirname, '..', 'figs'), OLD = path.join(__dirname, '..', 'x1_', 'word', 'media');
// sơ đồ: bề rộng theo cỡ chữ (xem figpt.js)
const D = (key, caption, name) => { const f = path.join(FIG, name + '.png'); return ox.figure(key, caption, f, { width: fit(f), maxH: 20 }); };
// ảnh chụp màn hình của Đồ án 1 (imageN.png); hai ảnh điện thoại đặt cạnh nhau
const shot = n => path.join(OLD, `image${n}.png`);
const S = (key, caption, n, width) => {
  if (!Array.isArray(n)) return ox.figure(key, caption, shot(n), { width: width || 15.5, maxH: 13 });
  const inner = n.map(x => ox.drawing(shot(x), 6.3, { alt: caption, maxHcm: 10.8 })).join(ox.run('      '));
  return [ox.para('Thanbai', inner, { keepNext: true, align: 'center', ind: 'w:firstLine="0"', spacing: 'w:before="120" w:after="60"' }), ox.captionP('Hình', key, caption)];
};
module.exports = { ...ox, D, S };
