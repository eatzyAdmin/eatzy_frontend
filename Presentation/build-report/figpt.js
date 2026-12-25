// figpt.js - đo cỡ chữ in của sơ đồ: cỡ chữ gốc (16px; use case 15px là chữ nhỏ nhất) x bề rộng in / bề rộng ảnh.
// Dùng: node figpt.js [tiền tố, mặc định n-]    ; quy tắc bề rộng nằm ở hàm fit (nội dung chương dùng chung).
const fs = require('fs'), path = require('path');
const FD = path.join(__dirname, 'figs');
const size = f => { const b = fs.readFileSync(f); return { w: b.readUInt32BE(16) / 2, h: b.readUInt32BE(20) / 2 }; };
// bề rộng in: chữ 9,5 pt nếu vừa; hình cao thì thu còn 13,5 cm miễn chữ vẫn từ 8,4 pt; không vượt 15,5 x 20 cm
const TG = process.env.BAN === 'thugon'; // bản thu gọn: sơ đồ nhỏ hơn khoảng 7%, chữ từ 7,3 pt
function fit(file, maxW = TG ? (/n-uc-/.test(file) ? 14 : 15) : 15.5, maxH = TG ? 18.5 : 20) { const { w, h } = size(file), at = p => w * p / 16 / 28.3465, H = TG ? 12.5 : 13.5; let cm = Math.min(maxW, at(TG ? 8.8 : 9.5)); if (cm * h / w > H) cm = Math.min(cm, Math.max(H * w / h, at(TG ? 7.8 : 8.4))); if (cm * h / w > maxH) cm = maxH * w / h; return cm; }
const pt = (file, px) => { const { w } = size(file); return (px || (/uc-/.test(file) ? 15 : 16)) * fit(file) * 28.3465 / w; };
module.exports = { fit, pt, size };
if (require.main === module) { const pre = process.argv[2] || 'n-'; let bad = 0;
  for (const f of fs.readdirSync(FD).filter(f => f.startsWith(pre) && f.endsWith('.png'))) { const p = path.join(FD, f), s = size(p), c = fit(p), v = pt(p); if (v < 8) bad++;
    console.log(`${v < 8 ? '!!' : 'ok'} ${f.replace('.png', '').padEnd(24)} ${s.w}x${s.h}px  in ${c.toFixed(1)}x${(c * s.h / s.w).toFixed(1)} cm  chữ ${v.toFixed(1)} pt`); }
  console.log(bad ? `${bad} sơ đồ dưới 8 pt` : 'mọi sơ đồ từ 8 pt trở lên'); }
