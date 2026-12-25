// ch10b (bản thu gọn): kiến trúc và dữ liệu của Eatzy Advisor. Tiền tố khóa: b-
const ox = require('../ox');
const { P, H2, H3, bullets, table, figure, code, tref, fref } = ox;
const FIG = require('path').join(__dirname, '..', 'figs') + '/';
const F = (key, cap, name, w) => figure(key, cap, FIG + name + '.png', { width: w, maxH: 17.5 });

const W4 = [2.2, 2.3, 2.3, 4.8];

function kienTruc() {
  const o = [];
  o.push(H2('Kiến trúc tổng thể của Eatzy Advisor'));
  o.push(P('Eatzy Advisor là một phân hệ của Eatzy, gồm ba phần: mô-đun phân tích trong dịch vụ AI (Python, FastAPI), nhóm API vận hành quán trong dịch vụ nhà hàng (Java, Spring Boot) và hai trang mới trong ứng dụng chủ quán (Next.js).'));
  o.push(H3('Sơ đồ thành phần'));
  o.push(P('Theo ' + fref('b-h-context') + ', mọi lời gọi từ giao diện đi qua API Gateway: `/api/v1/ai/**` tới dịch vụ AI, `/api/v1/restaurants/my/**` tới dịch vụ nhà hàng. Bên trong dịch vụ AI có ba tầng: tuyến API và xác thực, các bộ phân tích, và tầng LLM chỉ gọi lại các bộ phân tích chứ không tự truy vấn dữ liệu. Open-Meteo, Gemini và Redis là phụ thuộc mềm (vẽ nét đứt): thiếu chúng thì từng chức năng suy giảm chứ không làm sập cả dịch vụ.'));
  o.push(...table('b-t-thanh-phan', 'Các thành phần của Advisor và trách nhiệm', ['Thành phần', 'Trách nhiệm'], [
    ['Tuyến API, xác thực', 'Nhận yêu cầu, kiểm JWT, suy ra quán của người gọi, trả JSON.'],
    ['Truy cập dữ liệu', 'Đọc dữ liệu các dịch vụ khác bằng SQL chỉ đọc; dựng bảng nhu cầu theo ngày có bù phần bị che do hết hàng.'],
    ['Dự báo và chuẩn bị', 'LightGBM Poisson cho khoảng 10/50/90; newsvendor tính số phần nên chuẩn bị.'],
    ['Nguyên liệu', 'Nhu cầu nguyên liệu, gợi ý nhập hàng, phát hiện hao hụt bằng CUSUM.'],
    ['Đánh giá', 'Trích 13 mã vấn đề bằng từ điển, phát hiện vấn đề đang tăng, soạn nháp phản hồi.'],
    ['Giá, thực đơn, giờ mở cửa', 'Độ co giãn và khuyến mãi; ma trận thực đơn và combo; nhu cầu bị bỏ lỡ và giờ mở không đủ bù chi phí.'],
    ['Bản tin và hỏi đáp', 'Ghép kết quả thành danh sách hành động có bằng chứng, ghi vết; trả lời câu hỏi theo ý định.'],
    ['Mô-đun LLM', 'Gọi Gemini có hạn mức; công cụ chỉ đọc; đa tác tử; phản biện bằng mã; trích xuất đánh giá có bằng chứng.'],
    ['Vận hành quán (dịch vụ nhà hàng)', 'Nhập nguyên liệu, định mức, phiếu kho, giờ mở cửa, ca làm, giá vốn; trừ kho khi đơn được giao.'],
    ['Sự kiện đơn (dịch vụ đơn hàng)', 'Ghi mốc thời gian và phát sự kiện mỗi lần đơn đổi trạng thái.'],
    ['Khuyến mãi (dịch vụ thanh toán)', 'Mã giảm giá có thêm món, khung giờ và ngày áp dụng.'],
    ['Giao diện chủ quán', 'Trang Cố vấn AI và trang Kho và vận hành.'],
  ], [3.6, 9], { size: 21 }));
  o.push(P('Trong ' + tref('b-t-thanh-phan') + ', mỗi bộ phân tích là một mô-đun độc lập, nhận mã quán và trả kết quả có cấu trúc. Nhờ vậy có thể kiểm thử từng bộ riêng, và lớp LLM dùng lại đúng các hàm đó làm công cụ.'));
  o.push(...F('b-h-context', 'Sơ đồ thành phần của Eatzy Advisor trong hệ thống Eatzy', 'b-context', 14.5));

  o.push(H3('Sơ đồ triển khai'));
  o.push(P(fref('b-h-deploy') + ' mô tả các container khi chạy bằng Docker Compose. Dịch vụ AI chạy ở cổng 8089, đăng ký với Eureka để API Gateway (cổng 8080) định tuyến tới; dữ liệu nằm ở MariaDB, sự kiện đi qua Kafka, còn Redis giữ hạn mức và kết quả tổng hợp đánh giá. Đây là cấu hình chạy trên một máy cho phát triển và trình diễn, chưa đo trên nhiều bản sao.'));
  o.push(...F('b-h-deploy', 'Sơ đồ triển khai Docker Compose của Eatzy Advisor', 'b-deploy', 14));

  o.push(H3('Luồng dữ liệu'));
  o.push(P('Có hai nhánh dữ liệu trong ' + fref('b-h-dataflow') + ':'));
  o.push(...bullets([
    '**Nhánh giao dịch qua Kafka:** đơn chuyển sang DELIVERED thì dịch vụ nhà hàng nhận sự kiện và trừ nguyên liệu theo định mức.',
    '**Nhánh phân tích đọc trực tiếp cơ sở dữ liệu:** khi chủ quán mở trang, dịch vụ AI đọc đơn hàng, đánh giá, tồn kho và thời tiết, chạy các bộ phân tích rồi ghép thành bản tin. Bản tin và từng hành động được lưu lại để truy vết.',
  ]));
  o.push(P('Lượt xem theo giờ và ảnh chụp tồn món hiện do bộ mô phỏng nạp thẳng vào cơ sở dữ liệu của Advisor, không đi qua Kafka.'));
  o.push(...F('b-h-dataflow', 'Luồng dữ liệu của Advisor từ đơn hàng đến giao diện', 'b-dataflow', 11.5));

  o.push(H3('Các quyết định kiến trúc'));
  o.push(P(tref('b-t-adr') + ' ghi lại các quyết định kiến trúc quan trọng, lý do và cái giá phải trả.'));
  o.push(...table('b-t-adr', 'Các quyết định kiến trúc của Advisor', ['Mã', 'Quyết định', 'Lý do', 'Đánh đổi'], [
    ['ADR-01', 'Đặt Advisor trong dịch vụ AI sẵn có (Python, FastAPI).', 'Dùng được LightGBM, statsmodels, SciPy; không phải dựng dịch vụ mới.', 'Thêm một ngôn ngữ; ảnh Docker nặng hơn.'],
    ['ADR-02', 'Đọc trực tiếp cơ sở dữ liệu của dịch vụ khác bằng SQL chỉ đọc.', 'Rẻ hơn nhiều so với kéo cả lịch sử qua API; hợp quy mô đồ án.', 'Phụ thuộc tên bảng, tên cột của dịch vụ khác.'],
    ['ADR-03', 'Nguyên liệu, định mức, kho nằm ở dịch vụ nhà hàng; AI chỉ đọc.', 'Dữ liệu cần nhất quán và quyền sở hữu, thuộc nghiệp vụ quán.', 'Món chưa khai định mức thì không có gợi ý nhập.'],
    ['ADR-04', 'Lưu bản tin nguyên dạng JSON trong lược đồ riêng.', 'Cấu trúc bản tin thay đổi mà không phải sửa lược đồ.', 'Khó truy vấn theo trường bên trong.'],
    ['ADR-05', 'Tính theo yêu cầu, nhớ tạm trong tiến trình, không có bộ lập lịch.', 'Ít hạ tầng, đủ nhanh ở quy mô hiện tại.', 'Lần gọi đầu trong ngày chậm; mất bộ nhớ tạm khi khởi động lại.'],
    ['ADR-06', 'Suy ra quán từ token, không nhận mã quán từ máy khách.', 'Loại bỏ lỗi đổi số trong URL để xem quán khác.', 'Mỗi tài khoản gắn đúng một quán.'],
    ['ADR-07', 'LLM chỉ chọn công cụ và diễn đạt; con số do mã tính và kiểm.', 'Chủ quán ra quyết định tiền bạc nên không được bịa số.', 'Câu trả lời có thể bị lược bớt ý.'],
    ['ADR-08', 'LLM là tùy chọn; không có khóa vẫn dùng được phần phân tích.', 'Không phụ thuộc tài khoản trả phí.', 'Phải duy trì hai đường mã.'],
    ['ADR-09', 'Advisor chỉ đề xuất, chủ quán quyết định.', 'Giảm rủi ro khi mô hình sai; có vết quyết định.', 'Tốn thêm thao tác.'],
    ['ADR-10', 'Dữ liệu mô phỏng có đáp án ẩn, để ở lược đồ mà AI không đọc.', 'Đo được đúng sai vì biết trước sự cố.', 'Kết quả chưa suy ra được hiệu quả thực tế.'],
  ], [1.4, 4.2, 4.2, 3.4], { size: 20, center: [0] }));

  o.push(H3('Cách ly dữ liệu, bộ nhớ tạm và chế độ không có LLM'));
  o.push(...bullets([
    '**Cách ly theo quán:** quán lấy từ chữ ký JWT; mọi câu SQL có điều kiện mã quán với tham số ràng buộc; công cụ LLM chạy với mã quán do máy chủ gán; quyết định hành động chỉ cập nhật khi cả mã hành động và mã quán cùng khớp. Yêu cầu thiếu hoặc sai mã bị trả 401.',
    '**Ranh giới dữ liệu:** dịch vụ AI chỉ đọc cơ sở dữ liệu của dịch vụ khác và chỉ ghi vào `eatzy_ai_db`; đáp án ẩn `eatzy_sim_db` không nằm trong đường đọc. Ranh giới này hiện do mã giữ, vì cấu hình chạy thử chưa tách tài khoản cơ sở dữ liệu riêng.',
    '**Bộ nhớ tạm:** bản tin và mô hình dự báo giữ theo (quán, ngày) trong tiến trình; thời tiết giữ trong tệp; kết quả tổng hợp đánh giá giữ trong Redis 300 giây.',
    '**Hạn mức LLM:** mỗi câu hỏi tối đa 24 lần gọi và 80.000 token; API tổng hợp đánh giá giới hạn 5 lượt mỗi phút cho một người dùng và 20 lượt mỗi phút cho một quán.',
    '**Khi không có khóa LLM:** bản tin, dự báo, kho, đánh giá, giá và hỏi đáp theo quy tắc vẫn chạy đủ; chỉ các chức năng gọi mô hình trả mã 503 kèm lý do.',
  ]));
  return o;
}

