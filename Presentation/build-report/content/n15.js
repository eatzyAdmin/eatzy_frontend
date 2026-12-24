// Chương 15, phần hệ thống nền (viết lại theo mã hiện tại)
const { H3, H4, P, bullets, table, tref } = require('./nbase');
exports.results = () => [
  H4('Về kiến trúc và công nghệ'),
  ...bullets([
    '**Kiến trúc vi dịch vụ hoàn chỉnh:** tám dịch vụ nghiệp vụ Spring Boot, một dịch vụ Python, API Gateway, Eureka và Config Server, đóng gói bằng Docker Compose.',
    '**Dữ liệu tách theo dịch vụ:** tám cơ sở dữ liệu MariaDB, quản lý phiên bản bằng Flyway, không có khóa ngoại xuyên dịch vụ.',
    '**Giao dịch phân tán có bù trừ:** Saga điều phối bền vững, khóa chống trùng và transactional outbox giữ đúng tiền, số phần món và tài xế khi có lỗi mạng hoặc khởi động lại.',
    '**Giao tiếp hướng sự kiện:** 11 topic Kafka, thử lại có giới hạn và hàng đợi sự kiện lỗi.',
    '**Thời gian thực:** WebSocket đưa trạng thái đơn, vị trí tài xế và tin nhắn tới đúng người, chạy được với nhiều bản sao nhờ Redis.',
    '**Tìm tài xế nhiều bước:** Redis GEO chọn nhanh ứng viên, sau đó lọc điều kiện và so quãng đường thật bằng Mapbox.',
    '**Ứng dụng mô hình ngôn ngữ bước đầu:** API tổng hợp đánh giá bằng Gemini có hạn mức, bộ nhớ tạm và thời hạn chờ.',
  ]),
  H4('Về nghiệp vụ và trải nghiệm người dùng'),
  ...bullets([
    '**Khép kín vòng đời đơn hàng:** tìm quán, đặt món, chuẩn bị, giao hàng, chia tiền và đánh giá đều chạy trên hệ thống, với bốn ứng dụng web cho bốn nhóm người dùng.',
    '**Ký quỹ COD:** nhà hàng luôn nhận đủ tiền kể cả với đơn tiền mặt.',
    '**Phí giao hàng động và danh sách quán cá nhân hóa:** đều tính tại máy chủ bằng công thức công khai trong báo cáo.',
    '**Quy trình duyệt hồ sơ tài xế:** có lịch sử từng bản và lý do từ chối.',
  ]),
];
exports.limits = () => [
  P('Các hạn chế dưới đây được xác định khi đối chiếu báo cáo với mã nguồn.'),
  ...table('n-hanche', 'Hạn chế còn tồn tại của hệ thống nền', ['Nhóm', 'Hạn chế', 'Ảnh hưởng'], [
    ['Hiệu năng', 'Chưa có kết quả kiểm thử tải được nghiệm thu.', 'Chưa biết giới hạn thật về số người dùng đồng thời.'],
    ['Thanh toán', 'VNPay chưa nghiệm thu với nhà cung cấp; nạp và rút ví đang khóa.', 'Chưa dùng được với tiền thật.'],
    ['Cấu hình', 'Tên khóa hoa hồng trên trang quản trị khác tên khóa mà dịch vụ thanh toán đọc.', 'Sửa hoa hồng trên trang không có tác dụng.'],
    ['Điều phối', 'Chọn tài xế theo quãng đường, chưa tính thời gian di chuyển thật; chưa ghép đơn; hệ số cung cầu tính chung toàn hệ thống.', 'Có thể chưa tối ưu ở giờ tắc đường hoặc khi các khu vực khác nhau nhiều.'],
    ['Bảo mật', 'Lời gọi nội bộ chưa mã hóa; chưa có xác thực hai lớp; chưa che số điện thoại.', 'Cần bổ sung trước khi triển khai công khai.'],
    ['Vận hành', 'Truy vết liên dịch vụ đã gắn sẵn trong mã nhưng máy chủ Zipkin chưa bật; chưa gom nhật ký tập trung; chưa có Kubernetes.', 'Tìm nguyên nhân lỗi qua nhiều dịch vụ còn tốn công.'],
    ['Chức năng', 'Chưa có tải ảnh lên máy chủ, quên mật khẩu, đặt lại đơn, chuông báo đơn mới, trang tự đăng ký cho quán, trang phân quyền.', 'Một số bước còn phải làm bằng tay.'],
  ], [1.5, 5, 3.6], { size: 22 }),
];
exports.future = () => [
  H3('Nâng cấp Hạ tầng kỹ thuật, Bảo mật và Vận hành (DevOps & Security)'),
  ...bullets([
    '**Đo tải trên máy chủ riêng:** chạy các kịch bản đã có, lưu kết quả, tìm điểm nghẽn rồi mới quyết định mở rộng dịch vụ nào.',
    '**Hoàn thiện quan sát:** bật Zipkin để xem đường đi của một yêu cầu qua các dịch vụ; thêm hệ thống gom nhật ký như Grafana Loki. Prometheus, Grafana và cảnh báo đã có.',
    '**Triển khai Kubernetes:** khi có số liệu tải, đưa các ảnh Docker sẵn có lên cụm máy và tự động tăng số bản sao vào giờ cao điểm.',
    '**Tăng cường bảo mật:** HTTPS và WSS ở cổng, mã hóa đường truyền nội bộ, xác thực hai lớp cho quản trị viên; xem xét dùng hệ thống định danh chuẩn OpenID Connect như Keycloak.',
  ]),
  H3('Tối ưu hóa Thuật toán và Nghiệp vụ nâng cao'),
  ...bullets([
    '**Ghép đơn:** gộp các đơn gần nhau về điểm lấy, điểm giao và thời gian cho một tài xế. Đây là bài toán định tuyến xe, có thể giải gần đúng bằng thư viện Google OR-Tools.',
    '**Điều phối theo thời gian di chuyển:** thay quãng đường bằng thời gian dự kiến có xét giao thông, và tính cung cầu theo từng khu vực.',
    '**Hoàn thiện dòng tiền:** nghiệm thu VNPay, mở nạp và rút ví với bước duyệt, thống nhất khóa cấu hình hoa hồng.',
    '**Công cụ xử lý đơn cần xem lại:** Saga đã đánh dấu được đơn không tự giải quyết được; cần một trang để quản trị viên xử lý.',
  ]),
  H3('Mở rộng ứng dụng Trí tuệ nhân tạo (AI & Machine Learning)'),
  ...bullets([
    '**Gợi ý bằng học máy:** thay công thức trọng số cố định bằng mô hình học từ lịch sử đặt hàng, có xét giờ trong ngày và thời tiết, khi có đủ dữ liệu người dùng thật.',
    '**Trợ lý hỏi đáp cho khách:** hiện thực yêu cầu FR-CUS-10. Kỹ thuật RAG là một lựa chọn; bài học ở chương 13 là câu trả lời phải dẫn được về dữ liệu gốc của món và đánh giá.',
  ]),
];
