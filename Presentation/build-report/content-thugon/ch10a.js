// ch10a (bản thu gọn): yêu cầu, tác nhân, use case, sơ đồ trạng thái, hoạt động, tuần tự của Eatzy Advisor
const ox = require('../ox');
const { P, H2, H3, table, ucTable, figure, tref, fref } = ox;
const FIG = require('path').join(__dirname, '..', 'figs') + '/';
const F = (key, cap, name, w) => figure(key, cap, FIG + name + '.png', { width: w || 15, maxH: 17.5 });

// Mỗi dòng: [mã, yêu cầu, ưu tiên]
const FR = {
  bantin: [
    ['FR-01', 'Tạo bản tin hằng ngày: việc nên làm theo mức ưu tiên và số liệu đi kèm.', 'Cao'],
    ['FR-02', 'Diễn đạt lời mở đầu bản tin bằng LLM, có đối chiếu số và câu dự phòng.', 'Thấp'],
    ['FR-03', 'Lưu bản tin và từng hành động; việc đã quyết định thì giữ nguyên.', 'Cao'],
    ['FR-04', 'Chủ quán chấp nhận, từ chối hoặc đánh dấu đã áp dụng từng việc.', 'Cao'],
    ['FR-05', 'Xem lại danh sách hành động, lọc theo trạng thái.', 'Trung bình'],
    ['FR-06', 'Làm mới bản tin theo yêu cầu.', 'Trung bình'],
    ['FR-07', 'Tự sinh bản tin mỗi sáng và gửi thông báo cho chủ quán.', 'Cao'],
    ['FR-08', 'Đo tác động của hành động sau khi chủ quán áp dụng.', 'Thấp'],
  ],
  dubao: [
    ['FR-09', 'Dự báo số phần bán từng món cho 1 đến 7 ngày tới, kèm khoảng 80%.', 'Cao'],
    ['FR-10', 'Dùng đặc trưng lịch, lễ, thời tiết, giá, khuyến mãi, lịch sử bán, trận bóng.', 'Cao'],
    ['FR-11', 'Bù phần nhu cầu bị che ở các ngày món hết hàng.', 'Cao'],
    ['FR-12', 'Đề xuất số phần nên chuẩn bị theo newsvendor, trừ món khó hỏng.', 'Cao'],
    ['FR-13', 'Đo độ chính xác dự báo trên 14 ngày cuối, so với trung bình 7 ngày.', 'Trung bình'],
    ['FR-14', 'Dự báo nhiều ngày kiểu đệ quy và huấn luyện lại theo lịch.', 'Thấp'],
  ],
  kho: [
    ['FR-15', 'Khai báo nhà cung cấp và nguyên liệu.', 'Cao'],
    ['FR-16', 'Khai báo định mức nguyên liệu và hao hụt chế biến cho từng món.', 'Cao'],
    ['FR-17', 'Ghi nhập kho, kiểm kê, hủy; tồn cập nhật ngay.', 'Cao'],
    ['FR-18', 'Tự trừ kho theo định mức khi đơn đã giao, không trừ hai lần.', 'Cao'],
    ['FR-19', 'Gợi ý nhập hàng: lượng nên đặt, chi phí, cờ khẩn và cờ tồn dư.', 'Cao'],
    ['FR-20', 'Phát hiện hao hụt bất thường bằng CUSUM trên các kỳ kiểm kê.', 'Cao'],
    ['FR-21', 'Cập nhật giá vốn, độ dễ hỏng, cỡ mẻ, công suất và loại món.', 'Trung bình'],
    ['FR-22', 'Đặt hàng trực tiếp tới nhà cung cấp từ gợi ý.', 'Thấp'],
  ],
  danhgia: [
    ['FR-23', 'Trích 13 mã vấn đề và khía cạnh khen từ đánh giá tiếng Việt.', 'Cao'],
    ['FR-24', 'Phát hiện vấn đề đang tăng: 14 ngày gần nhất so với 56 ngày trước.', 'Cao'],
    ['FR-25', 'Gắn nguyên nhân, hành động và câu hỏi kiểm tra cho mỗi cảnh báo.', 'Cao'],
    ['FR-26', 'Soạn nháp trả lời đánh giá thấp, không hứa đền bù.', 'Trung bình'],
    ['FR-27', 'Gửi phản hồi từ giao diện Advisor, ghi nguồn AI_ASSISTED.', 'Trung bình'],
    ['FR-28', 'Trích xuất đánh giá bằng LLM, kèm trích dẫn nguyên văn.', 'Trung bình'],
    ['FR-29', 'Phân tích xu hướng loại món toàn khu theo tuần.', 'Thấp'],
  ],
  gia: [
    ['FR-30', 'Ước lượng độ co giãn giá từng món, kèm khoảng tin cậy 90%.', 'Cao'],
    ['FR-31', 'Đề xuất giảm giá 5 đến 25% khi trường hợp xấu nhất vẫn không giảm lợi nhuận.', 'Cao'],
    ['FR-32', 'Phân loại món theo ma trận thực đơn bốn loại, kèm lời khuyên.', 'Cao'],
    ['FR-33', 'Gợi ý combo bằng luật kết hợp.', 'Trung bình'],
    ['FR-34', 'Tìm khung giờ bỏ lỡ khách và giờ mở không bù chi phí ca.', 'Trung bình'],
    ['FR-35', 'Quản lý giờ mở cửa, ngày nghỉ và ca nhân viên.', 'Trung bình'],
    ['FR-36', 'Tự áp khuyến mãi hoặc đổi giờ khi chủ quán chấp nhận.', 'Thấp'],
  ],
  hoidap: [
    ['FR-37', 'Hỏi đáp tiếng Việt theo quy tắc, có nguồn, không sinh SQL tự do.', 'Cao'],
    ['FR-38', 'Hỏi đáp bằng LLM (một hoặc đa tác tử), phản biện đối chiếu con số.', 'Trung bình'],
  ],
  nen: [
    ['FR-39', 'Nhận sự kiện trạng thái đơn hàng qua Kafka.', 'Cao'],
    ['FR-40', 'Ghi sự kiện đổi tồn món để biết thời điểm hết hàng.', 'Trung bình'],
    ['FR-41', 'Nạp dữ liệu mô phỏng có đáp án ẩn, kèm ghi chú minh bạch.', 'Cao'],
    ['FR-42', 'Cấu hình được lịch lễ, mùa thi, ngày mua sắm và bóng đá.', 'Thấp'],
  ],
};
const grpName = { bantin: 'Bản tin và hành động đề xuất', dubao: 'Dự báo và số phần nên chuẩn bị', kho: 'Nguyên liệu, kho và nhập hàng', danhgia: 'Phân tích đánh giá của khách', gia: 'Giá, khuyến mãi, thực đơn và giờ mở cửa', hoidap: 'Hỏi đáp và LLM', nen: 'Dữ liệu nền và tích hợp' };

