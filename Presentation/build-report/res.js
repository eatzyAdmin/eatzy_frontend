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
  return `Đã đo (mục 14.10): độ phủ số liệu chính ${pct(d.fact_recall)} so với ${pct(b.fact_recall)} của một tác tử, dùng gấp ${num(d.tokens_per_question / b.tokens_per_question, 1)} lần token`;
}
function summaryParas() {
  const f = R.forecast || {}, sp = R.stock_policy || {}, inc = R.incident_detection || {}, el = R.elasticity || {};
  const delays = Object.values(inc.scenarios || {}).map(s => s.delay_days).filter(x => x !== undefined);
  return [
    'Báo cáo trình bày một đề tài xuyên suốt gồm hai giai đoạn. Giai đoạn một (Đồ án 1) xây dựng **Eatzy**, một nền tảng giao đồ ăn trực tuyến nhiều bên (khách hàng, tài xế, nhà hàng, quản trị) theo kiến trúc vi dịch vụ: tám dịch vụ nghiệp vụ Spring Boot đăng ký qua Eureka và đi qua Spring Cloud Gateway, mỗi dịch vụ một cơ sở dữ liệu riêng, truyền sự kiện qua Apache Kafka, định vị tài xế bằng Redis Geospatial, thanh toán qua VNPay và Ví điện tử nội bộ với cơ chế ký quỹ cho đơn thanh toán khi nhận hàng, cùng bốn ứng dụng Next.js trong một monorepo và một dịch vụ AI viết bằng FastAPI.',
    'Giai đoạn hai (Đồ án 2) mở rộng nền tảng đó bằng **Eatzy Advisor**, một hệ hỗ trợ ra quyết định cho chủ cửa hàng. Trang quản trị của Đồ án 1 chỉ cho biết điều đã xảy ra (doanh thu, số đơn, số sao); Advisor trả lời thêm “nên làm gì tiếp theo”: dự báo số phần bán của từng món kèm khoảng dao động, đề xuất số phần nên chuẩn bị theo mô hình người bán báo (newsvendor), quản lý nguyên liệu theo định mức và phát hiện hao hụt, phân tích đánh giá của khách để phát hiện sớm vấn đề đang tăng, ước lượng độ co giãn của cầu theo giá, phân loại thực đơn và gợi ý combo, phân tích giờ mở cửa, cùng bản tin hằng ngày và hỏi đáp có số liệu trích dẫn. Mọi con số do mã nguồn tính; chủ quán là người quyết định.',
    `Vì chưa có người dùng thật, dữ liệu của Advisor được sinh bằng một bộ mô phỏng có “đáp án ẩn” để chấm điểm khách quan (thời tiết và ngày lễ là dữ liệu thật). Kết quả đo trên dữ liệu mô phỏng: khoảng dự báo 80% phủ ${pct(f.coverage_80)} thực tế; sai số WAPE của mô hình ${num(f.wape_model, 3)} so với ${num(f.wape_roll7, 3)} của mốc trung bình 7 ngày; đặc trưng thời tiết giảm sai số ${num(g(W, 'all.relative_gain_pct'), 1)}% tương đối (khoảng tin cậy 95% từ ${num((W.gain_ci95_pct || [])[0], 1)} đến ${num((W.gain_ci95_pct || [])[1], 1)}%), nhỏ và không đều giữa các quán; chính sách chuẩn bị theo newsvendor bán được nhiều hơn ${num((sp.units_served_newsvendor / sp.units_served_baseline - 1) * 100, 1)}% số phần nhưng lãi ${sp.gain_pct >= 0 ? 'cao' : 'thấp'} hơn ${num(Math.abs(sp.gain_pct), 1)}% so với cách làm hiện tại; hệ thống phát hiện các sự cố chất lượng cài sẵn sau ${Math.min(...delays)} đến ${Math.max(...delays)} ngày với tỷ lệ cảnh báo nhầm ${pct(inc.false_alarm_rate, 0)}. Báo cáo nêu rõ các giới hạn: dữ liệu mô phỏng, văn bản đánh giá do mẫu sinh ra và nhãn chấm do mô hình gán nên chỉ số trích xuất là cận trên, và chưa có chủ quán thật dùng thử.`,
    `Phần mô hình ngôn ngữ lớn được xây với nguyên tắc “mô hình diễn đạt, mã nguồn tính số”. Trên 400 đánh giá, mô hình Gemini trích đúng mã vấn đề với F1 ${num(g(L, 'ch3.llm_zero_shot.issues.micro.f1'), 3)}, so với ${num(g(L, 'ch3.dictionary.issues.micro.f1'), 3)} của bộ từ điển. Với hỏi đáp, hệ đa tác tử (điều phối, ba chuyên gia, người viết, phản biện bằng mã) được so với một tác tử trên ${g(L, 'ch4.n_questions', 0)} câu hỏi: độ phủ số liệu chính là ${pct(cfg('D_multi_critic').fact_recall)} so với ${pct(cfg('B_single_critic').fact_recall)}, với số token gấp ${num(cfg('D_multi_critic').tokens_per_question / cfg('B_single_critic').tokens_per_question, 1)} lần.`,
    '**Từ khóa:** nền tảng giao đồ ăn, kiến trúc vi dịch vụ, Kafka, Spring Boot, hệ hỗ trợ ra quyết định, dự báo nhu cầu, newsvendor, quản lý nguyên liệu, phân tích đánh giá, độ co giãn giá, mô hình ngôn ngữ lớn, hệ đa tác tử.',
  ];
}
module.exports = { R, W, L, ch4Short, g, num, pct, int, rj, summaryParas, EVAL };
