// Chương 3. Phân tích hệ thống (yêu cầu, use case) - viết lại theo mã nguồn
const { H1, H2, H3, H4, P, intro, bullets, table, ucTable, D, tref, fref } = require('./nbase');
const FR = (key, cap, rows) => table(key, cap, ['Mã', 'Chức năng', 'Mô tả nghiệp vụ'], rows, [1.6, 2.3, 6.3], { center: [0], size: 22 });
// một use case: bảng đặc tả rồi các sơ đồ
const UC = (id, title, r) => ucTable('n-uc-' + id, 'Đặc tả use case ' + title, 'Use case ' + title, [
  ['Mô tả', r[0]], ['Tác nhân', r[1]], ['Tiền điều kiện', r[2]], ['Hậu điều kiện', r[3]], ['Luồng chính', r[4]], ['Luồng thay thế, ngoại lệ', r[5]], ['Quy tắc nghiệp vụ liên quan', r[6]]]);

exports.UC = UC;
exports.make = () => [
  H1('Phân tích hệ thống (Object-Oriented Analysis - OOA)'),
  intro('Chương này trả lời câu hỏi hệ thống phải làm gì. Nội dung gồm yêu cầu chức năng của bốn nhóm người dùng, yêu cầu phi chức năng, sơ đồ use case và đặc tả chi tiết sáu use case tiêu biểu.'),

  H2('Yêu cầu chức năng (Functional Requirements)'),
  P('Yêu cầu được chia theo bốn phân hệ: ứng dụng khách hàng, ứng dụng tài xế, cổng nhà hàng và trang quản trị. Riêng nhóm yêu cầu hỗ trợ ra quyết định cho chủ quán được phân tích chi tiết ở chương 8.'),
  H3('Yêu cầu chức năng của Khách hàng (Customer Web App)'),
  P(tref('n-fr-cus') + ' liệt kê chín yêu cầu, đi theo hành trình từ tạo tài khoản đến đánh giá.'),
  ...FR('n-fr-cus', 'Yêu cầu chức năng của Khách hàng', [
    ['FR-CUS-01', 'Đăng ký và đăng nhập', 'Tạo tài khoản bằng email, xác minh bằng mã OTP, đăng nhập bằng mật khẩu.'],
    ['FR-CUS-02', 'Khám phá và tìm kiếm', 'Xem quán trong phạm vi 10 km quanh vị trí của khách, tìm theo từ khóa tên quán, món hoặc loại ẩm thực.'],
    ['FR-CUS-03', 'Đề xuất cá nhân hóa', 'Xếp danh sách quán theo điểm tổng hợp: 40% loại quán ưa thích, 30% mức gắn bó, 20% khoảng cách đường bộ, 10% số sao.'],
    ['FR-CUS-04', 'Quản lý giỏ hàng', 'Mỗi quán một giỏ riêng. Thêm món kèm tùy chọn (cỡ, món thêm), đổi số lượng, tự tính tạm tính.'],
    ['FR-CUS-05', 'Áp dụng khuyến mãi', 'Chọn một mã giảm tiền món và một mã giảm phí giao hàng cho cùng một đơn. Máy chủ kiểm lại điều kiện và tính lại số tiền giảm.'],
    ['FR-CUS-06', 'Đặt hàng và thanh toán', 'Chọn địa chỉ nhận, xem phí giao hàng động, thanh toán bằng tiền mặt, ví EATZYPAY hoặc VNPay.'],
    ['FR-CUS-07', 'Theo dõi đơn hàng', 'Xem mốc trạng thái và vị trí tài xế trên bản đồ Mapbox theo thời gian thực. Hủy đơn khi đơn đang chờ hoặc đang chuẩn bị.'],
    ['FR-CUS-08', 'Trò chuyện', 'Nhắn tin hai chiều với tài xế của đơn, hoặc bấm gọi điện.'],
    ['FR-CUS-09', 'Đánh giá và phản hồi', 'Chấm 1 đến 5 sao và viết nhận xét cho quán, tài xế sau khi đơn hoàn tất; mỗi đối tượng một lần cho mỗi đơn.'],
  ]),
  H3('Yêu cầu chức năng của Đối tác Tài xế (Driver Web App)'),
  P('Tài xế có bảy yêu cầu (' + tref('n-fr-dri') + '), xoay quanh hồ sơ, đơn được gợi ý và tiền.'),
  ...FR('n-fr-dri', 'Yêu cầu chức năng của Đối tác Tài xế', [
    ['FR-DRI-01', 'Đăng ký và nộp hồ sơ', 'Đăng ký tài khoản, khai báo giấy tờ và phương tiện rồi chờ duyệt.'],
    ['FR-DRI-02', 'Trạng thái trực tuyến', 'Bật hoặc tắt nhận đơn. Khi bật, ứng dụng gửi vị trí định kỳ lên hệ thống.'],
    ['FR-DRI-03', 'Tiếp nhận đơn hàng', 'Nhận gợi ý đơn theo thời gian thực, xem quán, điểm giao, tiền công rồi vuốt để nhận hoặc từ chối. Nếu quá 30 giây không trả lời, máy chủ tự nhận đơn thay; giao diện có đồng hồ đếm ngược theo hạn do máy chủ trả về.'],
    ['FR-DRI-04', 'Ký quỹ đơn COD', 'Khi nhận đơn tiền mặt, tổng tiền đơn được chuyển từ ví tài xế sang ví quỹ.'],
    ['FR-DRI-05', 'Bản đồ và dẫn đường', 'Hiện tuyến đường từ tài xế đến quán, rồi đến khách, theo Mapbox Directions.'],
    ['FR-DRI-06', 'Cập nhật chặng giao', 'Chuyển đơn qua ba mốc: đã lấy hàng, đã đến nơi, đã giao.'],
    ['FR-DRI-07', 'Quản lý thu nhập', 'Xem số dư ví, từng giao dịch, lịch sử chuyến với phí giao hàng, hoa hồng và phần thực nhận.'],
  ]),
  H3('Yêu cầu chức năng của Đối tác Nhà hàng (Restaurant Portal)'),
  P('Trong ' + tref('n-fr-res') + ', năm yêu cầu đầu là việc vận hành hằng ngày. Ba yêu cầu cuối thuộc hệ hỗ trợ ra quyết định Eatzy Advisor, được chi tiết hóa thành 42 yêu cầu ở mục 8.1.'),
  ...FR('n-fr-res', 'Yêu cầu chức năng của Đối tác Nhà hàng', [
    ['FR-RES-01', 'Quản lý cửa hàng', 'Sửa thông tin, địa chỉ, giờ mở cửa, ảnh; mở hoặc đóng cửa. Quán do quản trị viên tạo và duyệt.'],
    ['FR-RES-02', 'Quản lý thực đơn', 'Quản lý danh mục, món, nhóm tùy chọn và giá cộng thêm; đặt số phần còn bán. Món hết phần thì khách không đặt được.'],
    ['FR-RES-03', 'Xử lý đơn hàng', 'Đơn mới hiện ngay trên màn hình; xem chi tiết, nhận hoặc từ chối, báo món đã sẵn sàng.'],
    ['FR-RES-04', 'Báo cáo kinh doanh', 'Xem doanh thu, đơn hàng, thực đơn, đánh giá theo kỳ được chọn và xuất tệp.'],
    ['FR-RES-05', 'Quản lý ví', 'Xem số dư và giao dịch. Tiền bán hàng vào ví khi đơn hoàn tất.'],
    ['FR-RES-06', 'Cố vấn kinh doanh', 'Kết hợp dữ liệu bán hàng và thời tiết để khuyên chuẩn bị nguyên liệu, khuyến mãi, thực đơn.'],
    ['FR-RES-07', 'Phân tích đánh giá', 'Tóm tắt đánh giá, nêu điểm mạnh, điểm yếu, hành động gợi ý. Phân tích theo khía cạnh, cảnh báo khi một vấn đề tăng bất thường.'],
    ['FR-RES-08', 'Gợi ý trả lời đánh giá', 'Soạn sẵn câu trả lời theo ngữ cảnh để chủ quán sửa và gửi.'],
  ]),
  H3('Yêu cầu chức năng của Quản trị viên (Super-Admin Dashboard)'),
  P('Quản trị viên có bảy yêu cầu trong ' + tref('n-fr-adm') + '.'),
  ...FR('n-fr-adm', 'Yêu cầu chức năng của Quản trị viên', [
    ['FR-ADM-01', 'Phê duyệt đối tác', 'Tạo và duyệt nhà hàng; xem từng nhóm giấy tờ của tài xế, duyệt hoặc từ chối kèm lý do; duyệt bản sửa đổi hồ sơ.'],
    ['FR-ADM-02', 'Quản lý người dùng', 'Xem, tìm, khóa hoặc mở khóa khách hàng, tài xế, nhà hàng.'],
    ['FR-ADM-03', 'Cấu hình tham số', 'Sửa phí giao hàng cơ bản, phí mỗi km, phí tối thiểu, bán kính tìm tài xế và tỷ lệ hoa hồng ngay trên trang.'],
    ['FR-ADM-04', 'Quản lý khuyến mãi', 'Tạo, sửa, bật tắt mã giảm giá cho toàn sàn hoặc cho quán được chọn: phần trăm, số tiền cố định, giảm phí giao hàng.'],
    ['FR-ADM-05', 'Giám sát đơn hàng', 'Xem số đơn, tỷ lệ hoàn thành và hoạt động gần đây trên bảng điều khiển.'],
    ['FR-ADM-06', 'Quản lý tài chính', 'Xem doanh thu nền tảng và giao dịch.'],
    ['FR-ADM-07', 'Báo cáo hệ thống', 'Tổng doanh thu, doanh thu hệ thống, đơn theo tuần, quán bán chạy.'],
  ]),

  H2('Yêu cầu phi chức năng (Non-functional Requirements)'),
  P('Các con số trong mục này là __mục tiêu thiết kế__. Kết quả kiểm thử được trình bày ở chương 11.'),
  H3('An toàn và Bảo mật (Security & Access Control)'),
  ...bullets([
    '**Xác thực và phân quyền theo vai trò.** Mọi API cần đăng nhập đều kiểm chữ ký JWT (RS256) tại chính dịch vụ xử lý; Gateway không giải mã JWT mà chỉ lọc nguồn gốc yêu cầu và chặn đường dẫn nội bộ. Ngoài vai trò, dịch vụ còn kiểm quyền sở hữu: chủ quán chỉ thấy đơn của quán mình, khách chỉ thấy đơn của mình.',
    '**Bảo vệ mật khẩu và phiên.** Mật khẩu và mã OTP được băm bằng BCrypt. Mã truy cập sống 15 phút; mã làm mới nằm trong cookie HttpOnly và được đổi sau mỗi lần dùng.',
    '**Tính lại ở máy chủ.** Giá món, giá tùy chọn, phí giao hàng, tiền giảm và phần chia đều do máy chủ tính, không tin số tiền từ trình duyệt.',
    '**Mã hóa đường truyền.** Khi triển khai ra ngoài phải dùng HTTPS và WSS ở lớp cổng; môi trường phát triển chạy HTTP nội bộ.',
  ]),
  H3('Hiệu năng và Khả năng chịu tải (Performance & Scalability)'),
  ...bullets([
    '**Thời gian phản hồi:** mục tiêu dưới 600 ms cho các truy vấn thông thường.',
    '**Đồng thời:** mục tiêu 500 khách và 50 nhà hàng cùng hoạt động giờ cao điểm.',
    '**Tìm tài xế nhanh:** vị trí tài xế nằm trong Redis GEO thay vì cơ sở dữ liệu quan hệ, bán kính mặc định 5 km.',
    '**Mở rộng theo chiều ngang:** dịch vụ không giữ phiên trong bộ nhớ; thông báo WebSocket đi qua Redis để nhiều bản sao cùng phát được. Hệ thống đóng gói bằng Docker Compose.',
  ]),
  H3('Độ sẵn sàng và Khả năng chịu lỗi (Availability & Fault Tolerance)'),
  ...bullets([
    '**Cô lập lỗi:** dịch vụ phụ hỏng không được làm hỏng luồng đặt hàng. Lời gọi thời tiết, bản đồ, điểm sở thích đều có thời hạn và giá trị dự phòng.',
    '**Nhất quán cuối cùng:** thao tác nhiều dịch vụ phải hoàn tất hoặc được bù. Yêu cầu này đáp ứng bằng Saga điều phối, transactional outbox và khóa chống trùng (mục 4.3).',
    '**Tự phục hồi:** dịch vụ khởi động lại thì tiếp tục các bước còn dang dở nhờ trạng thái nằm trong cơ sở dữ liệu. Mức sẵn sàng mục tiêu khi vận hành thật là 99,9%.',
  ]),
  H3('Giao diện và Khả năng tương thích (Usability & Compatibility)'),
  ...bullets([
    '**Thích ứng màn hình:** giao diện khách hàng, tài xế và nhà hàng có bố cục riêng cho điện thoại và máy tính.',
    '**Cài như ứng dụng:** ba ứng dụng khách hàng, tài xế, nhà hàng là PWA. Dữ liệu nghiệp vụ luôn lấy từ mạng, không lưu ngoại tuyến, để tránh hiện trạng thái cũ.',
    '**Phục hồi kết nối:** khi mạng trở lại, ứng dụng tự nối lại WebSocket và tải lại đơn hiện tại.',
  ]),

  H2('Biểu đồ Use Case (Use Case Diagram)'),
  P('Sơ đồ use case được vẽ theo từng tác nhân. Sơ đồ có quá nhiều chức năng được tách làm hai để đọc được khi in. Quan hệ «include» chỉ phần luôn chạy kèm; «extend» chỉ phần chạy trong điều kiện nhất định.'),
  H3('Sơ đồ Use Case dành cho Customer (Khách hàng đặt món ăn)'),
  P(fref('n-uc-khach1') + ' mô tả hành trình mua hàng. Đặt hàng luôn kèm tính phí giao hàng (dùng Mapbox để đo đường) và thanh toán. Mã giảm giá là tùy chọn. Khách chỉ hủy được khi đơn chưa có tài xế nhận.'),
  ...D('n-uc-khach1', 'Sơ đồ Use Case của Khách hàng: tìm món, đặt hàng, theo dõi đơn', 'n-uc-khach1'),
  P(fref('n-uc-khach2') + ' gồm phần tài khoản và tương tác. Khách nhắn tin được với tài xế của đơn đang chạy; hệ thống không có kênh nhắn tin giữa khách và quán.'),
  ...D('n-uc-khach2', 'Sơ đồ Use Case của Khách hàng: tài khoản và tương tác', 'n-uc-khach2'),
  H3('Sơ đồ Use Case dành cho Driver (Đối tác Tài xế)'),
  P('Trước khi chạy đơn, tài xế phải có hồ sơ được duyệt (' + fref('n-uc-taixe1') + '). Muốn đổi giấy tờ đã duyệt, tài xế gửi một bản sửa đổi; bản cũ vẫn có hiệu lực cho đến khi bản mới được duyệt.'),
  ...D('n-uc-taixe1', 'Sơ đồ Use Case của Tài xế: hồ sơ và trạng thái hoạt động', 'n-uc-taixe1'),
  P(fref('n-uc-taixe2') + ' là phần giao hàng. Tài xế không tự chọn đơn từ danh sách: hệ thống gợi ý một đơn, tài xế nhận hoặc từ chối. Với đơn tiền mặt, việc nhận đơn mở rộng thêm bước ký quỹ.'),
  ...D('n-uc-taixe2', 'Sơ đồ Use Case của Tài xế: giao hàng và thu nhập', 'n-uc-taixe2'),
  H3('Sơ đồ Use Case dành cho Restaurant Owner (Đối tác Cửa hàng)'),
  P(fref('n-uc-quan1') + ' gồm việc quản lý cửa hàng và thực đơn. Quán chỉ mở cửa được sau khi quản trị viên duyệt.'),
  ...D('n-uc-quan1', 'Sơ đồ Use Case của Chủ quán: cửa hàng và thực đơn', 'n-uc-quan1'),
  P(fref('n-uc-quan2') + ' gồm đơn hàng, đánh giá và báo cáo. Mã giảm giá do quản trị viên tạo.'),
  ...D('n-uc-quan2', 'Sơ đồ Use Case của Chủ quán: đơn hàng, đánh giá và báo cáo', 'n-uc-quan2'),
  H3('Sơ đồ Use Case dành cho Admin (Quản trị Hệ thống)'),
  P(fref('n-uc-admin') + ' liệt kê các việc của quản trị viên, mỗi việc tương ứng một trang trong ứng dụng quản trị.'),
  ...D('n-uc-admin', 'Sơ đồ Use Case của Quản trị viên', 'n-uc-admin'),
  H3('Sơ đồ Use Case dành cho System Actor (Các tác nhân hệ thống)'),
  P('Nhiều việc chạy không cần người bấm nút (' + fref('n-uc-hethong') + '). Bộ lập lịch quét đơn cần tài xế, đơn quá hạn và các bước Saga còn dở. Sự kiện Kafka kích hoạt cập nhật điểm sở thích và gửi thông báo.'),
  ...D('n-uc-hethong', 'Sơ đồ Use Case của các xử lý tự động', 'n-uc-hethong'),

  H2('Một số Use Case tiêu biểu của hệ thống'),
  P('Mục này trình bày bảy use case của luồng đặt món, giao hàng và quản lý quán; các use case hỗ trợ ra quyết định được đặc tả ở chương 8. Bốn use case nhiều bước nhất có bảng đặc tả theo cùng mẫu, ba use case đơn giản hơn được mô tả bằng lời. Mỗi use case chỉ vẽ loại sơ đồ nói được nhiều nhất: sơ đồ tuần tự khi nhiều dịch vụ phối hợp, sơ đồ hoạt động khi có nhiều nhánh quyết định.'),

  // 2.4.1
  H3('Đặt hàng và Thanh toán (Place Order / Checkout)'),
  P('Đây là use case quan trọng nhất vì chạm vào sáu dịch vụ. Đặc tả nằm ở ' + tref('n-uc-dathang') + '.'),
  ...UC('dathang', 'Đặt hàng và thanh toán', [
    'Khách đặt các món trong giỏ của một quán, chọn địa chỉ, mã giảm giá và cách trả tiền. Hệ thống tạo đơn, giữ số phần món, thu hoặc ghi nhận tiền rồi chuyển đơn cho quán.',
    'Khách hàng (chính); Mapbox, VNPay (phụ).',
    'Khách đã đăng nhập và tài khoản đang hoạt động. Giỏ có ít nhất một món. Quán đang mở cửa.',
    'Có một đơn PENDING với đủ dòng món và phần chia tiền. Số phần món đã được giữ. Tiền ở trạng thái PAID (ví, VNPay) hoặc UNPAID (COD). Quán nhận được thông báo.',
    '1. Khách mở trang thanh toán; giao diện gọi `POST /orders/delivery-fee` để hiện phí giao hàng.\n2. Khách chọn địa chỉ, cách trả tiền, mã giảm giá rồi bấm đặt hàng.\n3. Giao diện gửi `POST /orders` kèm khóa Idempotency-Key.\n4. Dịch vụ đơn hàng kiểm lần lượt khách, quán, phí giao hàng, món và tùy chọn.\n5. Máy chủ tính lại tiền món, tiền giảm, tổng tiền và phần chia.\n6. Lưu đơn và lệnh INITIATE trong một giao dịch.\n7. Saga giữ số phần món tại dịch vụ nhà hàng, rồi yêu cầu dịch vụ thanh toán thu tiền.\n8. Sự kiện tạo đơn được gửi qua Kafka; quán thấy đơn mới.',
    'A1. Khách bấm hai lần hoặc mạng gửi lại: cùng khóa và cùng nội dung thì trả đơn cũ; cùng khóa mà khác nội dung thì báo lỗi.\nA2. Quán đóng cửa, món hết hoặc tùy chọn sai số lượng: báo lỗi, không tạo đơn.\nA3. Ví không đủ tiền hoặc không giữ được món: đơn chuyển REJECTED, số phần và mã giảm giá được trả lại.\nA4. Trả bằng VNPay: khách được chuyển sang trang thanh toán; quá 15 phút chưa trả tiền thì đơn tự hủy.\nA5. Mapbox lỗi khi tính phí: dùng phí cơ bản.',
    '• Tổng tiền phải lớn hơn 0; tối đa 10 mã trong một yêu cầu, giao diện cho chọn hai mã khác loại.\n• Giá lấy tại máy chủ ở thời điểm đặt và được lưu lại trong dòng món.\n• Quán không phản hồi trong 15 phút thì đơn tự hủy và hoàn tiền.',
  ]),
  P('Việc đặt hàng chia làm hai pha. Pha đầu (' + fref('n-seq-dathang1') + ') chạy trong lúc khách chờ: kiểm tra, tính tiền và lưu đơn. Pha sau (' + fref('n-seq-dathang2') + ') do Saga chạy và có thể lặp lại nếu gặp lỗi mạng: đơn COD được ghi nhận là chưa thu tiền, đơn trả bằng ví được chuyển tiền sang ví quỹ, còn đơn VNPay chờ khách trả trên trang của VNPay. Điểm cần chú ý là đơn và lệnh Saga được lưu cùng lúc: nếu máy chủ dừng ngay sau khi lưu, lệnh vẫn còn đó và được chạy tiếp khi khởi động lại.'),
  ...D('n-seq-dathang1', 'Sơ đồ tuần tự đặt hàng, pha kiểm tra và lưu đơn', 'n-2-seq-dathang1'),
  ...D('n-seq-dathang2', 'Sơ đồ tuần tự đặt hàng, pha giữ món và thu tiền', 'n-2-seq-dathang2'),

  // 2.4.2
  H3('Theo dõi Đơn hàng (Track Order)'),
  P('Use case này bắt đầu khi quán nhận đơn và kết thúc khi đơn được giao hoặc hủy (' + tref('n-uc-theodoi') + ').'),
  ...UC('theodoi', 'Theo dõi đơn hàng', [
    'Khách xem đơn đang ở bước nào và tài xế đang ở đâu, không cần tải lại trang.',
    'Khách hàng (chính); Tài xế, Chủ quán (tạo ra thay đổi).',
    'Khách đã đăng nhập và có đơn chưa kết thúc.',
    'Màn hình khớp với trạng thái mới nhất trên máy chủ. Khi đơn DELIVERED, khách được mời đánh giá.',
    '1. Khách mở đơn; giao diện tải đơn hiện tại và mở kết nối STOMP tại `/ws`.\n2. Quán nhận đơn: PREPARING.\n3. Hệ thống tìm tài xế và gợi ý đơn; tài xế nhận: DRIVER_ASSIGNED.\n4. Món xong: READY. Tài xế lấy hàng: PICKED_UP.\n5. Vị trí tài xế được gửi tới khách, biểu tượng xe chạy trên bản đồ.\n6. Tài xế đến nơi: ARRIVED, rồi giao xong: DELIVERED.',
    'A1. Mất kết nối: ứng dụng nối lại và tải lại đơn, không mất trạng thái.\nA2. Tài xế từ chối: hệ thống ghi nhớ và tìm người khác.\nA3. Không có tài xế trong 30 phút: đơn tự hủy và hoàn tiền.\nA4. Tài xế không trả lời trong 30 giây: máy chủ tự nhận đơn thay.\nA5. Khách hủy khi đơn PENDING hoặc PREPARING: Saga hoàn tiền và trả số phần.',
    '• Trạng thái chỉ đi theo sơ đồ ở mục 4.4.1.\n• Vị trí được nhận tối đa một lần mỗi 2 giây cho mỗi tài xế và chỉ gửi cho khách của đơn đó.\n• Tài xế không gửi vị trí trong 60 giây thì không được gợi ý đơn mới.',
  ]),
  P('Phần khó của use case này là chọn tài xế (' + fref('n-seq-gantaixe') + '). Hệ thống lọc dần từ rẻ đến đắt: Redis tìm tối đa 10 người gần nhất trong bán kính, cơ sở dữ liệu loại người không đủ điều kiện, và chỉ tối đa 5 người còn lại mới được đo quãng đường thật bằng Mapbox.'),
  P(fref('n-seq-theodoi') + ' cho thấy hai loại tin đi hai đường khác nhau. Trạng thái đơn đi qua Kafka vì không được mất. Vị trí tài xế đi thẳng qua dịch vụ truyền thông vì chỉ vị trí mới nhất có giá trị.'),
  ...D('n-seq-gantaixe', 'Sơ đồ tuần tự tìm và gợi ý đơn cho tài xế', 'n-2-seq-gantaixe'),
  ...D('n-seq-theodoi', 'Sơ đồ tuần tự cập nhật trạng thái và vị trí khi giao hàng', 'n-2-seq-theodoi'),

  // 2.4.4
  H3('Quản lý trạng thái Mở/Đóng cửa (Manage Availability)'),
  P('Khi bếp quá tải hoặc nghỉ đột xuất, chủ quán đóng cửa bằng một nút bấm ở trang Đơn hàng (' + fref('n-seq-sansang') + '). Giao diện gọi `POST /restaurants/open` hoặc `/restaurants/close`; máy chủ xác định quán theo tài khoản và chỉ cho mở khi quán đã được quản trị viên duyệt. Trạng thái đi theo thứ tự PENDING, APPROVED, rồi OPEN hoặc CLOSED.'),
  P('Đơn đã nhận không bị ảnh hưởng. Khách đang ở trang thanh toán cũng không đặt được nữa, vì máy chủ đọc lại trạng thái quán khi nhận yêu cầu. Việc mở, đóng do chủ quán bấm tay, hệ thống không tự đổi theo giờ.'),
  ...D('n-seq-sansang', 'Sơ đồ tuần tự đóng cửa và chặn đơn mới', 'n-2-seq-sansang'),

  // 2.4.3
  H3('Điều chỉnh Thực đơn (Edit Menu Items)'),
  P('Chủ quán dùng use case này hằng ngày (' + tref('n-uc-thucdon') + ' và ' + fref('n-act-thucdon') + ').'),
  ...UC('thucdon', 'Điều chỉnh thực đơn', [
    'Chủ quán quản lý danh mục, món, nhóm tùy chọn, giá và số phần còn bán.',
    'Chủ quán.',
    'Đã đăng nhập bằng tài khoản chủ quán; quán đã tồn tại.',
    'Thực đơn mới áp dụng cho đơn đặt sau đó; đơn cũ giữ giá lúc đặt.',
    '1. Chủ quán mở trang Thực đơn, chọn thêm hoặc sửa món.\n2. Nhập tên, mô tả, giá, danh mục, số phần, ảnh và các nhóm tùy chọn.\n3. Giao diện gọi `POST /dishes` hoặc `PUT /dishes`.\n4. Máy chủ kiểm quyền sở hữu, tên trùng, giá và giới hạn chọn.\n5. Lưu món, nhóm, tùy chọn trong một giao dịch.\n6. Nếu số phần thay đổi, ghi thêm sự kiện tồn món vào bảng outbox.',
    'A1. Món thuộc quán khác: từ chối.\nA2. Số chọn tối thiểu lớn hơn tối đa: báo lỗi, không lưu gì.\nA3. Hai người sửa cùng một món: cột version giúp từ chối bản lưu sau.',
    '• Nhóm tùy chọn có số chọn tối thiểu, tối đa; được kiểm lại khi đặt hàng.\n• Số phần bằng 0 thì khách không đặt được món.',
  ]),
  ...D('n-act-thucdon', 'Sơ đồ hoạt động điều chỉnh thực đơn', 'n-2-act-thucdon', 9.8),

  // 2.4.5
  H3('Gợi ý Nhà hàng Cá nhân hóa (Personalized Recommendation)'),
  P('Use case này quyết định thứ tự quán ở trang chủ (' + tref('n-uc-goiy') + '). ' + fref('n-seq-goiy') + ' vẽ các bước đó giữa các dịch vụ; công thức điểm nằm ở mục 4.4.2.'),
  ...UC('goiy', 'Gợi ý nhà hàng cá nhân hóa', [
    'Hệ thống trả danh sách quán gần khách, xếp theo sở thích với khách đã đăng nhập hoặc theo khoảng cách với khách vãng lai.',
    'Khách hàng (chính); Mapbox (phụ).',
    'Ứng dụng có vị trí của khách.',
    'Danh sách quán trong phạm vi 10 km đường bộ, đã xếp thứ tự.',
    '1. Giao diện gọi `GET /restaurants/nearby` kèm tọa độ và từ khóa nếu có.\n2. Máy chủ lọc tối đa 200 quán đang hoạt động trong ô vuông 10 km quanh khách.\n3. Đo quãng đường bằng Mapbox theo lô, bỏ quán xa hơn 10 km.\n4. Với khách đã đăng nhập, lấy điểm sở thích từ dịch vụ tương tác.\n5. Tính điểm tổng hợp và xếp giảm dần.\n6. Trả danh sách cho giao diện.',
    'A1. Khách vãng lai: xếp theo khoảng cách tăng dần.\nA2. Dịch vụ tương tác lỗi: coi điểm sở thích bằng 0, vẫn trả danh sách.\nA3. Không có quán nào: giao diện báo chưa có quán trong khu vực.',
    '• Điểm sở thích thay đổi theo hành vi như ở bảng điểm ngay sau đây.\n• Mỗi sự kiện chỉ được tính điểm một lần.',
  ]),
  P(tref('n-diem') + ' là quy tắc cộng, trừ điểm. Đánh giá thấp chỉ trừ điểm riêng của quán, không trừ điểm loại quán, vì khách không hài lòng với một quán phở không có nghĩa là hết thích phở. Mức trừ của 1 sao lớn hơn nhiều so với mức cộng để quán làm khách thất vọng nhanh chóng rời khỏi đầu danh sách.'),
  ...table('n-diem', 'Điểm cộng, trừ theo hành vi của khách', ['Hành vi', 'Điểm loại quán', 'Điểm riêng của quán'], [
    ['Tìm kiếm rồi mở quán', '+2', '+2'], ['Tìm món rồi mở món', '+2', '0'], ['Xem trang quán', '+1', '+1'], ['Thêm món vào giỏ', '+3', '+3'], ['Đặt đơn', '+5', '+10'], ['Đánh giá 5 sao', '+3', '+5'], ['Đánh giá 4 sao', '+1', '+3'], ['Đánh giá 3 sao', '0', '0'], ['Đánh giá 2 sao', '0', '−10'], ['Đánh giá 1 sao', '0', '−50'],
  ], [4, 3, 3], { center: [1, 2] }),
  ...D('n-seq-goiy', 'Sơ đồ tuần tự gợi ý nhà hàng', 'n-2-seq-goiy'),

  // 2.4.6
  H3('Theo dõi thu nhập và lịch sử chuyến (Driver Earnings)'),
  P('Đây là chức năng chỉ đọc (' + fref('n-seq-thunhap') + '). Trang Ví hiện số dư và từng lần tiền vào, tiền ra; mỗi giao dịch lưu số dư sau giao dịch để đối chiếu. Trang Lịch sử liệt kê các chuyến, mở một chuyến để xem phí giao hàng, hoa hồng và phần thực nhận.'),
  P('Phần thực nhận bằng phí giao hàng trừ hoa hồng nền tảng (mặc định 15%). Đơn chưa giao xong thì chưa có bảng chia tiền, nên giao diện ước tính theo tỷ lệ cấu hình và số này có thể khác số cuối cùng.'),
  ...D('n-seq-thunhap', 'Sơ đồ tuần tự theo dõi thu nhập', 'n-2-seq-thunhap'),

  // 2.4.8
  H3('Duyệt hồ sơ tài xế (Driver Onboarding & KYC)'),
  P('Tài xế chỉ được nhận đơn khi hồ sơ đã được duyệt (' + fref('n-act-kyc') + '). Bước tạo tài khoản và xác minh email giống các ứng dụng khác nên không trình bày lại. Điểm riêng nằm ở khâu duyệt: quản trị viên xem từng nhóm giấy tờ, duyệt hoặc từ chối kèm lý do để tài xế sửa và nộp lại. Mỗi lần duyệt lưu người duyệt, thời điểm và lý do. Khi muốn đổi giấy tờ đã duyệt, tài xế gửi một bản sửa đổi; bản đang dùng vẫn có hiệu lực cho đến khi bản mới được duyệt.'),
  ...D('n-act-kyc', 'Sơ đồ hoạt động đăng ký và duyệt hồ sơ', 'n-2-act-kyc'),
];