function frSection(o) {
  const keys = Object.keys(FR), tot = keys.reduce((a, k) => a + FR[k].length, 0);
  o.push(H2('Yêu cầu chức năng'));
  o.push(P(tref('a-fr') + ' liệt kê ' + tot + ' yêu cầu chức năng của Advisor, chia làm bảy nhóm. Mã FR-xx được dùng lại ở phần use case. Mức ưu tiên cho biết yêu cầu cần đến đâu để đạt mục tiêu đề tài: Cao là cần để trả lời câu hỏi nghiên cứu, Trung bình là làm cho giải pháp dùng được, Thấp là mở rộng.'));
  o.push(...table('a-fr', 'Yêu cầu chức năng của Eatzy Advisor', ['Mã', 'Yêu cầu', 'Ưu tiên'], keys.flatMap(k => [{ group: grpName[k] }, ...FR[k]]), [1.3, 9.4, 1.6], { size: 21, center: [0, 2] }));
  o.push(P('Đề tài giữ nguyên tắc chủ quán là người quyết định cuối cùng. Vì vậy các yêu cầu tự động hóa (FR-07, FR-08, FR-14, FR-22, FR-36) chưa được hiện thực mà dành cho giai đoạn sau, bắt đầu từ việc chạy bản tin tự động mỗi sáng (mục 13.2). Bốn yêu cầu FR-28, FR-29, FR-40 và FR-42 mới hoàn thành một phần: trích xuất bằng LLM chạy riêng qua API, còn cảnh báo vẫn dùng từ điển; xu hướng loại món đã có trong API nhưng chưa hiện trên giao diện; sự kiện tồn món đã được phát nhưng Advisor chưa nhận; lịch bóng đá đọc từ bảng còn ngày lễ, mùa thi viết sẵn cho năm 2026.'));
}

