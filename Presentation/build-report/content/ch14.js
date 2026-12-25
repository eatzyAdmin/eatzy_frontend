// ch14.js - CHƯƠNG 13 THỰC NGHIỆM VÀ KẾT QUẢ: mọi con số lấy từ eval/results.json, weather_ablation.json, llm_eval.json (qua res.js).
const ox = require('../ox'); const res = require('../res');
const { P, H2, H3, bullets, table, figure, note, tref, fref } = ox; const { R, W, L, num, pct, int } = res;
const FIG = require('path').join(__dirname, '..', 'figs') + '/';
const sgn = (x, d = 2) => (x >= 0 ? '+' : '−') + num(Math.abs(x), d);
const dm = s => s ? s.slice(8, 10) + '/' + s.slice(5, 7) : '—';           // 2026-11-23 -> 23/11
const pv = p => p == null ? '—' : p < 0.001 ? '< 0,001' : num(p, 3);
const NAME = { ga_a: 'Gà rán A', bun_c: 'Bún bò C', com_b: 'Cơm tấm B' };

function ch14() {
  const o = [];
  const f = R.forecast, sp = R.stock_policy, inc = R.incident_detection, sh = R.shrinkage, el = R.elasticity, ex = R.extraction;
  const s10 = R.football_s10, s4 = R.masked_demand_s4, s11 = R.trend_s11, hr = R.hours_s12_s13;
  const c3 = L.ch3, c4 = L.ch4;

  /* 14.1 */
  o.push(H2('Thiết lập thực nghiệm'));
  o.push(P('Các phép đo chạy bằng script trong `eatzy-ai-service/eval`, ghi kết quả ra tệp JSON; mọi con số trong chương này được lấy tự động từ các tệp đó khi dựng báo cáo. Bốn nguyên tắc được giữ cho mọi phép đo:'));
  o.push(...bullets([
    '**Không nhìn trước tương lai.** Tại mỗi thời điểm đánh giá, mô hình chỉ dùng dữ liệu đến ngày hôm trước.',
    '**Luôn có mốc so sánh.** Dự báo so với trung bình 7 ngày và trung bình cùng thứ; số phần chuẩn bị so với cách chủ quán hay làm; LLM so với từ điển; đa tác tử so với một tác tử.',
    '**Đáp án ẩn chỉ dùng để chấm.** Script đọc các bảng `sim_*` (nhu cầu thật, độ co giãn thật, sự cố cài sẵn); Advisor không đọc.',
    '**Báo cáo cả kết quả không có lợi**, kèm lý do khả dĩ.',
  ]));
  o.push(P('Dữ liệu là mô phỏng (mục 7.2). Các con số cho biết phương pháp có tìm lại được điều đã cài sẵn hay không và so các phương án với nhau; chúng không phải mức cải thiện sẽ đạt được ở quán thật.'));

  /* 14.2 */
  o.push(H2('Độ chính xác dự báo'));
  o.push(P(`${fref('wape')} và ${tref('fcres')} so mô hình LightGBM với hai mốc đơn giản trên 14 ngày cuối của ${f.restaurants} quán.`, { keepNext: true }));
  o.push(...figure('wape', 'Sai số WAPE của mô hình và hai mốc so sánh trên 14 ngày cuối', FIG + 'c-wape.png', { width: 13.5 }));
  o.push(...table('fcres', 'Kết quả dự báo trên 14 ngày cuối (trung bình theo quán)', ['Chỉ số', 'LightGBM', 'Trung bình 7 ngày', 'Trung bình cùng thứ'], [
    ['WAPE (thấp hơn là tốt hơn)', num(f.wape_model, 3), num(f.wape_roll7, 3), num(f.wape_roll_dow, 3)],
    ['Pinball loss ở phân vị 0,5', num(f.pinball50_model, 3), num(f.pinball50_roll7, 3), '—'],
    ['Tỷ lệ ngày thực tế nằm trong khoảng 80%', pct(f.coverage_80), '—', '—'],
  ], [4.6, 2.4, 2.4, 2.4], { center: [1, 2, 3] }));
  o.push(P(`Mô hình giảm sai số khoảng **${num((f.wape_roll7 - f.wape_model) / f.wape_roll7 * 100, 1)}%** so với trung bình 7 ngày. Mức này khiêm tốn: số phần mỗi món mỗi ngày nhỏ (thường dưới 30) nên phần nhiễu ngẫu nhiên lớn, và trung bình 7 ngày đã bắt được phần lớn mức nền. Khoảng dự báo 80% phủ ${pct(f.coverage_80)} giá trị thực, tức **hơi rộng** hơn cần thiết: chủ quán được cảnh báo an toàn hơn một chút so với mức danh nghĩa, đổi lại P90 hơi cao. Sai lệch này là một trong các nguyên nhân của kết quả ở mục 13.4.`));

  /* 14.3 */
  const A = W.all, Rn = W.rain, Dr = W.dry, ci = W.gain_ci95_pct;
  o.push(H2('Thời tiết có giúp dự báo không (CH1)'));
  o.push(P(`Hai mô hình giống hệt nhau, một có và một không có các đặc trưng thời tiết, được so trên ba khoảng 14 ngày liên tiếp, tổng cộng ${int(A.rows)} dòng món–ngày của ${f.restaurants} quán (${fref('wx')}, ${tref('wxres')}).`, { keepNext: true }));
  o.push(...figure('wx', 'WAPE có và không có đặc trưng thời tiết', FIG + 'c-wx.png', { width: 13.5 }));
  const row = (l, x) => [l, x.rows ? int(x.rows) : '—', num(x.wape_with_weather, 4), num(x.wape_without_weather, 4), sgn(x.relative_gain_pct, 2) + '%'];
  o.push(...table('wxres', 'Sai số WAPE có và không có thời tiết', ['Nhóm ngày', 'Số dòng', 'Có thời tiết', 'Không có', 'Mức cải thiện'], [
    row('Tất cả', A), row('Ngày khô (dưới 1 mm)', Dr), row('Ngày mưa (từ 5 mm)', Rn),
    ...W.by_fold.slice().reverse().map(x => row(`Khoảng ${dm(x.from_day)}–${dm(x.to_day)}`, x)),
  ], [3.8, 1.6, 2.2, 2.2, 2.2], { center: [1, 2, 3, 4], note: 'Số dương nghĩa là thêm thời tiết thì sai số giảm.' }));
  o.push(note(`**Trả lời CH1:** thêm thời tiết làm sai số giảm **${num(A.relative_gain_pct, 1)}%** tương đối, khoảng tin cậy 95% từ ${num(ci[0], 1)}% đến ${num(ci[1], 1)}% (bootstrap theo quán). Có cải thiện, nhưng nhỏ và không đều: chỉ ${W.restaurants_better_with_weather} quán tốt lên, và mức cải thiện đổi từ ${num(Math.min(...W.by_fold.map(x => x.relative_gain_pct)), 1)}% đến ${num(Math.max(...W.by_fold.map(x => x.relative_gain_pct)), 1)}% giữa ba khoảng thời gian.`));
  o.push(P('Hai điều cần biết khi dùng kết quả này. Phép đo dùng thời tiết **đã xảy ra**; khi vận hành, mô hình chỉ có thời tiết dự báo, nên mức cải thiện thật sẽ thấp hơn. Và trong giai đoạn đo không có ngày nào nóng từ 34°C trở lên, nên tác động của nắng nóng lên quán trà sữa, nhóm nhạy với nhiệt nhất, chưa kiểm được. Trên bộ dữ liệu sinh lần trước, cùng phép đo này gần như không thấy cải thiện (0,1%); điều đó nhắc rằng kết luận phụ thuộc vào bộ dữ liệu.'));

  /* 14.4 */
  const af = sp.all_folds, od = sp.interpolated, T0 = af.totals.baseline, T1 = af.totals.newsvendor, T2 = af.totals.interpolated, rel = (x, y) => sgn((x / y - 1) * 100, 1) + '%';
  o.push(H2('Số phần chuẩn bị theo newsvendor (CH2)'));
  o.push(P(`Trên ${af.days} ngày cuối, chia thành ba khoảng 14 ngày, hai chính sách cùng chuẩn bị số phần cho từng món từng ngày: cách làm hiện tại (trung bình 7 ngày × 1,1) và newsvendor (phân vị tối ưu của phân phối dự báo). Ở mỗi khoảng, mô hình chỉ học dữ liệu trước khoảng đó. Nhu cầu thật từ đáp án ẩn quyết định số bán, số thừa và số thiếu. Cột “bản đầu” là cách tính trước khi sửa, giữ lại để đối chiếu.`, { keepNext: true }));
  o.push(...table('nv', `So các chính sách chuẩn bị, tổng 15 quán trong ${af.days} ngày`, ['Chỉ số', 'Cách hiện tại', 'Newsvendor', 'Chênh lệch', 'Bản đầu'], [
    ['Lãi gộp (đồng)', int(T0.profit), int(T1.profit), rel(T1.profit, T0.profit), rel(T2.profit, T0.profit)],
    ['Số phần bán được', int(T0.served), int(T1.served), rel(T1.served, T0.served), rel(T2.served, T0.served)],
    ['Số phần thừa', int(T0.wasted), int(T1.wasted), rel(T1.wasted, T0.wasted), rel(T2.wasted, T0.wasted)],
    ['Tiền hàng thừa (đồng)', int(T0.waste_cost), int(T1.waste_cost), rel(T1.waste_cost, T0.waste_cost), rel(T2.waste_cost, T0.waste_cost)],
  ], [3, 2.6, 2.6, 1.9, 1.7], { center: [1, 2, 3, 4] }));
  o.push(note(`**Trả lời CH2:** newsvendor có dấu hiệu lãi hơn, nhưng chưa chắc chắn. Lãi gộp tăng **${num(af.gain_pct, 1)}%**, ba khoảng lần lượt ${af.gain_pct_by_fold.map(x => sgn(x, 1) + '%').join(', ')}; khoảng tin cậy 95% (bootstrap theo quán) từ ${sgn(af.gain_ci95_pct[0], 1)}% đến ${num(af.gain_ci95_pct[1], 1)}% vẫn chạm 0, và chỉ ${af.restaurants_better} quán lãi hơn.`));
  o.push(P(`**Bản đầu cho kết luận ngược lại.** Mô hình dự báo ra một phân phối nhị thức âm, nhưng bản đầu chỉ giữ ba phân vị 10%, 50%, 90% rồi nối thẳng để tìm số phần. Phân phối lệch phải nên cách nối thẳng cho số cao hơn đúng, hệ thống khuyên chuẩn bị dư: tiền hàng thừa tăng ${num(od.waste_cost_change_pct, 0)}% và lãi giảm ${num(Math.abs(od.gain_pct), 1)}%. Bản hiện tại lấy phân vị trực tiếp từ phân phối và có kiểm thử giữ điều này. Bài học về phương pháp: một kết quả xấu cần được truy nguyên nhân trước khi kết luận rằng phương pháp không có ích.`));
  o.push(P(`Mức tăng nhỏ là hợp lý, vì hệ số 1,1 của cách làm hiện tại vốn đã gần phân vị tối ưu của nhiều món. Phần lợi chủ yếu đến từ việc bớt hàng thừa (${sgn(af.waste_cost_change_pct, 1)}% tiền hàng thừa) trong khi số phần bán gần như không đổi. Khoảng dự báo hơi rộng (mục 13.2) và bước bù cầu còn cộng dư (mục 13.5) có thể còn kéo kết quả xuống. Trên sản phẩm, số phần đề xuất được trình bày như gợi ý, đặt cạnh khoảng dự báo và mức hiện tại để chủ quán so.`));

  /* 14.5 */
  const e = s4.estimation_on_stockout_cells, fw = s4.forecast_wape_vs_true_demand;
  o.push(H2('Bù nhu cầu bị che khi hết hàng'));
  o.push(P(`Khi món hết giữa ngày, số bán thấp hơn nhu cầu. Bộ mô phỏng ghi lại số khách muốn mua mà không mua được, nên đo được bước bù ở mục 9.3.1 đúng đến đâu trên ${int(e.all.censored_cells)} ô món–ngày có hết hàng (${tref('s4res')}).`, { keepNext: true }));
  o.push(...table('s4res', 'Tác dụng của bước bù nhu cầu bị che', ['Chỉ số', 'Không bù', 'Có bù'], [
    ['Độ lệch của nhu cầu ước lượng so với thật', sgn(e.all.bias_pct_raw, 1) + '%', sgn(e.all.bias_pct_compensated, 1) + '%'],
    ['Sai số tuyệt đối trung bình mỗi ô (phần)', num(e.all.mae_per_cell_raw, 2), num(e.all.mae_per_cell_compensated, 2)],
    ['WAPE dự báo so với nhu cầu thật, mọi dòng', num(fw.all_rows.wape_no_compensation, 3), num(fw.all_rows.wape_compensated, 3)],
    ['WAPE dự báo, chỉ dòng có hết hàng', num(fw.censored_rows.wape_no_compensation, 3), num(fw.censored_rows.wape_compensated, 3)],
    ['WAPE dự báo, quán Trà sữa D tuần nắng nóng (S4)', num(fw.tra_d_s4_fold.wape_no_compensation, 3), num(fw.tra_d_s4_fold.wape_compensated, 3)],
  ], [6.4, 2.6, 2.6], { center: [1, 2] }));
  o.push(P(`Không bù thì hệ thống tưởng nhu cầu thấp hơn thật ${num(Math.abs(e.all.bias_pct_raw), 0)}% ở những ngày hết hàng, và sẽ tiếp tục khuyên chuẩn bị thiếu. Bước bù đưa độ lệch về ${sgn(e.all.bias_pct_compensated, 0)}% và giảm sai số dự báo ${num(fw.all_rows.relative_gain_pct, 0)}% trên mọi dòng, ${num(fw.censored_rows.relative_gain_pct, 0)}% trên các dòng hết hàng. Đây là cải thiện lớn nhất trong toàn bộ chuỗi dự báo. Ngoại lệ là chính quán trà sữa ở tuần nắng nóng: sai số tăng ${num(Math.abs(fw.tra_d_s4_fold.relative_gain_pct), 0)}%, có thể vì đợt tăng đột biến qua đi mà trung bình 7 ngày vẫn còn cao.`));

  /* 14.6 */
  const fb = s10.forecast_ablation, ob = s10.observed_window_ratio;
  o.push(H2('Lịch bóng đá'));
  o.push(P(`Kịch bản S10 tăng đơn tối có trận ở quán ăn vặt và gà rán. ${tref('s10res')} so số đơn trong khung giờ trận đấu với cùng khung giờ những ngày không có trận.`, { keepNext: true }));
  o.push(...table('s10res', 'Tỷ lệ số đơn khung giờ có trận so với không có trận', ['Độ lớn trận', 'Quán ăn vặt, gà rán', 'Số trận–quán', 'Quán cơm (đối chứng)'], ['1', '2', '3'].map(k => [k === '1' ? '1 (nhỏ)' : k === '3' ? '3 (lớn)' : '2 (vừa)', num(ob.football_restaurants[k].ratio, 2), int(ob.football_restaurants[k].matches), num(ob.control_com_g_com_b[k].ratio, 2)]), [2.6, 3.4, 2.6, 3.2], { center: [0, 1, 2, 3] }));
  o.push(P(`Số đơn quan sát được tăng theo độ lớn trận ở nhóm quán bị ảnh hưởng, đúng chiều đã cài. Nhưng khi đưa lịch trận vào mô hình dự báo **theo ngày**, sai số chỉ giảm ${num(fb.football_restaurants.all.relative_gain_pct, 1)}% ở nhóm này và ${num(fb.football_restaurants.match.relative_gain_pct, 1)}% trong ngày có trận, nằm trong mức nhiễu. Lý do khả dĩ: mức tăng chỉ kéo dài hai đến ba giờ buổi tối nên bị pha loãng khi cộng cả ngày. Muốn khai thác lịch sự kiện, hệ thống cần dự báo theo khung giờ; hiện đặc trưng này được giữ vì không gây hại nhưng không được coi là một cải thiện.`));

  /* 14.7 */
  const sc = Object.entries(inc.scenarios), dl = sc.map(([, v]) => v.delay_days);
  o.push(H2('Phát hiện sự cố chất lượng qua đánh giá'));
  o.push(P(`Bộ mô phỏng cài ba sự cố; ${fref('delay')} và ${tref('delayres')} cho biết sau bao nhiêu ngày thì Advisor cảnh báo.`, { keepNext: true }));
  o.push(...figure('delay', 'Số ngày từ lúc sự cố bắt đầu đến cảnh báo đầu tiên', FIG + 'c-delay.png', { width: 12.5 }));
  o.push(...table('delayres', 'Phát hiện ba sự cố cài sẵn', ['Kịch bản', 'Quán', 'Vấn đề', 'Bắt đầu', 'Cảnh báo đầu', 'Độ trễ'], sc.map(([k, v]) => [k, NAME[v.restaurant] || v.restaurant, { SAUCE_SPILL: 'Sốt đổ', BLAND: 'Nước dùng nhạt', TOO_SALTY: 'Món mặn' }[v.issue] || v.issue, dm(v.start), dm(v.first_alert), v.delay_days + ' ngày']), [1.5, 2.2, 2.8, 1.8, 2.2, 1.8], { center: [0, 3, 4, 5] }));
  o.push(P(`Cả ba sự cố được phát hiện sau ${Math.min(...dl)} đến ${Math.max(...dl)} ngày. Độ trễ này chủ yếu do phải chờ đủ bốn lượt khách nhắc đến cùng vấn đề. Trong ${int(inc.restaurant_week_scans)} lượt quét quán–tuần không có sự cố, có ${inc.false_alarms} cảnh báo nhầm (${pct(inc.false_alarm_rate, 1)}), đủ thấp để chủ quán không quen bỏ qua cảnh báo. Ba kịch bản là ít; kết quả cho thấy bộ phát hiện hoạt động đúng thiết kế, chưa cho biết nó bắt được bao nhiêu phần các sự cố ngoài đời.`));

  /* 14.8 */
  const worst = Object.entries(ex.per_code).sort((a, b) => a[1].recall - b[1].recall);
  o.push(H2('Trích xuất vấn đề bằng từ điển'));
  o.push(P(`Trên toàn bộ ${int(ex.n_reviews_with_text)} đánh giá có lời, so với vấn đề mà bộ mô phỏng đã cài, bộ từ điển đạt precision ${num(ex.micro.precision, 2)}, recall ${num(ex.micro.recall, 3)}, F1 ${num(ex.micro.f1, 3)} (${fref('f1')}).`, { keepNext: true }));
  o.push(...figure('f1', 'F1 theo từng mã vấn đề của bộ trích xuất bằng từ điển', FIG + 'c-f1.png', { width: 15.5 }));
  o.push(P(`Mã yếu nhất là ${worst[0][0]} (recall ${num(worst[0][1].recall, 2)} trên ${worst[0][1].support} lượt) và ${worst[1][0]} (${num(worst[1][1].recall, 2)}): từ điển thiếu một số cách nói. Precision bằng 1 là dấu hiệu của **cận trên**, không phải của một bộ trích xuất hoàn hảo: mẫu câu đánh giá và từ điển do cùng một nhóm viết. Mục tiếp theo đo trên bộ nhãn độc lập hơn.`));

  /* 14.9 */
  const D = c3.dictionary, D0 = c3.dictionary_no_dish_names, Z = c3.llm_zero_shot, F = c3.llm_few_shot, m = x => x.issues.micro;
  const lowD = Object.entries(D.issues.per_code).filter(([, v]) => v.f1 < 1).sort((a, b) => a[1].f1 - b[1].f1).slice(0, 3);
  o.push(H2('Trích xuất bằng mô hình ngôn ngữ lớn (CH3)'));
  o.push(P('Bộ đo gồm 400 đánh giá lấy phân tầng theo số sao và quán. **Nhãn chuẩn do một mô hình khác (Claude) gán theo bản hướng dẫn gán nhãn, không phải do người gán**; mô hình gán nhãn không được xem đáp án của bộ mô phỏng, kết quả của từ điển hay của Gemini. Việc dùng mô hình ngôn ngữ làm người chấm đã được nghiên cứu cùng các thiên lệch của nó [36], nên kết quả ở đây chỉ là tham khảo cho tới khi có nhãn do người gán. ' + tref('ch3res') + ' và ' + fref('c-ch3') + ' so các cách trích xuất trên cùng bộ nhãn.', { keepNext: true }));
  const r3 = (l, x) => [l, num(m(x).precision, 3), num(m(x).recall, 3), num(m(x).f1, 3), num(x.aspect_sentiment_pairs.micro.f1, 3), num(x.sentiment_accuracy, 3), num(x.issue_set_exact_match, 3)];
  o.push(...table('ch3res', 'Các cách trích xuất trên 400 đánh giá (nhãn do mô hình gán)', ['Cách trích xuất', 'Precision', 'Recall', 'F1 vấn đề', 'F1 cặp khía cạnh–cảm xúc', 'Đúng cảm xúc', 'Khớp cả tập vấn đề'], [r3('Từ điển, chưa bỏ tên món', D0), r3('Từ điển, có bỏ tên món (đang dùng)', D), r3('Gemini, không ví dụ', Z), r3('Gemini, ba ví dụ', F)], [2.8, 1.9, 1.5, 1.5, 2.2, 1.6, 1.9], { center: [1, 2, 3, 4, 5, 6], size: 24 }));
  o.push(...figure('c-ch3', 'F1 của từ điển và của mô hình ngôn ngữ lớn trên cùng bộ nhãn', FIG + 'c-ch3.png', { width: 13.5 }));
  const u = Z.usage.total;
  o.push(note(`**Trả lời CH3:** mô hình ngôn ngữ lớn trích đúng vấn đề với F1 **${num(m(Z).f1, 3)}**, ngang bộ từ điển đang dùng (**${num(m(D).f1, 3)}**). Trên văn bản mô phỏng này, chưa có lý do về độ chính xác để thay từ điển bằng mô hình.`));
  o.push(P(`Bước có tác dụng lớn nhất của từ điển là **bỏ tên món của quán khỏi câu trước khi dò**. Không có bước này, “thịt nguội” hay “xôi mặn” bị đọc thành lời chê, số lần gán nhầm là ${m(D0).fp} và F1 chỉ ${num(m(D0).f1, 3)}; có bước này thì không còn lần gán nhầm nào. Phần sai còn lại của từ điển là bỏ sót ${m(D).fn} vấn đề, ở ${lowD.map(([k, v]) => `${k} (F1 ${num(v.f1, 2)})`).join(' và ')}. Mô hình ngôn ngữ lớn bỏ sót ${m(Z).fn} và gán nhầm ${m(Z).fp} mà không cần biết trước danh sách món. Nó đọc đúng cảm xúc chung thường hơn (${num(Z.sentiment_accuracy, 3)} so với ${num(D.sentiment_accuracy, 3)}), nhưng nêu nhiều cặp khía cạnh–cảm xúc hơn nhãn nên F1 cặp thấp hơn (${num(Z.aspect_sentiment_pairs.micro.f1, 3)} so với ${num(D.aspect_sentiment_pairs.micro.f1, 3)}). Chi phí cho 400 đánh giá là ${u.calls} lần gọi và ${int(u.total_tokens)} token, ước tính ${num(u.cost_usd, 2)} USD theo đơn giá cấu hình.`));
  o.push(P('Ba lý do để đọc các con số gần 1 này một cách dè dặt: văn bản do mẫu câu sinh ra nên sạch hơn đánh giá thật; nhãn chuẩn cũng do một mô hình ngôn ngữ lớn gán, hai mô hình dễ hiểu câu giống nhau; và chưa có người kiểm lại nhãn. Lợi thế có thể có của mô hình ngôn ngữ là đọc được cách nói mà từ điển chưa khai báo, điều mà văn bản sinh từ mẫu câu không đo được. Đây là mức đồng thuận giữa hai mô hình trên văn bản mô phỏng. Khi có đánh giá thật, việc đầu tiên cần làm là cho hai người gán nhãn độc lập một mẫu và đo lại.'));

  /* 14.10 */
  o.push(...require('./ch14_ch4').section(c4));

  /* 14.11 */
  const ip = sh.injection_power, fa = sh.false_alarms_weekly_scan;
  o.push(H2('Phát hiện hao hụt nguyên liệu'));
  o.push(P(`Kịch bản S9 cho đùi gà và ức gà ở quán Gà rán A thất thoát thêm 8% từ 23/11, với kỳ kiểm kê mỗi Chủ nhật. Luật cũ (hai kỳ liên tiếp cao) cảnh báo đùi gà ngày ${dm(sh.s9.two_period['Đùi gà'].first_alert)}, sau ${sh.s9.two_period['Đùi gà'].delay_days} ngày. CUSUM cảnh báo ngày ${dm(sh.s9.cusum['Đùi gà'].first_alert)}, sau **${sh.s9.cusum['Đùi gà'].delay_days} ngày**, tức ngay lần kiểm kê đầu tiên, là sớm nhất có thể. Cả hai luật **đều bỏ sót ức gà**: tỷ lệ hao hụt đo được của nguyên liệu này chỉ tăng khoảng 2,6 điểm phần trăm, dưới ngưỡng 3 điểm. Hạ ngưỡng thì bắt được, nhưng số lần báo nhầm tăng lên nhiều lần.`));
  o.push(P(`Một kịch bản là quá ít để so hai luật, nên nhóm cấy thêm hao hụt nhân tạo với nhiều mức vào 81 chuỗi nguyên liệu sạch (${tref('shpow')}, ${fref('c-cusum')}).`, { keepNext: true }));
  o.push(...table('shpow', 'Tỷ lệ phát hiện khi cấy hao hụt vào 81 chuỗi nguyên liệu', ['Hao hụt tăng thêm', 'Hai kỳ: tỷ lệ bắt', 'Hai kỳ: trễ (kỳ)', 'CUSUM: tỷ lệ bắt', 'CUSUM: trễ (kỳ)'], Object.entries(ip).map(([k, v]) => [num(+k * 100, 0) + '%', pct(v.two_period.rate, 0), num(v.two_period.mean_delay_periods, 2), pct(v.cusum.rate, 0), num(v.cusum.mean_delay_periods, 2)]), [2.8, 2.4, 2.4, 2.4, 2.4], { center: [0, 1, 2, 3, 4], note: `Báo nhầm trên ${fa.cusum.series_weeks} lượt chuỗi–tuần không có thất thoát: hai kỳ ${fa.two_period.false_flags} lượt, CUSUM ${fa.cusum.false_flags} lượt.` }));
  o.push(...figure('c-cusum', 'Tỷ lệ phát hiện hao hụt của hai luật theo mức hao hụt tăng thêm', FIG + 'c-cusum.png', { width: 13 }));
  o.push(P(`CUSUM nhạy hơn rõ với hao hụt nhỏ (4%: ${pct(ip['0.04'].cusum.rate, 0)} so với ${pct(ip['0.04'].two_period.rate, 0)}), báo sớm hơn khoảng nửa kỳ đến gần một kỳ từ mức 6% trở lên, và ít báo nhầm hơn. Đổi lại, từ mức 6% nó bỏ sót ${100 - Math.round(ip['0.06'].cusum.rate * 100)}% số chuỗi mà luật cũ bắt được hết, có thể vì mức dao động ước lượng từ MAD khá rộng ở các nguyên liệu vốn đã biến động mạnh. Vì mục tiêu là báo sớm và ít phiền, CUSUM được chọn làm mặc định.`));

  /* 14.12 */
  o.push(H2('Độ co giãn giá'));
  o.push(P(`Trong ${el.dishes} món, ${el.with_estimate} món từng đổi giá đủ để ước lượng, và chỉ **${el.reliable} món** đạt mức “tin cậy”. Với ${el.reliable} món này, sai số trung bình so với độ co giãn thật là ${num(el.mae_reliable, 3)} và khoảng tin cậy 90% chứa giá trị thật ở cả ${el.reliable} món. Với cả ${el.with_estimate} món, sai số trung bình lên tới ${num(el.mae_all, 2)}, không dùng được để ra quyết định.`));
  o.push(P(`Kết quả ủng hộ bộ lọc: hệ thống chỉ đề xuất giảm giá cho món có ước lượng tin cậy, các món còn lại ghi “chưa đủ dữ liệu” và gợi ý chạy thử khuyến mãi có kiểm soát. Tuy vậy ${el.reliable} món là mẫu rất nhỏ, và nó cũng cho thấy giới hạn của tính năng: quán hiếm khi đổi giá thì Advisor hiếm khi có gì để khuyên về giá.`));

  /* 14.13 */
  const tk = t => s11.per_cutoff.map(x => ({ c: x.cutoff, ...x[t] }));
  const nf = (s11.false_labels || []).reduce((a, x) => a + (x.labels || []).length, 0);
  const lastBad = (s11.false_labels || []).filter(x => (x.labels || []).length).map(x => x.cutoff).sort().pop();
  o.push(H2('Xu hướng loại món'));
  o.push(P(`Kịch bản S11 cho gà sốt cay lên dần và gà rán truyền thống xuống dần. Bộ phân loại được chạy lại ở ${s11.per_cutoff.length} mốc cuối tuần (${tref('s11res')}).`, { keepNext: true }));
  o.push(...table('s11res', 'Nhãn xu hướng theo mốc thời gian', ['Mốc', 'Gà sốt cay (thật: lên)', 'Gà rán truyền thống (thật: xuống)'], tk('ga_sot_cay').slice(-5).map((x, i) => { const y = tk('ga_ran_truyen_thong').slice(-5)[i]; const lb = { RISING: 'Đang lên', DECLINING: 'Đang xuống', STABLE: 'Ổn định', NO_DATA: 'Thiếu dữ liệu' }; return [dm(x.c), `${lb[x.label]} (z = ${num(x.z, 2)})`, `${lb[y.label]} (z = ${num(y.z, 2)})`]; }), [2, 4.6, 5], { center: [0, 1, 2] }));
  o.push(P(`Hệ thống gắn đúng nhãn cho gà rán truyền thống từ ${dm(s11.first_label_cutoff.ga_ran_truyen_thong)} và gà sốt cay từ ${dm(s11.first_label_cutoff.ga_sot_cay)}, tức phải mất nhiều tuần, và nhãn của gà rán truyền thống còn chập chờn quanh ngưỡng. Điểm yếu lớn hơn là **báo nhầm khi mới có ít dữ liệu**: có ${nf} nhãn sai ở các loại món không có xu hướng, và chính gà rán truyền thống hai lần bị gọi là đang lên trong tháng 10; sau ${dm(lastBad)} không còn nhãn sai nào. Vì vậy nhãn xu hướng chỉ nên dùng khi có từ khoảng mười một tuần dữ liệu. Ngoài ra, hai loại gà này chỉ do một quán bán nên theo quy tắc riêng tư “ít nhất ba quán”, API sẽ không trả chúng ra; phép đo ở đây chỉ chấm thuật toán.`));

  /* 14.14 */
  const ms = hr.S12_com_b.missed, lo = hr.S13_com_g.low_hours, oth = Object.values(hr.other_restaurants_no_ground_truth);
  const dw = ['thứ Hai', 'thứ Ba', 'thứ Tư', 'thứ Năm', 'thứ Sáu', 'thứ Bảy', 'Chủ nhật'];
  o.push(H2('Giờ mở cửa'));
  o.push(P(`**Nhu cầu lúc đóng cửa (S12).** Quán Cơm tấm B có khách xem từ 21 đến 23 giờ tối cuối tuần nhưng đã đóng cửa. Advisor nêu ${ms.length} khung, đều đúng: ${ms.map(x => `${x.hour} giờ ${dw[x.dow]} (khoảng ${num(x.est_orders_per_week, 1)} đơn mỗi tuần, lãi gộp ước tính ${int(x.est_profit_per_week)} đồng)`).join(' và ')}. Không quán nào khác bị nêu nhầm. Khung 22 và 23 giờ không được nêu dù khách vẫn xem, vì quán chưa từng mở giờ đó nên tỷ lệ chuyển đổi dùng để ước lượng gần bằng 0; đây là giới hạn của cách ước lượng.`));
  o.push(P(`**Giờ mở lỗ (S13).** Quán Cơm gà G vắng lúc 14 và 15 giờ. Hai giờ này đứng đầu danh sách, nhưng danh sách có tới ${lo.length} giờ, và các quán không có kịch bản cũng bị nêu từ ${Math.min(...oth.map(x => x.low_hours.length))} đến ${Math.max(...oth.map(x => x.low_hours.length))} giờ. Nguyên nhân là quán khai một ca phủ hết giờ mở cửa với số người như nhau, nên những giờ vắng tự nhiên (đầu ngày, giữa chiều, cuối ngày) đều có lãi gộp thấp hơn tiền công. Khi quán chia ca theo giờ cao điểm, phép so chỉ cộng ca đang trực nên danh sách sẽ ngắn lại. Thứ tự xếp hạng dùng được, còn số lượng cảnh báo thì quá nhiều; giao diện vì vậy chỉ hiện vài giờ đầu danh sách kèm giả định đã dùng.`));

  /* 14.16 */
  const B = c4.configs.B_single_critic, X = c4.configs.D_multi_critic;
  o.push(H2('Tổng hợp kết quả và hạn chế'));
  o.push(P(`${tref('summary')} gom các kết quả theo mức độ dùng được cho sản phẩm.`, { keepNext: true }));
  o.push(...table('summary', 'Tổng hợp kết quả thực nghiệm', ['Nội dung', 'Kết quả', 'Kết luận dùng cho sản phẩm'], [
    { group: 'Có ích rõ' },
    ['Bù cầu bị che', `Sai số dự báo giảm ${num(fw.all_rows.relative_gain_pct, 0)}%`, 'Dùng mặc định'],
    ['Phát hiện sự cố qua đánh giá', `Trễ ${Math.min(...dl)}–${Math.max(...dl)} ngày, nhầm ${pct(inc.false_alarm_rate, 1)}`, 'Dùng mặc định'],
    ['Phát hiện hao hụt (CUSUM)', `Trễ ${sh.s9.cusum['Đùi gà'].delay_days} ngày; bắt ${pct(ip['0.04'].cusum.rate, 0)} ở mức 4%`, 'Dùng mặc định; vẫn có thể bỏ sót'],
    { group: 'Có ích ít hoặc có điều kiện' },
    ['CH3: LLM trích xuất', `F1 ${num(m(Z).f1, 3)}, từ điển ${num(m(D).f1, 3)}`, 'Ngang nhau; giữ từ điển làm mặc định, đo lại trên đánh giá thật'],
    ['Dự báo LightGBM', `WAPE ${num(f.wape_model, 3)} so với ${num(f.wape_roll7, 3)}`, 'Dùng; giá trị chính là khoảng dự báo'],
    ['CH1: thời tiết', `Sai số giảm ${num(A.relative_gain_pct, 1)}%`, 'Giữ đặc trưng, không quảng bá'],
    ['CH4: đa tác tử', `Độ phủ ${pct(X.fact_recall, 0)} so với ${pct(B.fact_recall, 0)}`, require('./ch14_ch4').verdict(c4)],
    ['Độ co giãn giá', `${el.reliable}/${el.dishes} món tin cậy`, 'Chỉ đề xuất khi tin cậy'],
    ['Xu hướng loại món', `Đúng sau nhiều tuần; ${nf} nhãn sai lúc đầu`, 'Cần từ mười một tuần dữ liệu'],
    ['Giờ mở cửa', 'Bỏ lỡ: đúng; giờ lỗ: nhiều cảnh báo', 'Hiện vài giờ đầu danh sách'],
    { group: 'Không có lợi trên dữ liệu này' },
    ['CH2: newsvendor', `Lãi ${sgn(sp.all_folds.gain_pct, 1)}%, khoảng tin cậy chạm 0`, 'Hiện như gợi ý, cạnh mức hiện tại'],
    ['Lịch bóng đá trong dự báo ngày', `Sai số giảm ${num(fb.football_restaurants.all.relative_gain_pct, 1)}% (nhiễu)`, 'Cần dự báo theo giờ'],
  ], [3.8, 4.4, 4.4], { size: 24 }));
  o.push(P('**Hạn chế chung của phần thực nghiệm.** (1) Dữ liệu mô phỏng một khu vực trong khoảng 100 ngày, quy luật do nhóm cài sẵn. (2) Đánh giá sinh từ mẫu câu, và nhãn chấm CH3 do mô hình gán chứ không phải người. (3) CH4 chỉ đo con số, chưa đo câu trả lời có dễ hiểu và lời khuyên có hợp lý hay không. (4) Mỗi loại sự cố chỉ có một đến ba kịch bản. (5) Tham số của CUSUM và bộ câu hỏi CH4 được chỉnh sau khi xem kết quả chạy thử, nên các con số của chúng có thể hơi lạc quan. (6) Chưa có chủ quán thật dùng thử, nên chưa biết đề xuất nào sẽ được làm theo và có hiệu quả hay không.'));
  return o;
}
module.exports = { ch14 };
