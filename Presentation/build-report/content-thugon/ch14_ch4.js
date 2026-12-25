// ch14_ch4.js - mục 12.10 (CH4) và các câu kết luận dùng lại trong slide, lời thoại; số lấy từ eval/llm_eval.json và eval/critic_eval.json
const ox = require('../ox'), res = require('../res');
const { P, H2, bullets, table, figure, note, tref, fref } = ox; const { num, pct, int, rj } = res;
const FIG = require('path').join(__dirname, '..', 'figs') + '/';
const CR = rj('critic_eval.json');
const G = { tra_cuu: 'Tra cứu', chan_doan: 'Chẩn đoán', du_bao: 'Dự báo', chien_luoc: 'Chiến lược', tong_hop: 'Tổng hợp nhiều ý' };
const get = c4 => { const c = c4.configs, B = c.B_single_critic, D = c.D_multi_critic; return { c, A: c.A_single, B, C: c.C_multi, D, tok: D.tokens_per_question / B.tokens_per_question, lat: D.llm_latency_s.p50 / B.llm_latency_s.p50 }; };

function section(c4) {
  const { c, A, B, C, D, tok, lat } = get(c4), o = [];
  o.push(H2('Đa tác tử so với một tác tử (CH4)'));
  o.push(P(`Bộ đo gồm ${c4.n_questions} câu hỏi: 12 mẫu câu chia thành năm nhóm, mỗi mẫu có ba cách hỏi, mỗi cách hỏi trên một quán khác nhau. Cả hai kiến trúc dùng cùng mô hình (gemini-3.5-flash-lite), cùng bộ công cụ và cùng lời dẫn viết. Mỗi câu trả lời được chấm hai lần, trước và sau khi qua phản biện, nên có bốn cấu hình. Đáp án là kết quả công cụ do script chạy trực tiếp, độc lập với tác tử. Ba chỉ số chất lượng là:`));
  o.push(...bullets([
    '**Có căn cứ:** tỷ lệ con số trong câu trả lời khớp với kết quả công cụ mà chính tác tử đã gọi;',
    '**Độ phủ số liệu chính:** tỷ lệ các con số then chốt của câu hỏi (ví dụ doanh thu, số đơn) có mặt trong câu trả lời;',
    '**Trong phạm vi câu hỏi:** tỷ lệ con số lấy từ đúng các công cụ mà câu hỏi cần. Số nằm ngoài không sai, nhưng là thông tin chủ quán không hỏi.',
  ]));
  const row = (l, x) => [l, `${pct(x.grounded_rate, 1)}`, `${x.facts_hit}/${x.facts_total}`, pct(x.reference_match_rate, 1), int(x.tokens_per_question), num(x.calls_per_question, 1), `${num(x.llm_latency_s.p50, 1)} / ${num(x.llm_latency_s.p95, 1)}`];
  o.push(...table('ch4res', `Bốn cấu hình hỏi đáp trên ${c4.n_questions} câu hỏi`, ['Cấu hình', 'Có căn cứ', 'Số liệu chính', 'Trong phạm vi', 'Token mỗi câu', 'Lần gọi', 'Độ trễ p50 / p95 (giây)'], [
    row('A. Một tác tử', A), row('B. Một tác tử, có phản biện', B), row('C. Đa tác tử', C), row('D. Đa tác tử, có phản biện', D)], [3.2, 1.6, 1.6, 1.7, 1.6, 1.4, 2.2], { center: [1, 2, 3, 4, 5, 6], size: 24 }));
  const p = c4.paired.D_multi_critic_vs_B_single_critic;
  o.push(note(`**Trả lời CH4:** trên bộ câu hỏi này, đa tác tử **không đúng hơn** một tác tử. Cả hai nêu đủ ${D.facts_hit} trên ${D.facts_total} số liệu chính và luôn gọi đủ công cụ cần thiết, trong khi đa tác tử dùng gấp **${num(tok, 1)} lần** token và chậm gấp **${num(lat, 1)} lần**.`));
  o.push(P(`So cặp theo từng câu [23], độ phủ số liệu chính giống hệt nhau ở cả ${p.fact_recall.n_pairs} câu có số liệu chính. Đa tác tử viết nhiều con số hơn (${int(D.numbers_total)} so với ${int(B.numbers_total)}), nhưng phần thêm chủ yếu nằm ngoài điều được hỏi: ${D.off_reference_numbers} số so với ${B.off_reference_numbers}. Ví dụ, hỏi có nên giảm giá món nào không thì hệ đa tác tử kèm luôn dự báo hôm nay và doanh thu tuần. Có chủ quán thấy phần thêm này hữu ích, có người thấy thừa; đề tài chưa có người chấm nên không kết luận.`));
  o.push(P(`Kết quả này có hai lý do dễ hiểu. Bộ công cụ chỉ có chín hàm, đủ nhỏ để một lượt chọn đã chọn đúng ở mọi câu; và phần khó là tính toán đã nằm trong mã, nên việc còn lại chỉ là diễn đạt. Chia vai chỉ có thể có lợi khi số công cụ lớn hơn nhiều hoặc câu hỏi cần nhiều bước suy luận nối tiếp. ${tref('ch4grp')} cho thấy hai kiến trúc ngang nhau ở mọi nhóm câu hỏi.`, { keepNext: true }));
  const bg = c4.by_group_final;
  o.push(...figure('c-ch4', 'Chất lượng câu trả lời của một tác tử và đa tác tử, cùng có phản biện', FIG + 'c-ch4.png', { width: 13.5 }));
  o.push(...table('ch4grp', 'Số liệu chính nêu được theo nhóm câu hỏi (có phản biện)', ['Nhóm câu hỏi', 'Số câu', 'Một tác tử', 'Đa tác tử'], Object.keys(G).filter(k => bg[k]).map(k => [G[k], String(bg[k].single.n), `${bg[k].single.facts_hit}/${bg[k].single.facts_total}`, `${bg[k].multi.facts_hit}/${bg[k].multi.facts_total}`]), [4, 2, 3, 3], { center: [1, 2, 3] }));
  o.push(P(`Số liệu chính duy nhất bị thiếu là ở câu hỏi về “món chính”: món có dự báo cao nhất hôm đó là nước ngọt lon, cả hai kiến trúc bỏ món này ra vì nó không phải món chính. Đó là câu trả lời hợp lý mà cách chấm tự động tính là thiếu.`));
  o.push(P('**Áp dụng vào sản phẩm.** Theo kết quả này, khung “Hỏi cố vấn” mặc định dùng một tác tử có phản biện (nút “Hỏi AI”); đa tác tử được giữ thành lựa chọn “Phân tích sâu” cho người muốn cái nhìn rộng hơn.'));

  o.push(H2('Phản biện bắt được bao nhiêu lỗi'));
  const o1 = CR.first_version, sw = CR.swapped_with_other_true_number, mg = CR.by_magnitude;
  o.push(P(`Trong ${CR.answers} câu trả lời ở trên, mô hình chỉ viết sai một chỗ, nên CH4 không cho biết phản biện có tác dụng hay không. Để trả lời, nhóm cố ý sửa sai từng con số trong các câu trả lời thật (lệch từ 5% đến 200%, mỗi số thử nhiều lần) rồi xem mã phản biện có nêu ra không. Phép thử không gọi mô hình. Bản phản biện đầu tiên cho kết quả đáng lo ở các số nhỏ, nên nhóm đã siết luật so khớp ba điểm: số cạnh tên món chỉ được đối chiếu với số liệu của đúng món đó; chỉ đổi thang nghìn, triệu, phần trăm khi đơn vị được viết ra; ngày tháng được so như ngày tháng. ${tref('critic')} so hai bản.`, { keepNext: true }));
  const r2 = (l, a, b) => [l, int(b.n), pct(a.rate, 1), pct(b.rate, 1)];
  o.push(...table('critic', 'Tỷ lệ lỗi cài vào bị phản biện phát hiện', ['Loại lỗi cài vào', 'Số lượt thử', 'Bản đầu', 'Bản hiện tại'], [
    r2('Mọi số bị sửa sai', o1.overall, CR.overall),
    r2('Số dưới 100 (số phần, số ngày)', o1.by_magnitude.duoi_100, mg.duoi_100),
    r2('Số từ 100 đến 9.999', o1.by_magnitude['100_den_9999'], mg['100_den_9999']),
    r2('Số từ 10.000 (tiền, gam)', o1.by_magnitude.tu_10000, mg.tu_10000),
    r2('Tráo với một số đúng khác trong câu', o1.swapped_with_other_true_number, sw),
  ], [5, 2.2, 2.2, 2.4], { center: [1, 2, 3] }));
  o.push(P(`Bản hiện tại bắt được ${pct(CR.overall.rate, 0)} lỗi, và nêu đúng một câu trong ${CR.answers} câu trả lời gốc. Đó là một lỗi thật mà bản đầu bỏ lọt: hệ đa tác tử viết doanh thu “đến 07/12” trong khi dữ liệu tính đến 08/12. Phản biện yêu cầu viết lại và bản sau đã đúng ngày. Phần còn lọt chủ yếu là số nhỏ: số sai tình cờ trùng với một giá trị khác của chính món đó, hoặc với một số liệu chung của quán. Trường hợp tráo số còn lọt ${pct(1 - sw.rate, 0)}, vì nhiều cặp số bị tráo cùng thuộc một món, ví dụ dự báo và số phần nên chuẩn bị.`));
  o.push(P('**Cách đo đã thay đổi trong quá trình làm.** Lượt chạy thử đầu tiên phơi ra bốn lỗi của hệ thống và của cách chấm: phản biện coi nhãn “q50” là một con số; công cụ dự báo không cho biết ngày nên “ngày mai” nhận số của hôm nay; một số kết quả thiếu khoảng thời gian; và ngày hôm nay bị chấm là số không có nguồn. Nhóm sửa cả bốn rồi đo lại từ đầu; số trong mục này là của lượt đo lại. Khi siết luật phản biện, các câu trả lời được giữ nguyên và chấm lại, chỉ câu bị nêu lỗi mới chạy tiếp vòng sửa. Vì hệ thống được chỉnh trên chính bộ câu hỏi này, kết quả có phần lạc quan so với câu hỏi hoàn toàn mới.'));
  return o;
}
const verdict = c4 => { const { tok } = get(c4); return `Không hơn, tốn gấp ${num(tok, 1)} lần token; mặc định dùng một tác tử`; };