function nfrSection(o) {
  o.push(H2('Yêu cầu phi chức năng'));
  o.push(P('Advisor đưa ra khuyến nghị ảnh hưởng đến tiền của chủ quán, nên ba yêu cầu được đặt nặng nhất là cách ly dữ liệu giữa các quán, giải thích được từng khuyến nghị và minh bạch về nguồn dữ liệu (' + tref('a-nfr') + ').'));
  o.push(...table('a-nfr', 'Yêu cầu phi chức năng của Advisor', ['Mã', 'Yêu cầu', 'Cách đáp ứng trong hệ thống'], [
    ['NFR-01', 'Cách ly dữ liệu theo quán', 'Quán luôn suy ra từ token (chủ sở hữu trong JWT), không nhận mã quán từ máy khách; mọi truy vấn đều lọc theo quán.'],
    ['NFR-02', 'Xác thực', 'JWT ký RS256, kiểm bằng khóa công khai của auth-service; sai token trả 401, không sở hữu quán trả 403.'],
    ['NFR-03', 'Hiệu năng', 'Bản tin và mô hình dự báo được nhớ tạm theo (quán, ngày); chỉ lần mở đầu tiên trong ngày phải huấn luyện.'],
    ['NFR-04', 'Tin cậy, chịu lỗi', 'Mất thời tiết thì dùng giá trị mặc định; LLM lỗi thì quay về bộ quy tắc; sự kiện đơn hàng phát qua bảng outbox cùng giao dịch.'],
    ['NFR-05', 'Lặp lại an toàn', 'Trừ kho kiểm theo mã đơn nên sự kiện đến hai lần không trừ hai lần; bản tin tính lại không chèn trùng hành động.'],
    ['NFR-06', 'Giải thích được', 'Mỗi việc đề xuất mang theo bằng chứng: chỉ số z, chuỗi kỳ kiểm kê, khoảng tin cậy, giả định.'],
    ['NFR-07', 'Minh bạch dữ liệu', 'Bản tin luôn kèm ghi chú: dữ liệu mô phỏng, thời tiết thật, giới hạn của bộ trích xuất.'],
    ['NFR-08', 'An toàn khi dùng LLM', 'Công cụ chỉ đọc, không sinh SQL, có hạn mức gọi; mọi con số trong câu trả lời được đối chiếu bằng mã.'],
    ['NFR-09', 'Quyền riêng tư', 'Chỉ gửi cho nhà cung cấp LLM phần văn bản và số liệu cần phân tích, không gửi thông tin định danh khách.'],
    ['NFR-10', 'Dễ triển khai', 'Bảng của Advisor tự tạo khi khởi động; cấu hình qua biến môi trường.'],
    ['NFR-11', 'Mở rộng ngang', 'Bộ nhớ tạm hiện nằm trong từng tiến trình; muốn chạy nhiều bản sao cần chuyển sang kho nhớ dùng chung.'],
    ['NFR-12', 'Ngôn ngữ và múi giờ', 'Hiển thị tiếng Việt, ngày giờ theo UTC+7, số theo định dạng Việt Nam.'],
  ], [1.3, 3, 8], { size: 21, center: [0] }));
}

function actorSection(o) {
  o.push(H2('Tác nhân và phạm vi hệ thống'));
  o.push(P('Tác nhân được xác định theo ai gọi API, ai phát sự kiện và ai cung cấp dữ liệu cho Advisor (' + tref('a-actor') + '). Người dùng nghiệp vụ duy nhất là chủ quán.'));
  o.push(...table('a-actor', 'Các tác nhân của hệ thống Advisor', ['Tác nhân', 'Loại', 'Vai trò đối với Advisor'], [
    ['Chủ quán', 'Người dùng chính', 'Xem bản tin, dự báo, gợi ý, cảnh báo; khai nguyên liệu, định mức, giờ mở cửa; quyết định việc đề xuất; hỏi đáp; trả lời đánh giá.'],
    ['Quản trị viên', 'Người dùng phụ', 'Cấu hình khóa LLM và kết nối, nạp dữ liệu mô phỏng, theo dõi dịch vụ.'],
    ['Hệ thống đơn hàng', 'Hệ thống nội bộ', 'Phát sự kiện trạng thái đơn để trừ kho và đo thời gian chế biến.'],
    ['Dịch vụ nhà hàng', 'Hệ thống nội bộ', 'Giữ dữ liệu kho, định mức; phát sự kiện khi số phần còn bán thay đổi.'],
    ['Open-Meteo', 'Dịch vụ ngoài', 'Cung cấp thời tiết lịch sử và dự báo theo vị trí quán.'],
    ['Nhà cung cấp LLM (Gemini)', 'Dịch vụ ngoài', 'Diễn đạt bản tin, trích xuất đánh giá, hỏi đáp; chỉ dùng khi có khóa.'],
    ['Bộ mô phỏng dữ liệu', 'Công cụ', 'Sinh đơn hàng, đánh giá, lượt xem, tồn món có đáp án ẩn, thay cho người dùng thật trong đề tài.'],
  ], [3, 2.3, 7], { size: 21 }));
}

