// Chương 13. Kết luận và hướng phát triển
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
  ]),
  H4('Về nghiệp vụ và trải nghiệm người dùng'),
  ...bullets([
    '**Khép kín vòng đời đơn hàng:** tìm quán, đặt món, chuẩn bị, giao hàng, chia tiền và đánh giá đều chạy trên hệ thống, với bốn ứng dụng web cho bốn nhóm người dùng.',
    '**Ký quỹ COD:** nhà hàng luôn nhận đủ tiền kể cả với đơn tiền mặt.',
    '**Phí giao hàng động và danh sách quán cá nhân hóa:** đều tính tại máy chủ bằng công thức công khai trong báo cáo.',
    '**Quy trình duyệt hồ sơ tài xế:** có lịch sử từng bản và lý do từ chối.',
  ]),
  H4('Về hỗ trợ ra quyết định cho chủ quán'),
  ...bullets([
    '**Tám nhóm chức năng** (dự báo, số phần nên chuẩn bị, nguyên liệu, đánh giá, giá, thực đơn, giờ mở cửa, bản tin và hỏi đáp) chạy từ dữ liệu đơn hàng đến màn hình của chủ quán, theo vòng khép kín “đề xuất, chủ quán duyệt, ghi vết”.',
    '**Con số kiểm chứng được:** mô hình ngôn ngữ lớn chỉ chọn công cụ và diễn đạt; mã nguồn tính số và đối chiếu từng con số trước khi câu trả lời tới chủ quán.',
    '**Bộ mô phỏng có đáp án ẩn** cho phép chấm điểm khách quan khi chưa có người dùng thật.',
  ]),
  H4('Về nghiên cứu'),
  ...bullets([
    '**Có số đo cho từng chức năng chính** (chương 12) và trả lời đủ bốn câu hỏi nghiên cứu. Có ích rõ nhất là bù nhu cầu bị che, phát hiện sự cố qua đánh giá và phát hiện hao hụt bằng CUSUM.',
    '**Báo cáo cả kết quả yếu hoặc không có lợi:** newsvendor mới có dấu hiệu tăng lãi; thời tiết chỉ giúp dự báo một chút; mô hình ngôn ngữ lớn trích xuất đánh giá mô phỏng chỉ ngang bộ từ điển; nhiều tác tử không đúng hơn một tác tử.',
  ]),
];
exports.limits = () => [
  P(tref('n-hanche') + ' tổng hợp các hạn chế, xác định khi đối chiếu với mã nguồn và kết quả đo. Hạn chế của phần đo được phân tích kỹ hơn ở mục 7.6 và mục 12.14.'),
  ...table('n-hanche', 'Các hạn chế còn tồn tại của đề tài', ['Nhóm', 'Hạn chế', 'Ảnh hưởng'], [
    ['Hiệu năng', 'Chưa có kết quả kiểm thử tải được nghiệm thu.', 'Chưa biết giới hạn thật về số người dùng đồng thời.'],
    ['Thanh toán', 'VNPay chưa nghiệm thu với nhà cung cấp; nạp và rút ví đang khóa.', 'Chưa dùng được với tiền thật.'],
    ['Cấu hình', 'Tên khóa hoa hồng trên trang quản trị khác tên khóa mà dịch vụ thanh toán đọc.', 'Sửa hoa hồng trên trang không có tác dụng.'],
    ['Điều phối', 'Chọn tài xế theo quãng đường, chưa tính thời gian di chuyển thật; chưa ghép đơn; hệ số cung cầu tính chung toàn hệ thống.', 'Có thể chưa tối ưu ở giờ tắc đường hoặc khi các khu vực khác nhau nhiều.'],
    ['Bảo mật', 'Lời gọi nội bộ chưa mã hóa; chưa có xác thực hai lớp; chưa che số điện thoại.', 'Cần bổ sung trước khi triển khai công khai.'],
    ['Vận hành', 'Truy vết liên dịch vụ đã gắn sẵn trong mã nhưng máy chủ Zipkin chưa bật; chưa gom nhật ký tập trung; chưa có Kubernetes.', 'Tìm nguyên nhân lỗi qua nhiều dịch vụ còn tốn công.'],
    ['Chức năng', 'Chưa có tải ảnh lên máy chủ, quên mật khẩu, đặt lại đơn, chuông báo đơn mới, trang tự đăng ký cho quán, trang phân quyền, màn hình can thiệp từng đơn, báo cáo hiệu suất tài xế và tự đóng mở cửa theo giờ.', 'Một số bước còn phải làm bằng tay.'],
    ['Dữ liệu', 'Advisor mới được đo trên dữ liệu mô phỏng; đánh giá sinh từ mẫu câu, nhãn chấm do mô hình gán.', 'Kết luận chỉ đúng trong phạm vi mô phỏng; chỉ số trích xuất là cận trên.'],
    ['Người dùng', 'Chưa có chủ quán thật dùng thử; chưa có người chấm chất lượng câu trả lời của trợ lý hỏi đáp.', 'Chưa biết đề xuất nào sẽ được làm theo và có ích.'],
    ['Cố vấn', 'Bản tin chỉ tính khi mở trang; sự kiện tồn món chưa có bên nhận; nội dung hỏi đáp chưa được lưu.', 'Chủ quán chưa được nhắc mỗi sáng; chưa xem lại được câu trả lời cũ.'],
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
  H3('Phát triển hệ hỗ trợ ra quyết định và ứng dụng AI'),
  P(tref('future') + ' liệt kê việc tiếp theo cho phần hỗ trợ ra quyết định và các ứng dụng AI khác, kèm điều kiện để bắt đầu.', { keepNext: true }),
  ...table('future', 'Công việc tiếp theo cho phần hỗ trợ ra quyết định và ứng dụng AI', ['Việc', 'Mô tả', 'Điều kiện'], [
    ['Thử với quán thật', 'Triển khai thí điểm 1–2 quán, đo tỷ lệ đề xuất được áp dụng và tác động thực', 'Quán đồng ý, dữ liệu thật'],
    ['Kiểm chứng bằng người', 'Hai người gán nhãn độc lập một mẫu đánh giá thật rồi đo lại F1; chủ quán chấm mức hữu ích của câu trả lời', 'Người tham gia'],
    ['Chạy bản tin tự động', 'Tác vụ sáng sớm và nhận sự kiện tồn món qua Kafka thay cho tính khi mở trang', '—'],
    ['Hiệu chuẩn lại khoảng dự báo', 'Thu hẹp khoảng 80% đang hơi rộng, rồi đo lại lợi nhuận của newsvendor', '—'],
    ['Dự báo theo khung giờ và khu vực', 'Tận dụng lịch bóng đá và chi phí ca theo giờ; dự báo theo khu vực để điều phối tài xế trước', 'Thêm dữ liệu'],
    ['Phản biện sâu hơn', 'Hiện đã kiểm con số theo đúng món và nguyên liệu; cần kiểm thêm theo đúng khoảng thời gian và đúng loại chỉ số', '—'],
    ['Vận hành thật cho mô hình ngôn ngữ', 'Hạn mức câu hỏi mỗi ngày theo quán, lưu vết hỏi đáp, lọc thông tin cá nhân trong đánh giá trước khi gửi', '—'],
    ['Gợi ý quán bằng học máy', 'Thay công thức trọng số cố định bằng mô hình học từ lịch sử đặt hàng, có xét giờ trong ngày và thời tiết', 'Dữ liệu người dùng thật'],
    ['Trợ lý hỏi đáp cho khách', 'Cho khách hỏi bằng ngôn ngữ tự nhiên về đánh giá hoặc thành phần món, với câu trả lời dẫn được về dữ liệu gốc của món và đánh giá', '—'],
    ['Kiểm thử giao diện', 'Thêm kiểm thử tự động cho trang Cố vấn AI và trang Kho & vận hành', '—'],
  ], [3.4, 6, 2.6]),
];
