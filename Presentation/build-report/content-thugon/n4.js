// Chương 5. Thiết kế cơ sở dữ liệu - bảng cột sinh từ lược đồ Flyway thật
const { H1, H2, H3, H4, P, intro, bullets, table, D, tref, fref } = require('./nbase');
const SCH = require('./schema.json'), COT = require('./n4-cot');
const key = (s, t) => 'n-t-' + s + '-' + t;

// một bảng CSDL -> bảng trong báo cáo
function T(svc, t) {
  const sc = SCH[svc][t], [cap, cols] = COT[svc][t]; const seen = new Set(), rows = [];
  const by = Object.fromEntries(sc.cols.map(c => [c.n, c]));
  for (const k in cols) {
    const ns = k.split(', '); const cs = ns.map(n => { if (!by[n]) throw new Error(`${svc}.${t}: không có cột ${n}`); seen.add(n); return by[n]; });
    const ty = [...new Set(cs.map(c => c.t.replace(/^ENUM\(.*$/, 'ENUM').replace('INTEGER', 'INT').replace('DATETIME(6)', 'DATETIME')))].join(', ');
    const c = cs[0], u = sc.uq.find(q => q.split(',').includes(c.n));
    const r = [];
    if (cs.every(x => x.pk)) r.push('PK');
    const f = sc.fk.find(x => x[0] === c.n); if (f) r.push('FK → ' + f[1]);
    if (c.uk || (u && !u.includes(','))) r.push('Duy nhất'); else if (u && ns.length <= 3) r.push('Duy nhất (tổ hợp)');
    if (cs.every(x => x.nn) && !cs[0].pk) r.push('Bắt buộc');
    const long = ns.length > 3 && ns.every(n => n.endsWith('_rejection_reason'));
    rows.push([long ? '`*_rejection_reason`\n(' + ns.length + ' cột, mỗi nhóm giấy tờ một cột)' : ns.map(n => '`' + n + '`').join('\n'), ty, r.join('\n') || '-', cols[k]]);
  }
  const miss = sc.cols.filter(c => !seen.has(c.n)).map(c => c.n); if (miss.length) throw new Error(`${svc}.${t}: thiếu cột ${miss}`);
  return table(key(svc, t), `Bảng ${t}: ${cap}`, ['Cột', 'Kiểu', 'Ràng buộc', 'Ý nghĩa'], rows, [3.2, 2.3, 2.5, 3.0], { size: 21 });
}
// các bảng ít quan trọng: gói lại trong một bảng, mỗi bảng CSDL một dòng "lưu gì"
function G(svc, k, cap, rows) {
  for (const [t] of rows) for (const n of t.split(', ')) { if (!SCH[svc][n]) throw new Error(svc + ' không có bảng ' + n); }
  return table('n-g-' + k, cap, ['Bảng', 'Nội dung lưu'], rows.map(([t, d]) => [t.split(', ').map(n => '`' + n + '`').join('\n'), d]), [3.6, 7.4], { size: 22 });
}
const R = (svc, t) => tref(key(svc, t));
const all = Object.values(SCH).reduce((a, s) => a + Object.keys(s).length, 0);

module.exports = () => [
  H1('Thiết kế cơ sở dữ liệu'),
  intro(`Chương này mô tả tám cơ sở dữ liệu của hệ thống, cách dữ liệu liên kết qua ranh giới dịch vụ, cách đồng bộ bằng Kafka và vai trò của Redis. Lược đồ được trích trực tiếp từ các tệp di trú Flyway trong mã nguồn, tổng cộng ${all} bảng.`),
  H2('Tổng quan kiến trúc cơ sở dữ liệu'),
  P('Hệ thống theo mẫu Database-per-Service: mỗi dịch vụ sở hữu một cơ sở dữ liệu và là nơi duy nhất được đọc, ghi vào đó [47]. ' + fref('n-db-tong') + ' liệt kê các cơ sở dữ liệu và số bảng của từng nơi.'),
  ...D('n-db-tong', 'Tổng quan các cơ sở dữ liệu của hệ thống', 'n-4-tongquan'),
  P('Các nguyên tắc thiết kế chính:'),
  ...bullets([
    '**Không truy cập chéo.** Dịch vụ cần dữ liệu của dịch vụ khác thì gọi API hoặc nghe sự kiện, không đọc thẳng bảng của nhau.',
    '**Không có khóa ngoại xuyên cơ sở dữ liệu.** Tham chiếu sang dịch vụ khác chỉ là một cột mã, ví dụ `orders.customer_id`. Tính hợp lệ được kiểm ở tầng ứng dụng.',
    '**Chép lại dữ liệu cần giữ nguyên.** Tên món, giá món, tên quán, tên khách được chép vào đơn tại lúc đặt, nên đơn cũ không đổi khi thực đơn đổi.',
    '**Chống ghi đè.** Bảng dễ bị sửa cùng lúc có cột `version` (khóa lạc quan). Riêng ví tiền dùng khóa hàng khi cập nhật số dư.',
    '**Quản lý phiên bản lược đồ.** Mỗi thay đổi bảng là một tệp di trú Flyway có số thứ tự; dịch vụ tự chạy các tệp còn thiếu khi khởi động.',
  ]),
  H2('Chi tiết các cơ sở dữ liệu thành phần'),
  P('Mỗi mục dưới đây có sơ đồ quan hệ thực thể. Bốn bảng cốt lõi của nghiệp vụ (món, đơn hàng, giao dịch ví, đánh giá) được mô tả đến từng cột; các bảng còn lại được gói trong một bảng ngắn cho biết mỗi bảng lưu gì. Trong cột Ràng buộc, PK là khóa chính, FK là khóa ngoại.'),
  P('Năm dịch vụ tài khoản, nhà hàng, đơn hàng, giỏ hàng và tương tác đều có một bảng outbox (`event_outbox` hoặc `order_outbox`) giữ sự kiện chờ gửi lên Kafka: topic, khóa, nội dung JSON, đã gửi hay chưa và số lần thử.'),

  H3('Cơ sở dữ liệu eatzy_auth_db (Auth Service)'),
  P('Lưu tài khoản, phân quyền, địa chỉ và hồ sơ tài xế. Lược đồ được chia làm hai sơ đồ: tài khoản và phân quyền (' + fref('n-er-auth1') + '), hồ sơ tài xế và giữ chỗ (' + fref('n-er-auth2') + ').'),
  P('Mọi người dùng nằm chung trong bảng `users`; thông tin riêng của từng vai tách sang bảng hồ sơ. ' + tref('n-g-auth') + ' tóm tắt nội dung các bảng.'),
  ...G('auth', 'auth', 'Các bảng của cơ sở dữ liệu tài khoản', [
    ['users', 'Tài khoản chung: email, mật khẩu đã băm bằng BCrypt, họ tên, số điện thoại, vai trò, tình trạng khóa và phiên đăng nhập hiện tại.'],
    ['roles, permissions, permission_role', 'Vai trò, quyền theo từng điểm cuối API và liên kết nhiều nhiều giữa hai bên.'],
    ['customer_profiles, addresses', 'Thông tin riêng của khách và các địa chỉ giao hàng đã lưu, kèm tọa độ để tính quãng đường.'],
    ['email_verifications, otp_deliveries', 'Mã OTP đã băm và hàng đợi gửi thư, để máy chủ thư chậm không làm chậm bước đăng ký.'],
    ['driver_profiles', 'Hồ sơ tài xế: tình trạng nhận đơn, hạn mức COD, số sao, phương tiện, tài khoản ngân hàng; tám nhóm giấy tờ, mỗi nhóm có dữ liệu, kết quả duyệt và lý do từ chối.'],
    ['driver_kyc_revisions', 'Lịch sử các bản hồ sơ: giấy tờ dạng JSON, người nộp, người duyệt, thời điểm, lý do. Ràng buộc duy nhất bảo đảm mỗi tài xế chỉ có một bản chờ duyệt.'],
    ['driver_reservations, driver_completed_trips', 'Đơn đang giữ chỗ tài xế và các chuyến đã tính, tránh gán hai đơn hoặc cộng trùng số chuyến.'],
    ['driver_geo_projections', 'Vị trí tài xế chờ đẩy sang Redis; có số phiên bản để bỏ qua cập nhật cũ đến muộn.'],
    ['review_rating_projection', 'Bản sao số sao của từng đánh giá, dùng để tính sao trung bình của tài xế.'],
  ]),
  ...D('n-er-auth1', 'Sơ đồ quan hệ thực thể: tài khoản, phân quyền và địa chỉ', 'n-4-er-auth1'),
  ...D('n-er-auth2', 'Sơ đồ quan hệ thực thể: hồ sơ tài xế, duyệt hồ sơ và giữ chỗ', 'n-4-er-auth2'),

  H3('Cơ sở dữ liệu eatzy_restaurant_db (Restaurant Service)'),
  P('Lưu nhà hàng, thực đơn (' + fref('n-er-res') + ') và số phần món đã giữ cho đơn (' + fref('n-er-stock') + '). Tám bảng còn lại phục vụ kho nguyên liệu và giờ mở cửa (nhà cung cấp, nguyên liệu, định mức, tồn kho, sổ kho, giờ mở cửa, ngày nghỉ, ca làm) được mô tả cùng phần hỗ trợ ra quyết định ở chương 8.'),
  P(R('restaurant', 'dishes') + ' là bảng trung tâm vì cả giỏ hàng, đơn hàng và Advisor đều dùng đến món. Các bảng còn lại nằm ở ' + tref('n-g-res') + '.'),
  ...T('restaurant', 'dishes'),
  ...G('restaurant', 'res', 'Các bảng khác của cơ sở dữ liệu nhà hàng', [
    ['restaurants', 'Quán: chủ quán, tên, địa chỉ, tọa độ, ảnh, giờ mở cửa để hiển thị, trạng thái PENDING, APPROVED, OPEN hoặc CLOSED, số sao trung bình và số đánh giá theo từng mức.'],
    ['restaurant_types, restaurant_restaurant_type', 'Loại ẩm thực và liên kết quán với loại.'],
    ['dish_categories', 'Danh mục món của từng quán và thứ tự hiển thị.'],
    ['menu_option_groups, menu_options', 'Nhóm tùy chọn của món (số chọn tối thiểu, tối đa) và từng tùy chọn với giá cộng thêm.'],
    ['stock_reservations', 'Lượt giữ số phần món cho một đơn: trạng thái RESERVED, REJECTED, RELEASED hoặc CONSUMED. Mã đơn là khóa chính nên một đơn chỉ giữ một lần.'],
    ['stock_reservation_items', 'Từng món và số phần được giữ của một lượt giữ.'],
    ['review_rating_projection', 'Bản sao số sao của từng đánh giá, có số thứ tự để bỏ qua sự kiện cũ đến muộn.'],
  ]),
  ...D('n-er-res', 'Sơ đồ quan hệ thực thể: nhà hàng và thực đơn', 'n-4-er-restaurant'),
  P('Khi nhiều khách cùng đặt phần cuối, số phần được trừ ngay lúc đặt và ghi nhận ở bảng `stock_reservations`. Đơn hủy thì cộng lại đúng số đã giữ; đơn giao xong thì chốt.'),
  ...D('n-er-stock', 'Sơ đồ quan hệ thực thể: giữ số phần món cho đơn', 'n-4-er-stock'),

  H3('Cơ sở dữ liệu eatzy_order_db (Order Service)'),
  P('Đơn hàng là trung tâm của hệ thống. ' + fref('n-er-order') + ' cho thấy đơn, dòng món, tùy chọn, mã giảm giá và bảng chia tiền. Hai bảng kỹ thuật `order_operations` và `order_outbox` không có khóa ngoại nên không vẽ trong sơ đồ.'),
  ...T('order', 'orders'),
  ...D('n-er-order', 'Sơ đồ quan hệ thực thể: đơn hàng', 'n-4-er-order'),
  ...G('order', 'order', 'Các bảng khác của cơ sở dữ liệu đơn hàng', [
    ['order_items', 'Dòng món: món, số lượng, tên và giá chép lại tại lúc mua.'],
    ['order_item_options', 'Tùy chọn của từng dòng món, kèm tên và giá lúc mua.'],
    ['order_earnings_summary', 'Bảng chia tiền khi giao xong: tiền món, phí giao hàng, tỷ lệ và tiền hoa hồng, phần thực nhận của quán, tài xế và nền tảng.'],
    ['order_operations', 'Các lệnh Saga (mục 4.3.2): loại lệnh, tình trạng, số lần đã chạy, thời điểm chạy kế tiếp, lỗi gần nhất. Khóa của lệnh được gửi kèm sang dịch vụ khác để chống xử lý trùng.'],
    ['voucher_order', 'Liên kết đơn với mã giảm giá đã dùng.'],
    ['order_outbox', 'Sự kiện chờ gửi lên Kafka.'],
  ]),

  H3('Cơ sở dữ liệu eatzy_cart_db (Cart Service)'),
  P('Giỏ hàng chỉ lưu mã món và mã tùy chọn (' + fref('n-er-cart') + '). Giá không được lưu mà luôn lấy lại từ dịch vụ nhà hàng khi mở giỏ, nên khách không bao giờ thấy giá cũ. Ràng buộc duy nhất trên cặp khách và quán bảo đảm mỗi quán một giỏ.'),
  ...D('n-er-cart', 'Sơ đồ quan hệ thực thể: giỏ hàng', 'n-4-er-cart'),
  P('Ba bảng `carts`, `cart_items` và `cart_item_options` lần lượt lưu giỏ của khách tại một quán, món kèm số lượng, và tùy chọn đã chọn của từng món.'),

  H3('Cơ sở dữ liệu eatzy_payment_db (Payment Service)'),
  P('Cơ sở dữ liệu này giữ tiền nên có nhiều lớp bảo vệ nhất. ' + fref('n-er-pay1') + ' là ví và khoản thanh toán; ' + fref('n-er-pay2') + ' là mã giảm giá.'),
  ...T('payment', 'wallet_transactions'),
  ...D('n-er-pay1', 'Sơ đồ quan hệ thực thể: ví, giao dịch và thanh toán', 'n-4-er-payment1'),
  ...D('n-er-pay2', 'Sơ đồ quan hệ thực thể: mã giảm giá', 'n-4-er-payment2'),
  ...G('payment', 'pay', 'Các bảng khác của cơ sở dữ liệu thanh toán', [
    ['wallets', 'Ví: chủ ví và số dư hiện tại; mỗi người một ví.'],
    ['order_payments', 'Khoản thanh toán của đơn: phương thức, số tiền, tình trạng, mã tham chiếu và mã giao dịch VNPay, hạn thanh toán.'],
    ['vouchers', 'Mã giảm giá: loại và mức giảm, giảm tối đa, giá trị đơn tối thiểu, số lượt còn lại, thời gian hiệu lực; thêm món, khung giờ và ngày áp dụng cho Advisor.'],
    ['payment_operations', 'Các lệnh thanh toán đã xử lý, kèm khóa lệnh, vân tay nội dung và kết quả đã trả. Lệnh gọi lại thì trả kết quả cũ, không trừ tiền lần hai.'],
    ['payment_settlement_review', 'Sự kiện quyết toán lưu lại để đối chiếu.'],
    ['voucher_restaurant', 'Các quán được áp dụng mã giảm giá.'],
    ['voucher_reservations', 'Lượt mã giảm giá đang giữ cho đơn; hủy đơn thì trả lại lượt.'],
  ]),

  H3('Cơ sở dữ liệu eatzy_interaction_db (Interaction Service)'),
  P('Lưu đánh giá, quán yêu thích và điểm sở thích. Các bảng ở đây chỉ tham chiếu sang dịch vụ khác, không có khóa ngoại với nhau, nên không cần sơ đồ quan hệ riêng.'),
  ...T('interaction', 'reviews'),
  P('Các bảng còn lại gồm `favorites` (quán khách đã lưu), `user_restaurant_scores` và `user_type_scores` (điểm gắn bó với quán và điểm sở thích theo loại quán, xem mục 3.4.5), `scoring_inbox` (sự kiện chấm điểm đã xử lý, để không cộng điểm hai lần).'),

  H3('Cơ sở dữ liệu eatzy_communication_db (Communication Service)'),
  P('Bảng `notification_inbox` lưu thông báo của từng người dùng, thời điểm tạo và thời điểm đọc, để xem lại khi vừa ngoại tuyến. Bảng `chat_messages` là cấu trúc dành cho việc lưu tin nhắn lâu dài; tin nhắn của đơn đang chạy nằm trong Redis và bị xóa khi giao xong (mục 5.5.2).'),

  H3('Cơ sở dữ liệu eatzy_system_config_db (System Config Service)'),
  P('Chỉ có bảng `system_configuration` dạng khóa và giá trị, kèm người sửa cuối. Dịch vụ đơn hàng và dịch vụ thanh toán đọc tham số từ đây khi tính phí và chia tiền.'),

  H2('Mối quan hệ dữ liệu liên dịch vụ (Cross-Domain Relationships)'),
  P('Vì không có khóa ngoại xuyên cơ sở dữ liệu, các mã tham chiếu trở thành sợi dây nối giữa các dịch vụ (' + fref('n-lienket') + '). Mã đơn hàng, mã món, mã quán và mã người dùng xuất hiện ở hầu hết các dịch vụ; dịch vụ giữ mã chỉ đọc chi tiết qua API hoặc bản sao cập nhật theo sự kiện.'),
  ...D('n-lienket', 'Các mã tham chiếu chính giữa các dịch vụ', 'n-4-lienket'),

  H2('Cơ chế đồng bộ dữ liệu và nhất quán cuối cùng (Event Driven Sync via Kafka)'),
  P('Dữ liệu sao chép giữa các dịch vụ, như số sao của quán hay điểm sở thích, được cập nhật qua Kafka (' + tref('n-topic') + ' và ' + fref('n-kafka') + '). Số liệu có thể trễ một chút nhưng cuối cùng sẽ khớp.'),
  ...table('n-topic', 'Các topic Kafka và mục đích', ['Topic', 'Bên phát', 'Bên nhận và việc làm'], [
    ['`order-events`', 'Đơn hàng', 'Truyền thông báo cho khách, quán, tài xế; thanh toán lưu lại để đối chiếu.'],
    ['`order_events_topic`', 'Đơn hàng', 'Tương tác cộng điểm sở thích khi có đơn mới.'],
    ['`order_status_events_topic`', 'Đơn hàng', 'Nhà hàng trừ kho nguyên liệu (dùng cho Advisor).'],
    ['`user-events`', 'Tài khoản', 'Đơn hàng, nhà hàng, truyền thông cập nhật thông tin người dùng.'],
    ['`driver-events`', 'Tài khoản, đơn hàng', 'Đơn hàng tìm đơn cho tài xế vừa trực tuyến.'],
    ['`restaurant-events`', 'Nhà hàng', 'Truyền thông báo cho chủ quán, ví dụ khi quán được duyệt.'],
    ['`search_events_topic`', 'Nhà hàng', 'Tương tác cộng điểm khi khách tìm hoặc xem quán.'],
    ['`cart_events_topic`', 'Giỏ hàng', 'Tương tác cộng điểm khi thêm món vào giỏ.'],
    ['`review_rating_topic`', 'Tương tác', 'Nhà hàng và tài khoản cập nhật số sao.'],
    ['`review_score_topic`', 'Tương tác', 'Chính dịch vụ tương tác đổi số sao thành điểm sở thích.'],
    ['`dish_stock_events_topic`', 'Nhà hàng', 'Chưa có bên nhận; dành cho cập nhật tồn món theo thời gian thực.'],
  ], [3.1, 1.8, 5.2], { size: 22 }),
  ...D('n-kafka', 'Bên phát, topic và bên nhận sự kiện', 'n-4-kafka'),
  P('Tiền và số phần món __không__ đồng bộ theo cách này. Việc trừ tiền, hoàn tiền, giữ và trả số phần do Saga gọi trực tiếp (mục 4.3.2), vì đơn hàng cần biết chắc kết quả trước khi đi tiếp.'),
  P('Ba biện pháp giữ sự kiện đáng tin cậy: ghi sự kiện cùng giao dịch với dữ liệu (outbox); bên nhận nhớ sự kiện đã xử lý để bỏ qua bản trùng; sự kiện lỗi được thử lại bốn lần cách nhau một giây rồi chuyển vào topic `.DLT`.'),

  H2('Tối ưu hệ thống với Redis'),
  P('Redis giữ dữ liệu thay đổi liên tục hoặc chỉ cần trong thời gian ngắn.'),
  H3('Phân phối và Tìm kiếm tài xế theo tọa độ (Driver Geo-Location)'),
  P('Tài xế trực tuyến gửi vị trí vài giây một lần. Vị trí được ghi vào chỉ mục địa lý `geo:drivers:active` kèm thời điểm ghi trong `geo:drivers:last-seen`. Khi cần tìm tài xế, dịch vụ đơn hàng hỏi Redis những người trong bán kính cấu hình (mặc định 5 km), chỉ nhận người có vị trí trong 60 giây gần nhất. Tài xế tắt trực tuyến thì bị xóa khỏi chỉ mục. Nhờ đó cơ sở dữ liệu không phải tính khoảng cách cho toàn bộ tài xế.'),
  H3('Dữ liệu tạm thời khác'),
  ...table('n-redis', 'Các loại dữ liệu trong Redis', ['Dữ liệu', 'Kiểu', 'Mục đích và thời gian giữ'], [
    ['Vị trí tài xế', 'GEO, sorted set', 'Tìm tài xế gần quán; xóa khi ngoại tuyến.'],
    ['Tài xế đã từ chối đơn', 'Set', 'Không gợi ý lại; 24 giờ.'],
    ['Tin nhắn của đơn', 'List, bộ đếm', 'Chat khi đơn đang chạy; xóa khi đơn giao xong.'],
    ['Kênh phát thông báo', 'Pub/Sub', 'Đưa thông báo tới bản sao đang giữ kết nối của người dùng; không lưu.'],
    ['Bộ đếm đăng nhập, OTP', 'Chuỗi có hạn', 'Giới hạn số lần thử trong một khoảng thời gian.'],
    ['Kết quả tổng hợp đánh giá', 'Chuỗi có hạn', 'Giữ 300 giây để không gọi mô hình lặp lại.'],
    ['Hạn mức gọi mô hình', 'Bộ đếm có hạn', 'Giới hạn theo người dùng và theo quán trong 60 giây.'],
  ], [3, 2.3, 5]),
  P('Dữ liệu trong Redis đều có thể dựng lại hoặc chấp nhận mất. Giao dịch VNPay không nằm trong Redis mà ở bảng `order_payments` với hạn thanh toán 15 phút, vì mất dữ liệu này là mất dấu tiền.'),
];