// [mã, tên, tác nhân, yêu cầu]
const UCS = [
  ['UC-01', 'Xem bản tin hằng ngày', 'Chủ quán', 'FR-01, 02, 03, 06'],
  ['UC-02', 'Quyết định việc được đề xuất', 'Chủ quán', 'FR-04, 05'],
  ['UC-03', 'Xem dự báo và số phần nên chuẩn bị', 'Chủ quán', 'FR-09 đến 12'],
  ['UC-04', 'Xem độ chính xác dự báo', 'Chủ quán', 'FR-13'],
  ['UC-05', 'Khai báo nguyên liệu và nhà cung cấp', 'Chủ quán', 'FR-15'],
  ['UC-06', 'Khai báo định mức món', 'Chủ quán', 'FR-16'],
  ['UC-07', 'Nhập kho', 'Chủ quán', 'FR-17'],
  ['UC-08', 'Kiểm kê và ghi hủy', 'Chủ quán', 'FR-17'],
  ['UC-09', 'Xem gợi ý nhập hàng', 'Chủ quán', 'FR-19'],
  ['UC-10', 'Xem cảnh báo hao hụt', 'Chủ quán', 'FR-20'],
  ['UC-11', 'Xem vấn đề đang tăng và hành động đề xuất', 'Chủ quán', 'FR-23 đến 25'],
  ['UC-12', 'Soạn và duyệt nháp trả lời đánh giá', 'Chủ quán', 'FR-26, 27'],
  ['UC-13', 'Trích xuất đánh giá bằng LLM', 'Chủ quán, Nhà cung cấp LLM', 'FR-28'],
  ['UC-14', 'Xem độ co giãn giá và đề xuất khuyến mãi', 'Chủ quán', 'FR-30, 31'],
  ['UC-15', 'Xem ma trận thực đơn và combo', 'Chủ quán', 'FR-32, 33'],
  ['UC-16', 'Xem giờ mở cửa và khung giờ bỏ lỡ', 'Chủ quán', 'FR-34'],
  ['UC-17', 'Khai báo giờ mở cửa, ca làm, ngày nghỉ', 'Chủ quán', 'FR-35'],
  ['UC-18', 'Hỏi đáp có trích dẫn số liệu', 'Chủ quán', 'FR-37'],
  ['UC-19', 'Hỏi đáp bằng LLM', 'Chủ quán, Nhà cung cấp LLM', 'FR-38'],
  ['UC-20', 'Cập nhật giá vốn và độ dễ hỏng của món', 'Chủ quán', 'FR-21'],
  ['UC-21', 'Trừ kho tự động theo định mức', 'Hệ thống đơn hàng', 'FR-18, 39'],
  ['UC-22', 'Ghi nhận sự kiện tồn món', 'Dịch vụ nhà hàng', 'FR-40'],
  ['UC-23', 'Nạp dữ liệu mô phỏng', 'Quản trị viên, bộ mô phỏng', 'FR-41'],
  ['UC-24', 'Lấy thời tiết', 'Open-Meteo', 'FR-10'],
  ['UC-25', 'Trả lời đánh giá trên trang Đánh giá', 'Chủ quán', 'FR-27'],
  ['UC-26', 'Cấu hình khóa LLM và kết nối', 'Quản trị viên', 'FR-02, 28, 38'],
];

function ucDiagramSection(o) {
  o.push(H2('Sơ đồ use case'));
  o.push(P('Các use case được vẽ theo hai tầng: một sơ đồ tổng quát theo nhóm chức năng (' + fref('a-uc-tongquat') + ') và năm sơ đồ chi tiết theo nhóm. Đường liền nối tác nhân với use case, đường nét đứt có mũi tên thể hiện quan hệ include và extend.'));
  o.push(...F('a-uc-tongquat', 'Sơ đồ use case tổng quát của Advisor', 'a-uc-tongquat', 11.5));
  o.push(P('**Dự báo và gợi ý nhập hàng.** Trong ' + fref('a-uc-nhom1') + ', UC-03 bao hàm UC-24 vì mọi dự báo đều cần thời tiết; UC-09 bao hàm UC-03 vì nhu cầu nguyên liệu bằng dự báo món nhân định mức.'));
  o.push(...F('a-uc-nhom1', 'Sơ đồ use case: dự báo và gợi ý nhập hàng', 'a-uc-nhom1', 14));
  o.push(P('**Kho nguyên liệu.** Ở ' + fref('a-uc-nhom1b') + ', chủ quán ghi phiếu bằng tay còn hệ thống đơn hàng ghi tiêu hao qua UC-21. Chưa khai định mức thì không trừ kho được, chưa kiểm kê thì không phát hiện được hao hụt; hai quan hệ include thể hiện đúng hai điều kiện này.'));
  o.push(...F('a-uc-nhom1b', 'Sơ đồ use case: quản lý kho nguyên liệu', 'a-uc-nhom1b', 14));
  o.push(P('**Đánh giá và hành động.** ' + fref('a-uc-nhom2') + ' đi từ cảnh báo vấn đề (UC-11) đến nháp trả lời (UC-12). Trả lời đánh giá và quyết định việc đề xuất là bước tùy chọn sau khi xem phân tích, nên dùng quan hệ extend.'));
  o.push(...F('a-uc-nhom2', 'Sơ đồ use case: phân tích đánh giá và hành động', 'a-uc-nhom2', 13));
  o.push(P('**Giá, thực đơn và giờ mở cửa.** Ba phân tích ở ' + fref('a-uc-nhom3') + ' dùng chung giá vốn món (UC-20) và giờ mở cửa, ca làm (UC-17) do chủ quán khai; thiếu hai dữ liệu này thì kết quả kém tin cậy.'));
  o.push(...F('a-uc-nhom3', 'Sơ đồ use case: giá, thực đơn và giờ mở cửa', 'a-uc-nhom3', 14));
  o.push(P('**Bản tin, hỏi đáp và dữ liệu nền.** Trong ' + fref('a-uc-nhom4') + ', hỏi đáp bằng LLM (UC-19) chỉ mở rộng chứ không thay hỏi đáp theo quy tắc (UC-18): bộ quy tắc luôn chạy được, không cần khóa và cho kết quả lặp lại; LLM thêm khả năng hiểu câu hỏi tự do.'));
  o.push(...F('a-uc-nhom4', 'Sơ đồ use case: bản tin, hỏi đáp và dữ liệu nền', 'a-uc-nhom4', 14));
}

