// uc-ai.js - use case tổng hợp nhanh đánh giá bằng Gemini (API /ai/restaurants/{id}/insights), đặt trong chương 8
const { H3, P, D, tref, fref } = require('./nbase');
const { UC } = require('./n2');
module.exports = () => [
  H3('Tổng hợp nhanh đánh giá bằng mô hình ngôn ngữ'),
  P('Ngoài phân tích theo mã vấn đề, dịch vụ AI có một API đọc các đánh giá gần nhất của quán và viết thành một bản tóm tắt ngắn (' + tref('n-uc-ai') + ').'),
  ...UC('ai', 'Tổng hợp đánh giá bằng mô hình ngôn ngữ', [
    'Hệ thống đọc các đánh giá gần nhất của quán và trả về bản tổng hợp tiếng Việt gồm tóm tắt, điểm mạnh, điểm cần cải thiện, hành động gợi ý.',
    'Chủ quán hoặc Quản trị viên (chính); Gemini API (phụ).',
    'Người gọi đã đăng nhập và là chủ quán đó hoặc quản trị viên. Dịch vụ AI có khóa Gemini.',
    'Kết quả được lưu tạm 300 giây. Dữ liệu đánh giá không thay đổi.',
    '1. Ứng dụng gọi `POST /ai/restaurants/{id}/insights`.\n2. Dịch vụ AI kiểm JWT và quyền sở hữu quán.\n3. Tìm bản đã lưu trong Redis; không có thì kiểm hạn mức gọi.\n4. Lấy tối đa 50 đánh giá gần nhất từ dịch vụ tương tác.\n5. Gọi Gemini với lược đồ JSON bắt buộc.\n6. Kiểm cấu trúc trả về, lưu Redis và trả kết quả.',
    'A1. Không phải chủ quán: từ chối truy cập.\nA2. Hết hạn mức, thiếu khóa, Gemini lỗi hoặc quá 25 giây: báo tạm thời không dùng được.\nA3. Kết quả sai cấu trúc: coi là lỗi, không trả nội dung chưa kiểm.',
    '• Đánh giá là dữ liệu do người ngoài viết nên được đưa vào lời nhắc như dữ liệu, không phải chỉ dẫn.\n• Giao diện nhà hàng hiện không gọi API này mà dùng trang Cố vấn AI, nơi mỗi vấn đề có số đếm và gợi ý hành động.',
  ]),
  ...D('n-act-ai', 'Sơ đồ hoạt động tổng hợp đánh giá', 'n-2-act-ai'),
  ...D('n-seq-ai', 'Sơ đồ tuần tự tổng hợp đánh giá', 'n-2-seq-ai'),
  P('Ba lớp bảo vệ được đặt quanh lời gọi Gemini trong ' + fref('n-seq-ai') + ': lưu tạm kết quả để không gọi lặp, hạn mức theo quán để giới hạn chi phí, và thời hạn 25 giây để không giữ kết nối quá lâu. Mô hình lỗi chỉ làm mất chức năng này; đặt hàng và giao hàng không phụ thuộc vào nó.'),
];
