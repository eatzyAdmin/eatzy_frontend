// talk.js - hai tài liệu đi kèm slide: LoiThoai_ThuyetTrinh.docx (lời đọc) và NoiDung_ChiTiet_ThuyetTrinh.docx (nội dung, hỏi đáp).
// Mọi con số lấy từ eval/*.json qua res.js. Chạy: node talk.js <thư mục ra>
const fs = require('fs'), path = require('path');
const T = require('./talk-lib');
const { R, W, L, num, pct, int } = require('./res');
const { slides, refs, total, mmss, RATE } = require('./talk-script');
const { list: QA, byKey, C4 } = require('./talk-qa');
const { D, FONT, P, H2, H3, bullets, table, note, runs, Paragraph, TextRun, AlignmentType } = T;
const { Document, Packer, Footer, PageNumber, LevelFormat, HeadingLevel } = D;

// ---- số liệu dùng nhiều lần
const CORR = require('./res').rj('correlation.json'), af = R.stock_policy.all_folds, old = R.stock_policy.interpolated, tot = af.totals;
const f = R.forecast, sp = R.stock_policy, inc = R.incident_detection, sh = R.shrinkage, el = R.elasticity, ex = R.extraction;
const fw = R.masked_demand_s4.forecast_wape_vs_true_demand, es = R.masked_demand_s4.estimation_on_stockout_cells.all;
const day = k => inc.scenarios[k].delay_days, delays = ['S1', 'S3', 'S14'].map(day);
const D3 = L.ch3.dictionary, Z3 = L.ch3.llm_zero_shot, F3 = L.ch3.llm_few_shot, m = x => x.issues.micro;
const wx = W.all, ci = W.gain_ci95_pct;
const cus = sh.s9.cusum['Đùi gà'].delay_days, two = sh.s9.two_period['Đùi gà'].delay_days;
const gain7 = (1 - f.wape_model / f.wape_roll7) * 100;
const ORDERS = '64.800', REV = int(ex.n_reviews_with_text);

const H1p = (t, brk = true) => new Paragraph({ heading: HeadingLevel.HEADING_1, pageBreakBefore: brk, children: [new TextRun({ text: t, font: FONT })] });
const ctr = (text, size, o = {}) => new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: o.before || 0, after: o.after ?? 100 }, children: [new TextRun({ text, font: FONT, size, bold: o.bold, italics: o.italics })] });
const title = (a, b) => [
  ctr('ĐỒ ÁN 2 · KHOA CÔNG NGHỆ PHẦN MỀM · UIT', 26, { bold: true, before: 1800, after: 200 }), ctr(a, 44, { bold: true, after: 300 }), ctr(b, 30, { after: 300 }),
  ctr('Eatzy Advisor: hệ hỗ trợ ra quyết định cho chủ cửa hàng ăn uống', 28, { bold: true }), ctr('Nguyễn Hoàng Hiến (23520461) · Dương Đình Hiếu (23520474)', 26), ctr('GVHD: ThS. Đặng Việt Dũng', 26),
  ctr(`Thời lượng: khoảng ${Math.round(total / 60)} phút · ${slides.length} slide · tháng 12/2026`, 24, { italics: true }),
];
const hs = (id, name, size, before, after, lvl, extra) => ({ id, name, basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONT, size, bold: true, ...extra }, paragraph: { spacing: { before, after }, keepNext: true, outlineLevel: lvl } });
const cfg = () => ({
  creator: 'Nhóm Eatzy',
  styles: { default: { document: { run: { font: FONT, size: 26 } } }, paragraphStyles: [hs('Heading1', 'Heading 1', 30, 0, 240, 0), hs('Heading2', 'Heading 2', 26, 240, 120, 1), hs('Heading3', 'Heading 3', 26, 180, 80, 2, { italics: true }),
    { id: 'Caption', name: 'caption', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONT, size: 24 }, paragraph: { alignment: AlignmentType.CENTER, spacing: { before: 100, after: 100 } } }] },
  numbering: { config: [{ reference: 'bul', levels: [{ level: 0, format: LevelFormat.BULLET, text: '–', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720, hanging: 360 } } } }] }] },
});
const footer = new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 22 })] })] });
const page = { size: { width: 11906, height: 16838 }, margin: { left: 1440, right: 1133, top: 1135, bottom: 1000 } };