function ucSpecSection(o) {
  o.push(H2('Đặc tả use case'));
  o.push(H3('Các use case tiêu biểu'));
  o.push(P('Ba use case dưới đây đại diện cho ba kiểu xử lý của Advisor: tổng hợp bản tin (' + tref('a-uc-01') + '), dự báo (' + tref('a-uc-03') + ') và soạn thảo có người duyệt (' + tref('a-uc-12') + '). Hai kiểu còn lại là phát hiện bất thường và hỏi đáp bằng LLM được trình bày kỹ ở mục 9.2.3 và 10.4. Mọi use case của chủ quán có chung tiền điều kiện: đã đăng nhập, token còn hạn và tài khoản sở hữu một quán.'));
  o.push(...ucTable('a-uc-01', 'Đặc tả use case UC-01 Xem bản tin hằng ngày', 'Use case UC-01 Xem bản tin hằng ngày', [
    ['Mô tả', 'Chủ quán mở trang Cố vấn AI để xem việc nên làm trong ngày, kèm lý do và số liệu.'],
    ['Tác nhân', 'Chủ quán (chính); Nhà cung cấp LLM, Open-Meteo (phụ).'],
    ['Hậu điều kiện', 'Bản tin được nhớ tạm theo (quán, ngày) và ghi vào advisor_report; mỗi hành động có một dòng action_audit ở trạng thái PROPOSED.'],
    ['Luồng chính', '1. Giao diện yêu cầu bản tin và danh sách hành động PROPOSED.\n2. Dịch vụ AI xác thực JWT và tìm quán của người gọi.\n3. Nếu hôm nay đã có bản tin thì trả ngay.\n4. Nếu chưa, gọi lần lượt các bộ phân tích; mỗi bộ có thể sinh một việc.\n5. Xếp các việc theo độ ưu tiên, viết lời mở đầu, lưu lại.\n6. Giao diện hiển thị; mỗi việc có nút Đã làm và Bỏ qua.'],
    ['Luồng thay thế, ngoại lệ', 'A1. Token sai: 401; tài khoản không sở hữu quán: 403.\nA2. Quán chưa có dữ liệu bán: bản tin ghi chưa có việc nào cần chú ý.\nA3. Open-Meteo lỗi: dùng thời tiết mặc định.\nA4. LLM lỗi, không có khóa hoặc viết số không khớp: dùng câu dựng sẵn.'],
    ['Quy tắc nghiệp vụ liên quan', '• Độ ưu tiên: cảnh báo đánh giá 100 cộng z; hao hụt 95; đặt nguyên liệu 90; khuyến mãi 60 cộng lợi nhuận kỳ vọng chia 1.000; giờ mở cửa 55; thực đơn 40.\n• Mỗi loại việc có giới hạn số lượng để danh sách không quá dài.\n• Bản tin luôn kèm ghi chú về dữ liệu mô phỏng.'],
  ]));
  o.push(...ucTable('a-uc-03', 'Đặc tả use case UC-03 Xem dự báo và số phần nên chuẩn bị', 'Use case UC-03 Xem dự báo và số phần nên chuẩn bị', [
    ['Mô tả', 'Chủ quán xem số phần dự kiến bán của từng món trong 1 đến 7 ngày tới và số phần nên chuẩn bị.'],
    ['Tác nhân', 'Chủ quán (chính); Open-Meteo (phụ).'],
    ['Hậu điều kiện', 'Trả bảng dự báo theo (ngày, món); mô hình được giữ trong bộ nhớ đến hết ngày.'],
    ['Luồng chính', '1. Giao diện hoặc bản tin yêu cầu dự báo (mặc định 3 ngày).\n2. Nếu hôm nay chưa có mô hình: dựng bảng nhu cầu có bù phần bị che, lấy thời tiết, huấn luyện LightGBM.\n3. Dự báo phân vị 10, 50, 90 cho từng món và từng ngày.\n4. Tính số phần nên chuẩn bị bằng newsvendor, so lợi nhuận với cách làm hiện tại.'],
    ['Luồng thay thế, ngoại lệ', 'A1. Quán chưa có đơn nào: trả bảng rỗng.\nA2. Món khó hỏng (LOW): chỉ có khoảng dự báo, không đề xuất số phần.\nA3. Món chưa có giá vốn: dùng tạm 35% giá bán.'],
    ['Quy tắc nghiệp vụ liên quan', '• Số phần đề xuất là phân vị tại tỷ lệ tới hạn, làm tròn lên (mục 9.1.3).\n• Nhu cầu bù cho ngày hết hàng không quá 3 lần số đã bán.'],
  ]));
  o.push(...ucTable('a-uc-12', 'Đặc tả use case UC-12 Soạn và duyệt nháp trả lời đánh giá', 'Use case UC-12 Soạn và duyệt nháp trả lời đánh giá', [
    ['Mô tả', 'Advisor soạn nháp trả lời cho đánh giá thấp chưa được trả lời; chủ quán đọc, sửa và tự gửi.'],
    ['Tác nhân', 'Chủ quán.'],
    ['Tiền điều kiện', 'Có đánh giá có chữ, chưa phản hồi, từ 3 sao trở xuống trong 30 ngày.'],
    ['Hậu điều kiện', 'Phản hồi đã gửi được ghi với nguồn AI_ASSISTED; bản nháp không lưu vào cơ sở dữ liệu.'],
    ['Luồng chính', '1. Hệ thống đoán giọng văn từ các phản hồi cũ của quán.\n2. Lọc các đánh giá thỏa điều kiện, mới nhất trước.\n3. Ghép lời mở, lời xin lỗi, câu khắc phục theo mã vấn đề và lời kết.\n4. Kiểm bằng mã: không hứa hoàn tiền, đền bù, tặng, giảm giá; dưới 400 ký tự.\n5. Chủ quán đọc, sửa nếu cần rồi bấm Gửi phản hồi.'],
    ['Luồng thay thế, ngoại lệ', 'A1. Đánh giá không có mã vấn đề: dùng câu ghi nhận chung.\nA2. Quán chưa có phản hồi cũ: dùng giọng thân thiện.\nA3. Nháp không qua kiểm tra: hiện lý do để chủ quán quyết định.'],
    ['Quy tắc nghiệp vụ liên quan', '• Hệ thống không bao giờ tự gửi phản hồi.\n• Chỉ chủ quán sở hữu đánh giá mới gửi được.'],
  ]));
  o.push(H3('Tóm tắt các use case còn lại'));
  o.push(P(tref('a-uc-tomtat') + ' ghi yêu cầu liên quan, luồng chính và quy tắc cần nhớ của các use case còn lại. UC-23, UC-24 và UC-26 là việc vận hành (nạp dữ liệu, lấy thời tiết, cấu hình khóa) nên không đặc tả thêm.'));
  o.push(...table('a-uc-tomtat', 'Tóm tắt các use case còn lại của Advisor', ['Use case', 'Luồng chính', 'Quy tắc nghiệp vụ cần nhớ'], [
    ['UC-02 Quyết định việc được đề xuất', 'Chủ quán bấm Đã áp dụng hoặc Bỏ qua; hệ thống ghi trạng thái, thời điểm và người quyết định vào `action_audit`.', 'Việc đã quyết định không bị lần làm mới bản tin ghi đè. Mã việc của quán khác trả 404.'],
    ['UC-04 Xem độ chính xác dự báo', 'So dự báo với 14 ngày cuối và trả WAPE, pinball, độ phủ khoảng 80%.', 'Luôn so với mốc trung bình 7 ngày; kết quả ghi vào `model_metric`.'],
    ['UC-05 Khai báo nguyên liệu và nhà cung cấp', 'Nhập đơn vị, đơn giá, hạn dùng, cỡ gói, mức đặt tối thiểu, thời gian giao.', 'Nguyên liệu mới được tạo kèm dòng tồn bằng 0.'],
    ['UC-06 Khai báo định mức món', 'Chọn món, khai từng nguyên liệu với lượng cho một phần và phần trăm hao hụt rồi lưu cả danh sách.', 'Thay toàn bộ định mức trong một giao dịch. Món chưa khai vẫn bán được nhưng không trừ kho.'],
    ['UC-07 Nhập kho', 'Ghi số lượng nhận và đơn giá; tồn được cộng thêm.', 'Mọi thay đổi tồn đều có giao dịch, nên tồn luôn dựng lại được từ lịch sử.'],
    ['UC-08 Kiểm kê và ghi hủy', 'Kiểm kê đặt lại tồn bằng số đếm; ghi hủy trừ tồn.', 'Khoảng giữa hai lần kiểm kê là một kỳ để tính tỷ lệ hao hụt.'],
    ['UC-09 Xem gợi ý nhập hàng', 'Lấy dự báo món nhân định mức ra nhu cầu nguyên liệu, trừ tồn, làm tròn theo cỡ gói.', 'Khẩn khi số ngày còn đủ nhỏ hơn thời gian giao cộng 0,5 ngày; cảnh báo tồn dư với nguyên liệu hạn dùng không quá 5 ngày.'],
    ['UC-10 Xem cảnh báo hao hụt', 'So tỷ lệ hao hụt giữa hai lần kiểm kê với mức nền của chính nguyên liệu, cộng dồn độ lệch bằng CUSUM; vượt ngưỡng thì sinh một việc trong bản tin.', 'Cần ít nhất 8 lần kiểm kê (7 kỳ) và định mức đúng; chỉ báo khi hao hụt tăng.'],
    ['UC-11 Xem vấn đề đang tăng', 'So tỉ lệ nhắc mỗi mã vấn đề trong 14 ngày gần nhất với 56 ngày trước, kèm nguyên nhân và gợi ý.', 'Cảnh báo khi có ít nhất 4 lượt và z từ 2,5; vấn đề kinh niên không bị coi là đang tăng.'],
    ['UC-13 Trích xuất đánh giá bằng LLM', 'Gửi tối đa 50 đánh giá, nhận khía cạnh, mã vấn đề và trích dẫn.', 'Mỗi vấn đề phải có trích dẫn nguyên văn, kiểm bằng mã; lỗi thì quay về từ điển.'],
    ['UC-14 Xem độ co giãn giá và khuyến mãi', 'Ước lượng độ co giãn từng món rồi thử các mức giảm 5 đến 25%.', 'Chỉ đề xuất khi trường hợp xấu nhất vẫn không giảm lợi nhuận và biên lãi còn từ 15%.'],
    ['UC-15 Xem ma trận thực đơn và combo', 'Xếp món theo mức phổ biến và lãi gộp thành bốn loại; tìm cặp món hay gọi cùng nhau.', 'Combo cần độ nâng (lift) từ 1,2; đây là gợi ý thống kê, không phải quan hệ nhân quả.'],
    ['UC-16 Xem giờ mở cửa và khung giờ bỏ lỡ', 'Nhân lượt xem lúc đóng cửa với tỉ lệ chuyển đổi; so lãi gộp mỗi giờ với chi phí ca.', 'Là ước lượng, nên bản tin khuyên thử hai tuần rồi đo lại thay vì đổi hẳn.'],
    ['UC-17 Khai báo giờ mở cửa, ca làm, ngày nghỉ', 'Soạn cả bảng rồi lưu một lần.', 'Giờ đóng nhỏ hơn giờ mở nghĩa là ca qua nửa đêm.'],
    ['UC-18 Hỏi đáp có trích dẫn số liệu', 'Nhận diện ý định theo từ khóa, gọi bộ phân tích tương ứng, trả lời kèm nguồn.', 'Không sinh SQL tự do; cùng câu hỏi cho cùng đáp án.'],
    ['UC-19 Hỏi đáp bằng LLM', 'Bộ điều phối chọn chuyên gia, chuyên gia gọi công cụ chỉ đọc, người viết gộp câu trả lời, phản biện đối chiếu mọi con số.', 'Cần khóa API; LLM lỗi thì trả lời bằng bộ quy tắc của UC-18. Không có công cụ ghi dữ liệu.'],
    ['UC-20 Cập nhật giá vốn và độ dễ hỏng', 'Sửa trực tiếp trên bảng giá vốn món.', 'Món chưa có giá vốn dùng tạm 35% giá bán.'],
    ['UC-21 Trừ kho tự động theo định mức', 'Nhận sự kiện đơn đã giao, quy đổi món thành nguyên liệu và trừ tồn.', 'Chỉ trạng thái DELIVERED mới trừ; kiểm mã đơn để không trừ hai lần.'],
    ['UC-22 Ghi nhận sự kiện tồn món', 'Phát sự kiện khi số phần còn bán thay đổi.', 'Dùng để biết giờ hết món và bù phần nhu cầu bị che.'],
    ['UC-25 Trả lời đánh giá', 'Chủ quán sửa nháp nếu cần rồi bấm gửi.', 'Hệ thống không bao giờ tự gửi; phản hồi từ nháp được đánh dấu AI_ASSISTED.'],
    ['Tổng hợp nhanh đánh giá bằng LLM', 'Đọc tối đa 50 đánh giá gần nhất, trả tóm tắt, điểm mạnh, điểm cần cải thiện và gợi ý theo lược đồ JSON.', 'Lưu tạm 300 giây, có hạn mức theo quán và thời hạn 25 giây.'],
  ].map(r => { const u = UCS.find(x => r[0].startsWith(x[0] + ' ')); return u ? [r[0] + ' (' + u[3] + ')', r[1], r[2]] : r; }), [3.1, 4.8, 4.8], { size: 21 }));
}

