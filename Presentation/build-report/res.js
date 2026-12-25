// res.js - đọc số liệu đo từ eatzy-ai-service/eval/*.json để mọi con số trong báo cáo đều sinh từ tệp kết quả.
const fs = require('fs'), path = require('path');
const EVAL = 'C:/Users/OWNER/source/Eatzy/eatzy_microservices/eatzy-ai-service/eval';
const rj = f => { const p = path.join(EVAL, f); return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : null; };
const R = rj('results.json') || {}; const W = rj('weather_ablation.json') || {};
const L = rj('llm_eval.json') || {};
const g = (o, p, d) => p.split('.').reduce((a, k) => (a && a[k] !== undefined ? a[k] : undefined), o) ?? d;
// định dạng số kiểu Việt Nam: dấu phẩy thập phân, dấu chấm nghìn
const num = (x, d = 2) => (x === undefined || x === null || Number.isNaN(x)) ? 'n/a' : Number(x).toLocaleString('vi-VN', { minimumFractionDigits: d, maximumFractionDigits: d });
const pct = (x, d = 1) => num(x * 100, d) + '%';
const int = x => Number(x).toLocaleString('vi-VN');
const cfg = k => (L.ch4 && L.ch4.configs && L.ch4.configs[k]) || {};
// câu trả lời một dòng cho CH4, sinh từ số đo
function ch4Short() {
  const b = cfg('B_single_critic'), d = cfg('D_multi_critic'); if (!b.answers || !d.answers) return 'Chưa đo xong';
  return `Đã đo (mục ${process.env.BAN === "thugon" ? 12 : 13}.10): độ phủ số liệu chính ${pct(d.fact_recall)} so với ${pct(b.fact_recall)} của một tác tử, dùng gấp ${num(d.tokens_per_question / b.tokens_per_question, 1)} lần token`;
}
function summaryParas() {
  const f = R.forecast || {}, sp = R.stock_policy || {}, inc = R.incident_detection || {}, el = R.elasticity || {};
  const delays = Object.values(inc.scenarios || {}).map(s => s.delay_days).filter(x => x !== undefined);
  return [
    'Đề tài xây dựng **Eatzy**, một nền tảng giao đồ ăn trực tuyến kết nối khách hàng, tài xế, nhà hàng và quản trị viên, có tích hợp **Eatzy Advisor**, hệ hỗ trợ ra quyết định cho chủ quán. Hệ thống theo kiến trúc vi dịch vụ hướng sự kiện: tám dịch vụ Spring Boot và một dịch vụ Python sau một API Gateway, truyền sự kiện qua Apache Kafka, điều phối giao dịch bằng Saga để giữ đúng tiền khi có lỗi, thanh toán bằng tiền mặt có ký quỹ, ví nội bộ và VNPay (mới tích hợp thử), cùng bốn ứng dụng web Next.js.',
    'Các trang báo cáo thông thường chỉ cho chủ quán biết điều đã xảy ra. Eatzy Advisor trả lời thêm “nên làm gì tiếp theo”: dự báo số phần bán của từng món kèm khoảng dao động, đề xuất số phần nên chuẩn bị theo mô hình người bán báo (newsvendor), quản lý nguyên liệu theo định mức và phát hiện hao hụt, phân tích đánh giá của khách, ước lượng độ co giãn của cầu theo giá, phân loại thực đơn, phân tích giờ mở cửa, cùng bản tin hằng ngày và hỏi đáp có dẫn nguồn số liệu. Mọi con số do mã nguồn tính; chủ quán là người quyết định.',
    `Vì chưa có người dùng thật, dữ liệu của Advisor được sinh bằng một bộ mô phỏng có “đáp án ẩn” để chấm điểm khách quan (thời tiết và ngày lễ là dữ liệu thật). Kết quả đo: khoảng dự báo 80% phủ ${pct(f.coverage_80)} thực tế; sai số WAPE của mô hình ${num(f.wape_model, 3)} so với ${num(f.wape_roll7, 3)} của mốc trung bình 7 ngày; đặc trưng thời tiết giảm sai số ${num(g(W, 'all.relative_gain_pct'), 1)}% tương đối (khoảng tin cậy 95% từ ${num((W.gain_ci95_pct || [])[0], 1)} đến ${num((W.gain_ci95_pct || [])[1], 1)}%), nhỏ và không đều giữa các quán; chính sách chuẩn bị theo newsvendor lãi hơn cách làm hiện tại ${num(g(sp, 'all_folds.gain_pct'), 1)}% trên ${g(sp, 'all_folds.days')} ngày và bớt ${num(Math.abs(g(sp, 'all_folds.waste_cost_change_pct')), 1)}% tiền hàng thừa, nhưng khoảng tin cậy còn chạm 0; hệ thống phát hiện các sự cố chất lượng cài sẵn sau ${Math.min(...delays)} đến ${Math.max(...delays)} ngày với tỷ lệ cảnh báo nhầm ${pct(inc.false_alarm_rate, 0)}. Giới hạn chính: dữ liệu mô phỏng, đánh giá sinh từ mẫu câu và nhãn chấm do mô hình gán nên chỉ số trích xuất là cận trên, và chưa có chủ quán thật dùng thử.`,
    `Phần mô hình ngôn ngữ lớn được xây với nguyên tắc “mô hình diễn đạt, mã nguồn tính số”. Trên 400 đánh giá, mô hình Gemini trích đúng mã vấn đề với F1 ${num(g(L, 'ch3.llm_zero_shot.issues.micro.f1'), 3)}, ngang bộ từ điển (${num(g(L, 'ch3.dictionary.issues.micro.f1'), 3)}). Trên ${g(L, 'ch4.n_questions', 0)} câu hỏi đáp, hệ đa tác tử nêu đủ ${pct(cfg('D_multi_critic').fact_recall)} số liệu chính, một tác tử ${pct(cfg('B_single_critic').fact_recall)}, với số token gấp ${num(cfg('D_multi_critic').tokens_per_question / cfg('B_single_critic').tokens_per_question, 1)} lần.`,
    '**Từ khóa:** nền tảng giao đồ ăn, vi dịch vụ, hệ hỗ trợ ra quyết định, dự báo nhu cầu, newsvendor, quản lý nguyên liệu, phân tích đánh giá, mô hình ngôn ngữ lớn.',
  ];
}
module.exports = { R, W, L, ch4Short, g, num, pct, int, rj, summaryParas, EVAL };