function duLieu() {
  const o = [];
  o.push(H2('Thiết kế dữ liệu'));
  o.push(P('Dữ liệu của Advisor nằm ở ba nơi: lược đồ riêng `eatzy_ai_db` (bản tin, vết quyết định, dữ liệu hành vi), các bảng vận hành mới trong cơ sở dữ liệu nhà hàng (nguyên liệu, kho, giờ, ca), và các bảng của dịch vụ khác mà Advisor chỉ đọc (đơn, đánh giá, voucher). Liên kết giữa các lược đồ là liên kết logic, không có khóa ngoại thật, vì mỗi dịch vụ sở hữu lược đồ riêng. Các sự kiện Kafka mà Advisor dùng đã liệt kê ở mục 5.4.'));
  o.push(H3('Sơ đồ quan hệ thực thể'));
  o.push(P(fref('b-h-er-rep') + ' vẽ ba bảng kết quả. Bản tin là ảnh chụp tại thời điểm tính, còn `action_audit` giữ trạng thái đang sống của từng hành động nên được tách thành bảng riêng.'));
  o.push(...F('b-h-er-rep', 'Các bảng kết quả của Advisor trong eatzy_ai_db', 'b-er-rep', 13));
  o.push(P(fref('b-h-er-sched') + ' vẽ ba bảng giờ mở cửa, ngày nghỉ và ca làm, đầu vào của bài toán giờ mở cửa.'));
  o.push(...F('b-h-er-sched', 'Nhóm bảng giờ mở cửa, ngày nghỉ và ca làm', 'b-er-sched', 9.8));
  o.push(P(fref('b-h-er-sim') + ' vẽ các bảng hành vi. `browse_hourly` dùng để ước lượng nhu cầu lúc đóng cửa; `dish_stock_snapshot` cho biết món hết lúc mấy giờ để bù phần nhu cầu bị che, nếu không mô hình sẽ học nhu cầu thấp hơn thực tế.'));
  o.push(...F('b-h-er-sim', 'Các bảng hành vi và tồn món trong eatzy_ai_db', 'b-er-sim', 12.5));
  o.push(P(fref('b-h-er-ops') + ' vẽ nhóm nguyên liệu và kho. `dish_ingredients` là bảng định mức; `ingredient_stock` giữ tồn hiện tại; mọi biến động đều nằm ở `stock_transactions` nên tồn luôn dựng lại được từ lịch sử.'));
  o.push(...F('b-h-er-ops', 'Nhóm bảng nguyên liệu, định mức và tồn kho của restaurant-service', 'b-er-ops', 13));
  o.push(P(fref('b-h-er-src') + ' vẽ các bảng nguồn, chỉ giữ những cột mà mã phân tích thực sự đọc.'));
  o.push(...F('b-h-er-src', 'Các bảng của dịch vụ khác mà Advisor đọc', 'b-er-src', 14));

  o.push(H3('Sơ đồ lớp'));
  o.push(P('Phía Python được tổ chức theo mô-đun. ' + fref('b-h-cls-an') + ' cho thấy bảng nhu cầu là điểm hội tụ của các bộ phân tích; phần nguyên liệu và phần giá phụ thuộc phần dự báo; không có phụ thuộc vòng.'));
  o.push(...F('b-h-cls-an', 'Sơ đồ lớp: các bộ phân tích và tầng truy cập dữ liệu', 'b-class-an', 10));
  o.push(P('Phía Java, hai đường vào là HTTP (`OpsController`) và Kafka (`OrderStatusStockListener`) cùng gọi `OpsService`, nên dùng chung một nghiệp vụ trừ kho. Các lớp gọi mô hình ngôn ngữ được mô tả ở mục 10.2.'));

  o.push(H3('Từ điển dữ liệu'));
  o.push(P(tref('b-t-dd-gon') + ' tóm tắt nội dung các bảng mà Advisor ghi hoặc đọc; kiểu dữ liệu của các cột chính đã có trong các sơ đồ ở mục 8.10.1. Ba ràng buộc cần nhớ: mỗi món chỉ có một dòng định mức cho một nguyên liệu; mỗi giao dịch tiêu hao ghi mã đơn đã sinh ra nó để không trừ kho hai lần; hành động chỉ được cập nhật nội dung khi còn ở trạng thái PROPOSED.'));
  o.push(...table('b-t-dd-gon', 'Các bảng dữ liệu của Eatzy Advisor', ['Bảng', 'Nội dung lưu'], [
    { group: 'Lược đồ eatzy_ai_db' },
    ['`advisor_report`', 'Toàn bộ bản tin mỗi lần dựng (JSON), kèm quán và thời điểm.'],
    ['`action_audit`', 'Từng hành động đề xuất: khóa nghiệp vụ, nhóm, nội dung kèm bằng chứng, trạng thái, người và thời điểm quyết định.'],
    ['`model_metric`', 'Chỉ số đo mô hình dự báo của từng quán ở lần đo gần nhất.'],
    ['`browse_hourly`', 'Số lượt xem, số đơn và trạng thái mở cửa của quán theo từng giờ.'],
    ['`dish_stock_snapshot`', 'Số phần đầu ngày, đã bán, còn lại, giờ hết hàng của món.'],
    ['`dish_stock_event`', 'Từng lần thay đổi số phần còn bán của món.'],
    { group: 'Lược đồ eatzy_restaurant_db' },
    ['`dishes` (cột thêm)', 'Giá vốn, độ dễ hỏng, tỉ lệ thu hồi, cỡ mẻ, công suất ngày, thời gian chế biến, loại món, còn bán hay không.'],
    ['`suppliers`', 'Tên, điện thoại, số ngày giao, giờ chốt đơn của nhà cung cấp.'],
    ['`ingredients`', 'Tên, đơn vị, đơn giá, hạn dùng, cỡ gói, mức đặt tối thiểu, số ngày dự phòng, nhà cung cấp.'],
    ['`dish_ingredients`', 'Định mức: lượng nguyên liệu cho một phần món và tỉ lệ hao hụt chế biến.'],
    ['`ingredient_stock`', 'Tồn hiện tại và lần kiểm kê gần nhất của từng nguyên liệu.'],
    ['`stock_transactions`', 'Sổ kho: nhập, tiêu hao theo đơn, hủy, kiểm kê, điều chỉnh; kèm số lượng, đơn giá, thời điểm và mã đơn.'],
    ['`opening_hours`, `restaurant_closures`', 'Khung giờ mở cửa theo thứ (một ngày có thể có nhiều khung); ngày nghỉ và lý do.'],
    ['`staff_shifts`', 'Ca làm theo thứ: giờ, vị trí, số người, lương giờ.'],
    { group: 'Bảng của dịch vụ khác (chỉ đọc)' },
    ['`orders`, `order_items`', 'Đơn đã giao, món, số phần, giá lúc mua và các mốc thời gian.'],
    ['`reviews`', 'Số sao, nội dung, phản hồi của quán và nguồn phản hồi.'],
    ['`vouchers`, `voucher_restaurant`', 'Chương trình khuyến mãi và quán áp dụng, để biết ngày nào có giảm giá.'],
    ['`restaurants`', 'Chủ sở hữu quán, dùng để xác định quán của người đăng nhập.'],
  ], [4.2, 8.4], { size: 21 }));

  return o;
}

function ch10b() {
  return [...kienTruc(), ...duLieu()];
}
module.exports = { ch10b };