function activitySection(o) {
  o.push(H2('Sơ đồ hoạt động'));
  o.push(P('Hai sơ đồ dưới đây mô tả hai luồng phát hiện bất thường của Advisor. Luồng dự báo và đề xuất số phần được vẽ cùng phương pháp ở mục 9.1.'));
  o.push(H3('Phát hiện hao hụt nguyên liệu'));
  o.push(P('Mỗi nguyên liệu có mức hao hụt bình thường khác nhau, nên luồng ở ' + fref('a-act-haohut') + ' so mỗi kỳ với trung vị các kỳ trước của chính nguyên liệu đó rồi cộng dồn độ lệch (CUSUM). Cộng dồn giúp phát hiện sớm một thay đổi nhỏ nhưng kéo dài; điều kiện cao hơn nền ít nhất 3 điểm phần trăm chặn những báo động quá nhỏ để đáng xử lý.'));
  o.push(...F('a-act-haohut', 'Sơ đồ hoạt động: phát hiện hao hụt nguyên liệu', 'a-act-haohut', 10.5));
  o.push(H3('Phát hiện vấn đề đang tăng từ đánh giá'));
  o.push(P('Mỗi mã vấn đề ở ' + fref('a-act-vandedangtang') + ' phải qua hai cổng: đủ số lượt (ít nhất 4) để không cảnh báo từ vài đánh giá ngẫu nhiên, và đủ ý nghĩa thống kê (z từ 2,5) để không báo khi tỉ lệ cao nhưng không khác trước. Hàm chỉ nhìn dữ liệu đến ngày xét nên cũng dùng được để đo độ trễ phát hiện trên dữ liệu quá khứ.'));
  o.push(...F('a-act-vandedangtang', 'Sơ đồ hoạt động: phát hiện vấn đề đang tăng từ đánh giá', 'a-act-vandedangtang', 11));
}

