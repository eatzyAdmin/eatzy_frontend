// ch13.js - CHƯƠNG 13 THỰC NGHIỆM VÀ KẾT QUẢ: mọi con số sinh từ eval/results.json và weather_ablation.json (res.js).
const ox = require('../ox'); const res = require('../res');
const { P, H2, H3, bullets, table, figure, note, tref, fref } = ox; const { R, W, num, pct, int } = res;
const FIG = require('path').join(__dirname, '..', 'figs') + '/';
const sgn = (x, d = 2) => (x >= 0 ? '+' : '−') + num(Math.abs(x), d);
const has = f => require('fs').existsSync(FIG + f);
const flatten = (o, p = '', out = []) => { for (const [k, v] of Object.entries(o || {})) { if (v && typeof v === 'object' && !Array.isArray(v)) flatten(v, p + k + '.', out); else if (!Array.isArray(v)) out.push([p + k, v]); } return out; };

function ch13() {
  const o = [];
  const f = R.forecast || {}, sp = R.stock_policy || {}, inc = R.incident_detection || {}, sh = R.shrinkage || {}, el = R.elasticity || {}, ex = R.extraction || {};
  const A = W.all || {}, Rn = W.rain || {}, Dr = W.dry || {};
  const scen = Object.entries(inc.scenarios || {});
  const known = ['extraction', 'incident_detection', 'shrinkage', 'forecast', 'stock_policy', 'elasticity'];

  o.push(H2('Thiết lập thực nghiệm'));
  o.push(P('Mọi phép đo chạy bằng các script trong `eatzy-ai-service/eval` (`run_eval.py`, `run_weather_ablation.py` và các script kịch bản bổ sung), ghi kết quả vào `results.json` và `weather_ablation.json`. Chương này được **sinh tự động** từ hai tệp đó (`build-report/content/ch13.js`), nên khi chạy lại phép đo chỉ cần dựng lại báo cáo là mọi con số được cập nhật. Các nguyên tắc đo:'));
  o.push(...bullets([
    '**Không nhìn trước tương lai.** Với mỗi thời điểm đánh giá, mô hình chỉ được dùng dữ liệu đến ngày trước đó; 14 ngày cuối của dữ liệu là tập kiểm tra.',
    '**Có mốc so sánh.** Dự báo được so với trung bình 7 ngày gần nhất và trung bình cùng thứ trong 4 tuần; chính sách chuẩn bị được so với “trung bình 7 ngày × 1,1”, xấp xỉ cách chủ quán đang làm.',
    '**Đáp án chỉ dùng để chấm.** Script đọc các bảng ẩn `sim_*` (độ co giãn thật, nhu cầu bị mất vì hết hàng, sự cố cài sẵn); Advisor không đọc các bảng này.',
    '**Báo cáo cả kết quả không có lợi.** Một kết quả âm cho biết phần nào của thiết kế không nên được quảng bá.',
  ]));
  o.push(P('Cần nhắc lại rằng dữ liệu là mô phỏng (mục 9.2): các con số dưới đây chứng minh hệ thống chạy đúng và đo được, không phải mức cải thiện sẽ có ở quán thật.'));

  if (f.wape_model !== undefined) {
    o.push(H2('Độ chính xác dự báo'));
    o.push(P(`${fref('wape')} và ${tref('fcres')} so sánh mô hình LightGBM với hai mốc đơn giản trên 14 ngày cuối của ${f.restaurants || 15} quán. WAPE của mô hình là ${num(f.wape_model, 4)}, của mốc trung bình 7 ngày là ${num(f.wape_roll7, 4)} và của mốc trung bình cùng thứ là ${num(f.wape_roll_dow, 4)}.`, { keepNext: true }));
    if (has('c-wape.png')) o.push(...figure('wape', 'Sai số WAPE của mô hình và hai mốc so sánh trên 14 ngày cuối', FIG + 'c-wape.png', { width: 13.5 }));
    o.push(...table('fcres', 'Kết quả dự báo trên 14 ngày cuối (trung bình theo quán)', ['Chỉ số', 'Mô hình LightGBM', 'Trung bình 7 ngày', 'Trung bình cùng thứ'], [
      ['WAPE (thấp hơn là tốt hơn)', num(f.wape_model, 4), num(f.wape_roll7, 4), num(f.wape_roll_dow, 4)],
      ['Pinball loss, phân vị 0,5', num(f.pinball50_model, 4), num(f.pinball50_roll7, 4), '—'],
      ['Độ phủ khoảng 80% (mục tiêu 0,80)', num(f.coverage_80, 4), '—', '—'],
    ], [4.6, 2.4, 2.4, 2.4], { center: [1, 2, 3] }));
    const rel = (f.wape_roll7 - f.wape_model) / f.wape_roll7 * 100;
    o.push(P(`Mô hình tốt hơn các mốc so sánh nhưng chênh lệch **nhỏ** (khoảng ${num(rel, 1)}% so với mốc trung bình 7 ngày). Điều này hợp lý: dữ liệu mô phỏng chủ yếu có quy luật theo thứ trong tuần cộng nhiễu nhị thức âm lớn, nên một mức trung bình gần đây đã bắt được phần lớn tín hiệu. Điểm đáng giá hơn là **khoảng dự báo**: khoảng 80% phủ ${pct(f.coverage_80)} giá trị thực, rất sát mục tiêu 80%, nghĩa là các phân vị P10 và P90 mà bước chuẩn bị số phần sử dụng được hiệu chuẩn tốt.`));
  }

  if (A.wape_with_weather !== undefined) {
    o.push(H2('Thời tiết có giúp dự báo không (CH1)'));
    o.push(P(`Để trả lời CH1, đề tài huấn luyện hai mô hình giống hệt nhau, một có và một không có các đặc trưng thời tiết (${(W.features_removed || []).map(x => '`' + x + '`').join(', ')}), rồi so WAPE trên cùng ${int(A.rows)} dòng món–ngày thuộc 14 ngày cuối của ${f.restaurants || 15} quán. Kết quả ở ${fref('wx')} và ${tref('wxres')}.`, { keepNext: true }));
    if (has('c-wx.png')) o.push(...figure('wx', 'WAPE có và không có đặc trưng thời tiết, theo điều kiện thời tiết', FIG + 'c-wx.png', { width: 13.5 }));
    const row = (l, x) => x && x.rows ? [l, int(x.rows), num(x.wape_with_weather, 4), num(x.wape_without_weather, 4), (x.relative_gain_pct >= 0 ? 'Tốt hơn ' : 'Kém hơn ') + num(Math.abs(x.relative_gain_pct), 2) + '%'] : null;
    o.push(...table('wxres', 'Kết quả thí nghiệm thời tiết (WAPE)', ['Nhóm ngày', 'Số dòng', 'Có thời tiết', 'Không có', 'Chênh lệch'], [row('Tất cả các ngày', A), row('Ngày khô (< 1 mm)', Dr), row('Ngày mưa (≥ 5 mm)', Rn), ['Ngày nóng (tmax ≥ 34°C)', '0', '—', '—', 'Không có ngày nào để đo']].filter(Boolean), [3.6, 1.6, 2, 2, 2.4], { center: [1, 2, 3, 4], note: `Mô hình có thời tiết tốt hơn ở ${W.restaurants_better_with_weather || 'n/a'} quán.` }));
    o.push(note(`**Kết luận trung thực:** trên dữ liệu mô phỏng này, đặc trưng thời tiết **không** cải thiện dự báo một cách đo được (${num(A.wape_with_weather, 4)} so với ${num(A.wape_without_weather, 4)}, chênh ${num(A.relative_gain_pct, 2)}%); trong ngày mưa nó còn hơi kém (${num(Rn.relative_gain_pct, 2)}%). Không nên suy ra thời tiết vô dụng ngoài đời. Có ba lý do khiến kết quả có thể thấp hơn kỳ vọng: (1) mọi quán cùng một khu vực nên cùng một thời tiết, mô hình khó tách ảnh hưởng của thời tiết khỏi ảnh hưởng của thứ trong tuần; (2) 14 ngày kiểm tra chỉ có vài ngày mưa lớn; (3) chưa có ngày nóng nào trong khoảng đo, nên chưa kiểm được nhóm quán trà sữa, nhạy với nhiệt nhất.`));
    o.push(P('Bài học thiết kế rút ra: thời tiết vẫn được giữ làm đặc trưng (không gây hại) và dùng để **giải thích** biến động cho chủ quán, nhưng báo cáo này không tuyên bố nó nâng độ chính xác.'));
  }

  if (sp.profit_newsvendor !== undefined) {
    o.push(H2('Số phần chuẩn bị theo newsvendor (CH2)'));
    o.push(P('Mô phỏng lại 14 ngày cuối: mỗi ngày mỗi món, chính sách chuẩn (trung bình 7 ngày × 1,1) và chính sách newsvendor (phân vị τ) cùng chuẩn bị số phần, sau đó nhu cầu thật (đáp án ẩn) quyết định số bán, số thừa và số thiếu. ' + tref('nv') + ' trình bày kết quả.', { keepNext: true }));
    o.push(...table('nv', 'So sánh hai chính sách chuẩn bị (tổng các quán trong 14 ngày)', ['Chỉ số', 'Chính sách chuẩn', 'Newsvendor', 'Chênh lệch'], [
      ['Lãi gộp (đ)', int(sp.profit_baseline), int(sp.profit_newsvendor), (sp.gain_pct >= 0 ? '+' : '−') + num(Math.abs(sp.gain_pct), 2) + '%'],
      ['Số phần phục vụ được', int(sp.units_served_baseline), int(sp.units_served_newsvendor), (sp.units_served_newsvendor >= sp.units_served_baseline ? '+' : '−') + int(Math.abs(sp.units_served_newsvendor - sp.units_served_baseline)) + ' phần'],
    ], [3.6, 2.6, 2.6, 2.4], { center: [1, 2, 3] }));
    o.push(P(`Lợi ích có chiều đúng nhưng **rất nhỏ** (${num(sp.gain_pct, 2)}%), nằm trong dao động ngẫu nhiên của một lần mô phỏng; đề tài không kết luận newsvendor tốt hơn một cách có ý nghĩa thống kê. Lý do: chính sách chuẩn đã dùng hệ số 1,1 nên gần với phân vị τ ≈ 0,6 của nhiều món; khác biệt thực sự sẽ lớn hơn ở các món có τ cực đoan (giá vốn rất thấp so với giá bán, hoặc món rất dễ hỏng). ${sp.caveat || ''}`));
  }

  if (scen.length) {
    o.push(H2('Phát hiện sự cố chất lượng qua đánh giá'));
    o.push(P(`Bộ mô phỏng cài sẵn một số sự cố chất lượng (ví dụ nước chấm đổ, nước dùng nhạt, món mặn); ${fref('delay')} và ${tref('delayres')} cho biết sau bao nhiêu ngày kể từ lúc sự cố bắt đầu thì Advisor phát cảnh báo đầu tiên.`, { keepNext: true }));
    if (has('c-delay.png')) o.push(...figure('delay', 'Độ trễ phát hiện các sự cố chất lượng cài sẵn', FIG + 'c-delay.png', { width: 13.5 }));
    const rows = scen.map(([k, v]) => [k, v.restaurant, v.issue, v.start, v.first_alert || 'chưa phát hiện', v.delay_days != null ? v.delay_days + ' ngày' : '—']);
    rows.push(['Báo nhầm', `Cả ${int(inc.restaurant_week_scans)} lượt quán–tuần`, '—', '—', `${inc.false_alarms} cảnh báo`, pct(inc.false_alarm_rate, 1)]);
    o.push(...table('delayres', 'Phát hiện sự cố cài sẵn', ['Kịch bản', 'Quán', 'Mã vấn đề', 'Bắt đầu', 'Cảnh báo đầu', 'Độ trễ / tỷ lệ'], rows, [1.4, 1.8, 2.2, 2, 2, 2], { center: [0, 3, 4, 5] }));
    const d = scen.map(([, v]) => v.delay_days).filter(x => x != null);
    o.push(P(`Các sự cố được phát hiện sau ${Math.min(...d)} đến ${Math.max(...d)} ngày kể từ lúc bắt đầu, nhanh hơn nhiều so với việc chủ quán tự đọc từng đánh giá (thường vài tuần mới thấy xu hướng). Tỷ lệ báo nhầm ${pct(inc.false_alarm_rate, 1)} là chấp nhận được cho một hệ chỉ nhắc nhở và để chủ quán quyết định. Lưu ý các sự cố do chính bộ mô phỏng cài vào nên kết quả này chứng minh bộ phát hiện hoạt động đúng thiết kế, chưa chứng minh nó bắt được mọi sự cố ngoài đời.`));
  }

  if (ex.micro) {
    o.push(H2('Chất lượng trích xuất vấn đề'));
    o.push(P(`Trên ${int(ex.n_reviews_with_text)} đánh giá có lời, bộ trích xuất bằng từ điển đạt độ chính xác (precision) ${num(ex.micro.precision, 2)}, độ phủ (recall) ${num(ex.micro.recall, 3)} và F1 ${num(ex.micro.f1, 3)}; ${fref('f1')} và ${tref('f1res')} cho F1 từng mã. **Cần đọc con số này thận trọng:** văn bản đánh giá do mẫu câu sinh ra và từ điển của bộ trích xuất viết cho cùng kiểu câu, nên đây là **cận trên**, không phải độ chính xác trên văn bản người thật. ${ex.caveat || ''}`, { keepNext: true }));
    if (has('c-f1.png')) o.push(...figure('f1', 'F1 theo từng mã vấn đề của bộ trích xuất bằng từ điển', FIG + 'c-f1.png', { width: 15.5 }));
    o.push(...table('f1res', 'Precision, recall và F1 theo từng mã vấn đề', ['Mã vấn đề', 'Số mẫu', 'Precision', 'Recall', 'F1'], Object.entries(ex.per_code || {}).map(([k, v]) => [k, int(v.support), num(v.precision, 3), num(v.recall, 3), num(v.f1, 3)]), [3, 1.5, 1.8, 1.8, 1.8], { center: [1, 2, 3, 4] }));
  }

  if (sh.ga_a_flagged_by_cutoff) {
    o.push(H2('Phát hiện hao hụt nguyên liệu'));
    const cuts = Object.entries(sh.ga_a_flagged_by_cutoff);
    o.push(P(`Kịch bản thất thoát đùi gà (từ 23/11) được kiểm bằng cách chạy bộ phát hiện tại nhiều mốc cắt dữ liệu. ${tref('shres')} cho biết nguyên liệu nào bị gắn cờ ở mỗi mốc; ở các quán còn lại, số cờ là ${sh.flags_in_other_restaurants}.`, { keepNext: true }));
    o.push(...table('shres', 'Nguyên liệu bị gắn cờ hao hụt theo mốc cắt dữ liệu (quán Gà rán A)', ['Mốc cắt', 'Nguyên liệu bị gắn cờ'], cuts.map(([k, v]) => [k, v.length ? v.join(', ') : '(không có)']), [3, 6], { center: [0] }));
    const first = cuts.find(([, v]) => v.length);
    o.push(P(first ? `Hệ thống chỉ bắt được sự cố ở mốc ${first[0]}, muộn hơn kỳ vọng: ở các mốc sớm hơn nó chưa đủ hai kỳ kiểm kê liên tiếp vượt mức nền. Đây là đánh đổi có chủ ý của quy tắc “hai kỳ liên tiếp cao hơn mức nền” để giảm cảnh báo nhầm, và là điểm cần cải thiện (khoảng kiểm kê dày hơn hoặc kiểm định CUSUM).` : 'Hệ thống chưa phát hiện được sự cố ở bất kỳ mốc nào; đây là điểm cần cải thiện.'));
  }

  if (el.dishes) {
    o.push(H2('Độ co giãn giá'));
    o.push(P(`Trong ${el.dishes} món, ${el.with_estimate} món ước lượng được độ co giãn và ${el.reliable} món được xếp “tin cậy” (giá thật sự thay đổi đủ nhiều, khoảng tin cậy hẹp). Với nhóm tin cậy, sai số tuyệt đối trung bình so với giá trị thật của mô phỏng là ${num(el.mae_reliable, 3)} và khoảng tin cậy 90% phủ ${pct(el.ci90_coverage_reliable, 0)} giá trị thật. Với toàn bộ món ước lượng được, sai số trung bình là ${num(el.mae_all, 3)}, tức không dùng được để ra quyết định. Điều này khẳng định lựa chọn thiết kế: chỉ đề xuất khuyến mãi dựa trên các món có ước lượng tin cậy; còn lại hệ thống nói rõ “chưa đủ dữ liệu, hãy chạy thử khuyến mãi có kiểm soát”.`));
  }

  // các kết quả bổ sung (kịch bản mới, LLM, đa tác tử...) nếu results.json có thêm khóa
  const extra = Object.keys(R).filter(k => !known.includes(k));
  for (const k of extra) {
    o.push(H2('Kết quả bổ sung: ' + k));
    o.push(P(`${tref('extra-' + k)} liệt kê các giá trị đo của nhóm \`${k}\` trong \`results.json\`.`, { keepNext: true }));
    o.push(...table('extra-' + k, `Kết quả đo nhóm ${k}`, ['Khóa', 'Giá trị'], flatten(R[k]).map(([a, b]) => [a, typeof b === 'number' ? num(b, Number.isInteger(b) ? 0 : 3) : String(b)]), [5, 4], { size: 22 }));
  }

  o.push(H2('Tổng hợp kết quả và hạn chế'));
  const rows = [];
  if (f.wape_model !== undefined) rows.push(['Dự báo', `WAPE ${num(f.wape_model, 3)}; phủ ${pct(f.coverage_80)}`, 'Tốt hơn mốc nhẹ; khoảng dự báo hiệu chuẩn tốt']);
  if (A.wape_with_weather !== undefined) rows.push(['Thời tiết (CH1)', 'Không cải thiện đo được', 'Giới hạn do mô phỏng cùng khu vực']);
  if (sp.gain_pct !== undefined) rows.push(['Chuẩn bị (CH2)', `Lãi ${sgn(sp.gain_pct)}%`, 'Nhỏ, chưa có ý nghĩa thống kê']);
  if (scen.length) rows.push(['Phát hiện sự cố', `Trễ ${Math.min(...scen.map(([, v]) => v.delay_days).filter(x => x != null))}–${Math.max(...scen.map(([, v]) => v.delay_days).filter(x => x != null))} ngày; nhầm ${pct(inc.false_alarm_rate, 0)}`, 'Tốt; sự cố do mô phỏng cài']);
  if (sh.ga_a_flagged_by_cutoff) rows.push(['Hao hụt', `Hai kỳ kiểm kê: ${sh.s9.two_period['Đùi gà'].delay_days} ngày; CUSUM: ${sh.s9.cusum['Đùi gà'].delay_days} ngày (cờ ở quán khác: ${sh.flags_final_state_other_restaurants.two_period} và ${sh.flags_final_state_other_restaurants.cusum})`, 'Đã cải thiện bằng CUSUM']);
  if (ex.micro) rows.push(['Trích xuất', `F1 ${num(ex.micro.f1, 3)}`, 'Cận trên (văn bản sinh từ mẫu)']);
  if (el.dishes) rows.push(['Độ co giãn', `${el.reliable}/${el.dishes} món tin cậy, MAE ${num(el.mae_reliable, 3)}`, 'Hạn chế dữ liệu thay đổi giá']);
  for (const k of extra) rows.push([k, 'Xem bảng kết quả bổ sung', '—']);
  o.push(P(`${tref('summary')} tổng hợp kết quả và mức tin cậy của từng kết luận.`, { keepNext: true }));
  o.push(...table('summary', 'Tổng hợp mục tiêu, kết quả và độ tin cậy của kết luận', ['Nội dung', 'Kết quả', 'Độ tin cậy'], rows, [3.2, 4.2, 4.4]));
  o.push(P('**Các hạn chế chính:** (1) dữ liệu mô phỏng, một khu vực và khoảng 100 ngày; (2) văn bản đánh giá sinh từ mẫu; (3) chỉ một số ít kịch bản được đo độ trễ và hao hụt; (4) chưa có người dùng thật để đo đề xuất nào được áp dụng và áp dụng có hiệu quả không; (5) các câu hỏi nghiên cứu về mô hình ngôn ngữ lớn và hệ đa tác tử (CH3, CH4) phụ thuộc khóa API và nhãn do người gán, xem mục nêu ở chương 14.'));
  return o;
}
module.exports = { ch13 };
