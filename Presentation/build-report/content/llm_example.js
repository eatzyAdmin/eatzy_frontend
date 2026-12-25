// llm_example.js - mục 11.6: một lượt hỏi đáp thật, chép nguyên từ eval/ch4_runs.jsonl (không biên tập câu trả lời)
const fs = require('fs'), path = require('path');
const ox = require('../ox'), res = require('../res');
const { P, bullets, table, tref } = ox; const { num, int } = res;
const AGENT = { review: 'Đánh giá', demand_ops: 'Nhu cầu, vận hành', pricing_menu: 'Giá, thực đơn' };
const ID = 't11v1';
function example() {
  const f = path.join(res.EVAL, 'ch4_runs.jsonl');
  const rows = fs.existsSync(f) ? fs.readFileSync(f, 'utf8').trim().split('\n').map(x => JSON.parse(x)).filter(r => r.mode === 'multi') : [];
  const r = rows.find(x => x.id === ID) || rows.find(x => x.group === 'tong_hop') || rows[0];
  if (!r) return [P('(Chưa có dữ liệu đo.)')];
  const args = a => Object.keys(a).length ? ' (' + Object.entries(a).map(([k, v]) => `${k} = ${v}`).join(', ') + ')' : '';
  const o = [P(`Ví dụ dưới đây là một lượt chạy thật trong bộ đo CH4 (quán số ${r.rid}, ngày 09/12/2026), giữ nguyên văn câu trả lời. ${tref('l-vidu')} ghi các bước hệ thống đã đi.`, { keepNext: true })];
  o.push(...table('l-vidu', 'Các bước của một lượt hỏi đáp thật', ['Bước', 'Nội dung'], [
    ['Câu hỏi', `“${r.question}”`],
    ['Điều phối chọn', r.agents.map(a => AGENT[a] || a).join('; ')],
    ['Công cụ đã chạy', r.tools.map(([t, a]) => '`' + t + '`' + args(a)).join('; ')],
    ['Phản biện', `Đối chiếu ${r.final.n_numbers} con số; ${r.draft.ungrounded.length ? r.draft.ungrounded.length + ' số không có nguồn ở bản nháp' : 'không có số nào thiếu nguồn'}; ${r.rounds} vòng sửa; ${r.redacted ? 'lược ' + r.redacted + ' câu' : 'không phải lược câu nào'}`],
    ['Chi phí', `${r.calls[0]} lần gọi mô hình, ${int(r.tokens[0])} token, ${num(r.latency_s[0], 1)} giây chờ mô hình`],
  ], [2.6, 9.4], { size: 24 }));
  o.push(P('Câu trả lời gửi cho chủ quán:', { keepNext: true }));
  let li = []; const flush = () => { if (li.length) { o.push(...bullets(li)); li = []; } };
  for (const line of r.final_text.split('\n').map(x => x.trim()).filter(Boolean)) {
    const m = line.match(/^(?:[*-]|\d+\.)\s+(.*)/); if (m) li.push(m[1]); else { flush(); o.push(P(line)); }
  }
  flush();
  o.push(P('Tên trong ngoặc vuông là công cụ đã cho ra con số. Trên giao diện, các tên này hiện thành nhãn nguồn dưới câu trả lời để chủ quán biết số liệu lấy từ đâu.'));
  return o;
}
module.exports = { example };