function sequenceSection(o) {
  o.push(H2('Sơ đồ tuần tự'));
  o.push(P('Hai luồng được vẽ là dựng bản tin và trừ kho khi đơn được giao; luồng hỏi đáp bằng LLM nằm ở mục 10.4. Mọi yêu cầu từ giao diện đều qua API Gateway và được kiểm JWT rồi gắn với quán của người gọi trước khi vào các bước trong hình. Mũi tên liền là lời gọi, nét đứt là phản hồi, đầu mở là thông điệp bất đồng bộ qua Kafka.'));
  o.push(H3('Dựng bản tin hằng ngày'));
  o.push(P(fref('a-seq-bantin2') + ' vẽ phần dựng bản tin. Việc lưu `advisor_report` và `action_audit` chỉ xảy ra khi dựng mới; các lần mở sau trong ngày lấy từ bộ nhớ tạm nên không ghi thêm.'));
  o.push(...F('a-seq-bantin2', 'Sơ đồ tuần tự: dựng bản tin hằng ngày', 'a-seq-bantin2'));
  o.push(H3('Trừ kho khi đơn được giao'));
  o.push(P('Luồng này chạy ngầm qua Kafka, không ai phải chờ kết quả. Sự kiện được phát theo mẫu outbox đã nêu ở mục 4.3.2 nên không có chuyện đơn đã giao mà mất sự kiện. Ở ' + fref('a-seq-trukho2') + ', trừ kho lỗi thì được thử lại bốn lần rồi chuyển sang hàng đợi thư chết; thử lại không trừ hai lần vì đã kiểm theo mã đơn.'));
  o.push(...F('a-seq-trukho2', 'Sơ đồ tuần tự: trừ kho theo định mức khi nhận sự kiện', 'a-seq-trukho2'));
}