// ================================================================ LỜI THOẠI
const say = t => new Paragraph({ children: runs(t, { size: 28 }), alignment: AlignmentType.JUSTIFIED, spacing: { after: 140, line: 368 } });
const cue = t => new Paragraph({ children: [new TextRun({ text: t, font: FONT, size: 22, italics: true, color: '2F5496' })], spacing: { before: 60, after: 120 }, shading: { fill: 'EEF3FB', type: D.ShadingType.CLEAR, color: 'auto' } });
const small = (t, o = {}) => new Paragraph({ children: runs(t, { size: 22, color: o.color }), alignment: AlignmentType.LEFT, spacing: { before: o.before || 0, after: o.after ?? 80, line: 290 }, indent: { left: 200 }, keepNext: o.keepNext, border: { left: { style: D.BorderStyle.SINGLE, size: 12, color: o.bar || 'A6B4C8', space: 8 } } });
// nguồn ghi ở chân từng slide, đọc thẳng từ slides.md để hai nơi không lệch nhau
const pages = fs.readFileSync(path.join(__dirname, '../slides/slides.md'), 'utf8').replace(/\r/g, '').split(/<!--\n\*\*\d\d:\d\d[\s\S]*?-->/);
const sourceOf = i => { const m = /<p class="source">([\s\S]*?)<\/p>/.exec(pages[i] || ''); return m ? m[1].replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').trim() : ''; };
const titleOf = i => { const m = /\n# ([^\n]+)/.exec(pages[i] || ''); return m ? m[1].replace(/<[^>]+>/g, ' ').trim() : slides[i].t; };
const parts = [...new Set(slides.map(x => x.part))].map(p => { const xs = slides.filter(x => x.part === p); return { p, a: slides.indexOf(xs[0]) + 1, b: slides.indexOf(xs[xs.length - 1]) + 1, from: xs[0].from, to: xs[xs.length - 1].to }; });
const range = x => (x.a === x.b ? `${x.a}` : `${x.a}–${x.b}`);
const mins = s => num(s / 60, 1) + ' phút';

function script() {
  const c = [], first = {};
  c.push(...title('LỜI THOẠI THUYẾT TRÌNH', `${slides.length} slide, khoảng ${Math.round(total / 60)} phút`));
  c.push(H1p('Cách dùng tài liệu này'));
  c.push(...bullets([
    `Mỗi mục ứng với một slide và có mốc giờ. Mốc giờ tính theo tốc độ đọc vừa phải, khoảng ${RATE} tiếng mỗi phút, cả bài dài khoảng **${Math.round(total / 60)} phút**.`,
    'Dòng nghiêng xanh là việc cần làm (chuyển slide, chỉ vào đâu), **không đọc thành tiếng**.',
    'Chữ in đậm là chỗ cần nhấn giọng. Số thập phân đọc là “không phẩy…”.',
    'Khung “Nếu được hỏi” ở cuối mỗi slide là câu trả lời chuẩn bị sẵn cho câu hỏi hay gặp ở slide đó, không đọc khi trình bày.',
    'Dòng “Nguồn” là tài liệu ghi ở chân slide; danh sách đầy đủ nằm ở cuối tài liệu.',
  ]));
  c.push(...table('parts', 'Phân bổ thời gian', ['Phần', 'Slide', 'Từ – đến', 'Thời lượng'], parts.map(x => [x.p, range(x), `${mmss(x.from)} – ${mmss(x.to)}`, mins(x.to - x.from)]), [4, 2, 3, 2.4], { zebra: 1, center: [1, 2, 3] }));
  c.push(H2('Khi cần rút ngắn'));
  c.push(P('Ở các slide sau chỉ nói câu đầu tiên rồi chuyển. Bốn câu hỏi nghiên cứu, phần nguyên liệu, ca làm và phần tương quan vẫn giữ đủ.'));
  const lv1 = ['Nội dung trình bày', 'Tám chức năng', 'Giao diện chủ quán', 'Phân tích đánh giá', 'Giá, thực đơn, giờ mở cửa', 'Cách đo', 'Công trình liên quan và khoảng trống'], lv2 = ['Bối cảnh', 'Vì sao khó', 'Nền tảng Eatzy (Đồ án 1)', 'Kiến trúc của Advisor'];
  const pick = ts => ts.map(t => { const k = slides.findIndex(x => x.t === t); if (k < 0) throw new Error(t); return k; }).sort((a, b) => a - b);
  const left = ks => Math.round((total - ks.reduce((a, k) => a + slides[k].to - slides[k].from - 15, 0)) / 60);
  c.push(...bullets([`Còn khoảng **${left(pick(lv1))} phút**: rút gọn slide ${pick(lv1).map(k => k + 1).join(', ')}.`, `Còn khoảng **${left(pick([...lv1, ...lv2]))} phút**: rút gọn thêm slide ${pick(lv2).map(k => k + 1).join(', ')}.`]));
  c.push(note(`**Những điều nên nói chủ động, đừng chờ bị hỏi:** dữ liệu là mô phỏng; nhãn của 400 đánh giá do một mô hình khác gán, không phải người; thời tiết chỉ giảm sai số ${num(wx.relative_gain_pct, 1)}%; newsvendor có dấu hiệu lãi hơn ${num(af.gain_pct, 1)}% nhưng chưa chắc chắn.`));
  slides.forEach((x, i) => {
    c.push(H1p(`Slide ${i + 1}. ${x.t}`));
    c.push(new Paragraph({ keepNext: true, children: [new TextRun({ text: `${mmss(x.from)} – ${mmss(x.to)}`, font: FONT, size: 24, bold: true, color: 'B4441C' }), new TextRun({ text: `   Phần: ${x.part}`, font: FONT, size: 24, color: '5C6675' })], spacing: { after: 120 } }));
    c.push(cue(x.cue)); x.say.forEach(t => c.push(say(t)));
    const src = sourceOf(i); if (src) c.push(small(`**Nguồn:** ${src}`, { before: 120 }));
    x.ask.forEach((k, j) => {
      const q = byKey[k]; if (!q) throw new Error('thiếu câu hỏi ' + k);
      if (!j) c.push(new Paragraph({ keepNext: true, spacing: { before: 160, after: 60 }, children: [new TextRun({ text: 'Nếu được hỏi', font: FONT, size: 24, bold: true, color: '2F5496' })] }));
      if (first[k]) { c.push(small(`**${q.q}** Xem câu trả lời ở slide ${first[k]}.`, { bar: '2F5496' })); return; }
      first[k] = i + 1; c.push(small(`**${q.q}**`, { bar: '2F5496', keepNext: true, after: 20 }), small(q.a, { bar: '2F5496', after: 120 }));
    });
  });
  c.push(H1p('Danh mục nguồn trích dẫn')); refs.forEach((r, i) => c.push(P(`[${i + 1}] ${r}`, { align: AlignmentType.LEFT, line: 300, after: 80, indent: { left: 480, hanging: 480 } })));
  return c;
}

// ================================================================ NỘI DUNG
const neg = x => String(x).replace('-', '−');
function content() {
  const c = [], sig = (x, d = 1) => (x > 0 ? '+' : '') + neg(num(x, d));
  c.push(...title('NỘI DUNG CHI TIẾT BÀI THUYẾT TRÌNH', 'Tài liệu chuẩn bị cho người trình bày'));
  c.push(H1p('1. Tóm tắt đề tài trong hai trang'));
  c.push(P('Phần này trả lời năm câu mà giảng viên thường hỏi đầu tiên. Nắm chắc phần này là đủ để nói về đề tài mà không cần nhìn slide. Số mục nhắc đến trong tài liệu là của báo cáo đồ án.'));
  c.push(H2('Bài toán là gì?')); c.push(P('Trang quản trị của nền tảng giao đồ ăn cho chủ quán biết điều **đã xảy ra**: doanh thu, số đơn, số sao. Chủ quán vẫn phải tự quyết định nấu bao nhiêu phần, nhập gì, mở cửa giờ nào, giảm giá món nào và khách đang chê gì. Quyết định sai thì mất tiền: nấu thừa đổ bỏ, nấu thiếu mất đơn, nhập dư thì hỏng. Bài toán: từ dữ liệu của một quán, tính ra các đề xuất có bằng chứng để chủ quán duyệt.'));
  c.push(H2('Mục đích là gì?')); c.push(P('Xây một hệ hỗ trợ ra quyết định ngay trên Eatzy, trong đó đề xuất nào cũng có số liệu đi kèm, đo được đúng sai, và con người quyết định cuối cùng. Song song, trả lời bốn câu hỏi nghiên cứu về thời tiết, newsvendor, mô hình ngôn ngữ lớn và nhiều tác tử.'));
  c.push(H2('Giúp được gì, cho ai?'));
  c.push(...bullets(['**Chủ quán:** mỗi sáng biết nên nấu bao nhiêu, nhập gì, chốt đơn trước mấy giờ, nguyên liệu nào thất thoát, khách đang chê gì.', '**Khách hàng:** lời góp ý được phát hiện sớm và được trả lời đúng chuyện.', '**Nền tảng:** tạo thêm giá trị từ dữ liệu đã có sẵn.', '**Học thuật:** một bộ mô phỏng có đáp án để chấm điểm, một cách kiểm từng con số trong câu trả lời của mô hình ngôn ngữ, và số đo của cả phần tốt lẫn phần chưa tốt.']));
  c.push(H2('Cải thiện được gì so với trước?'));
  c.push(...table('before', 'Trước và sau khi có Advisor', ['Việc', 'Trước (Đồ án 1)', 'Sau (Đồ án 2)'], [
    ['Số phần nên nấu', 'Theo thói quen', `Dự báo có khoảng dao động; sai số thấp hơn trung bình 7 ngày ${num(gain7, 1)}%`],
    ['Ngày hết món', 'Coi số bán là nhu cầu', `Ước lượng phần khách không mua được; sai số những ngày này giảm ${num(fw.censored_rows.relative_gain_pct, 0)}%`],
    ['Nguyên liệu', 'Không theo dõi', 'Tự trừ kho theo đơn, gợi ý lượng nhập và giờ chốt'],
    ['Thất thoát', 'Không biết', `Báo sau ${cus} ngày với đùi gà; còn bỏ sót ức gà`],
    ['Ca làm, giờ mở cửa', 'Không có tiền công', 'Biết giờ nào lãi không đủ trả công, giờ nào đóng mà có khách tìm'],
    ['Lời chê của khách', 'Đọc từng đánh giá', `Báo sau ${Math.min(...delays)}–${Math.max(...delays)} ngày kể từ khi có sự cố; có nháp trả lời`],
  ], [2.2, 2.6, 5.4], { zebra: 1 }));
  c.push(H2('Kết luận sau nghiên cứu?'));
  c.push(...table('rq', 'Bốn câu hỏi nghiên cứu', ['Câu hỏi', 'Kết quả đo', 'Trả lời'], [
    ['CH1. Thời tiết có giúp dự báo?', `WAPE ${num(wx.wape_with_weather, 3)} so với ${num(wx.wape_without_weather, 3)} (−${num(wx.relative_gain_pct, 1)}%)`, `Có, nhưng ít và không đều (${W.restaurants_better_with_weather} quán tốt lên)`],
    ['CH2. Newsvendor có lãi hơn?', `Lãi gộp ${sig(af.gain_pct)}% (KTC 95%: ${neg(num(af.gain_ci95_pct[0], 1))} đến ${num(af.gain_ci95_pct[1], 1)}%); tiền hàng thừa ${sig(af.waste_cost_change_pct)}%`, `Có dấu hiệu tốt, chưa chắc chắn (${af.restaurants_better} quán lãi hơn)`],
    ['CH3. LLM đọc đánh giá tốt hơn từ điển?', `F1 ${num(m(Z3).f1, 3)} so với ${num(m(D3).f1, 3)}`, 'Không, ngang nhau; là mức trần vì nhãn do mô hình gán'],
    ['CH4. Nhiều tác tử có đúng hơn?', C4.result, C4.answer],
  ], [3.2, 4.4, 3.8], { zebra: 1 }));
  c.push(P('**Kết luận chung:** với quán nhỏ, giá trị đến từ hiểu đúng dữ liệu và kiểm chứng được, hơn là từ mô hình phức tạp. Mã nguồn tính số, mô hình diễn đạt, con người quyết định.'));

  c.push(H1p('2. Kế hoạch từng slide'));
  c.push(...table('plan', 'Các slide và thời điểm bắt đầu', ['Slide', 'Tiêu đề trên màn hình', 'Phần', 'Bắt đầu'], slides.map((x, i) => [i + 1, titleOf(i), x.part, mmss(x.from)]), [0.9, 6, 2.6, 1.2], { zebra: 1, center: [0, 3], size: 19 }));

  c.push(H1p('3. Quản lý nguyên liệu và ca làm: cơ chế chi tiết', false));
  c.push(P('Đây là phần nhóm xây thêm ở Đồ án 2 để Advisor có dữ liệu mà tính (slide 11, 12, 13, 20, 21). Chủ quán dùng ở trang “Kho & vận hành”.'));
  c.push(H2('3.1. Dữ liệu được lưu'));
  c.push(...table('opsdb', 'Các bảng dữ liệu của phần kho và vận hành', ['Bảng', 'Lưu gì', 'Dùng để'], [
    ['`suppliers`', 'Nhà cung cấp, số ngày giao, giờ chốt đơn', 'Tính số ngày phải đủ hàng, nhắc giờ chốt'],
    ['`ingredients`', 'Nguyên liệu, đơn vị, đơn giá, hạn dùng, cỡ gói, mức đặt tối thiểu, ngày dự phòng', 'Làm tròn lượng đặt, cảnh báo dư'],
    ['`dish_ingredients`', 'Định mức: một phần món cần bao nhiêu, hao hụt mấy phần trăm', 'Trừ kho, tính giá vốn, đổi số phần ra nguyên liệu'],
    ['`ingredient_stock`', 'Tồn hiện tại, lần kiểm kê cuối', 'Biết còn đủ mấy ngày'],
    ['`stock_transactions`', 'Nhật ký mọi lần thay đổi tồn', 'Tra lại, tính tồn trên giấy'],
    ['`opening_hours`', 'Khung giờ mở cửa từng thứ, cho phép qua đêm', 'Tìm giờ đóng mà có khách'],
    ['`staff_shifts`', 'Thứ, giờ, vị trí, số người, lương giờ', 'Tính tiền công từng giờ'],
    ['`restaurant_closures`', 'Ngày nghỉ và lý do', 'Mới lưu, chưa đưa vào dự báo'],
  ], [2.8, 5, 4], { zebra: 1, size: 21 }));
  c.push(H2('3.2. Tồn kho thay đổi khi nào'));
  c.push(...table('txn', 'Năm loại giao dịch kho', ['Loại', 'Ảnh hưởng tồn', 'Khi nào'], [
    ['RECEIPT (nhập)', 'Cộng', 'Chủ quán bấm khi hàng về'], ['CONSUMPTION (tiêu hao)', 'Trừ', 'Tự động khi đơn giao xong'], ['WASTE (hủy)', 'Trừ', 'Chủ quán ghi khi bỏ đồ hỏng'],
    ['STOCKTAKE (kiểm kê)', 'Đặt lại bằng số đếm', 'Chủ quán đếm kho, thường mỗi tuần'], ['ADJUST (điều chỉnh)', 'Cộng', 'Có trong mô hình dữ liệu; chưa có nút trên giao diện nên slide chỉ nói bốn việc'],
  ], [3, 2.6, 5], { zebra: 1 }));
  c.push(H2('3.3. Tự trừ kho khi đơn giao xong'));
  c.push(...bullets([
    '**Bước 1.** Tài xế xác nhận giao xong. Dịch vụ Đơn hàng đổi trạng thái đơn và ghi sự kiện vào bảng outbox trong **cùng một giao dịch**: hoặc cả hai cùng có, hoặc không có gì.',
    '**Bước 2.** Sự kiện được đẩy lên Kafka. Nếu dịch vụ Nhà hàng đang tạm ngừng thì tin vẫn nằm chờ.',
    '**Bước 3.** Dịch vụ Nhà hàng nhận tin, tìm xem đơn này đã có giao dịch trừ kho chưa. Có rồi thì bỏ qua.',
    '**Bước 4.** Với từng món trong đơn: lượng trừ = số phần × định mức × (1 + hao hụt). Cộng dồn theo nguyên liệu rồi ghi mỗi nguyên liệu một giao dịch.',
    '**Ví dụ.** Đơn 2 phần Gà sốt cay: đùi gà 180 × 2 × 1,03 = 370,8 g; bột 60 × 2 × 1,03 = 123,6 g; dầu và sốt mỗi loại 82,4 ml; hộp 2,06 cái (hao hụt tính trung bình).',
  ]));
  c.push(H2('3.4. Từ số phần nên nấu ra lượng cần nhập'));
  c.push(P('Mức cần có = lượng dùng mỗi ngày × (số ngày giao + ngày dự phòng + 1). Lượng đặt = mức cần có − tồn, làm tròn lên theo gói và không thấp hơn mức đặt tối thiểu. Lượng dùng mỗi ngày lấy trung bình ba ngày tới, theo **số phần nên nấu**.'));
  c.push(...table('buy', 'Gợi ý nhập hàng của quán Gà Rán Giòn Tan, ngày 09/12/2026', ['Nguyên liệu', 'Còn', 'Đủ (ngày)', 'Giao (ngày)', 'Gợi ý đặt', 'Tiền (đ)', 'Khẩn'], [
    ['Ức gà', '381 g', '0,2', '1', '7.000 g', '441.000', 'Có'], ['Hộp giấy', '102 cái', '1,0', '4', '700 cái', '630.000', 'Có'], ['Khoai tây', '8.285 g', '1,5', '2', '19.000 g', '532.000', 'Có'], ['Bột chiên', '7.878 g', '1,7', '2', '16.000 g', '560.000', 'Có'],
    ['Đùi gà', '35.572 g', '2,5', '1', '22.000 g', '1.232.000', 'Không'], ['Dầu ăn', '10.678 ml', '3,2', '2', '7.000 ml', '196.000', 'Không'], ['Sốt cay', '4.353 ml', '3,7', '3', '3.000 ml', '252.000', 'Không'], ['Phô mai', '3.474 g', '7,9', '3', 'Không cần', '0', 'Không'],
  ], [2, 1.8, 1.4, 1.5, 1.9, 1.8, 1.2], { zebra: 1, center: [1, 2, 3, 4, 5, 6], size: 21, note: '“Khẩn” khi số ngày còn đủ nhỏ hơn thời gian giao cộng 0,5 ngày.' }));
  c.push(H2('3.5. Phát hiện thất thoát'));
  c.push(...bullets([
    'Tồn trên giấy = lần đếm trước + nhập − tiêu hao theo định mức − hủy. Hao hụt của kỳ = (tồn trên giấy − số đếm) ÷ tiêu hao.',
    'CUSUM: Cᵢ = max(0, Cᵢ₋₁ + zᵢ − 0,5), báo khi Cᵢ > 5 **và** hao hụt cao hơn mức nền ít nhất 3 điểm phần trăm. z là độ lệch so với mức nền của chính nguyên liệu đó (nền là trung vị, độ lệch đo bằng MAD), cần 6 kỳ đầu làm nền.',
    `Chuỗi đùi gà: 2,5 – 2,6 – 6,0 – 3,8 – 4,4 – 2,1 – **12,0** – **9,7** phần trăm. Kịch bản bắt đầu 23/11, lần đếm 29/11 đã báo (${cus} ngày); luật cũ cần hai kỳ liên tiếp nên mất ${two} ngày.`,
    `So hai luật khi cộng thêm hao hụt giả lập: mức 4% CUSUM bắt ${pct(sh.injection_power['0.04'].cusum.rate, 0)}, luật cũ ${pct(sh.injection_power['0.04'].two_period.rate, 0)}; từ 6% trở lên luật cũ bắt đủ, CUSUM ${pct(sh.injection_power['0.06'].cusum.rate, 0)}–${pct(sh.injection_power['0.12'].cusum.rate, 0)} nhưng báo sớm hơn. Báo nhầm: ${sh.false_alarms_weekly_scan.cusum.false_flags} so với ${sh.false_alarms_weekly_scan.two_period.false_flags} trên ${sh.false_alarms_weekly_scan.cusum.series_weeks} tuần kiểm kê.`,
  ]));
  c.push(H2('3.6. Ca làm và giờ mở cửa'));
  c.push(...bullets([
    '**Tiền công một giờ** = tổng (số người × lương giờ) của các ca **đang trực** giờ đó; ca trực nửa giờ thì tính nửa. Gà Rán Giòn Tan: 3 × 30.000 + 2 × 24.000 = 138.000 đ. Cơm gà G: 2 × 28.000 + 24.000 = 80.000 đ.',
    '**Giờ mở mà lỗ:** lãi gộp trung bình của giờ < 90% tiền công. Cơm gà G: 15 giờ lãi 0 đ, 14 giờ 95 đ, 16 giờ 3.072 đ, 20 giờ 35.238 đ, 10 giờ 50.581 đ, đều dưới mức 72.000 đ. Hai giờ 14 và 15 đúng là kịch bản đã cài; ba giờ còn lại là thấp thật nhưng không phải kịch bản, nên danh sách hơi dài.',
    '**Giờ đóng mà có khách:** đơn bỏ lỡ mỗi tuần = lượt xem lúc đóng × tỷ lệ xem thành đơn cùng giờ lúc mở; nêu khi từ 1 đơn mỗi tuần. Cơm tấm B, 21 giờ thứ Sáu: 37,5 lượt xem, 2,2 đơn, khoảng 99.483 đ lãi mỗi tuần; thứ Bảy: 30,8 lượt, 1,8 đơn, 81.576 đ.',
    '**Giới hạn:** lượt xem theo giờ lấy từ bộ mô phỏng; chưa trừ tiền công nếu mở thêm giờ; không tự xếp ca; ngày nghỉ chưa vào mô hình dự báo.',
  ]));

  c.push(H1p('4. Dữ liệu và phân tích tương quan', false));
  c.push(...bullets([
    '**Thật:** thời tiết theo giờ (Open-Meteo, tọa độ Thủ Đức), ngày lễ Việt Nam. **Ước lượng:** mùa thi khu làng đại học. **Tự đặt:** lịch bóng đá.',
    `**Mô phỏng:** 15 quán, 96 món, ${ORDERS} đơn trong 99 ngày (01/09–08/12/2026), 6.903 đánh giá trong đó ${REV} có lời, 89 nguyên liệu, 16.567 giao dịch kho.`,
    '**Cách sinh đơn:** số đơn mỗi giờ = quy mô quán × thứ × giờ × lịch × thời tiết × uy tín × khuyến mãi × xu hướng, rồi lấy ngẫu nhiên từ phân phối nhị thức âm; món được chọn theo mô hình logit; món hết thì phần khách không mua được ghi vào bảng ẩn.',
    '**Đáp án ẩn:** độ nhạy giá thật, nhu cầu bị mất, vấn đề đúng của từng đánh giá, ngày bắt đầu từng sự cố. Advisor không được đọc, chỉ chương trình chấm điểm đọc.',
  ]));
  c.push(H2('Phân tích tương quan'));
  c.push(P(`Mỗi quan sát là số phần của một món trong một ngày (đã bù phần hết hàng), chia cho mức trung bình của chính món đó. Có ${int(CORR.rows)} dòng, ${CORR.dishes} món; mỗi món mỗi ngày bán ở giữa ${num(CORR.demand_per_dish_day.median, 1)} phần, phần lớn từ ${CORR.demand_per_dish_day.p10} đến ${CORR.demand_per_dish_day.p90}. Hệ số Spearman đi từ −1 (ngược chiều hoàn toàn) qua 0 (không liên quan) đến 1 (cùng chiều hoàn toàn).`));
  const sp = CORR.spearman, bw = CORR.by_weekday_pct, br = Object.entries(CORR.rain_vs_dry_pct.by_restaurant);
  c.push(...table('corr', 'Nhu cầu liên quan đến từng yếu tố', ['Yếu tố', 'Kết quả', 'Rút ra'], [
    ['Thứ trong tuần', ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((d, i) => `${d} ${sig(bw[i])}%`).join('; '), 'Cuối tuần đông, đầu tuần vắng'],
    ['Khuyến mãi', `Hệ số ${sig(sp.promo, 2)}; ngày có khuyến mãi hơn ngày thường ${num(CORR.promo_day_vs_normal_pct, 0)}%`, 'Mạnh nhất; phải tách riêng khỏi nhu cầu tự nhiên'],
    ['Trung bình cùng thứ, 7 ngày', `${sig(sp.roll_dow, 2)}; ${sig(sp.roll7, 2)}`, 'Lịch sử gần có ích'],
    ['Giá bán', sig(sp.price_ratio, 2), 'Giá cao hơn thường ngày thì bán ít hơn'],
    ['Mưa, tính chung', `Hệ số ${sig(sp.rain_mm, 2)}; ngày mưa so với ngày khô ${sig(CORR.rain_vs_dry_pct.all)}%`, 'Trông như không có tác dụng'],
    ['Mưa, từng quán', br.map(([k, v]) => `${k} ${sig(v)}%`).join('; '), 'Hai chiều ngược nhau, nên mỗi quán một mô hình'],
    ['Nhiệt độ; mùa thi; bóng đá', `${sig(sp.tmax, 2)}; ${sig(sp.is_exam, 2)}; ${sig(sp.match_imp, 2)}`, 'Gần như không thấy ở mức cả ngày'],
  ], [2.4, 6, 3.2], { zebra: 1, size: 21, note: 'Ngày mưa: từ 5 mm; ngày khô: dưới 1 mm; đã bỏ ảnh hưởng của thứ. Các mối liên hệ này do bộ mô phỏng đặt vào nên không phải phát hiện về thị trường thật. Chạy lại bằng `python -m eval.run_correlation`.' }));

  c.push(H1p('5. Phương pháp và số liệu cần nắm', false));
  c.push(H2('5.1. Dự báo và số phần nên nấu'));
  c.push(...bullets([
    '**Bù nhu cầu bị che:** nhu cầu ước lượng = số bán ÷ phần đơn trong ngày đã trôi qua lúc hết món, tối đa ba lần.',
    '**Dự báo:** mỗi quán một mô hình LightGBM, 17 yếu tố; phân phối nhị thức âm cho mức thấp (P10), giữa (P50), cao (P90).',
    '**Newsvendor:** τ = tiền mất khi thiếu ÷ (tiền mất khi thiếu + tiền mất khi thừa). Gà sốt cay: giá 65.000 đ, vốn 20.200 đ, τ = 44.800 ÷ 65.000 = 0,69; dự báo 24 (14–37), nên nấu **29**.',
    `**Bản đầu và bản sửa:** bản đầu nối thẳng ba mức P10, P50, P90 nên ra 31 phần, khuyên nấu dư: lãi ${sig(old.gain_pct)}%, tiền hàng thừa +${num(old.waste_cost_change_pct, 0)}%. Bản sửa lấy đúng trên phân phối: lãi ${sig(af.gain_pct)}%, tiền hàng thừa ${sig(af.waste_cost_change_pct)}%.`,
  ]));
  const tr = x => num(x / 1e6, 1);
  c.push(...table('res5', 'Kết quả dự báo và số phần nên nấu', ['Chỉ số', 'Giá trị', 'Ý nghĩa'], [
    ['WAPE: mô hình / TB 7 ngày / TB cùng thứ', `${num(f.wape_model, 3)} / ${num(f.wape_roll7, 3)} / ${num(f.wape_roll_dow, 3)}`, `Tốt hơn TB 7 ngày ${num(gain7, 1)}%`],
    ['Độ phủ của khoảng 80%', pct(f.coverage_80, 1), 'Hơi rộng so với 80%'],
    ['Bù nhu cầu: độ lệch', `${neg(num(es.bias_pct_raw, 1))}% → +${num(es.bias_pct_compensated, 1)}%`, 'Bớt đánh giá thấp nhu cầu'],
    ['Bù nhu cầu: WAPE mọi ngày', `${num(fw.all_rows.wape_no_compensation, 3)} → ${num(fw.all_rows.wape_compensated, 3)}`, `Tốt hơn ${num(fw.all_rows.relative_gain_pct, 1)}%`],
    ['Bù nhu cầu: WAPE ngày hết món', `${num(fw.censored_rows.wape_no_compensation, 3)} → ${num(fw.censored_rows.wape_compensated, 3)}`, `Tốt hơn ${num(fw.censored_rows.relative_gain_pct, 1)}%`],
    ['CH1: WAPE có / không thời tiết', `${num(wx.wape_with_weather, 3)} / ${num(wx.wape_without_weather, 3)}`, `Tốt hơn ${num(wx.relative_gain_pct, 1)}% (KTC 95%: ${num(ci[0], 1)}–${num(ci[1], 1)}%)`],
    [`CH2: lãi gộp ${af.days} ngày, newsvendor / đang làm`, `${tr(tot.newsvendor.profit)} / ${tr(tot.baseline.profit)} triệu đồng`, `${sig(af.gain_pct)}% (KTC 95%: ${neg(num(af.gain_ci95_pct[0], 1))} đến ${num(af.gain_ci95_pct[1], 1)}%)`],
    ['CH2: ba khoảng 14 ngày', af.gain_pct_by_fold.map(x => sig(x, 2) + '%').join('; '), `${af.restaurants_better} quán lãi hơn`],
    ['CH2: tiền hàng thừa', `${tr(tot.newsvendor.waste_cost)} / ${tr(tot.baseline.waste_cost)} triệu đồng`, `${sig(af.waste_cost_change_pct)}%`],
    ['CH2: số phần bán được', `${int(tot.newsvendor.served)} / ${int(tot.baseline.served)}`, `${sig((tot.newsvendor.served / tot.baseline.served - 1) * 100)}%`],
  ], [4.4, 4, 3.6], { zebra: 1, size: 21 }));
  c.push(H2('5.2. Đánh giá của khách, giá và thực đơn'));
  c.push(...bullets([
    '**13 mã vấn đề:** đổ sốt, hộp hỏng, nhạt, quá mặn, quá cay, giao trễ, nguội, phần ít, đắt, thái độ, không tươi, thiếu món, mất vệ sinh.',
    '**Báo sự cố:** so tỷ lệ bị chê của 14 ngày gần nhất với 56 ngày trước bằng kiểm định hai tỷ lệ; báo khi z ≥ 2,5 và có ít nhất 4 lượt nhắc.',
    `**Độ nhạy giá:** hồi quy log–log tách ảnh hưởng của thứ, mưa, khuyến mãi, xu hướng; tin cậy ${el.reliable} trên ${el.dishes} món; đề xuất giảm 5–25% khi lãi dự kiến không giảm.`,
    '**Thực đơn:** ma trận Kasavana–Smith chia bốn nhóm theo mức bán và mức lãi; combo khi hai món đi chung gấp từ 1,2 lần ngẫu nhiên.',
  ]));
  c.push(H2('5.3. Mô hình ngôn ngữ lớn và phản biện'));
  c.push(...bullets([
    '**Trích vấn đề:** mỗi vấn đề phải kèm đoạn chép nguyên văn; mã nguồn kiểm tra đoạn đó có thật trong đánh giá, không có thì loại.',
    '**Hỏi đáp:** mô hình chọn trong chín công cụ chỉ đọc; mã quán do máy chủ gán. Bản nhiều tác tử gồm điều phối, một đến ba chuyên gia, người viết và phản biện.',
    '**Phản biện bằng mã nguồn:** mọi con số phải khớp kết quả công cụ; số đứng cạnh tên món phải là số của đúng món đó. Sai thì viết lại tối đa hai vòng, vẫn sai thì lược câu và ghi rõ.',
    '**Giới hạn:** không phân biệt được hai con số khác nghĩa của cùng một món, và không đánh giá lời khuyên có hợp lý không.',
  ]));
  c.push(...table('res6', 'Kết quả phần đánh giá và mô hình ngôn ngữ', ['Chỉ số', 'Giá trị'], [
    ['Số ngày phát hiện đổ sốt / nước dùng nhạt / món mặn', `${delays.join(' / ')} ngày`], ['Báo nhầm', `${inc.false_alarms} trên ${inc.restaurant_week_scans} lượt quét (${pct(inc.false_alarm_rate, 1)})`],
    ['CH3, F1 vấn đề: từ điển / không ví dụ / ba ví dụ', `${num(m(D3).f1, 3)} / ${num(m(Z3).f1, 3)} / ${num(m(F3).f1, 3)}`],
    ['CH3, F1 cặp khía cạnh–cảm xúc', `${num(D3.aspect_sentiment_pairs.micro.f1, 3)} / ${num(Z3.aspect_sentiment_pairs.micro.f1, 3)} / ${num(F3.aspect_sentiment_pairs.micro.f1, 3)} (từ điển cao hơn ở chỉ số này)`],
    ...C4.rows,
    ['Độ nhạy giá tin cậy', `${el.reliable}/${el.dishes} món; sai số ${num(el.mae_reliable, 3)} (cả ${el.with_estimate} món ước lượng được: ${num(el.mae_all, 2)})`],
  ], [5, 6], { zebra: 1 }));
  c.push(...table('scen', 'Sự cố, tình huống cài sẵn và kết quả', ['Mã', 'Nội dung', 'Kết quả đo'], [
    ['S1', 'Gà rán A: sốt đổ từ 05/10', `Báo sau ${day('S1')} ngày`], ['S3', 'Bún bò C: nước dùng nhạt từ 02/11', `Báo sau ${day('S3')} ngày`], ['S14', 'Cơm tấm B: món mặn từ 09/11', `Báo sau ${day('S14')} ngày`],
    ['S4', 'Trà sữa D: hết hàng tuần nắng nóng', 'Bù nhu cầu giúp chung, nhưng tuần đó dự báo kém hơn 25%'],
    ['S9', 'Gà rán A: thất thoát đùi gà và ức gà từ 23/11', `Đùi gà sau ${cus} ngày (luật cũ ${two}); ức gà bị bỏ sót`],
    ['S10', 'Tối có bóng đá, quán ăn vặt và gà rán đông hơn', 'Dự báo theo ngày không tốt lên'],
    ['S11', 'Gà sốt cay lên dần, gà rán truyền thống xuống dần', 'Gắn đúng nhãn sau 4 đến 6 tuần'],
    ['S12', 'Cơm tấm B: khách tìm lúc đã đóng cửa', 'Đúng 21 giờ thứ Sáu và thứ Bảy'],
    ['S13', 'Cơm gà G: 14–15 giờ gần như không có đơn', 'Hai giờ này đứng đầu danh sách; danh sách còn giờ thừa'],
  ], [1, 5.4, 5], { zebra: 1 }));

  c.push(H1p('6. Câu hỏi dự kiến và gợi ý trả lời'));
  let k = 0;
  [...new Set(QA.map(x => x[1]))].forEach((g, i) => { c.push(H2(`6.${i + 1}. ${g}`)); QA.filter(x => x[1] === g).forEach(([, , q, a]) => { c.push(H3(`Câu ${++k}. ${q}`)); c.push(P(a)); }); });

  c.push(H1p('7. Từ điển thuật ngữ'));
  c.push(...table('gloss', 'Thuật ngữ thường gặp', ['Thuật ngữ', 'Giải thích ngắn'], [
    ['Newsvendor (người bán báo)', 'Chọn số lượng trước khi biết nhu cầu; tối ưu là phân vị τ = cᵤ/(cᵤ+cₒ)'],
    ['Nhu cầu bị che', 'Nhu cầu thật lớn hơn số bán vì món hết hàng'],
    ['WAPE', 'Tổng sai số tuyệt đối chia tổng thực tế: Σ|y−ŷ| / Σy'],
    ['Độ phủ (coverage)', 'Tỷ lệ quan sát rơi trong khoảng dự báo'],
    ['Nhị thức âm (NB)', 'Phân phối cho dữ liệu đếm có phương sai lớn hơn kỳ vọng'],
    ['Định mức (BOM)', 'Danh sách nguyên liệu và số lượng cho một phần món'],
    ['Order-up-to', 'Đặt hàng sao cho tồn sau khi hàng về đạt mức mục tiêu'],
    ['CUSUM', 'Cộng dồn các độ lệch nhỏ để phát hiện sớm một thay đổi kéo dài'],
    ['Outbox', 'Ghi sự kiện cùng giao dịch dữ liệu rồi mới đẩy lên Kafka'],
    ['Kiểm định z hai tỷ lệ', 'Kiểm tra tỷ lệ gần đây có cao hơn mức nền một cách đáng kể không'],
    ['Độ co giãn của cầu', 'Lượng cầu đổi bao nhiêu phần trăm khi giá đổi 1%'],
    ['Kasavana–Smith', 'Ma trận Star, Plowhorse, Puzzle, Dog theo mức bán và lãi gộp'],
    ['Lift', 'P(A∧B)/(P(A)P(B)); lớn hơn 1 nghĩa là hai món hay mua cùng nhau'],
    ['Precision, recall, F1', 'Tỷ lệ gán đúng trong số đã gán; tỷ lệ tìm được trong số cần tìm; trung bình điều hòa của hai số'],
    ['LLM, tác tử', 'Mô hình ngôn ngữ lớn; một vai được giao lời dẫn và bộ công cụ riêng'],
    ['Phản biện', 'Bước đối chiếu từng con số trong câu trả lời với kết quả công cụ'],
    ['Tương quan (Spearman)', 'Hai đại lượng có tăng giảm cùng nhau không; từ −1 đến 1, gần 0 là không liên quan'],
    ['Khoảng tin cậy 95%', 'Khoảng mà kết quả thật nhiều khả năng nằm trong; nếu chứa 0 thì chưa chắc có khác biệt'],
    ['Đáp án ẩn', 'Giá trị thật trong mô phỏng, chỉ dùng để chấm điểm'],
  ], [3, 8], { zebra: 1 }));

  c.push(H1p('8. Tài liệu tham khảo', false)); refs.forEach((r, i) => c.push(P(`[${i + 1}] ${r}`, { align: AlignmentType.LEFT, line: 300, after: 80, indent: { left: 480, hanging: 480 } })));
  return c;
}

async function out(children, name) {
  const doc = new Document({ ...cfg(), sections: [{ properties: { page }, footers: { default: footer }, children }] });
  fs.writeFileSync(name, await Packer.toBuffer(doc)); console.log('ok', name);
}
(async () => {
  const dir = process.argv[2] || path.join(__dirname, 'work');
  T.resetCounters(false); await out(script(), path.join(dir, 'LoiThoai_ThuyetTrinh.docx'));
  T.resetCounters(false); await out(content(), path.join(dir, 'NoiDung_ChiTiet_ThuyetTrinh.docx'));
})();
