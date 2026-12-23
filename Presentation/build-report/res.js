// res.js - đọc số liệu đo từ eatzy-ai-service/eval/*.json để mọi con số trong báo cáo đều sinh từ tệp kết quả.
const fs = require('fs'), path = require('path');
const EVAL = 'C:/Users/OWNER/source/Eatzy/eatzy_microservices/eatzy-ai-service/eval';
const rj = f => { const p = path.join(EVAL, f); return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : null; };
const R = rj('results.json') || {}; const W = rj('weather_ablation.json') || {};
const g = (o, p, d) => p.split('.').reduce((a, k) => (a && a[k] !== undefined ? a[k] : undefined), o) ?? d;
// định dạng số kiểu Việt Nam: dấu phẩy thập phân, dấu chấm nghìn
const num = (x, d = 2) => (x === undefined || x === null || Number.isNaN(x)) ? 'n/a' : Number(x).toLocaleString('vi-VN', { minimumFractionDigits: d, maximumFractionDigits: d });
const pct = (x, d = 1) => num(x * 100, d) + '%';
const int = x => Number(x).toLocaleString('vi-VN');
function summaryParas() {
  const f = R.forecast || {}, sp = R.stock_policy || {}, inc = R.incident_detection || {}, el = R.elasticity || {};
  const delays = Object.values(inc.scenarios || {}).map(s => s.delay_days).filter(x => x !== undefined);
  return [
    'Báo cáo trình bày một đề tài xuyên suốt gồm hai giai đoạn. Giai đoạn một (Đồ án 1) xây dựng **Eatzy**, một nền tảng giao đồ ăn trực tuyến nhiều bên (khách hàng, tài xế, nhà hàng, quản trị) theo kiến trúc vi dịch vụ: tám dịch vụ nghiệp vụ Spring Boot đăng ký qua Eureka và đi qua Spring Cloud Gateway, mỗi dịch vụ một cơ sở dữ liệu riêng, truyền sự kiện qua Apache Kafka, định vị tài xế bằng Redis Geospatial, thanh toán qua VNPay và Ví điện tử nội bộ với cơ chế ký quỹ cho đơn thanh toán khi nhận hàng, cùng bốn ứng dụng Next.js trong một monorepo và một dịch vụ AI viết bằng FastAPI.',
    'Giai đoạn hai (Đồ án 2) mở rộng nền tảng đó bằng **Eatzy Advisor**, một hệ hỗ trợ ra quyết định cho chủ cửa hàng. Trang quản trị của Đồ án 1 chỉ cho biết điều đã xảy ra (doanh thu, số đơn, số sao); Advisor trả lời thêm “nên làm gì tiếp theo”: dự báo số phần bán của từng món kèm khoảng dao động, đề xuất số phần nên chuẩn bị theo mô hình người bán báo (newsvendor), quản lý nguyên liệu theo định mức và phát hiện hao hụt, phân tích đánh giá của khách để phát hiện sớm vấn đề đang tăng, ước lượng độ co giãn của cầu theo giá, phân loại thực đơn và gợi ý combo, phân tích giờ mở cửa, cùng bản tin hằng ngày và hỏi đáp có số liệu trích dẫn. Mọi con số do mã nguồn tính; chủ quán là người quyết định.',
    `Vì chưa có người dùng thật, dữ liệu của Advisor được sinh bằng một bộ mô phỏng có “đáp án ẩn” để chấm điểm khách quan (thời tiết và ngày lễ là dữ liệu thật). Kết quả đo trên dữ liệu mô phỏng: khoảng dự báo 80% phủ ${pct(f.coverage_80)} thực tế; sai số WAPE của mô hình ${num(f.wape_model, 3)} so với ${num(f.wape_roll7, 3)} của mốc trung bình 7 ngày; đặc trưng thời tiết **không** cải thiện dự báo một cách đo được (${num(g(W, 'all.wape_with_weather'), 4)} so với ${num(g(W, 'all.wape_without_weather'), 4)}); chính sách chuẩn bị theo newsvendor tăng lợi nhuận ${num(sp.gain_pct, 2)}% so với cách làm hiện tại; hệ thống phát hiện các sự cố chất lượng cài sẵn sau ${Math.min(...delays)} đến ${Math.max(...delays)} ngày với tỷ lệ cảnh báo nhầm ${pct(inc.false_alarm_rate, 0)}. Báo cáo nêu rõ các giới hạn: dữ liệu mô phỏng, văn bản đánh giá do mẫu sinh ra nên chỉ số trích xuất là cận trên, và các phần chưa đo.`,
    '**Từ khóa:** nền tảng giao đồ ăn, kiến trúc vi dịch vụ, Kafka, Spring Boot, hệ hỗ trợ ra quyết định, dự báo nhu cầu, newsvendor, quản lý nguyên liệu, phân tích đánh giá, độ co giãn giá.',
  ];
}
module.exports = { R, W, g, num, pct, int, rj, summaryParas, EVAL };