function stateSection(o) {
  o.push(H2('Sơ đồ trạng thái'));
  o.push(P('Hai đối tượng có vòng đời đáng chú ý là hành động đề xuất và tình trạng hao hụt của một nguyên liệu. Hành động đề xuất (' + fref('a-st-hanhdong') + ') bắt đầu ở PROPOSED; chỉ ở trạng thái này việc làm mới bản tin mới được cập nhật nội dung. Khi chủ quán đã quyết định, nội dung được giữ nguyên làm bằng chứng cho điều họ đã thấy.'));
  o.push(...F('a-st-hanhdong', 'Sơ đồ trạng thái: hành động đề xuất', 'a-st-hanhdong', 12));
  o.push(P('Tình trạng hao hụt (' + fref('a-st-haohut') + ') được suy ra từ chuỗi kỳ kiểm kê, không lưu thành cột. Chưa đủ 6 kỳ thì chưa kiểm định vì chưa có mức nền; sau khi chủ quán khắc phục và các kỳ kiểm kê trở lại bình thường thì cảnh báo tự tắt.'));
  o.push(...F('a-st-haohut', 'Sơ đồ trạng thái: tình trạng hao hụt của nguyên liệu', 'a-st-haohut', 7.8));
}

function ch10a() {
  const o = [];
  frSection(o); nfrSection(o); actorSection(o); ucDiagramSection(o); ucSpecSection(o); stateSection(o); activitySection(o); sequenceSection(o);
  return o.flat();
}
module.exports = { ch10a };
