// illus.js - hình minh họa (SVG) dùng chung cho báo cáo và slide -> figs/fig-*.png và slides/public. Số trong ví dụ: Gà Rán Giòn Tan, 09/12/2026.
const fs = require('fs'), np = require('path');
const { chromium } = require('C:/Users/OWNER/source/Eatzy/StructPaper/node_modules/.pnpm/playwright-core@1.64.1/node_modules/playwright-core');
const { R } = require('./res');
const C = { ink: '#1b2430', mut: '#5b6675', line: '#9aa5b4', soft: '#e8eefc', acc: '#2f5bea', accD: '#1f3fa8', ok: '#1f8a5b', okS: '#e3f4ec', warn: '#b4441c', warnS: '#fbe9e1', gold: '#b7791f', goldS: '#fdf3dc', card: '#ffffff', grey: '#f2f4f7' };
const FONT = "font-family:'Segoe UI','Be Vietnam Pro',Arial,sans-serif";
let figs = [];
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
function svg(id, w, h, body) { figs.push(`<svg id="${id}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" style="${FONT};background:#fff"><defs><marker id="ah-${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${C.mut}"/></marker></defs>${body}</svg>`); }
function box(x, y, w, h, title, sub, o = {}) {
  const fill = o.fill || C.card, stroke = o.stroke || C.line, tc = o.tc || C.ink;
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${fill}" stroke="${stroke}" stroke-width="${o.sw || 1.5}" ${o.dash ? 'stroke-dasharray="6 4"' : ''}/>`;
  const lines = Array.isArray(sub) ? sub : (sub ? [sub] : []);
  const th = o.ts || 17;
  const total = th + lines.length * 17;
  let ty = y + (h - total) / 2 + th * 0.85;
  if (o.top) ty = y + 24;
  s += `<text x="${x + w / 2}" y="${ty}" text-anchor="middle" font-size="${th}" font-weight="700" fill="${tc}">${esc(title)}</text>`;
  lines.forEach((l, i) => { s += `<text x="${x + w / 2}" y="${ty + 20 + i * 17}" text-anchor="middle" font-size="14" fill="${o.sc || C.mut}">${esc(l)}</text>`; });
  return s;
}
function arrow(id, x1, y1, x2, y2, o = {}) { return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${o.c || C.mut}" stroke-width="${o.w || 1.8}" ${o.dash ? 'stroke-dasharray="6 4"' : ''} marker-end="url(#ah-${id})"/>`; }
function path(id, d, o = {}) { return `<path d="${d}" fill="none" stroke="${o.c || C.mut}" stroke-width="${o.w || 1.8}" ${o.dash ? 'stroke-dasharray="6 4"' : ''} marker-end="url(#ah-${id})"/>`; }
function txt(x, y, t, o = {}) { return `<text x="${x}" y="${y}" font-size="${o.s || 14}" fill="${o.c || C.mut}" text-anchor="${o.a || 'start'}" font-weight="${o.b ? 700 : 400}">${esc(t)}</text>`; }

// ---------- F1: kiến trúc tổng thể ----------
{
  const id = 'fig-arch'; let b = '';
  b += `<rect x="10" y="10" width="1180" height="560" rx="12" fill="${C.grey}" stroke="${C.line}"/>`;
  b += txt(30, 40, 'Hệ thống Eatzy hiện có (Spring Boot microservices)', { s: 16, b: 1, c: C.ink });
  b += box(30, 60, 200, 60, 'Ứng dụng chủ quán', 'Next.js · apps/restaurant', { fill: C.soft, stroke: C.acc });
  b += box(30, 140, 200, 60, 'Khách · Tài xế · Admin', 'Next.js (3 ứng dụng)');
  b += box(280, 100, 170, 70, 'API Gateway', '8080 · định tuyến, JWT', { fill: C.card });
  b += arrow(id, 230, 90, 280, 120) + arrow(id, 230, 170, 280, 150);
  const svcs = [['Auth', 'người dùng, JWT'], ['Restaurant', 'quán, món, kho*'], ['Order', 'đơn, vòng đời*'], ['Payment', 'ví, voucher*'], ['Interaction', 'đánh giá*'], ['Cart · Comm · Config', '']];
  svcs.forEach((s, i) => { const x = 500 + (i % 3) * 225, y = 60 + Math.floor(i / 3) * 90; b += box(x, y, 205, 70, s[0], s[1]); });
  b += arrow(id, 450, 135, 500, 95) + arrow(id, 450, 135, 500, 185);
  b += box(30, 250, 200, 60, 'Eureka · Config', 'khám phá dịch vụ, cấu hình');
  b += box(520, 250, 640, 50, 'Kafka (qua outbox): order_status · dish_stock · review · search', '', { fill: C.goldS, stroke: C.gold, ts: 15 });
  b += arrow(id, 840, 220, 840, 250, { dash: 1 });
  b += box(30, 340, 200, 70, 'MariaDB', 'mỗi service một schema', { fill: C.card });
  b += box(30, 430, 200, 70, 'Redis', 'hạn mức, bộ nhớ đệm');
    b += `<rect x="520" y="325" width="650" height="230" rx="12" fill="${C.okS}" stroke="${C.ok}" stroke-width="2"/>`;
  b += txt(540, 352, 'Eatzy Advisor  (eatzy-ai-service · FastAPI · cổng 8089)', { s: 16, b: 1, c: C.ok });
  const mods = [['Dự báo', 'LightGBM + NB'], ['Nên chuẩn bị', 'newsvendor'], ['Kho · nhập hàng', 'định mức, hao hụt'], ['Đánh giá', 'từ điển + kiểm định z'], ['Giá · khuyến mãi', 'co giãn log-log'], ['Thực đơn · combo', 'Kasavana–Smith, lift'], ['Giờ mở cửa', 'lãi gộp vs. ca'], ['Bản tin · hỏi đáp', 'LLM + phản biện']];
  mods.forEach((m, i) => { const x = 540 + (i % 4) * 155, y = 372 + Math.floor(i / 4) * 80; b += box(x, y, 145, 66, m[0], m[1], { ts: 15, fill: C.card, stroke: C.ok }); });
  b += txt(545, 540, 'Đọc dữ liệu chỉ-đọc từ các schema + eatzy_ai_db (bảng của Advisor)', { s: 13, c: C.ok });
  b += path(id, 'M230 375 L330 375 L330 440 L520 440', {});
  b += box(388, 335, 112, 60, 'Gemini API', 'bên ngoài', { ts: 14, dash: 1 }) + arrow(id, 520, 365, 502, 365, { dash: 1 });
  b += path(id, 'M840 300 L840 325', { dash: 1 });
  b += path(id, 'M365 170 L365 520 L520 520', { c: C.acc, w: 2.4 });
  b += txt(380, 505, '/api/v1/ai/advisor/*', { c: C.acc, s: 14, b: 1 });
  b += txt(30, 548, '* mục có chỉnh sửa trong đề tài', { s: 13 });
  svg(id, 1200, 580, b);
}

// ---------- F2: luồng dữ liệu của Advisor ----------
{
  const id = 'fig-flow'; let b = '';
  b += box(20, 30, 200, 80, 'Nguồn dữ liệu', ['đơn · tồn · đánh giá', 'nguyên liệu · thời tiết · lịch'], { fill: C.grey });
  b += box(270, 30, 200, 80, 'Chuẩn hóa', ['khung (ngày × món)', 'bù nhu cầu bị che'], { fill: C.card });
  b += box(520, 10, 220, 50, 'Dự báo + khoảng', '', { fill: C.soft, stroke: C.acc });
  b += box(520, 70, 220, 50, 'Phân tích đánh giá', '', { fill: C.soft, stroke: C.acc });
  b += box(520, 130, 220, 50, 'Giá · thực đơn · giờ', '', { fill: C.soft, stroke: C.acc });
  b += box(790, 30, 190, 80, 'Quy tắc quyết định', ['newsvendor · order-up-to', 'kiểm định · playbook'], { fill: C.card });
  b += box(1030, 30, 170, 80, 'Bản tin & hành động', ['xếp theo mức gấp'], { fill: C.okS, stroke: C.ok, ts: 14 });
  b += arrow(id, 220, 70, 270, 70) + arrow(id, 470, 70, 520, 35) + arrow(id, 470, 70, 520, 95) + arrow(id, 470, 70, 520, 155);
  b += arrow(id, 740, 35, 790, 60) + arrow(id, 740, 95, 790, 70) + arrow(id, 740, 155, 790, 85) + arrow(id, 980, 70, 1030, 70);
  b += box(1030, 170, 170, 70, 'Chủ quán', ['áp dụng · bỏ qua'], { fill: C.goldS, stroke: C.gold });
  b += arrow(id, 1115, 110, 1115, 170);
  b += path(id, 'M1030 205 L420 205 L420 120', { dash: 1, c: C.gold });
  b += txt(560, 198, 'quyết định được lưu (action_audit) để đo lại hiệu quả', { c: C.gold, s: 13 });
  svg(id, 1220, 260, b);
}

// ---------- F3: bộ mô phỏng ----------
{
  const id = 'fig-sim'; let b = '';
  b += box(20, 20, 230, 90, 'Dữ liệu THẬT', ['thời tiết theo giờ (Open-Meteo)', 'ngày lễ, lịch thi (ước lượng)'], { fill: C.okS, stroke: C.ok });
  b += box(20, 130, 230, 90, 'Cấu hình MÔ PHỎNG', ['15 quán · 2.000 khách · 60 tài xế', 'món, giá, giá vốn, độ nhạy giá'], { fill: C.grey });
  b += box(310, 60, 250, 110, 'Bộ sinh đơn', ['λ(giờ) = quy mô × thứ × giờ', '× lịch × thời tiết × uy tín', 'số đơn ~ Negative Binomial'], { fill: C.soft, stroke: C.acc });
  b += box(620, 20, 220, 70, 'Chọn món (logit)', ['có giá, khuyến mãi, hết hàng'], { fill: C.card });
  b += box(620, 110, 220, 70, 'Vận hành', ['bếp, tài xế, giao, hủy'], { fill: C.card });
  b += box(620, 200, 220, 70, 'Đánh giá', ['sao + văn bản mẫu'], { fill: C.card });
  b += arrow(id, 250, 65, 310, 100) + arrow(id, 250, 175, 310, 140) + arrow(id, 560, 115, 620, 55) + arrow(id, 560, 115, 620, 145) + arrow(id, 560, 115, 620, 235);
  b += box(920, 20, 260, 120, 'Dữ liệu hệ thống', ['(AI được đọc)', '64.800 đơn · 5.812 đánh giá có chữ', 'tồn món · nguyên liệu · lượt xem'], { fill: C.okS, stroke: C.ok });
  b += box(920, 160, 260, 110, 'ĐÁP ÁN ẨN', ['(chỉ script chấm điểm đọc)', 'độ co giãn thật · nhu cầu bị mất', 'sự cố cài sẵn S1–S14'], { fill: C.warnS, stroke: C.warn, sc: C.warn });
  b += arrow(id, 840, 55, 920, 70) + arrow(id, 840, 145, 920, 90) + arrow(id, 840, 235, 920, 100);
  b += arrow(id, 840, 145, 920, 200, { dash: 1, c: C.warn });
  svg(id, 1200, 290, b);
}

// ---------- F4: newsvendor ----------
{
  const id = 'fig-news'; let b = '';
  const r = 11, mean = 25, p = r / (r + mean);
  const lg = x => { let s = 0; for (let i = 2; i < x; i++) s += Math.log(i); return s; };
  const pmf = k => Math.exp(lg(k + r - 1 + 1) - lg(k + 1) - lg(r) + r * Math.log(p) + k * Math.log(1 - p)); // gamma via approx below
  // dùng gamma thật bằng Lanczos
  function gammaln(z) { const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5]; let x = z, y = z, t = x + 5.5; t -= (x + 0.5) * Math.log(t); let ser = 1.000000000190015; for (let j = 0; j < 6; j++) ser += c[j] / ++y; return -t + Math.log(2.5066282746310005 * ser / x); }
  const P = k => Math.exp(gammaln(k + r) - gammaln(k + 1) - gammaln(r) + r * Math.log(p) + k * Math.log(1 - p));
  const X0 = 60, X1 = 1130, Y0 = 330, Y1 = 40, K = 50;
  const sx = k => X0 + (k / K) * (X1 - X0), mx = 0.066, sy = v => Y0 - (v / mx) * (Y0 - Y1);
  let pts = []; for (let k = 0; k <= K; k++) pts.push([sx(k), sy(P(k))]);
  const area = (from, to, col) => { let d = `M${sx(from)} ${Y0}`; for (let k = from; k <= to; k++) d += ` L${sx(k)} ${sy(P(k))}`; d += ` L${sx(to)} ${Y0} Z`; return `<path d="${d}" fill="${col}" opacity="0.55"/>`; };
  b += area(0, 29, C.goldS) + area(29, K, C.warnS);
  b += `<polyline points="${pts.map(q => q.join(',')).join(' ')}" fill="none" stroke="${C.accD}" stroke-width="3"/>`;
  b += `<line x1="${X0}" y1="${Y0}" x2="${X1}" y2="${Y0}" stroke="${C.ink}"/>`;
  [0, 10, 20, 30, 40, 50].forEach(k => { b += `<line x1="${sx(k)}" y1="${Y0}" x2="${sx(k)}" y2="${Y0 + 6}" stroke="${C.ink}"/>` + txt(sx(k), Y0 + 24, k, { a: 'middle', c: C.ink }); });
  b += txt((X0 + X1) / 2, Y0 + 50, 'Số phần khách muốn mua trong ngày (nhu cầu)', { a: 'middle', c: C.ink, s: 15 });
  const mark = (k, col, lab, y) => `<line x1="${sx(k)}" y1="${y}" x2="${sx(k)}" y2="${Y0}" stroke="${col}" stroke-width="2.5" stroke-dasharray="7 4"/>` + txt(sx(k), y - 8, lab, { a: 'middle', c: col, b: 1, s: 15 });
  b += mark(14, C.mut, 'P10 = 14', 150) + mark(24, C.accD, 'Trung vị = 24', 64) + mark(29, C.ok, 'Nên chuẩn bị = 29 (phân vị 0,69)', 100) + mark(37, C.mut, 'P90 = 37', 180);
  b += txt(sx(44), 250, 'Thiếu hàng', { c: C.warn, b: 1, a: 'middle', s: 16 }) + txt(sx(44), 270, 'mất lãi 44.800đ / phần', { c: C.warn, a: 'middle' });
  b += txt(sx(19), 290, 'Thừa hàng', { c: C.gold, b: 1, a: 'middle', s: 16 }) + txt(sx(19), 310, 'mất vốn 20.200đ / phần', { c: C.gold, a: 'middle' });
  b += txt(X0, 26, 'Ví dụ: Gà sốt cay, giá 65.000đ, vốn 20.200đ, phần thừa bỏ hết. τ = 44.800 / (44.800 + 20.200) = 0,69', { c: C.ink, s: 15, b: 1 });
  svg(id, 1200, 400, b);
}

// ---------- F5: đường ống dự báo ----------
{
  const id = 'fig-fc'; let b = '';
  const items = [['Đơn đã giao', 'ngày × món'], ['Bù nhu cầu bị che', 'tối đa ×3'], ['Đặc trưng', '17 cột: lịch, giá, TB 7 ngày'], ['LightGBM Poisson', 'mỗi quán một mô hình'], ['Phân phối NB', 'P10 · P50 · P90'], ['Newsvendor', 'số phần nên chuẩn bị']];
  items.forEach((t, i) => { const x = 20 + i * 195; b += box(x, 50, 170, 80, t[0], t[1], { fill: i === 3 ? C.soft : C.card, stroke: i === 3 ? C.acc : C.line, ts: 16 }); if (i < 5) b += arrow(id, x + 170, 90, x + 195, 90); });
  b += box(205, 170, 190, 60, 'Giờ hết hàng', 'ảnh chụp tồn món', { fill: C.grey, ts: 15 }) + arrow(id, 300, 170, 300, 130);
  b += box(420, 170, 290, 60, 'Thời tiết · lịch lễ, thi · bóng đá', 'biết trước ngày dự báo', { fill: C.okS, stroke: C.ok, ts: 15 }) + arrow(id, 495, 170, 495, 130, { c: C.ok });
  b += box(995, 170, 190, 60, 'Giá · giá vốn · hao', '', { fill: C.grey, ts: 15 }) + arrow(id, 1090, 170, 1090, 130);
  svg(id, 1200, 250, b);
}

// ---------- F6: phân tích đánh giá ----------
{
  const id = 'fig-rev'; let b = '';
  const items = [['Văn bản đánh giá', 'bỏ dấu, chuẩn hóa'], ['Từ điển 13 mã', 'SAUCE_SPILL, LATE…'], ['So tỷ lệ chê', '14 ngày vs 56 ngày'], ['Kiểm định z', 'z ≥ 2,5 · ≥ 4 lượt'], ['Sổ tay hành động', 'có tham số'], ['Nháp trả lời', 'đúng giọng quán']];
  items.forEach((t, i) => { const x = 20 + i * 195; b += box(x, 40, 170, 80, t[0], t[1], { fill: i === 3 ? C.warnS : C.card, stroke: i === 3 ? C.warn : C.line, ts: 16 }); if (i < 5) b += arrow(id, x + 170, 80, x + 195, 80); });
  b += txt(20, 170, 'Chủ quán duyệt rồi mới gửi. Nháp không hứa bồi thường (có bước kiểm tra tự động).', { c: C.ink, s: 15 });
  svg(id, 1200, 195, b);
}

// ---------- F6b: đa tác tử (slide) ----------
{
  const id = 'fig-agents'; let b = '';
  b += box(15, 85, 150, 80, 'Câu hỏi', ['của chủ quán'], { fill: C.goldS, stroke: C.gold, ts: 16 });
  b += box(205, 85, 160, 80, 'Điều phối', ['chọn 1–3 chuyên gia'], { fill: C.soft, stroke: C.acc, ts: 16 });
  [['Đánh giá', '2 công cụ'], ['Nhu cầu, vận hành', '4 công cụ'], ['Giá, thực đơn', '3 công cụ']].forEach((t, i) => { const y = 10 + i * 80; b += box(415, y, 200, 66, t[0], t[1], { fill: C.soft, stroke: C.acc, ts: 15 }) + arrow(id, 365, 125, 415, y + 33) + arrow(id, 615, y + 33, 665, 125); });
  b += box(665, 85, 150, 80, 'Người viết', ['gộp ý, ghi nguồn'], { fill: C.soft, stroke: C.acc, ts: 16 });
  b += box(865, 85, 160, 80, 'Phản biện', ['mã Python, đối chiếu số'], { fill: C.warnS, stroke: C.warn, ts: 16, sc: C.warn });
  b += box(1065, 85, 120, 80, 'Trả lời', ['kèm nguồn'], { fill: C.okS, stroke: C.ok, ts: 16 });
  b += arrow(id, 165, 125, 205, 125) + arrow(id, 815, 125, 865, 125) + arrow(id, 1025, 125, 1065, 125);
  b += path(id, 'M945 165 L945 205 L740 205 L740 165', { dash: 1, c: C.warn }) + txt(842, 225, 'số không có nguồn: viết lại, tối đa 2 vòng', { a: 'middle', c: C.warn, s: 13 });
  b += txt(15, 240, 'Xanh dương: mô hình Gemini · Đỏ: mã nguồn, không dùng mô hình', { c: C.mut, s: 13 });
  svg(id, 1200, 250, b);
}

// ---------- F7: ma trận thực đơn ----------
{
  const id = 'fig-menu'; let b = '';
  b += `<line x1="600" y1="30" x2="600" y2="330" stroke="${C.line}"/><line x1="130" y1="180" x2="1100" y2="180" stroke="${C.line}"/>`;
  b += box(140, 30, 450, 140, 'STAR · bán chạy, lãi cao', ['Gà sốt cay (lãi gộp 44.800đ/phần)', 'Gà rán truyền thống (37.900đ)', 'Giữ nguyên, đẩy lên đầu'], { fill: C.okS, stroke: C.ok });
  b += box(610, 30, 480, 140, 'PUZZLE · bán chậm, lãi cao', ['Combo gà 3 miếng + khoai (58.600đ)', 'Gà phô mai (41.100đ)', 'Quảng bá, đặt vị trí nổi bật'], { fill: C.soft, stroke: C.acc });
  b += box(140, 190, 450, 140, 'PLOWHORSE · bán chạy, lãi thấp', ['Nước ngọt lon (865 phần, lãi 6.600đ)', 'Khoai tây chiên (18.000đ)', 'Giảm giá vốn hoặc tăng nhẹ giá'], { fill: C.goldS, stroke: C.gold });
  b += box(610, 190, 480, 140, 'DOG · bán chậm, lãi thấp', ['(quán Gà Rán Giòn Tan chưa có món nào)', 'Cân nhắc bỏ hoặc làm lại món'], { fill: C.grey });
  b += txt(365, 20, 'Bán chạy', { a: 'middle', c: C.ink, b: 1 }) + txt(850, 20, 'Bán chậm', { a: 'middle', c: C.ink, b: 1 });
  b += `<text x="60" y="110" font-size="14" fill="${C.ink}" font-weight="700" text-anchor="middle" transform="rotate(-90 60 110)">Lãi gộp cao</text><text x="60" y="270" font-size="14" fill="${C.ink}" font-weight="700" text-anchor="middle" transform="rotate(-90 60 270)">Lãi gộp thấp</text>`;
  svg(id, 1200, 350, b);
}

// ---------- F8: nhập hàng ----------
{
  const id = 'fig-inv'; let b = '';
  const X0 = 90, X1 = 1140, Y0 = 290, Y1 = 60;
  const px = d => X0 + d * 160, py = v => Y0 - v / 32000 * (Y0 - Y1);
  b += txt(X0, 24, 'Ví dụ: Khoai tây. Cần có = 5.377 g × (2 ngày giao + 2 dự phòng + 1) = 26.883 g; còn 8.285 g → đặt 19.000 g', { c: C.ink, s: 15, b: 1 });
  [0, 10000, 20000, 30000].forEach(v => { b += `<line x1="${X0}" y1="${py(v)}" x2="${X1}" y2="${py(v)}" stroke="#e3e7ec"/>` + txt(X0 - 8, py(v) + 4, v.toLocaleString('vi-VN'), { a: 'end', s: 12 }); });
  for (let d = 0; d <= 6; d++) b += txt(px(d), Y0 + 22, d, { a: 'middle', c: C.ink, s: 13 });
  b += txt((X0 + X1) / 2, Y0 + 46, 'Ngày kể từ hôm nay', { a: 'middle', c: C.ink, s: 14 });
  b += `<text x="26" y="180" font-size="14" fill="${C.ink}" font-weight="700" transform="rotate(-90 26 180)">Tồn kho (g)</text>`;
  b += `<rect x="${px(1.54)}" y="${Y1 - 10}" width="${px(2) - px(1.54)}" height="${Y0 - Y1 + 10}" fill="${C.warnS}" opacity=".8"/>` + txt((px(1.54) + px(2)) / 2, Y1 + 12, 'thiếu hàng', { a: 'middle', c: C.warn, b: 1, s: 13 });
  b += `<polyline points="${px(0)},${py(8285)} ${px(1.54)},${py(0)} ${px(2)},${py(0)} ${px(2)},${py(19000)} ${px(5.53)},${py(0)}" fill="none" stroke="${C.accD}" stroke-width="3.2"/>`;
  b += `<line x1="${X0}" y1="${py(26883)}" x2="${X1}" y2="${py(26883)}" stroke="${C.ok}" stroke-width="2" stroke-dasharray="7 4"/>` + txt(X1, py(26883) - 6, 'mức cần có 26.883 g', { a: 'end', c: C.ok, b: 1, s: 13 });
  b += txt(px(0) + 6, py(8285) - 8, 'còn 8.285 g', { c: C.accD, b: 1, s: 13 }) + txt(px(2) + 8, py(19000) - 10, 'hàng về: +19.000 g', { c: C.accD, b: 1, s: 13 }) + txt(px(4.2), py(11000), 'tiêu hao ~5.377 g/ngày', { c: C.accD, s: 13 });
  svg(id, 1200, 350, b);
}

// ---------- F9..: biểu đồ kết quả ----------
function bars(id, title, groups, o = {}) {
  let b = ''; const W = 1200, H = o.h || 380, X0 = 90, Y0 = H - (o.rot ? 110 : 60), Y1 = 60, max = o.max;
  b += txt(X0, 30, title, { c: C.ink, b: 1, s: 16 });
  for (let t = 0; t <= 4; t++) { const v = max * t / 4, y = Y0 - (v / max) * (Y0 - Y1); b += `<line x1="${X0}" y1="${y}" x2="${W - 30}" y2="${y}" stroke="#e3e7ec"/>` + txt(X0 - 8, y + 4, (o.fmt ? o.fmt(v) : v.toFixed(2).replace('.', ',')), { a: 'end', s: 12 }); }
  const gw = (W - 30 - X0) / groups.length;
  groups.forEach((g, gi) => {
    const n = g.bars.length, bw = Math.min(70, (gw - 40) / n);
    g.bars.forEach((br, i) => {
      const x = X0 + gi * gw + (gw - bw * n) / 2 + i * bw, h = (br.v / max) * (Y0 - Y1);
      b += `<rect x="${x + 4}" y="${Y0 - h}" width="${bw - 8}" height="${h}" fill="${br.c}" rx="3"/>` + txt(x + bw / 2, Y0 - h - 6, o.fmt ? o.fmt(br.v) : br.v.toFixed(4).replace('.', ','), { a: 'middle', s: 12, c: C.ink });
    });
    if (o.rot) b += `<text x="${X0 + gi * gw + gw / 2 + 8}" y="${Y0 + 18}" font-size="13" fill="${C.ink}" text-anchor="end" transform="rotate(-35 ${X0 + gi * gw + gw / 2 + 8} ${Y0 + 18})">${esc(g.label)}</text>`; else b += txt(X0 + gi * gw + gw / 2, Y0 + 22, g.label, { a: 'middle', c: C.ink });
    if (g.sub) b += txt(X0 + gi * gw + gw / 2, Y0 + 40, g.sub, { a: 'middle', s: 12 });
  });
  (o.legend || []).forEach((l, i) => { b += `<rect x="${W - 330}" y="${14 + i * 0}" width="0" height="0"/>`; });
  const lx = W - 30 - (o.legend || []).length * 150;
  (o.legend || []).forEach((l, i) => { b += `<rect x="${lx + i * 150}" y="16" width="14" height="14" fill="${l[1]}" rx="2"/>` + txt(lx + i * 150 + 20, 28, l[0], { s: 13, c: C.ink }); });
  svg(id, W, H, b);
}
const sc = R.incident_detection.scenarios;
bars('fig-delay', 'Độ trễ phát hiện sự cố qua đánh giá (số ngày kể từ ngày sự cố bắt đầu)', [['S1', 'đổ sốt', 'Gà rán A'], ['S3', 'nước dùng nhạt', 'Bún bò C'], ['S14', 'món mặn', 'Cơm tấm B']].map(([k, l, q]) => ({ label: k + ' · ' + l, sub: q, bars: [{ v: sc[k].delay_days, c: C.acc }] })), { max: 12, h: 320, fmt: v => v.toFixed(0) });

(async () => {
  const b = await chromium.launch(), p = await b.newPage({ deviceScaleFactor: 2, viewport: { width: 1300, height: 900 } });
  await p.setContent('<body style="margin:0;background:#fff">' + figs.map(f => '<div style="padding:10px">' + f + '</div>').join('') + '</body>');
  const pub = np.join(__dirname, '..', 'slides', 'public');
  for (const el of await p.$$('svg[id^=fig-]')) {
    const id = await el.getAttribute('id'), out = np.join(__dirname, 'figs', id + '.png');
    await el.screenshot({ path: out });
    if (fs.existsSync(np.join(pub, id + '.png'))) fs.copyFileSync(out, np.join(pub, id + '.png'));
    console.log(id);
  }
  await b.close();
})();