function talk(c4) {
  const { B, D, tok, lat } = get(c4), sw = CR.swapped_with_other_true_number, ov = CR.overall;
  return {
    result: `Cùng nêu đủ ${D.facts_hit}/${D.facts_total} số liệu chính; token gấp ${num(tok, 1)} lần, chậm gấp ${num(lat, 1)} lần`,
    answer: 'Không, với bộ câu hỏi này; sản phẩm mặc định dùng một tác tử có phản biện',
    say: [
      `Kết quả trên ${c4.n_questions} câu hỏi: đa tác tử **không đúng hơn** một tác tử. Cả hai đều nêu đủ **${D.facts_hit} trên ${D.facts_total}** số liệu chính, nhưng đa tác tử tốn gấp **${num(tok, 1)} lần** token và chậm gấp **${num(lat, 1)} lần**. Lý do là phần khó, tức tính toán, đã nằm trong mã nguồn; mô hình chỉ còn việc chọn công cụ và diễn đạt. Vì vậy sản phẩm mặc định dùng một tác tử có phản biện, còn đa tác tử là lựa chọn “Phân tích sâu”.`,
      `Còn phản biện thì có ích. Nhóm cố ý sửa sai các con số trong câu trả lời thật, và phản biện bắt được **${pct(ov.rate, 0)}**. Nó cũng tìm ra một lỗi thật: câu trả lời ghi doanh thu đến ngày 7 trong khi dữ liệu tính đến ngày 8.`,
    ],
    rows: [
      ['CH4, số liệu chính nêu được: một tác tử / đa tác tử', `${B.facts_hit}/${B.facts_total} và ${D.facts_hit}/${D.facts_total}`],
      ['CH4, token mỗi câu', `${int(B.tokens_per_question)} / ${int(D.tokens_per_question)}`],
      ['CH4, độ trễ trung vị', `${num(B.llm_latency_s.p50, 1)} / ${num(D.llm_latency_s.p50, 1)} giây`],
      ['Phản biện: tỷ lệ bắt được số bị sửa sai', `${pct(ov.rate, 0)} (bản đầu ${pct(CR.first_version.overall.rate, 0)}); số bị tráo với một số đúng khác: ${pct(sw.rate, 0)}`],
    ],
    qa: [
      ['Đa tác tử không hơn, vậy sao còn giữ và còn trình bày?', `Vì đó là câu hỏi nghiên cứu, và câu trả lời “không” cũng là kết quả. Nhóm đã đổi sản phẩm theo kết quả: mặc định là một tác tử có phản biện. Đa tác tử giữ thành lựa chọn “Phân tích sâu” vì nó nêu thêm thông tin liên quan, dù chủ quán không hỏi. Nếu sau này có vài chục công cụ thay vì chín, chia vai có thể đáng hơn và cần đo lại.`],
      ['Phản biện còn bỏ lọt gì?', `Khoảng ${pct(1 - ov.rate, 0)} số bị sửa sai, chủ yếu là số nhỏ tình cờ trùng một giá trị khác của chính món đó. Khi hai số đúng bị tráo cho nhau, nó bắt được ${pct(sw.rate, 0)}. Nó không đánh giá lời khuyên có hợp lý hay không.`],
    ],
    cost: `Với đơn giá đặt trong cấu hình, mỗi câu hỏi tốn khoảng ${num(B.cost_usd_per_question * 1000, 1)} USD cho 1.000 câu ở chế độ một tác tử và ${num(D.cost_usd_per_question * 1000, 1)} USD ở chế độ đa tác tử; trích xuất 400 đánh giá khoảng ${num(res.L.ch3.llm_zero_shot.usage.total.cost_usd, 2)} USD. Đây là ước tính, chưa đối chiếu hóa đơn thật.`,
    tok, lat,
  };
}
module.exports = { section, verdict, talk };
