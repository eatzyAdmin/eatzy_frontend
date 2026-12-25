// Chương 8 (phần a): phân tích và thiết kế hệ thống Advisor - yêu cầu, tác nhân, use case, hoạt động, tuần tự, trạng thái.
// Mọi tên hàm, đường dẫn, bảng, ngưỡng đều lấy từ mã nguồn eatzy_microservices và eatzy_frontend ở thời điểm viết.
const ox = require('../ox');
const { P, H2, H3, H4, bullets, table, ucTable, figure, tref, fref } = ox;
const FIG = require('path').join(__dirname, '..', 'figs') + '/';
const F = (key, cap, name, w) => figure(key, cap, FIG + name + '.png', { width: w || 16.2, maxH: 21 });

const DA = 'Đã làm', MP = 'Một phần', CH = 'Chưa';
// Mỗi dòng: [mã, yêu cầu, ưu tiên, trạng thái, căn cứ trong mã]
const FR = {
  bantin: [
    ['FR-01', 'Tạo bản tin hằng ngày cho một quán: câu tiêu đề, danh sách việc nên làm xếp theo mức ưu tiên, bảng chuẩn bị hôm nay, nguyên liệu cần đặt, tóm tắt đánh giá, đề xuất giá, ma trận thực đơn, khung giờ bỏ lỡ.', 'Cao', DA, 'briefing.build; GET /advisor/briefing'],
    ['FR-02', 'Diễn đạt phần mở đầu bản tin bằng LLM khi có khóa API; mọi con số trong lời đó phải khớp dữ kiện, nếu không khớp, không có khóa hoặc gọi lỗi thì dùng câu dựng sẵn.', 'Thấp', DA, 'briefing.narrate, critic.verify'],
    ['FR-03', 'Lưu mỗi bản tin và từng hành động đề xuất để truy vết về sau; hành động chưa được quyết định thì cập nhật theo số liệu mới, đã quyết định thì giữ nguyên.', 'Cao', DA, 'briefing.persist; advisor_report, action_audit'],
    ['FR-04', 'Chủ quán quyết định từng việc: chấp nhận, từ chối hoặc đã áp dụng; hệ thống ghi thời điểm, người quyết định và ghi chú.', 'Cao', DA, 'POST /advisor/actions/{id}/decision'],
    ['FR-05', 'Xem lại danh sách hành động của quán, lọc theo trạng thái, mới nhất trước, tối đa 100 dòng.', 'Trung bình', DA, 'GET /advisor/actions'],
    ['FR-06', 'Làm mới bản tin theo yêu cầu thay vì dùng bản đã lưu tạm trong ngày.', 'Trung bình', DA, 'GET /advisor/briefing?refresh=true'],
    ['FR-07', 'Tự sinh bản tin mỗi sáng theo lịch và gửi thông báo cho chủ quán.', 'Cao', CH, 'Chưa có bộ lập lịch; bản tin chỉ sinh khi có người mở trang'],
    ['FR-08', 'Đo tác động của hành động sau khi chủ quán áp dụng (so doanh thu, so điểm sao trước và sau).', 'Thấp', CH, 'Chưa có mã; mới lưu trạng thái quyết định'],
  ],
  dubao: [
    ['FR-09', 'Dự báo số phần bán theo từng món cho 1 đến 7 ngày tới, kèm ba phân vị 10, 50, 90 (khoảng dao động 80%).', 'Cao', DA, 'forecast.predict; GET /advisor/forecast'],
    ['FR-10', 'Dùng làm đặc trưng: thứ trong tuần, ngày trong tháng, ngày lễ, ngày mua sắm, mùng một và rằm, mùa thi, đầu tháng, mưa, nhiệt độ, tỉ lệ giá, khuyến mãi, trung bình trượt 7 ngày, cùng thứ 4 tuần, độ lớn trận bóng.', 'Cao', DA, 'forecast.FEATS; calendar.features'],
    ['FR-11', 'Bù phần nhu cầu bị che ở các ngày món hết hàng, dựa trên giờ hết và đường cong theo giờ của quán.', 'Cao', DA, 'data.demand_table'],
    ['FR-12', 'Đề xuất số phần nên chuẩn bị theo mô hình người bán báo, kèm lợi nhuận kỳ vọng tăng thêm so với cách làm hiện tại; món có độ dễ hỏng LOW không đề xuất số phần.', 'Cao', DA, 'forecast.newsvendor, expected_profit'],
    ['FR-13', 'Đo độ chính xác dự báo trên 14 ngày cuối: WAPE, pinball, độ phủ khoảng 80%, so với trung bình 7 ngày; ghi kết quả vào bảng model_metric.', 'Trung bình', DA, 'forecast.evaluate; GET /advisor/forecast/evaluation'],
    ['FR-14', 'Dự báo nhiều ngày theo kiểu đệ quy (đặc trưng trượt cập nhật từng ngày) và huấn luyện lại theo lịch.', 'Thấp', CH, 'Dự báo nhiều ngày dùng đặc trưng trượt tại hôm nay; mô hình huấn luyện lại ở lần gọi đầu tiên mỗi ngày'],
  ],
  kho: [
    ['FR-15', 'Khai báo nhà cung cấp (thời gian giao, giờ chốt đơn) và nguyên liệu (đơn vị, đơn giá, hạn dùng, quy cách đóng gói, mức đặt tối thiểu, số ngày dự phòng).', 'Cao', DA, 'OpsController: /inventory/suppliers, /inventory/ingredients'],
    ['FR-16', 'Khai báo định mức nguyên liệu cho từng món: định lượng một phần và tỷ lệ hao hụt chế biến.', 'Cao', DA, 'PUT /inventory/bom/{dishId}; OpsService.replaceBom'],
    ['FR-17', 'Ghi nhập kho, kiểm kê, hủy; tồn kho được cập nhật ngay sau mỗi phiếu.', 'Cao', DA, 'POST /inventory/receipts, stocktakes, waste; OpsService.record'],
    ['FR-18', 'Tự trừ kho theo định mức khi đơn chuyển sang DELIVERED; xử lý lặp lại không trừ hai lần.', 'Cao', DA, 'OrderStatusStockListener; OpsService.consumeForOrder'],
    ['FR-19', 'Gợi ý nhập hàng: nhu cầu nguyên liệu từ dự báo nhân định mức, số ngày còn đủ, số lượng nên đặt theo quy cách, chi phí ước tính, cờ khẩn và cờ tồn dư.', 'Cao', DA, 'inventory.purchasing; GET /advisor/inventory/plan'],
    ['FR-20', 'Phát hiện hao hụt bất thường của nguyên liệu bằng kiểm định CUSUM trên tỷ lệ hao hụt từng kỳ kiểm kê.', 'Cao', DA, 'inventory.cusum, variance; GET /advisor/inventory/variance'],
    ['FR-21', 'Cập nhật giá vốn, độ dễ hỏng, tỷ lệ thu hồi, cỡ mẻ, số phần tối đa mỗi ngày, thời gian chế biến và loại món.', 'Trung bình', DA, 'PUT /restaurants/my/dish-ops/{dishId}'],
    ['FR-22', 'Đặt hàng trực tiếp tới nhà cung cấp từ gợi ý nhập hàng.', 'Thấp', CH, 'Chỉ gợi ý; chủ quán tự đặt'],
  ],
  danhgia: [
    ['FR-23', 'Trích mã vấn đề (13 mã) và khía cạnh khen từ văn bản đánh giá tiếng Việt, chịu được không dấu, teencode, câu phủ định và tên món trùng từ chê.', 'Cao', DA, 'reviews.analyze_text'],
    ['FR-24', 'Phát hiện vấn đề đang tăng: so tỉ lệ nhắc trong 14 ngày gần nhất với 56 ngày trước đó; cảnh báo khi có ít nhất 4 lượt và z từ 2,5 trở lên; ghi ngày bắt đầu.', 'Cao', DA, 'reviews.alerts; GET /advisor/reviews/summary'],
    ['FR-25', 'Gắn cho mỗi cảnh báo nguyên nhân thường gặp, hành động đề xuất và câu hỏi kiểm tra từ sổ tay theo mã vấn đề.', 'Cao', DA, 'playbook.ISSUES'],
    ['FR-26', 'Soạn nháp trả lời cho đánh giá có chữ, chưa trả lời, từ 3 sao trở xuống, theo giọng văn quán đang dùng; kiểm tra bằng mã rằng nháp không hứa hoàn tiền, đền bù, tặng, giảm giá.', 'Trung bình', DA, 'reviews.draft_replies; GET /advisor/reviews/drafts'],
    ['FR-27', 'Gửi phản hồi ngay từ giao diện Advisor và ghi nguồn phản hồi là AI_ASSISTED.', 'Trung bình', DA, 'Nút “Gửi phản hồi” trên từng nháp; PUT /reviews với replySource = AI_ASSISTED'],
    ['FR-28', 'Trích xuất khía cạnh, vấn đề, cảm xúc bằng LLM, mỗi vấn đề phải kèm trích dẫn nguyên văn kiểm tra bằng mã.', 'Trung bình', MP, 'POST /advisor/reviews/extract-llm; dùng qua API; cảnh báo vẫn dùng từ điển'],
    ['FR-29', 'Phân tích xu hướng loại món toàn khu (RISING, STABLE, DECLINING) từ tỷ trọng theo tuần.', 'Thấp', MP, 'Đã trả về qua GET /menu (trường area_trends, chỉ nhãn RISING hoặc DECLINING và loại món có từ ba quán bán); giao diện và bản tin chưa hiện'],
  ],
  gia: [
    ['FR-30', 'Ước lượng độ co giãn của cầu theo giá cho từng món (riêng theo món khi đủ biến động giá, nếu không thì theo nhóm loại món), kèm khoảng tin cậy 90% và cờ đủ tin cậy.', 'Cao', DA, 'pricing.elasticities; GET /advisor/pricing/elasticity'],
    ['FR-31', 'Đề xuất khuyến mãi 5 đến 25% cho món, chỉ khi cận xấu nhất trong khoảng tin cậy vẫn không làm lợi nhuận giảm và biên lãi sau giảm còn từ 15%.', 'Cao', DA, 'pricing.promo_ideas; GET /advisor/pricing/ideas'],
    ['FR-32', 'Phân loại món theo ma trận thực đơn bốn loại Star, Plowhorse, Puzzle, Dog trên 28 ngày, kèm lời khuyên cho từng loại.', 'Cao', DA, 'menu.matrix'],
    ['FR-33', 'Gợi ý combo bằng luật kết hợp (support, confidence, lift từ 1,2 trở lên) trên 56 ngày.', 'Trung bình', DA, 'menu.combos; GET /advisor/menu'],
    ['FR-34', 'Phân tích giờ mở cửa: nhu cầu bỏ lỡ khi đóng cửa (lượt xem nhân tỉ lệ chuyển đổi) và giờ mở nhưng lãi gộp không bù chi phí ca.', 'Trung bình', DA, 'hours.analyze; GET /advisor/hours'],
    ['FR-35', 'Quản lý giờ mở cửa theo ngày trong tuần (hỗ trợ ca qua đêm), ngày nghỉ và ca nhân viên.', 'Trung bình', DA, 'OpsController: /opening-hours, /closures, /shifts'],
    ['FR-36', 'Tự áp khuyến mãi hoặc tự đổi giờ mở cửa khi chủ quán chấp nhận đề xuất.', 'Thấp', CH, 'Chủ quán tự thực hiện; hệ thống chỉ ghi quyết định'],
  ],
  hoidap: [
    ['FR-37', 'Hỏi đáp tiếng Việt về tồn kho, đánh giá, dự báo, giá, thực đơn, giờ, doanh thu: định tuyến theo ý định, trả lời từ số liệu tính được kèm danh sách nguồn, không sinh SQL tự do.', 'Cao', DA, 'chat.answer; POST /advisor/chat'],
    ['FR-38', 'Hỏi đáp bằng LLM ở hai chế độ (một tác tử, đa tác tử), công cụ chỉ đọc, phản biện bằng mã đối chiếu mọi con số, hạn mức gọi và dự phòng về bộ quy tắc.', 'Trung bình', DA, 'routes_llm.chat_llm, llm/agents.py; giao diện: Hỏi cố vấn, chế độ “Hỏi AI” và “Phân tích sâu”'],
  ],
  nen: [
    ['FR-39', 'Nhận sự kiện trạng thái đơn hàng (kèm danh sách món, mốc thời gian) từ order-service qua Kafka.', 'Cao', DA, 'OrderEventProducer (outbox); order_status_events_topic'],
    ['FR-40', 'Ghi sự kiện đổi tồn món (số còn, mức đổi, lý do) để Advisor biết thời điểm hết hàng.', 'Trung bình', MP, 'RestaurantEventProducer.publishDishStock phát lên dish_stock_events_topic; chưa có bộ tiêu thụ, bảng dish_stock_event do bộ mô phỏng ghi'],
    ['FR-41', 'Nạp dữ liệu mô phỏng có đáp án ẩn và gắn ghi chú minh bạch vào bản tin (dữ liệu mô phỏng, thời tiết thật, từ điển chưa đo trên văn bản thật).', 'Cao', DA, 'tools/eatzy-sim; briefing data_notes'],
    ['FR-42', 'Lịch ngày lễ, mùng một và rằm, mùa thi, ngày mua sắm và lịch bóng đá cấu hình được thay vì viết cứng.', 'Thấp', MP, 'calendar.py viết cứng cho năm 2026; lịch bóng đá đọc từ bảng event'],
  ],
};
const grpName = { bantin: 'Bản tin và hành động đề xuất', dubao: 'Dự báo và số phần nên chuẩn bị', kho: 'Nguyên liệu, kho và nhập hàng', danhgia: 'Phân tích đánh giá của khách', gia: 'Giá, khuyến mãi, thực đơn và giờ mở cửa', hoidap: 'Hỏi đáp và LLM', nen: 'Dữ liệu nền và tích hợp' };
const count = (rows, s) => rows.filter(r => r[3] === s).length;

function frSection(o) {
  const keys = Object.keys(FR), tot = keys.reduce((a, k) => a + FR[k].length, 0);
  const all = keys.flatMap(k => FR[k]);
  o.push(H2('Yêu cầu chức năng'));
  o.push(P('Mục này liệt kê các yêu cầu chức năng của Advisor đã được rút ra từ bài toán ở Chương 1, từ kế hoạch thiết kế (thư mục `docs/ai-advisor`) và từ chính mã nguồn đang chạy. Nhóm không chỉ chép lại kế hoạch: mỗi yêu cầu đều được đối chiếu với mã để gán trạng thái **Đã làm** (có mã chạy được và có đường vào từ giao diện hoặc API), **Một phần** (có mã nhưng thiếu một khâu để dùng được từ đầu đến cuối) hoặc **Chưa** (chưa có mã). Cột cuối chỉ nơi trong mã nguồn làm căn cứ để người đọc kiểm chứng.'));
  o.push(P('Tổng cộng có ' + tot + ' yêu cầu chức năng chia làm bảy nhóm. Mã yêu cầu có dạng FR-xx, đánh số liên tục qua các nhóm để các phần sau (use case, sơ đồ, truy vết) tham chiếu ngắn gọn. Mức ưu tiên phản ánh mức cần thiết để Advisor đạt mục tiêu của đề tài: Cao là cần để trả lời câu hỏi nghiên cứu, Trung bình là làm cho giải pháp dùng được, Thấp là mở rộng. Thống kê trạng thái được cho ở ' + tref('a-fr-tonghop') + '.'));
  o.push(...table('a-fr-tonghop', 'Thống kê yêu cầu chức năng theo nhóm và trạng thái', ['Nhóm', 'Số yêu cầu', DA, MP, CH],
    keys.map(k => [grpName[k], String(FR[k].length), String(count(FR[k], DA)), String(count(FR[k], MP)), String(count(FR[k], CH))]).concat([['Tổng', String(tot), String(count(all, DA)), String(count(all, MP)), String(count(all, CH))]]), [5, 1.4, 1.2, 1.2, 1.2], { center: [1, 2, 3, 4] }));
  o.push(P('Số liệu ở ' + tref('a-fr-tonghop') + ' cho thấy phần lớn yêu cầu Cao đã có mã chạy được. Những yêu cầu chưa làm tập trung vào hai việc: tự động hóa theo lịch (FR-07, FR-14) và đóng vòng phản hồi (FR-08, FR-22, FR-36). Nhóm cố ý để chủ quán là người quyết định và hành động, vì dữ liệu của đề tài là mô phỏng nên chưa đủ cơ sở để cho hệ thống tự thực hiện thay chủ quán. Các yêu cầu Một phần được giải thích ngay trong cột căn cứ và được tổng hợp lại ở mục cuối chương.'));
  const intro = {
    bantin: 'Nhóm này gom các yêu cầu về bản tin hằng ngày và vòng đời của việc được đề xuất. Bản tin là điểm vào chính của chủ quán: hầu hết các bộ phân tích khác đóng góp một mục vào đó, riêng hỏi đáp đi bằng đường riêng.',
    dubao: 'Nhóm dự báo là phần lõi định lượng của đề tài; các yêu cầu ở đây chi phối phần lớn thiết kế dữ liệu (nhu cầu bị che, đặc trưng thời tiết và lịch).',
    kho: 'Nhóm nguyên liệu gồm hai nửa: nửa nghiệp vụ nằm ở dịch vụ nhà hàng (Java, ghi kho và định mức) và nửa phân tích nằm ở dịch vụ AI (Python, gợi ý nhập và phát hiện hao hụt). Hai nửa chỉ giao tiếp qua cơ sở dữ liệu và sự kiện Kafka.',
    danhgia: 'Nhóm đánh giá biến văn bản tự do của khách thành mã vấn đề đếm được, rồi từ số đếm suy ra cảnh báo và hành động. Bộ trích xuất mặc định là từ điển; bản LLM chạy khi được gọi, có kiểm chứng bằng trích dẫn.',
    gia: 'Nhóm này gồm các phân tích chiến lược cho chủ quán: giá, thực đơn, giờ mở cửa. Chúng có chu kỳ dài hơn bản tin hằng ngày nhưng cùng được hiển thị trong bản tin để chủ quán thấy ở một chỗ.',
    hoidap: 'Hỏi đáp cho phép chủ quán đặt câu hỏi tự nhiên thay vì lần từng màn hình. Có hai đường: bộ quy tắc xác định (luôn sẵn có) và bộ LLM (cần khóa API).',
    nen: 'Nhóm cuối gồm các yêu cầu về dữ liệu đầu vào mà Advisor phụ thuộc vào. Đây là chỗ các dịch vụ Java và dịch vụ AI gặp nhau.',
  };
  keys.forEach((k, i) => {
    o.push(H3(grpName[k]));
    o.push(P(intro[k] + ' Các yêu cầu của nhóm được liệt kê ở ' + tref('a-fr-' + k) + '.'));
    o.push(...table('a-fr-' + k, 'Yêu cầu chức năng: ' + grpName[k].toLowerCase(), ['Mã', 'Yêu cầu', 'Ưu tiên', 'Trạng thái', 'Căn cứ trong mã'], FR[k], [1.1, 5.2, 1.3, 1.4, 3.2], { size: 20, center: [0, 2, 3] }));
  });
}

function nfrSection(o) {
  o.push(H2('Yêu cầu phi chức năng'));
  o.push(P('Bên cạnh chức năng, Advisor phải thỏa một số ràng buộc chất lượng. Vì hệ thống đưa ra khuyến nghị có ảnh hưởng đến tiền của chủ quán, nhóm đặt nặng ba nhóm yêu cầu: cách ly dữ liệu giữa các quán, giải thích được từng khuyến nghị, và minh bạch về nguồn gốc dữ liệu. ' + tref('a-nfr') + ' liệt kê các yêu cầu cùng cách hệ thống đáp ứng và mức độ đã kiểm chứng. Cột cuối nói thẳng điều nào đã đo, điều nào chưa.'));
  o.push(...table('a-nfr', 'Yêu cầu phi chức năng của Advisor', ['Mã', 'Yêu cầu', 'Cách đáp ứng trong hệ thống', 'Mức kiểm chứng'], [
    ['NFR-01', 'Cách ly dữ liệu theo quán', 'Quán luôn lấy từ token: `auth.current_restaurant` tra bảng restaurants theo owner_id của người dùng trong JWT; không có tham số restaurantId nào do máy khách gửi. Ở dịch vụ nhà hàng, `OpsController.rid()` lấy quán từ `SecurityUtils.getCurrentUserId()`; nguyên liệu, món không thuộc quán thì bị từ chối. Truy vấn trích xuất LLM luôn kèm điều kiện restaurant_id.', 'Có kiểm thử đơn vị (test_quan_lay_theo_chu_so_huu_trong_token, test_khong_so_huu_quan)'],
    ['NFR-02', 'Xác thực', 'JWT ký RS256, kiểm tra bằng khóa công khai tải từ JWKS của auth-service (có nhớ tạm); thiếu hoặc sai token trả 401, tài khoản không sở hữu quán trả 403.', 'Có kiểm thử (test_thieu_token)'],
    ['NFR-03', 'Hiệu năng', 'Bản tin được nhớ tạm trong bộ nhớ tiến trình theo khóa (quán, ngày); mô hình dự báo huấn luyện một lần cho mỗi (quán, ngày) rồi dùng lại; thời tiết lịch sử lưu tệp. Lần gọi đầu mỗi ngày chậm hơn vì phải huấn luyện.', 'Chưa đo độ trễ dưới tải; chưa đặt chỉ tiêu cụ thể'],
    ['NFR-04', 'Tin cậy, chịu lỗi', 'Open-Meteo lỗi thì dùng mưa 0 mm, 32 độ C; LLM lỗi thì dùng câu tiêu đề mẫu hoặc bộ quy tắc hỏi đáp; ngoại lệ trong bộ nghe Kafka chỉ ghi log để không ảnh hưởng luồng đơn hàng; đơn hàng phát sự kiện qua bảng outbox cùng giao dịch.', 'Có mã xử lý; một phần có kiểm thử (test_llm.py)'],
    ['NFR-05', 'Tính lặp lại an toàn (idempotent)', 'Trừ kho theo đơn kiểm tra đã có giao dịch CONSUMPTION cho sourceOrderId; bản tin cùng ngày cập nhật hành động chưa quyết định thay vì chèn trùng.', 'Có mã; chưa có kiểm thử tự động cho Kafka lặp'],
    ['NFR-06', 'Giải thích được', 'Mỗi việc đề xuất mang theo bằng chứng (evidence): z và ngày bắt đầu của cảnh báo đánh giá, chuỗi kỳ kiểm kê của hao hụt, khoảng tin cậy của độ co giãn, giả định của phân tích giờ.', 'Đã kiểm tra bằng đọc mã và giao diện'],
    ['NFR-07', 'Minh bạch dữ liệu mô phỏng', 'Bản tin luôn trả data_notes: dữ liệu mô phỏng có thời tiết thật; văn bản đánh giá sinh bằng mẫu; bộ trích xuất từ điển chưa đo trên văn bản người thật; dự báo nhiều ngày không đệ quy.', 'Có trong mọi bản tin'],
    ['NFR-08', 'An toàn khi dùng LLM', 'Không có text-to-SQL; công cụ chỉ đọc và quán do máy chủ gán; văn bản khách đặt trong thẻ dữ liệu không tin cậy; hạn mức 24 lần gọi và 80.000 token mỗi lượt; độ dài câu hỏi tối đa 1.000 ký tự; mọi con số trong câu trả lời bị đối chiếu bằng mã.', 'Có kiểm thử (test_llm.py)'],
    ['NFR-09', 'Quyền riêng tư dữ liệu gửi ra ngoài', 'Chỉ văn bản đánh giá cần phân tích và các tiêu đề việc đề xuất được gửi cho nhà cung cấp LLM; không gửi thông tin định danh khách hàng.', 'Đã kiểm tra bằng đọc mã'],
    ['NFR-10', 'Khả năng triển khai', 'Bảng riêng của Advisor trong eatzy_ai_db được tự tạo khi dịch vụ khởi động (`ensure_ai_schema`); cấu hình qua biến môi trường (ADVISOR_DB_URL, AUTH_JWKS_URI, GOOGLE_API_KEY, ADVISOR_TODAY).', 'Đã chạy cục bộ'],
    ['NFR-11', 'Khả năng mở rộng ngang', 'Hạn chế đã biết: bộ nhớ tạm bản tin và mô hình nằm trong từng tiến trình nên nhiều bản sao dịch vụ AI không dùng chung và mỗi bản sao tự huấn luyện.', 'Chưa xử lý, ghi nhận là giới hạn'],
    ['NFR-12', 'Ngôn ngữ và múi giờ', 'Toàn bộ nội dung hiển thị bằng tiếng Việt; ngày địa phương tính bằng UTC cộng 7 giờ; số định dạng kiểu Việt Nam.', 'Đã kiểm tra bằng đọc mã'],
  ], [1.0, 2.1, 6.2, 2.7], { size: 20, center: [0] }));
  o.push(P('Hai yêu cầu đáng bình luận thêm. Thứ nhất là NFR-01: lý do nhóm không nhận restaurantId từ máy khách là vì một chủ quán có thể sửa yêu cầu gửi đi và đọc dữ liệu của quán khác; lấy quán từ token loại bỏ cả một lớp lỗi phân quyền ngay từ thiết kế thay vì phải kiểm tra từng endpoint. Thứ hai là NFR-03 và NFR-11: hai yêu cầu này cho thấy lựa chọn bộ nhớ tạm trong tiến trình là một đánh đổi có chủ ý. Với quy mô đồ án (vài quán mô phỏng) nó đơn giản và đủ nhanh, nhưng nếu triển khai thật cần chuyển sang kho nhớ dùng chung (ví dụ Redis, vốn đã có trong hệ thống cho phần hạn mức của các route AI cũ) và đặt lịch huấn luyện.'));
}

function actorSection(o) {
  o.push(H2('Tác nhân và phạm vi hệ thống'));
  o.push(P('Tác nhân là đối tượng bên ngoài ranh giới Advisor tương tác với hệ thống. Nhóm xác định tác nhân dựa trên ai gọi API, ai phát sự kiện và ai cung cấp dữ liệu hoặc năng lực tính toán, chứ không chỉ dựa trên các vai trò trong tài liệu kế hoạch. ' + tref('a-actor') + ' liệt kê các tác nhân và nói rõ trường hợp có vai trò trong kế hoạch nhưng chưa có trong mã.'));
  o.push(...table('a-actor', 'Các tác nhân của hệ thống Advisor', ['Tác nhân', 'Loại', 'Vai trò đối với Advisor', 'Ghi chú theo mã nguồn'], [
    ['Chủ quán', 'Người dùng chính', 'Xem bản tin, dự báo, gợi ý nhập hàng, cảnh báo; khai báo nguyên liệu, định mức, giờ mở cửa; quyết định việc đề xuất; hỏi đáp; trả lời đánh giá.', 'Là người sở hữu quán (restaurants.owner_id). Mọi API Advisor và Ops đều lấy quán từ token của người này.'],
    ['Nhân viên, quản lý quán', 'Người dùng phụ (chưa có)', 'Kế hoạch có nêu vai trò quản lý ca; trên thực tế Advisor không phân biệt.', 'Mã chỉ nhận chủ sở hữu quán. Chưa có bảng hay quyền cho nhân viên nên chưa đưa vào use case.'],
    ['Quản trị viên', 'Người dùng phụ', 'Vận hành hệ thống: cấu hình khóa LLM, biến môi trường, chạy bộ mô phỏng, theo dõi dịch vụ.', 'Trong dịch vụ đánh giá có quyền ADMIN (xem, sửa mọi đánh giá). Advisor không có màn hình quản trị riêng; vai trò này chủ yếu là vận hành, không phải người dùng nghiệp vụ.'],
    ['Hệ thống đơn hàng', 'Hệ thống ngoài (nội bộ)', 'order-service phát sự kiện trạng thái đơn (order_status_events_topic) cho Advisor trừ kho và đo thời gian chế biến.', 'Phát qua bảng outbox rồi tới Kafka; Advisor không gọi ngược order-service.'],
    ['Dịch vụ nhà hàng', 'Hệ thống ngoài (nội bộ)', 'Phát sự kiện tồn món (dish_stock_events_topic) khi chủ quán đổi số lượng món; giữ dữ liệu kho và định mức mà dịch vụ AI đọc.', 'Hai dịch vụ dùng chung máy chủ cơ sở dữ liệu MariaDB nhưng khác lược đồ; dịch vụ AI chỉ đọc lược đồ của dịch vụ khác.'],
    ['Open-Meteo', 'Dịch vụ ngoài', 'Cung cấp thời tiết lịch sử (archive) và dự báo (forecast) theo giờ cho vị trí quán.', 'Có nhớ tạm bằng tệp; lỗi thì dùng giá trị mặc định.'],
    ['Nhà cung cấp LLM (Gemini)', 'Dịch vụ ngoài', 'Diễn đạt bản tin, trích xuất đánh giá, điều phối và viết câu trả lời hỏi đáp.', 'Chỉ dùng khi có GOOGLE_API_KEY hoặc GEMINI_API_KEY; không có khóa thì các chức năng LLM trả 503, phần còn lại vẫn chạy.'],
    ['Bộ mô phỏng dữ liệu', 'Công cụ ngoài hệ thống', 'Sinh đơn hàng, đánh giá, lượt xem theo giờ, ảnh chụp tồn món có đáp án ẩn và nạp vào cơ sở dữ liệu.', 'Nằm ở tools/eatzy-sim; không phải một phần của hệ thống chạy thật, chỉ thay cho người dùng thật trong đề tài.'],
    ['Lập lịch', 'Tác nhân thời gian (chưa có)', 'Kế hoạch có việc chạy hằng sáng; trong mã chưa có bộ lập lịch.', 'Việc tính bản tin được kích hoạt khi chủ quán mở trang hoặc bấm Phân tích lại. Vì vậy trong các use case, tác nhân kích hoạt là Chủ quán.'],
  ], [2.2, 1.9, 4.2, 4.2], { size: 20 }));
  o.push(P('Quyết định đáng nói ở ' + tref('a-actor') + ' là không vẽ Nhân viên và Lập lịch vào sơ đồ use case dù kế hoạch có nhắc tới. Một sơ đồ use case chỉ nên chứa những quan hệ có thật trong hệ thống; vẽ cả những điều chưa có sẽ làm người đọc tin nhầm rằng hệ thống đã hỗ trợ. Hai trường hợp này được đưa vào danh sách yêu cầu Chưa làm (FR-07) và mục hạn chế.'));
}

const UCS = [
  ['UC-01', 'Xem bản tin hằng ngày', 'Chủ quán', 'FR-01, 02, 03, 06', 'GET /advisor/briefing', DA],
  ['UC-02', 'Quyết định việc được đề xuất', 'Chủ quán', 'FR-04, 05', 'POST /advisor/actions/{id}/decision', DA],
  ['UC-03', 'Xem dự báo và số phần nên chuẩn bị', 'Chủ quán', 'FR-09 đến 12', 'GET /advisor/forecast', DA],
  ['UC-04', 'Xem độ chính xác dự báo', 'Chủ quán', 'FR-13', 'GET /advisor/forecast/evaluation', MP],
  ['UC-05', 'Khai báo nguyên liệu và nhà cung cấp', 'Chủ quán', 'FR-15', 'POST /restaurants/my/inventory/ingredients, suppliers', DA],
  ['UC-06', 'Khai báo định mức món', 'Chủ quán', 'FR-16', 'PUT /restaurants/my/inventory/bom/{dishId}', DA],
  ['UC-07', 'Nhập kho', 'Chủ quán', 'FR-17', 'POST /restaurants/my/inventory/receipts', DA],
  ['UC-08', 'Kiểm kê và ghi hủy', 'Chủ quán', 'FR-17', 'POST .../stocktakes, .../waste', DA],
  ['UC-09', 'Xem gợi ý nhập hàng', 'Chủ quán', 'FR-19', 'GET /advisor/inventory/plan (và bản tin)', DA],
  ['UC-10', 'Xem cảnh báo hao hụt', 'Chủ quán', 'FR-20', 'GET /advisor/inventory/variance (và bản tin)', DA],
  ['UC-11', 'Xem vấn đề đang tăng và hành động đề xuất', 'Chủ quán', 'FR-23 đến 25', 'GET /advisor/reviews/summary', DA],
  ['UC-12', 'Soạn và duyệt nháp trả lời đánh giá', 'Chủ quán', 'FR-26, 27', 'GET /advisor/reviews/drafts', DA],
  ['UC-13', 'Trích xuất đánh giá bằng LLM', 'Chủ quán, Nhà cung cấp LLM', 'FR-28', 'POST /advisor/reviews/extract-llm', MP],
  ['UC-14', 'Xem độ co giãn giá và đề xuất khuyến mãi', 'Chủ quán', 'FR-30, 31', 'GET /advisor/pricing/elasticity, ideas', DA],
  ['UC-15', 'Xem ma trận thực đơn và combo', 'Chủ quán', 'FR-32, 33', 'GET /advisor/menu', DA],
  ['UC-16', 'Xem giờ mở cửa và khung giờ bỏ lỡ', 'Chủ quán', 'FR-34', 'GET /advisor/hours', DA],
  ['UC-17', 'Khai báo giờ mở cửa, ca làm, ngày nghỉ', 'Chủ quán', 'FR-35', 'PUT /restaurants/my/opening-hours, shifts; POST closures', DA],
  ['UC-18', 'Hỏi đáp có trích dẫn số liệu', 'Chủ quán', 'FR-37', 'POST /advisor/chat', DA],
  ['UC-19', 'Hỏi đáp bằng LLM', 'Chủ quán, Nhà cung cấp LLM', 'FR-38', 'POST /advisor/chat/llm', DA],
  ['UC-20', 'Cập nhật giá vốn và độ dễ hỏng của món', 'Chủ quán', 'FR-21', 'PUT /restaurants/my/dish-ops/{dishId}', DA],
  ['UC-21', 'Trừ kho tự động theo định mức', 'Hệ thống đơn hàng', 'FR-18, 39', 'Kafka order_status_events_topic', DA],
  ['UC-22', 'Ghi nhận sự kiện tồn món', 'Dịch vụ nhà hàng', 'FR-40', 'Kafka dish_stock_events_topic', MP],
  ['UC-23', 'Nạp dữ liệu mô phỏng', 'Quản trị viên, bộ mô phỏng', 'FR-41', 'tools/eatzy-sim', DA],
  ['UC-24', 'Lấy thời tiết', 'Open-Meteo', 'FR-10', 'weather.history, weather.forecast', DA],
  ['UC-25', 'Trả lời đánh giá trên trang Đánh giá', 'Chủ quán', 'FR-27', 'PUT /api/v1/reviews', DA],
  ['UC-26', 'Cấu hình khóa LLM và kết nối', 'Quản trị viên', 'FR-02, 28, 38', 'Biến môi trường GOOGLE_API_KEY, ADVISOR_DB_URL, AUTH_JWKS_URI', DA],
];

function ucDiagramSection(o) {
  o.push(H2('Sơ đồ use case'));
  o.push(P('Mục này trình bày các use case của Advisor theo hai tầng. Tầng trên là sơ đồ tổng quát ở ' + fref('a-uc-tongquat') + ', chỉ cho thấy các nhóm chức năng và những tác nhân tương tác với từng nhóm. Tầng dưới là năm sơ đồ chi tiết theo nhóm, mỗi sơ đồ thể hiện từng use case có mã UC-xx cùng các quan hệ include và extend. Quy ước vẽ giống báo cáo SRS mẫu: tác nhân là hình chữ nhật bo tròn, use case là hình oval nằm trong khung ranh giới hệ thống, đường liền nối tác nhân với use case, đường nét đứt có mũi tên thể hiện quan hệ giữa các use case.'));
  o.push(...F('a-uc-tongquat', 'Sơ đồ use case tổng quát của Advisor', 'a-uc-tongquat', 11.5));
  o.push(P('Đọc ' + fref('a-uc-tongquat') + ' từ trái sang phải: chủ quán dùng tám nhóm chức năng; Hệ thống Eatzy (đơn hàng, Kafka) chỉ tác động đến nhóm ghi nhận dữ liệu nền; quản trị viên chỉ tác động đến nhóm cấu hình và vận hành; Open-Meteo gắn với dự báo và nhà cung cấp LLM gắn với hỏi đáp. Việc chỉ có một tác nhân người dùng nghiệp vụ là kết quả của giới hạn đã nêu ở ' + tref('a-actor') + ': Advisor hiện phục vụ chủ sở hữu quán.'));
  o.push(H3('Nhóm dự báo và gợi ý nhập hàng'));
  o.push(P(fref('a-uc-nhom1') + ' mô tả các use case xoay quanh dự báo. UC-03 bao hàm UC-24 vì mọi dự báo đều cần thời tiết; UC-09 bao hàm UC-03 vì nhu cầu nguyên liệu được suy ra từ dự báo món nhân định mức.'));
  o.push(...F('a-uc-nhom1', 'Sơ đồ use case: dự báo và gợi ý nhập hàng', 'a-uc-nhom1', 14.5));
  o.push(P('Quan hệ include giữa UC-09 và UC-03 phản ánh đúng mã: `inventory.purchasing` gọi `forecast.predict` khi không nhận sẵn bảng dự báo. Nhờ vậy khi bản tin đã tính dự báo, nó truyền bảng đó cho hàm nhập hàng và dự báo chỉ được tính một lần. UC-04 đứng riêng vì đo độ chính xác là hoạt động của người nghiên cứu hơn là của chủ quán; nhóm vẫn mở ra thành API để chủ quán có thể tự kiểm tra mức tin cậy của dự báo.'));
  o.push(H3('Nhóm quản lý kho nguyên liệu'));
  o.push(P(fref('a-uc-nhom1b') + ' tập hợp các use case ghi và đọc kho. Có hai tác nhân: chủ quán nhập phiếu bằng tay, còn hệ thống đơn hàng gián tiếp ghi tiêu hao qua UC-21.'));
  o.push(...F('a-uc-nhom1b', 'Sơ đồ use case: quản lý kho nguyên liệu', 'a-uc-nhom1b', 14.5));
  o.push(P('UC-21 bao hàm UC-06 vì không có định mức thì không thể quy đổi món bán ra thành nguyên liệu tiêu hao. UC-10 bao hàm UC-08 vì phát hiện hao hụt chỉ có nghĩa khi có các lần kiểm kê để so với tồn lý thuyết. Hai quan hệ này giải thích một điều chủ quán hay thắc mắc: nếu chưa khai báo định mức hoặc chưa kiểm kê, hai chức năng tương ứng sẽ không cho kết quả.'));
  o.push(H3('Nhóm phân tích đánh giá và hành động'));
  o.push(P(fref('a-uc-nhom2') + ' cho thấy chuỗi từ cảnh báo vấn đề đến việc trả lời. UC-11 là điểm xuất phát; UC-12 dùng kết quả của UC-11 (mã vấn đề của từng đánh giá) để soạn nháp; UC-25 là hành động trả lời thực sự trên trang Đánh giá, mở rộng UC-12.'));
  o.push(...F('a-uc-nhom2', 'Sơ đồ use case: phân tích đánh giá và hành động', 'a-uc-nhom2', 13));
  o.push(P('Hai quan hệ extend ở ' + fref('a-uc-nhom2') + ' có chủ ý: trả lời đánh giá và quyết định việc đề xuất là các bước tùy chọn có thể xảy ra sau khi xem phân tích, không bắt buộc. UC-25 thuộc dịch vụ đánh giá (interaction-service), không thuộc Advisor; nhóm vẽ nó vào sơ đồ vì đó là nơi nháp của Advisor kết thúc vòng đời, và đây cũng là chỗ khiến FR-27 chỉ ở mức Một phần.'));
  o.push(H3('Nhóm giá, thực đơn và giờ mở cửa'));
  o.push(P(fref('a-uc-nhom3') + ' gồm các phân tích chiến lược. Chúng dùng chung dữ liệu giá vốn của món (UC-20) và dữ liệu giờ mở cửa (UC-17); thiếu hai dữ liệu khai báo này thì kết quả kém tin cậy.'));
  o.push(...F('a-uc-nhom3', 'Sơ đồ use case: giá, thực đơn và giờ mở cửa', 'a-uc-nhom3', 14.5));
  o.push(P('Mã cho thấy các quan hệ ở ' + fref('a-uc-nhom3') + ' khá cụ thể: `menu.matrix` tính biên lãi từ giá vốn của món (khi thiếu giá vốn thì mặc định bằng 35% giá bán); `pricing.promo_ideas` cần giá vốn để kiểm tra biên lãi sau giảm; `hours.analyze` lấy biên lãi trung bình và chi phí ca từ dữ liệu khai báo. Vì vậy nhóm gắn quan hệ include từ ba use case phân tích đến use case khai báo tương ứng.'));
  o.push(H3('Nhóm bản tin, hỏi đáp và dữ liệu nền'));
  o.push(P(fref('a-uc-nhom4') + ' gồm các use case tổng hợp và các use case vận hành. UC-19 mở rộng UC-18 (cùng hỏi đáp, nhưng dùng LLM), và bao hàm UC-26 vì không có khóa LLM thì chức năng này trả 503.'));
  o.push(...F('a-uc-nhom4', 'Sơ đồ use case: bản tin, hỏi đáp và dữ liệu nền', 'a-uc-nhom4', 14.5));
  o.push(P('Việc UC-19 chỉ mở rộng chứ không thay thế UC-18 là quyết định thiết kế: bộ quy tắc luôn chạy được, không cần khóa, không tốn tiền và cho kết quả lặp lại; LLM chỉ thêm khả năng hiểu câu hỏi tự do. Nếu LLM lỗi giữa chừng, mã tự rơi về bộ quy tắc (xem mục tuần tự). Hai tác nhân Hệ thống Eatzy và Quản trị viên chỉ liên quan tới những use case không có giao diện người dùng.'));
  o.push(H3('Danh sách use case'));
  o.push(P(tref('a-uclist') + ' tổng hợp toàn bộ use case, tác nhân chính, yêu cầu chức năng liên quan và điểm vào trong hệ thống. Mười bảy use case quan trọng nhất được đặc tả chi tiết ở mục tiếp theo.'));
  o.push(...table('a-uclist', 'Danh sách use case của Advisor', ['Mã', 'Tên use case', 'Tác nhân', 'Yêu cầu', 'Điểm vào', 'Trạng thái'], UCS, [0.9, 3.2, 2.1, 1.6, 4.0, 1.3], { size: 20, center: [0, 5] }));
  o.push(P('Trong ' + tref('a-uclist') + ', ba use case có trạng thái Một phần: UC-04 (có API nhưng giao diện chưa hiển thị riêng), UC-13 (có API nhưng cảnh báo và giao diện vẫn dùng từ điển), UC-22 (phát sự kiện nhưng chưa có bộ tiêu thụ). Lý do từng trường hợp đã nêu ở các yêu cầu chức năng tương ứng.'));
}

function ucSpecSection(o) {
  o.push(H2('Đặc tả use case'));
  o.push(P('Mỗi use case quan trọng được đặc tả bằng một bảng gồm bảy hàng: mô tả, tác nhân, tiền điều kiện, hậu điều kiện, luồng chính, luồng thay thế hoặc ngoại lệ, và quy tắc nghiệp vụ liên quan. Luồng chính được viết theo đúng thứ tự xử lý trong mã, kể cả những bước người dùng không nhìn thấy (kiểm tra token, lưu tạm), vì đó là chỗ người bảo trì cần biết. Các ngưỡng và hằng số nêu trong hàng quy tắc nghiệp vụ lấy trực tiếp từ mã. Để tránh lặp lại, mọi use case của chủ quán có chung tiền điều kiện cơ bản: chủ quán đã đăng nhập trên ứng dụng cửa hàng, token còn hạn và tài khoản sở hữu một quán.'));
  const T = 'Chủ quán đã đăng nhập (token còn hạn) và tài khoản sở hữu một quán.';

  o.push(H3('Nhóm bản tin và hành động'));
  o.push(P('Hai use case đầu là trung tâm của trải nghiệm: bản tin gom kết quả của mọi bộ phân tích, còn quyết định việc ghi lại điều chủ quán đã làm. ' + tref('a-uc-01') + ' và ' + tref('a-uc-02') + ' đặc tả hai use case này.'));
  o.push(...ucTable('a-uc-01', 'Đặc tả use case UC-01 Xem bản tin hằng ngày', 'Use case UC-01 Xem bản tin hằng ngày', [
    ['Mô tả', 'Chủ quán mở trang Cố vấn AI để xem tóm tắt ngày: câu tiêu đề, thời tiết hôm nay, danh sách việc nên làm kèm lý do và gợi ý, bảng số phần nên chuẩn bị, nguyên liệu cần đặt, tóm tắt đánh giá và nháp trả lời, đề xuất khuyến mãi, ma trận thực đơn, khung giờ bỏ lỡ.'],
    ['Tác nhân', 'Chủ quán (chính); Nhà cung cấp LLM (phụ, tùy chọn); Open-Meteo (phụ, qua dự báo).'],
    ['Tiền điều kiện', T + ' Dịch vụ AI đang chạy và đã có dữ liệu đơn hàng, đánh giá của quán.'],
    ['Hậu điều kiện', 'Bản tin được trả về giao diện và nhớ tạm theo khóa (quán, ngày). Mỗi bản tin dựng mới được ghi vào advisor_report; mỗi hành động đề xuất có một dòng action_audit với trạng thái PROPOSED.'],
    ['Luồng chính', '1. Chủ quán mở trang; giao diện gọi `advisorApi.getBriefing()` và đồng thời lấy danh sách hành động PROPOSED.\n2. API Gateway chuyển yêu cầu `/api/v1/ai/**` tới eatzy-ai-service.\n3. `auth.current_restaurant` xác thực JWT và tìm quán theo owner_id.\n4. Nếu khóa (quán, ngày) đã có trong bộ nhớ tạm và không có refresh thì trả ngay.\n5. Nếu không, `briefing.build` gọi lần lượt dự báo, kế hoạch nhập hàng, hao hụt, cảnh báo và tóm tắt đánh giá, đề xuất khuyến mãi, ma trận thực đơn, combo, giờ mở cửa, nháp trả lời.\n6. Mỗi bộ phân tích có thể sinh một việc; các việc được sắp giảm dần theo độ ưu tiên.\n7. `narrate` diễn đạt phần mở đầu (LLM nếu có khóa, nếu không là câu tiêu đề mẫu).\n8. `persist` ghi advisor_report và tạo hoặc cập nhật action_audit.\n9. Giao diện hiển thị bản tin; mỗi việc có nút Đã làm và Bỏ qua.'],
    ['Luồng thay thế, ngoại lệ', 'A1. Token thiếu hoặc sai: 401, giao diện hiện thông báo không tải được bản tin.\nA2. Tài khoản không sở hữu quán: 403.\nA3. Quán chưa có dữ liệu bán hàng: các bộ phân tích trả danh sách rỗng, bản tin ghi Hôm nay chưa có việc nào cần chú ý.\nA4. Open-Meteo lỗi: dự báo dùng mưa 0 mm và 32 độ C.\nA5. LLM lỗi, không có khóa, hoặc lời LLM có số không khớp dữ kiện: dùng câu tiêu đề dựng sẵn.\nA6. Chủ quán bấm Phân tích lại: gọi lại với refresh=true, bỏ qua bộ nhớ tạm.'],
    ['Quy tắc nghiệp vụ liên quan', '• Độ ưu tiên: cảnh báo đánh giá 100 cộng z; hao hụt 95; đặt nguyên liệu 90; khuyến mãi 60 cộng lợi nhuận kỳ vọng chia 1.000; giờ mở cửa 55; thực đơn 40.\n• Số việc từng loại bị giới hạn: tối đa 2 khuyến mãi, 1 khung giờ, 1 món Plowhorse; nhập hàng chỉ nêu mục khẩn có số lượng đặt lớn hơn 0.\n• Bản tin luôn kèm data_notes về dữ liệu mô phỏng (NFR-07).\n• Bản tin của hôm nay không đổi trong ngày trừ khi làm mới.'],
  ]));
  o.push(...ucTable('a-uc-02', 'Đặc tả use case UC-02 Quyết định việc được đề xuất', 'Use case UC-02 Quyết định việc được đề xuất', [
    ['Mô tả', 'Chủ quán đánh dấu một việc Advisor đề xuất là đã áp dụng hoặc bỏ qua, để việc rời khỏi danh sách chờ và hệ thống có bằng chứng về điều chủ quán đã làm.'],
    ['Tác nhân', 'Chủ quán.'],
    ['Tiền điều kiện', T + ' Việc đã được tạo ở UC-01 (có dòng action_audit thuộc quán này).'],
    ['Hậu điều kiện', 'Dòng action_audit có status mới (ACCEPTED, REJECTED hoặc APPLIED), decided_at là thời điểm hiện tại, decided_by là id người dùng, note là ghi chú nếu có.'],
    ['Luồng chính', '1. Chủ quán bấm Đã làm (APPLIED) hoặc Bỏ qua (REJECTED) ở một việc.\n2. Giao diện gọi `advisorApi.decide(id, status)` tới POST /advisor/actions/{id}/decision.\n3. Máy chủ xác thực và tìm quán theo token.\n4. Kiểm tra status thuộc ba giá trị hợp lệ.\n5. Kiểm tra dòng action_audit có id này và restaurant_id trùng quán của token.\n6. Cập nhật trạng thái, thời điểm, người quyết định, ghi chú.\n7. Giao diện làm mới danh sách việc chờ; việc vừa quyết định biến mất.'],
    ['Luồng thay thế, ngoại lệ', 'A1. status không hợp lệ: 400 với thông báo nêu ba giá trị cho phép.\nA2. Không có dòng với id và quán này (kể cả id của quán khác): 404; hệ thống không tiết lộ việc tồn tại ở quán khác.\nA3. Quyết định lại một việc đã quyết định: mã chấp nhận và ghi đè (xem mục trạng thái).'],
    ['Quy tắc nghiệp vụ liên quan', '• Giao diện hiện chỉ có hai nút (APPLIED, REJECTED); ACCEPTED có trong API cho trường hợp chấp nhận nhưng chưa làm xong.\n• Việc đã quyết định không bị bản tin làm mới ghi đè: `persist` chỉ cập nhật dòng còn PROPOSED.\n• Khóa hành động có dạng ngày:khóa-việc, nên cùng một việc ở hai ngày khác nhau là hai dòng khác nhau.'],
  ]));
  o.push(P('Điểm đáng chú ý ở ' + tref('a-uc-02') + ' là luồng thay thế A3: mã không kiểm tra trạng thái hiện tại trước khi ghi đè, tức không có ràng buộc chuyển trạng thái. Nhóm giữ nguyên vì chủ quán có thể đổi ý, nhưng ghi nhận đây là chỗ thiếu lịch sử thay đổi: chỉ giữ quyết định cuối cùng chứ không giữ chuỗi quyết định.'));

  o.push(H3('Nhóm dự báo và nguyên liệu'));
  o.push(P('Các use case ở nhóm này đi từ dự báo số phần bán, qua định mức, đến kho và gợi ý nhập hàng. Chúng được đặc tả ở ' + tref('a-uc-03') + ', ' + tref('a-uc-06') + ', ' + tref('a-uc-07') + ', ' + tref('a-uc-08') + ', ' + tref('a-uc-09') + ' và ' + tref('a-uc-10') + '.'));
  o.push(...ucTable('a-uc-03', 'Đặc tả use case UC-03 Xem dự báo và số phần nên chuẩn bị', 'Use case UC-03 Xem dự báo và số phần nên chuẩn bị', [
    ['Mô tả', 'Chủ quán xem, với từng món, số phần dự kiến bán trong 1 đến 7 ngày tới (trung vị và khoảng 80%) và số phần nên chuẩn bị để tối đa hóa lợi nhuận kỳ vọng.'],
    ['Tác nhân', 'Chủ quán; Open-Meteo.'],
    ['Tiền điều kiện', T + ' Quán đã có lịch sử đơn DELIVERED và danh sách món đang bán (active).'],
    ['Hậu điều kiện', 'Trả về bảng dự báo theo (ngày, món). Mô hình của (quán, hôm nay) được giữ trong bộ nhớ để các lần gọi sau trong ngày không huấn luyện lại.'],
    ['Luồng chính', '1. Giao diện hoặc bản tin yêu cầu dự báo với horizon (mặc định 3, bị chặn trong khoảng 1 đến 7).\n2. Nếu chưa có mô hình cho (quán, hôm nay): dựng bảng nhu cầu theo ngày và món, có bù phần bị che do hết hàng.\n3. Lấy thời tiết lịch sử, dựng đặc trưng và huấn luyện LightGBM (Poisson), ước lượng độ phân tán trên 21 ngày cuối.\n4. Lấy dự báo thời tiết các ngày tới.\n5. Với từng món và từng ngày: dựng đặc trưng, dự báo phân vị 10, 50, 90 theo phân phối nhị thức âm.\n6. Tính số phần nên chuẩn bị bằng newsvendor và lợi nhuận tăng so với mốc trung bình 7 ngày nhân 1,1.\n7. Trả bảng dự báo.'],
    ['Luồng thay thế, ngoại lệ', 'A1. Quán chưa có đơn nào: trả bảng rỗng.\nA2. Open-Meteo lỗi: dùng mưa 0 mm, 32 độ C, nhiệt độ cảm nhận 35 độ C.\nA3. Món có độ dễ hỏng LOW: không đưa ra số phần nên chuẩn bị (recommended_qty rỗng), chỉ có khoảng dự báo.\nA4. Món chưa có giá vốn: dùng 35% giá bán.'],
    ['Quy tắc nghiệp vụ liên quan', '• Chi phí thiếu cu bằng giá bán trừ giá vốn (tối thiểu 1); chi phí thừa co bằng giá vốn nhân (1 trừ tỷ lệ thu hồi), tối thiểu 1; tỷ lệ tới hạn cr bằng cu chia (cu cộng co).\n• Số phần nên chuẩn bị là phân vị tại cr của phân phối ước lượng, làm tròn lên.\n• Dự báo nhiều ngày dùng đặc trưng trượt tại hôm nay, không đệ quy (ghi trong data_notes).\n• Nhu cầu bù cho ngày hết hàng bị chặn trên ở 3 lần số đã bán.'],
  ]));
  o.push(...ucTable('a-uc-06', 'Đặc tả use case UC-06 Khai báo định mức món', 'Use case UC-06 Khai báo định mức món', [
    ['Mô tả', 'Chủ quán khai báo, cho mỗi món, danh sách nguyên liệu và định lượng cần cho một phần, cùng tỷ lệ hao hụt khi chế biến. Đây là dữ liệu đầu vào để quy đổi món bán ra thành nguyên liệu tiêu hao.'],
    ['Tác nhân', 'Chủ quán.'],
    ['Tiền điều kiện', T + ' Món thuộc quán; các nguyên liệu dùng trong định mức đã được khai báo (UC-05).'],
    ['Hậu điều kiện', 'Định mức của món được thay toàn bộ bằng danh sách mới; các dòng cũ bị xóa.'],
    ['Luồng chính', '1. Chủ quán mở tab Nguyên liệu theo món ở trang Kho và chọn một món.\n2. Thêm, sửa, xóa các dòng (nguyên liệu, định lượng một phần, % hao hụt).\n3. Giao diện gọi `opsApi.saveBom(dishId, lines)` tới PUT /restaurants/my/inventory/bom/{dishId}.\n4. `OpsService.replaceBom` kiểm tra món thuộc quán.\n5. Xóa các dòng định mức cũ của món và đẩy xuống cơ sở dữ liệu ngay (flush).\n6. Với mỗi dòng mới: kiểm tra nguyên liệu tồn tại và thuộc quán, mặc định hao hụt 0 nếu để trống, rồi lưu.\n7. Trả danh sách định mức mới.'],
    ['Luồng thay thế, ngoại lệ', 'A1. Món không thuộc quán: IdInvalidException "Món không thuộc quán của bạn".\nA2. Nguyên liệu không tồn tại hoặc thuộc quán khác: IdInvalidException.\nA3. Cả danh sách chạy trong một giao dịch: lỗi ở một dòng thì không dòng nào bị đổi.\nA4. Món chưa có định mức: món vẫn bán bình thường nhưng không trừ kho và không có nhu cầu nguyên liệu trong gợi ý nhập hàng.'],
    ['Quy tắc nghiệp vụ liên quan', '• Nhu cầu nguyên liệu một phần là định lượng nhân (1 cộng % hao hụt).\n• Khóa (món, nguyên liệu) là duy nhất; vì vậy phải xóa và flush trước khi chèn lại.\n• Định mức là dữ liệu quan trọng nhất cho UC-09 và UC-10; thiếu nó thì hai chức năng này không cho kết quả.'],
  ]));
  o.push(...ucTable('a-uc-07', 'Đặc tả use case UC-07 Nhập kho', 'Use case UC-07 Nhập kho', [
    ['Mô tả', 'Chủ quán ghi lại một lần nhận hàng nguyên liệu để tồn kho được cộng thêm.'],
    ['Tác nhân', 'Chủ quán.'],
    ['Tiền điều kiện', T + ' Nguyên liệu đã khai báo.'],
    ['Hậu điều kiện', 'Một dòng stock_transactions loại RECEIPT được thêm; on_hand của nguyên liệu tăng đúng số lượng nhập.'],
    ['Luồng chính', '1. Chủ quán nhập số lượng ở dòng nguyên liệu và bấm Nhập.\n2. Giao diện gọi `opsApi.receipt(id, qty)` tới POST /restaurants/my/inventory/receipts.\n3. `OpsController` gán loại RECEIPT và gọi `OpsService.record` với quán lấy từ token.\n4. Kiểm tra nguyên liệu tồn tại và thuộc quán.\n5. Điền thời điểm hiện tại và đơn giá mặc định của nguyên liệu nếu phiếu để trống.\n6. Lưu giao dịch rồi cộng vào bảng tồn.\n7. Giao diện tải lại bảng tồn kho.'],
    ['Luồng thay thế, ngoại lệ', 'A1. Nguyên liệu không tồn tại hoặc thuộc quán khác: lỗi, không ghi gì.\nA2. Chưa có dòng tồn của nguyên liệu: tạo dòng tồn mới với 0 rồi cộng.\nA3. Phiếu có đơn giá riêng: dùng đơn giá đó thay vì mặc định.'],
    ['Quy tắc nghiệp vụ liên quan', '• Nhập và điều chỉnh (ADJUST) cộng vào tồn; tiêu hao (CONSUMPTION) và hủy (WASTE) trừ khỏi tồn.\n• Mọi thay đổi tồn đều có giao dịch tương ứng, nên tồn hiện tại luôn tái dựng được từ lịch sử.\n• Mã không chặn tồn âm.'],
  ]));
  o.push(...ucTable('a-uc-08', 'Đặc tả use case UC-08 Kiểm kê và ghi hủy', 'Use case UC-08 Kiểm kê và ghi hủy', [
    ['Mô tả', 'Chủ quán đếm kho thực tế (kiểm kê) hoặc ghi số nguyên liệu bị hủy. Kiểm kê đặt lại tồn bằng số đếm và là mốc để phát hiện hao hụt.'],
    ['Tác nhân', 'Chủ quán.'],
    ['Tiền điều kiện', T + ' Nguyên liệu đã khai báo.'],
    ['Hậu điều kiện', 'Kiểm kê: tồn bằng số đếm, ghi thời điểm kiểm kê cuối. Hủy: tồn giảm đúng số lượng.'],
    ['Luồng chính', '1. Chủ quán nhập số đếm được (hoặc số hủy) và bấm Kiểm kê (hoặc Hủy).\n2. Giao diện gọi POST /restaurants/my/inventory/stocktakes hoặc /waste.\n3. `OpsService.record` kiểm tra nguyên liệu thuộc quán và lưu giao dịch STOCKTAKE hoặc WASTE.\n4. `applyToStock`: kiểm kê thì on_hand bằng số đếm và ghi last_stocktake_at; hủy thì on_hand trừ số lượng.\n5. Từ lần phân tích sau, các kỳ giữa hai lần kiểm kê được dùng cho UC-10.'],
    ['Luồng thay thế, ngoại lệ', 'A1. Nguyên liệu không thuộc quán: lỗi.\nA2. Kiểm kê lần đầu của nguyên liệu: chỉ đặt mốc, chưa tạo kỳ nào để so.\nA3. Số đếm lệch nhiều so với tồn lý thuyết: vẫn ghi, chênh lệch hiện ở UC-10.'],
    ['Quy tắc nghiệp vụ liên quan', '• Kỳ kiểm kê là khoảng giữa hai lần STOCKTAKE liên tiếp; tồn lý thuyết cuối kỳ bằng tồn đầu kỳ cộng nhập cộng điều chỉnh trừ tiêu hao trừ hủy.\n• Hủy được tính vào lượng tiêu hao của kỳ khi tính tỷ lệ hao hụt, nên ghi hủy đúng giúp tránh báo động nhầm.'],
  ]));
  o.push(...ucTable('a-uc-09', 'Đặc tả use case UC-09 Xem gợi ý nhập hàng', 'Use case UC-09 Xem gợi ý nhập hàng', [
    ['Mô tả', 'Chủ quán xem, cho từng nguyên liệu, tồn hiện tại, số ngày còn đủ dùng, số lượng nên đặt, chi phí ước tính, cùng cờ khẩn và cờ nguy cơ tồn dư.'],
    ['Tác nhân', 'Chủ quán.'],
    ['Tiền điều kiện', T + ' Nguyên liệu, nhà cung cấp và định mức đã khai báo; có dự báo (UC-03).'],
    ['Hậu điều kiện', 'Trả danh sách nguyên liệu có nhu cầu, sắp xếp mục khẩn lên đầu; mục khẩn có số lượng đặt dương trở thành việc PURCHASING trong bản tin.'],
    ['Luồng chính', '1. Nhận yêu cầu (trực tiếp hoặc từ bản tin).\n2. Lấy bảng dự báo (hoặc nhận bảng đã tính sẵn).\n3. Quy đổi: với mỗi món, nhu cầu = số phần (số nên chuẩn bị, hoặc q50 nếu món LOW) nhân định lượng nhân (1 cộng % hao hụt); cộng theo ngày và nguyên liệu.\n4. Với mỗi nguyên liệu: nhu cầu mỗi ngày là trung bình các ngày dự báo.\n5. Số ngày phủ bằng thời gian giao cộng số ngày dự phòng (mặc định 2); mục tiêu tồn bằng nhu cầu ngày nhân (số ngày phủ cộng 1).\n6. Thiếu hụt bằng mục tiêu trừ tồn hiện tại; số đặt là bội số của quy cách đóng gói và không nhỏ hơn mức đặt tối thiểu.\n7. Tính số ngày còn đủ, chi phí ước tính, cờ khẩn, cờ tồn dư; sắp xếp và trả về.'],
    ['Luồng thay thế, ngoại lệ', 'A1. Không có dự báo hoặc chưa có nguyên liệu: trả danh sách rỗng.\nA2. Nguyên liệu không xuất hiện trong định mức của món nào: bị bỏ qua (không có nhu cầu).\nA3. Tồn đã đủ mục tiêu: số đặt bằng 0 nhưng mục vẫn hiển thị với số ngày còn đủ.'],
    ['Quy tắc nghiệp vụ liên quan', '• Khẩn: số ngày còn đủ nhỏ hơn thời gian giao cộng 0,5 ngày.\n• Nguy cơ tồn dư: hạn dùng không quá 5 ngày và tồn lớn hơn nhu cầu ngày nhân hạn dùng nhân 1,2.\n• Chính sách là kiểu (R,S) đơn giản: đặt đến mức mục tiêu; không tối ưu chi phí đặt hàng.\n• Nhu cầu nguyên liệu dựa vào số phần nên chuẩn bị (có thể cao hơn q50), nên nghiêng về tránh thiếu.'],
  ]));
  o.push(...ucTable('a-uc-10', 'Đặc tả use case UC-10 Xem cảnh báo hao hụt', 'Use case UC-10 Xem cảnh báo hao hụt', [
    ['Mô tả', 'Chủ quán nhận cảnh báo khi lượng nguyên liệu kiểm kê thực tế thấp hơn tồn lý thuyết một cách bất thường và kéo dài, gợi ý hao hụt chế biến, định mức sai hoặc thất thoát.'],
    ['Tác nhân', 'Chủ quán.'],
    ['Tiền điều kiện', T + ' Nguyên liệu có ít nhất 8 lần kiểm kê (tức 7 kỳ: 6 kỳ làm mức nền và ít nhất một kỳ để kiểm định) và có định mức đúng.'],
    ['Hậu điều kiện', 'Danh sách nguyên liệu kèm chuỗi các kỳ gần nhất, cờ flagged; mỗi nguyên liệu bị cờ sinh một việc INVENTORY ưu tiên 95 trong bản tin.'],
    ['Luồng chính', '1. Nhận yêu cầu (trực tiếp hoặc qua bản tin).\n2. Đọc giao dịch kho của quán theo thời gian.\n3. Với mỗi nguyên liệu, tách thành các kỳ giữa hai lần kiểm kê và tính tỷ lệ hao hụt từng kỳ.\n4. Chạy kiểm định CUSUM một phía lên chuỗi tỷ lệ.\n5. Nếu trạng thái active: gắn cờ và lấy ba kỳ gần nhất làm bằng chứng.\n6. Sắp xếp giảm dần theo tỷ lệ hao hụt hai kỳ gần nhất và trả về.'],
    ['Luồng thay thế, ngoại lệ', 'A1. Nguyên liệu chưa đủ 6 kỳ: không kiểm định, không cờ.\nA2. Chưa từng kiểm kê: nguyên liệu không có kỳ nào, bị bỏ qua.\nA3. Một vài kỳ nhiễm lớn: mức nền dùng trung vị và MAD nên ít bị kéo.'],
    ['Quy tắc nghiệp vụ liên quan', '• Tỷ lệ hao hụt kỳ bằng âm chênh lệch (số đếm trừ tồn lý thuyết) chia lượng tiêu hao.\n• Hằng số CUSUM: warm-up 6 kỳ, k = 0,5, h = 5, sàn độ lệch chuẩn 0,01, chênh tối thiểu 3 điểm phần trăm so với mức nền.\n• Chỉ phát hiện hao hụt tăng (CUSUM một phía).\n• Việc đề xuất: cân lại định lượng, đối chiếu phiếu nhập và hóa đơn, kiểm kê đột xuất.'],
  ]));
  o.push(P('Nhóm kho có một chi tiết nên ghi: UC-09 và UC-10 đều chỉ đúng khi dữ liệu người dùng khai báo đúng. Đây là chỗ khác biệt rõ nhất giữa Advisor và các phân tích chỉ dùng dữ liệu bán hàng: định mức sai sẽ khiến gợi ý nhập sai và hao hụt bị báo nhầm. Vì vậy nhóm đưa định mức vào luồng nghiệp vụ chính (UC-06) thay vì coi nó là cấu hình một lần.'));

  o.push(H3('Nhóm đánh giá'));
  o.push(P('Hai use case của nhóm đánh giá nối với nhau: phân tích vấn đề đang tăng (' + tref('a-uc-11') + ') tạo ra mã vấn đề mà việc soạn nháp trả lời (' + tref('a-uc-12') + ') dùng lại.'));
  o.push(...ucTable('a-uc-11', 'Đặc tả use case UC-11 Xem vấn đề đang tăng và hành động đề xuất', 'Use case UC-11 Xem vấn đề đang tăng và hành động đề xuất', [
    ['Mô tả', 'Chủ quán xem những vấn đề khách đang phàn nàn nhiều hơn bình thường (ví dụ vị mặn, giao trễ, sốt đổ), từ khi nào, mức tăng bao nhiêu, kèm nguyên nhân thường gặp, hành động nên làm và câu hỏi cần tự kiểm tra.'],
    ['Tác nhân', 'Chủ quán.'],
    ['Tiền điều kiện', T + ' Quán có đánh giá của khách kèm nội dung chữ trong 70 ngày gần nhất.'],
    ['Hậu điều kiện', 'Trả danh sách cảnh báo; mỗi cảnh báo trở thành việc REVIEW ưu tiên 100 cộng z trong bản tin và có một dòng action_audit.'],
    ['Luồng chính', '1. Nhận yêu cầu (trực tiếp hoặc qua bản tin).\n2. Tải đánh giá cho quán (review_target = restaurant) và trích mã vấn đề cho từng đánh giá có chữ.\n3. Chia hai cửa sổ: 14 ngày gần nhất và 56 ngày liền trước.\n4. Với từng mã trong 13 mã: đếm số lượt nhắc ở hai cửa sổ.\n5. Nếu cửa sổ gần có ít nhất 4 lượt, tính z so sánh hai tỷ lệ; z từ 2,5 trở lên thì tạo cảnh báo.\n6. Gắn ngày xuất hiện đầu tiên, nguyên nhân, hành động, câu hỏi kiểm tra từ sổ tay.\n7. Sắp giảm dần theo z và trả về cùng tóm tắt 28 ngày (số đánh giá, điểm sao trung bình, tỉ lệ đã trả lời, các mã phổ biến).'],
    ['Luồng thay thế, ngoại lệ', 'A1. Quán không có đánh giá có chữ: danh sách cảnh báo rỗng, tóm tắt vẫn trả số đánh giá.\nA2. Một mã có tỷ lệ cao đều đặn từ trước: z nhỏ nên không cảnh báo (đó là vấn đề kinh niên, không phải vấn đề đang tăng).\nA3. Mã chỉ có 3 lượt: bị bỏ qua dù tỷ lệ tăng mạnh, để tránh báo động từ mẫu quá nhỏ.'],
    ['Quy tắc nghiệp vụ liên quan', '• Từ điển trích xuất không dấu, nhận diện phủ định (không mặn, chưa nhạt) và bỏ tên món khỏi câu (Xôi mặn, Thịt nguội).\n• Chỉ xét đánh giá không muộn hơn ngày xét, để phép đo trên dữ liệu quá khứ không nhìn trộm tương lai.\n• Độ chính xác của từ điển trên văn bản người thật chưa đo (ghi trong data_notes).\n• Mọi gợi ý hành động là nội dung mặc định, chủ quán có thể chỉnh sổ tay.'],
  ]));
  o.push(...ucTable('a-uc-12', 'Đặc tả use case UC-12 Soạn và duyệt nháp trả lời đánh giá', 'Use case UC-12 Soạn và duyệt nháp trả lời đánh giá', [
    ['Mô tả', 'Advisor soạn sẵn nháp trả lời cho các đánh giá thấp chưa được trả lời, theo giọng văn quán thường dùng; chủ quán đọc, sửa và tự gửi.'],
    ['Tác nhân', 'Chủ quán.'],
    ['Tiền điều kiện', T + ' Có đánh giá có chữ, chưa có phản hồi, từ 3 sao trở xuống trong 30 ngày.'],
    ['Hậu điều kiện', 'Nháp được trả về giao diện (không lưu vào cơ sở dữ liệu). Sau khi chủ quán bấm gửi, reviews.reply và replied_at được ghi với reply_source là AI_ASSISTED, và nháp biến mất khỏi danh sách.'],
    ['Luồng chính', '1. Bản tin được dựng; `draft_replies` đoán giọng văn từ tối đa 300 phản hồi cũ của quán (thân thiện, lịch sự hoặc suồng sã).\n2. Lọc đánh giá thỏa điều kiện, mới nhất trước, giới hạn số lượng (5 trong bản tin, mặc định 8 qua API).\n3. Với mỗi đánh giá, lấy tối đa hai câu khắc phục ứng với mã vấn đề đã trích.\n4. Ghép lời mở, lời xin lỗi (nhắc tên vấn đề), câu khắc phục, lời kết theo giọng văn.\n5. Kiểm tra bằng mã: không chứa từ hứa hoàn tiền, đền, tặng, miễn phí, giảm giá, voucher, bồi thường và dưới 400 ký tự.\n6. Giao diện hiển thị nháp kèm nút Gửi phản hồi và Sửa.\n7. Chủ quán đọc, sửa nếu cần rồi bấm Gửi phản hồi; giao diện gọi dịch vụ đánh giá (UC-25).'],
    ['Luồng thay thế, ngoại lệ', 'A1. Không còn đánh giá thấp chưa trả lời: giao diện báo không còn.\nA2. Đánh giá không có mã vấn đề: dùng câu ghi nhận chung, không hứa khắc phục cụ thể.\nA3. Quán chưa có phản hồi cũ để đoán giọng: dùng giọng thân thiện.\nA4. Nháp không qua kiểm tra: cờ checks cho biết lý do; chủ quán quyết định.'],
    ['Quy tắc nghiệp vụ liên quan', '• Nháp chỉ là gợi ý; hệ thống không bao giờ tự gửi phản hồi.\n• Không được cam kết bồi thường thay chủ quán; quy tắc được kiểm bằng mã, không dựa vào lời nhắc.\n• Phản hồi chỉ gửi được bởi chủ quán sở hữu đánh giá (kiểm tra ở dịch vụ đánh giá).\n• Nháp không được lưu nên mỗi lần xem được tính lại; phản hồi gửi từ nháp được ghi reply_source = AI_ASSISTED, phản hồi viết tay ghi MANUAL.'],
  ]));
  o.push(P('Hàng quy tắc cuối của ' + tref('a-uc-12') + ' nêu ranh giới của FR-27: gửi được ngay trên trang Cố vấn AI nhưng luôn do người bấm. Nhóm giữ thiết kế này vì hai lý do: chủ quán cần chịu trách nhiệm với lời đã gửi cho khách, và kiểm tra bằng mã chỉ chặn được những cam kết đã biết trước, chưa đủ để tự gửi.'));

  o.push(require('./uc-ai')());

  o.push(H3('Nhóm giá, thực đơn và giờ mở cửa'));
  o.push(P('Ba use case sau là các phân tích chiến lược, đặc tả ở ' + tref('a-uc-14') + ', ' + tref('a-uc-15') + ' và ' + tref('a-uc-16') + '.'));
  o.push(...ucTable('a-uc-14', 'Đặc tả use case UC-14 Xem độ co giãn giá và đề xuất khuyến mãi', 'Use case UC-14 Xem độ co giãn giá và đề xuất khuyến mãi', [
    ['Mô tả', 'Chủ quán xem mức nhạy cảm của số phần bán với giá từng món (độ co giãn) và các đề xuất giảm giá có lợi nhuận kỳ vọng dương kể cả trong trường hợp xấu nhất.'],
    ['Tác nhân', 'Chủ quán.'],
    ['Tiền điều kiện', T + ' Quán có lịch sử giá đủ biến động; có dự báo (UC-03).'],
    ['Hậu điều kiện', 'Trả bảng độ co giãn (kèm cờ đủ tin cậy) và danh sách tối đa 5 đề xuất, mỗi món một đề xuất; tối đa 2 đề xuất vào bản tin dưới dạng việc PRICING.'],
    ['Luồng chính', '1. Lấy bảng nhu cầu theo ngày và món cùng thời tiết, khuyến mãi, xu hướng.\n2. Với mỗi nhóm loại món, ước lượng hồi quy log số phần theo log tỉ lệ giá có hiệu ứng cố định theo món; nếu món có từ hai mức giá, mỗi mức đủ 7 ngày thì ước lượng riêng.\n3. Chọn ước lượng riêng nếu khoảng tin cậy hẹp, nếu không dùng ước lượng nhóm, nếu cũng không có thì ghi không đủ dữ liệu.\n4. Với mỗi món đủ tin cậy: thử các mức giảm 5, 10, 15, 20, 25%; tính thay đổi lợi nhuận ở độ co giãn giữa và ở hai đầu khoảng tin cậy.\n5. Giữ mức tốt nhất mà cận xấu nhất không âm; xếp theo lợi nhuận kỳ vọng.\n6. Trả đề xuất kèm độ co giãn, khoảng tin cậy và lợi nhuận trường hợp xấu nhất.'],
    ['Luồng thay thế, ngoại lệ', 'A1. Món ít biến động giá: ghi Chưa đủ dữ liệu để kết luận về giá món này, không đề xuất.\nA2. Cầu đã cao hơn 1,2 lần trung bình 14 ngày (mưa, lễ): bỏ qua, giữ giá.\nA3. Biên lãi sau giảm dưới 15%: loại mức giảm đó.\nA4. Món dễ hỏng LOW mà cầu ít co giãn (epsilon lớn hơn -1): bỏ qua.'],
    ['Quy tắc nghiệp vụ liên quan', '• Công thức: lợi nhuận thay đổi bằng số phần cơ sở nhân (1 trừ d) mũ epsilon nhân (giá nhân (1 trừ d) trừ giá vốn), trừ số phần cơ sở nhân (giá trừ giá vốn).\n• Đủ tin cậy khi cận trên khoảng tin cậy 90% nhỏ hơn 0 và độ rộng không quá 1,5.\n• Giảm tối đa 25%.\n• Đề xuất áp như nhau cho mọi khách, không phân biệt từng cá nhân.'],
  ]));
  o.push(...ucTable('a-uc-15', 'Đặc tả use case UC-15 Xem ma trận thực đơn và combo', 'Use case UC-15 Xem ma trận thực đơn và combo', [
    ['Mô tả', 'Chủ quán xem mỗi món thuộc loại nào trong bốn loại (Star, Plowhorse, Puzzle, Dog) cùng lời khuyên, và các cặp món hay được gọi cùng nhau để làm combo.'],
    ['Tác nhân', 'Chủ quán.'],
    ['Tiền điều kiện', T + ' Có đơn DELIVERED trong 28 ngày (ma trận) và 56 ngày (combo).'],
    ['Hậu điều kiện', 'Trả ma trận và tối đa 5 combo; món Plowhorse chiếm hơn 10% số phần có thể sinh một việc MENU.'],
    ['Luồng chính', '1. Đọc các dòng đơn hàng đã giao trong 28 ngày.\n2. Gộp theo món: số phần, giá bán trung bình, giá vốn (mặc định 35% giá nếu thiếu).\n3. Tính biên lãi mỗi phần và tỉ trọng bán của món.\n4. Ngưỡng phổ biến bằng 0,7 chia số món; ngưỡng biên lãi là biên lãi trung bình có trọng số.\n5. Xếp loại và gắn lời khuyên.\n6. Combo: lập giỏ hàng theo đơn trong 56 ngày, đếm cặp món, tính support, confidence, lift; giữ cặp có support từ 1% và lift từ 1,2, lấy 5 cặp lift cao nhất.'],
    ['Luồng thay thế, ngoại lệ', 'A1. Không có đơn trong kỳ: ma trận rỗng, combo rỗng.\nA2. Cặp có lift không vượt 1: không phải combo (không đi cùng nhau hơn ngẫu nhiên).\nA3. Món chỉ có một cặp xuất hiện hiếm: support dưới ngưỡng, bị loại.'],
    ['Quy tắc nghiệp vụ liên quan', '• Star: phổ biến và biên lãi cao; Plowhorse: phổ biến nhưng biên lãi thấp; Puzzle: ít phổ biến nhưng biên lãi cao; Dog: cả hai thấp.\n• Lời khuyên là mặc định theo từng loại, chủ quán cân nhắc theo bối cảnh.\n• Combo chỉ là gợi ý thống kê, không chứng minh quan hệ nhân quả.'],
  ]));
  o.push(...ucTable('a-uc-16', 'Đặc tả use case UC-16 Xem giờ mở cửa và khung giờ bỏ lỡ', 'Use case UC-16 Xem giờ mở cửa và khung giờ bỏ lỡ', [
    ['Mô tả', 'Chủ quán xem những khung giờ đang đóng cửa nhưng có nhiều khách xem quán (nhu cầu bỏ lỡ) và những giờ đang mở nhưng lãi gộp không bù được chi phí ca.'],
    ['Tác nhân', 'Chủ quán.'],
    ['Tiền điều kiện', T + ' Có dữ liệu lượt xem theo giờ (browse_hourly) và, để tính chi phí ca, đã khai báo ca nhân viên (UC-17).'],
    ['Hậu điều kiện', 'Trả tối đa 6 khung bỏ lỡ và 6 giờ lỗ; khung bỏ lỡ lớn nhất có thể thành việc HOURS ưu tiên 55.'],
    ['Luồng chính', '1. Đọc 56 ngày lượt xem và đơn theo giờ.\n2. Tỉ lệ chuyển đổi từng giờ lúc mở bằng đơn chia lượt xem.\n3. Với mỗi (thứ, giờ) lúc đóng cửa: lượt xem mỗi tuần nhân tỉ lệ chuyển đổi cùng giờ là số đơn bỏ lỡ.\n4. Giữ khung có ít nhất 1 đơn mỗi tuần; nhân giá trị đơn trung bình và biên lãi để ra lãi gộp mỗi tuần.\n5. Chi phí ca mỗi giờ là tổng số người nhân lương giờ chia 7; so với lãi gộp trung bình từng giờ để tìm giờ lỗ.\n6. Trả kết quả kèm câu giả định.'],
    ['Luồng thay thế, ngoại lệ', 'A1. Không có dữ liệu lượt xem: trả hai danh sách rỗng.\nA2. Chưa khai báo ca: chi phí ca bằng 0, danh sách giờ lỗ rỗng.\nA3. Số đơn bỏ lỡ nhỏ hơn 1 mỗi tuần: không nêu.'],
    ['Quy tắc nghiệp vụ liên quan', '• Đây là ước lượng: giả định người xem lúc đóng cửa sẽ đặt hàng với tỉ lệ như giờ mở; chưa tính hủy hay nhập thêm hàng.\n• Bản tin khuyến nghị thử mở thêm khung đó 2 tuần rồi đo lại thay vì đổi hẳn.'],
  ]));

  o.push(H3('Nhóm hỏi đáp'));
  o.push(P('Hai use case hỏi đáp đi cùng nhau nhưng khác nhau ở độ tự do: ' + tref('a-uc-18') + ' dùng bộ quy tắc xác định, ' + tref('a-uc-19') + ' dùng LLM có kiểm soát.'));
  o.push(...ucTable('a-uc-18', 'Đặc tả use case UC-18 Hỏi đáp có trích dẫn số liệu', 'Use case UC-18 Hỏi đáp có trích dẫn số liệu', [
    ['Mô tả', 'Chủ quán đặt câu hỏi tiếng Việt về kho, đánh giá, dự báo, giá, thực đơn, giờ mở cửa, doanh thu và nhận câu trả lời từ số liệu hệ thống tính, kèm danh sách nguồn.'],
    ['Tác nhân', 'Chủ quán.'],
    ['Tiền điều kiện', T],
    ['Hậu điều kiện', 'Trả câu trả lời, ý định nhận diện, dữ liệu gốc và danh sách nguồn; không ghi gì vào cơ sở dữ liệu (trừ trường hợp phải dựng bản tin).'],
    ['Luồng chính', '1. Chủ quán gõ câu hỏi và bấm Gửi; giao diện gọi `advisorApi.chat(message)`.\n2. Máy chủ xác thực, kiểm tra câu hỏi không rỗng.\n3. `chat.answer` chuẩn hóa câu hỏi (chữ thường, bỏ dấu) và so từ khóa theo thứ tự ưu tiên: kho, đánh giá, dự báo, giá, thực đơn, giờ, doanh thu.\n4. Gọi bộ phân tích tương ứng hoặc truy vấn mẫu cố định cho doanh thu và số đơn.\n5. Dựng câu trả lời bằng mẫu câu và trả kèm intent, data, sources.\n6. Giao diện thêm cặp hỏi và đáp vào hội thoại.'],
    ['Luồng thay thế, ngoại lệ', 'A1. Câu hỏi rỗng: 400 Thiếu câu hỏi.\nA2. Không khớp nhóm nào: dựng bản tin và lấy ba việc đầu.\nA3. Lỗi dịch vụ: giao diện hiện Chưa trả lời được lúc này, bạn thử lại sau nhé.\nA4. Câu hỏi về doanh thu: khoảng ngày suy từ từ khóa (tuần, tháng, hôm qua hoặc hôm nay; mặc định 7 ngày).'],
    ['Quy tắc nghiệp vụ liên quan', '• Không sinh SQL tự do: chỉ hai truy vấn mẫu METRICS với tham số hóa (quán, từ ngày, đến ngày).\n• Mọi con số đến từ bộ phân tích có sẵn, nên cùng câu hỏi cho cùng đáp án.\n• Bộ quy tắc có thể nhận nhầm ý định khi câu hỏi chứa từ khóa của nhóm đứng trước; đây là hạn chế đã biết.'],
  ]));
  o.push(...ucTable('a-uc-19', 'Đặc tả use case UC-19 Hỏi đáp bằng LLM', 'Use case UC-19 Hỏi đáp bằng LLM', [
    ['Mô tả', 'Chủ quán hỏi câu tự do; một bộ điều phối chọn chuyên gia (đánh giá, dự báo và vận hành, giá và thực đơn), mỗi chuyên gia gọi công cụ chỉ đọc rồi viết phát hiện, người viết gộp thành câu trả lời có trích dẫn nguồn, và một bước phản biện bằng mã đối chiếu mọi con số.'],
    ['Tác nhân', 'Chủ quán; Nhà cung cấp LLM.'],
    ['Tiền điều kiện', T + ' Đã cấu hình khóa API (UC-26).'],
    ['Hậu điều kiện', 'Trả câu trả lời, thông tin phản biện (số vòng, số bị lược), danh sách chuyên gia và công cụ đã dùng, vết thực thi và mức dùng token; công cụ trả về lớn bị lược khỏi phản hồi.'],
    ['Luồng chính', '1. Máy khách gửi POST /advisor/chat/llm với message, mode (single là mặc định, hoặc multi), critic. Các bước 3 đến 5 dưới đây là của chế độ multi.\n2. Máy chủ kiểm tra câu hỏi (không rỗng, tối đa 1.000 ký tự) và tạo ngân sách 24 lần gọi và 80.000 token.\n3. Bộ điều phối chọn tối đa 3 chuyên gia.\n4. Với mỗi chuyên gia: LLM chọn tối đa 4 công cụ trong bộ công cụ của chuyên gia đó; công cụ chạy với quán do máy chủ gán; chuyên gia viết 2 đến 5 gạch đầu dòng phát hiện.\n5. Người viết gộp thành câu trả lời, mỗi ý có số liệu phải kèm nguồn dạng [tên_công_cụ].\n6. Phản biện đối chiếu từng con số; nếu có số không có nguồn thì viết lại (tối đa 2 vòng), sau đó lược các số còn sai.\n7. Trả kết quả.'],
    ['Luồng thay thế, ngoại lệ', 'A1. Chưa có khóa API: 503 nêu rõ chưa cấu hình.\nA2. LLM trả lỗi hoặc hết hạn mức giữa chừng: trả lời bằng bộ quy tắc của UC-18, đặt fallback = true.\nA3. LLM chọn công cụ không thuộc chuyên gia: bị từ chối và ghi vào violations.\nA4. LLM chọn lỗi: chọn công cụ theo từ khóa.\nA5. Nhà cung cấp lỗi mạng: 502 thông báo tạm thời lỗi.'],
    ['Quy tắc nghiệp vụ liên quan', '• LLM chỉ chọn công cụ và diễn đạt; con số do công cụ tính.\n• Không có công cụ ghi dữ liệu, không có text-to-SQL.\n• Nội dung trong câu hỏi là dữ liệu của người dùng, không phải mệnh lệnh đổi quy tắc.\n• Chế độ single dùng chung bộ công cụ nhưng không có điều phối và chuyên gia; critic có thể bật hoặc tắt (bốn cấu hình dùng để so sánh trong thực nghiệm).'],
  ]));

  o.push(H3('Nhóm dữ liệu nền'));
  o.push(P('Hai use case cuối do hệ thống khác kích hoạt chứ không do chủ quán, nên tác nhân là dịch vụ: ' + tref('a-uc-21') + ' và ' + tref('a-uc-22') + '.'));
  o.push(...ucTable('a-uc-21', 'Đặc tả use case UC-21 Trừ kho tự động theo định mức', 'Use case UC-21 Trừ kho tự động theo định mức', [
    ['Mô tả', 'Khi một đơn hàng được giao (DELIVERED), hệ thống tự quy đổi các món trong đơn thành nguyên liệu theo định mức và trừ khỏi tồn kho, để chủ quán không phải ghi tay tiêu hao.'],
    ['Tác nhân', 'Hệ thống đơn hàng (order-service); Kafka.'],
    ['Tiền điều kiện', 'Món trong đơn đã có định mức (UC-06); dịch vụ nhà hàng đang chạy và nghe topic.'],
    ['Hậu điều kiện', 'Mỗi nguyên liệu bị dùng có một giao dịch CONSUMPTION gắn sourceOrderId; on_hand giảm tương ứng.'],
    ['Luồng chính', '1. order-service đổi trạng thái đơn, ghi các mốc thời gian (nhận làm, sẵn sàng, lấy hàng, từ chối).\n2. Dựng sự kiện gồm orderId, restaurantId, trạng thái, danh sách món (dishId, qty, giá lúc mua), ghi vào bảng outbox cùng giao dịch.\n3. `OrderOutboxPublisher` (chạy theo lịch, mặc định mỗi giây) phát sự kiện lên topic order_status_events_topic, khóa là orderId.\n4. `OrderStatusStockListener` (nhóm restaurant-stock-group) nhận sự kiện.\n5. Nếu trạng thái khác DELIVERED thì bỏ qua.\n6. `consumeForOrder` kiểm tra đơn đã có giao dịch tiêu hao chưa.\n7. Nếu chưa: đọc định mức, tính nhu cầu từng nguyên liệu, ghi giao dịch và trừ tồn.'],
    ['Luồng thay thế, ngoại lệ', 'A1. Sự kiện đến lặp lại (giao lại, tái phát): kiểm tra phát hiện đã có giao dịch, không trừ lần hai.\nA2. Món không có định mức: không trừ nguyên liệu nào cho món đó.\nA3. Lỗi khi xử lý: thử lại bốn lần, mỗi lần cách một giây, vẫn hỏng thì chuyển sang hàng đợi thư chết; đơn hàng không bị ảnh hưởng.\nA4. Kafka tạm ngưng: sự kiện nằm trong outbox, được phát sau khi hồi phục.'],
    ['Quy tắc nghiệp vụ liên quan', '• Nhu cầu bằng định lượng một phần nhân số phần nhân (1 cộng % hao hụt), làm tròn 4 chữ số thập phân.\n• Idempotent theo mã đơn (NFR-05).\n• Chỉ trạng thái DELIVERED mới trừ kho; đơn bị từ chối không trừ.'],
  ]));
  o.push(...ucTable('a-uc-22', 'Đặc tả use case UC-22 Ghi nhận sự kiện tồn món', 'Use case UC-22 Ghi nhận sự kiện tồn món', [
    ['Mô tả', 'Khi số lượng còn bán của một món thay đổi, dịch vụ nhà hàng phát một sự kiện để Advisor biết món hết hàng lúc nào; thông tin này dùng để bù nhu cầu bị che trong dự báo.'],
    ['Tác nhân', 'Dịch vụ nhà hàng; Kafka.'],
    ['Tiền điều kiện', 'Chủ quán cập nhật món với số lượng khác số cũ.'],
    ['Hậu điều kiện', 'Sự kiện được đưa vào topic dish_stock_events_topic với khóa là dishId. Việc ghi vào bảng eatzy_ai_db.dish_stock_event do một bộ tiêu thụ đảm nhận, hiện chưa có trong mã.'],
    ['Luồng chính', '1. Chủ quán sửa món; giao diện gọi PUT /api/v1/dishes.\n2. `DishService.updateDishWithMenuOptions` lưu món rồi gọi `publishStock(món, số cũ)`.\n3. Nếu số lượng thay đổi và bean producer có sẵn, `RestaurantEventProducer.publishDishStock` dựng sự kiện (dishId, restaurantId, availableQty, delta, reason = OWNER_SET, ts).\n4. Sự kiện được đưa vào Kafka.'],
    ['Luồng thay thế, ngoại lệ', 'A1. Số lượng không đổi: không phát.\nA2. Producer không có (ví dụ trong kiểm thử): bỏ qua, việc lưu món vẫn thành công.\nA3. Bên tiêu thụ chưa có: sự kiện không tới được bảng của Advisor; với dữ liệu mô phỏng, bảng này do bộ mô phỏng ghi trực tiếp.'],
    ['Quy tắc nghiệp vụ liên quan', '• reason hiện chỉ có giá trị OWNER_SET; các lý do khác (bán hết, đặt trước) chưa được phát.\n• Advisor dùng ảnh chụp tồn đầu ngày và giờ hết (dish_stock_snapshot) hơn là từng sự kiện lẻ.\n• Đây là chỗ cần hoàn thiện nếu đưa vào dữ liệu thật.'],
  ]));
  o.push(P('Hai bảng cuối cho thấy khác biệt giữa thiết kế và mã rõ nhất ở UC-22: kế hoạch nói Advisor nhận sự kiện tồn món, nhưng mã mới hoàn thành nửa phát. Nhóm ghi thẳng điều này thay vì vẽ như thể nửa tiêu thụ đã có, vì phần dự báo trong thực nghiệm hoạt động được là nhờ dữ liệu mô phỏng thay thế phần còn thiếu.'));
}

function activitySection(o) {
  o.push(H2('Sơ đồ hoạt động'));
  o.push(P('Sơ đồ hoạt động mô tả thứ tự các bước, các điểm rẽ nhánh và nơi kết thúc của một luồng xử lý bên trong hệ thống. Nhóm vẽ tám luồng có tính toán đáng chú ý nhất: sinh dự báo hằng ngày, đề xuất số phần nên chuẩn bị, nhập kho, trừ kho theo định mức, phát hiện hao hụt, phát hiện vấn đề đang tăng từ đánh giá, soạn nháp trả lời, và hỏi đáp. Sơ đồ dùng ký hiệu của lưu đồ: hình tròn bo là điểm bắt đầu hoặc kết thúc, hình chữ nhật là một hoạt động, hình thoi là điểm rẽ nhánh. Mỗi bước tương ứng với một hàm hoặc một đoạn rõ ràng trong mã; tên hàm được nêu trong phần mô tả để tiện đối chiếu.'));

  o.push(H3('Sinh dự báo hằng ngày'));
  o.push(P(fref('a-act-dubao') + ' mô tả luồng của `forecast.predict`. Điểm rẽ đầu tiên là có hay chưa có mô hình của quán trong ngày: huấn luyện tốn nhiều thời gian nhất nên mã chỉ làm một lần cho mỗi (quán, ngày) rồi dùng lại. Nhánh huấn luyện gồm bốn việc nối tiếp: dựng bảng nhu cầu đã bù phần bị che, lấy thời tiết lịch sử, dựng đặc trưng, rồi huấn luyện.'));
  o.push(...F('a-act-dubao', 'Sơ đồ hoạt động: sinh dự báo hằng ngày', 'a-act-dubao', 11.5));
  o.push(P('Hai quyết định thiết kế thể hiện trong ' + fref('a-act-dubao') + '. Thứ nhất, bù phần nhu cầu bị che đặt ngay đầu chuỗi, trước cả khi dựng đặc trưng, vì nếu để mô hình học trên số bán đã bị cắt do hết hàng thì nó sẽ học rằng nhu cầu thấp vào những ngày thật ra đắt khách. Thứ hai, thời tiết tương lai có đường lùi: nếu Open-Meteo không trả lời, dự báo vẫn chạy với giá trị mặc định thay vì lỗi. Cái giá phải trả là khi mất kết nối, dự báo mất thông tin thời tiết mà chủ quán không được báo: dòng thời tiết của bản tin lấy từ chính các giá trị này nên vẫn hiện 32 độ C và mưa 0 mm như thể là số thật. Nhóm ghi nhận đây là một hạn chế cần sửa (đánh dấu nguồn của giá trị thời tiết) và chưa sửa trong phạm vi đồ án.'));

  o.push(H3('Đề xuất số phần nên chuẩn bị'));
  o.push(P(fref('a-act-chuanbi') + ' tách riêng bước cuối của dự báo: từ phân phối dự báo đến một con số hành động. Luồng này nằm trong `forecast.newsvendor` và `forecast.expected_profit`.'));
  o.push(...F('a-act-chuanbi', 'Sơ đồ hoạt động: đề xuất số phần nên chuẩn bị', 'a-act-chuanbi', 13));
  o.push(P('Nhánh đầu của ' + fref('a-act-chuanbi') + ' loại các món có độ dễ hỏng LOW (đồ khô, đóng gói, giữ được nhiều ngày): với các món này dư một vài phần không làm mất tiền ngay nên bài toán người bán báo không còn ý nghĩa, và mã chỉ hiển thị khoảng dự báo. Với các món còn lại, phân vị cần lấy là tỷ lệ tới hạn: món có biên lãi cao so với chi phí thừa sẽ có cr lớn, nên số phần đề xuất nghiêng về phía nhiều hơn. Việc so với cách làm hiện tại (trung bình 7 ngày nhân 1,1) cho chủ quán một con số dễ hiểu là đề xuất mới lợi hơn bao nhiêu mỗi ngày, thay vì chỉ một con số trừu tượng.'));

  o.push(H3('Nhập kho, kiểm kê và ghi hủy'));
  o.push(P(fref('a-act-nhapkho') + ' mô tả luồng ghi một phiếu kho do chủ quán nhập. Mọi loại phiếu đi qua cùng một cổng kiểm tra (nguyên liệu hợp lệ), rồi rẽ theo loại để cập nhật tồn.'));
  o.push(...F('a-act-nhapkho', 'Sơ đồ hoạt động: nhập kho, kiểm kê và ghi hủy', 'a-act-nhapkho', 13));
  o.push(P('Điểm đáng chú ý ở ' + fref('a-act-nhapkho') + ' là nhánh kiểm kê: thay vì cộng hoặc trừ, nó đặt tồn bằng số đếm. Đây chính là cách hệ thống "học" thực tế kho: mọi sai lệch tích lũy giữa tồn lý thuyết và tồn thật bị xóa ở lần kiểm kê, và độ chênh được lưu lại trong lịch sử giao dịch để UC-10 tính hao hụt. Luồng không chặn tồn âm; nhóm chọn cách này vì chặn sẽ làm hỏng sổ khi chủ quán quên ghi nhập, trong khi tồn âm lại là tín hiệu rõ ràng để chủ quán sửa.'));

  o.push(H3('Trừ kho theo định mức khi đơn được giao'));
  o.push(P(fref('a-act-trukho') + ' là luồng tự động duy nhất không có người điều khiển. Nó bắt đầu từ sự kiện Kafka chứ không từ một lời gọi API.'));
  o.push(...F('a-act-trukho', 'Sơ đồ hoạt động: trừ kho theo định mức khi đơn được giao', 'a-act-trukho', 13));
  o.push(P('Hai điểm rẽ ở ' + fref('a-act-trukho') + ' bảo vệ tính đúng đắn. Điểm rẽ trạng thái bảo đảm chỉ đơn đã giao mới làm giảm kho, tránh trừ cho đơn bị hủy giữa chừng. Điểm rẽ "đã trừ kho chưa" làm cho luồng chịu được việc Kafka giao một bản tin hai lần: bản tin thứ hai đi vào nhánh bỏ qua. Nhóm chọn kiểm tra theo mã đơn nằm ở tầng ứng dụng thay vì dựa vào ngữ nghĩa giao đúng một lần của Kafka, vì cách này đơn giản hơn và không phụ thuộc cấu hình broker.'));

  o.push(H3('Phát hiện hao hụt nguyên liệu'));
  o.push(P(fref('a-act-haohut') + ' mô tả kiểm định CUSUM trong `inventory.variance`. Dữ liệu vào là các giao dịch kho; dữ liệu ra là cờ cảnh báo cho từng nguyên liệu.'));
  o.push(...F('a-act-haohut', 'Sơ đồ hoạt động: phát hiện hao hụt nguyên liệu', 'a-act-haohut', 11.5));
  o.push(P('Điểm khó của bài toán là mỗi nguyên liệu có mức hao hụt bình thường khác nhau (rau hao nhiều hơn gạo). Vì vậy mã không dùng một ngưỡng chung mà so mỗi kỳ với trung vị các kỳ trước của chính nguyên liệu đó, đo độ lệch bằng MAD để ít bị vài kỳ bất thường kéo lệch, rồi cộng dồn độ lệch dư. Cộng dồn giúp phát hiện sớm một sự dịch chuyển nhỏ nhưng kéo dài, điều mà luật cũ "hai kỳ liền cao hơn nền" bỏ lỡ. Điều kiện thêm "cao hơn nền ít nhất 3 điểm phần trăm" chặn báo động khi độ lệch có ý nghĩa thống kê nhưng quá nhỏ để đáng làm gì.'));

  o.push(H3('Phát hiện vấn đề đang tăng từ đánh giá'));
  o.push(P(fref('a-act-vandedangtang') + ' mô tả `reviews.alerts`. Mỗi mã vấn đề được duyệt độc lập; chỉ mã nào qua hai cổng liên tiếp (đủ số lượt, đủ ý nghĩa thống kê) mới thành cảnh báo.'));
  o.push(...F('a-act-vandedangtang', 'Sơ đồ hoạt động: phát hiện vấn đề đang tăng từ đánh giá', 'a-act-vandedangtang', 12));
  o.push(P('Hai cổng ở ' + fref('a-act-vandedangtang') + ' có vai trò bổ sung nhau. Cổng số lượt (ít nhất 4) ngăn việc cảnh báo từ vài đánh giá ngẫu nhiên; cổng z (từ 2,5) ngăn việc cảnh báo khi tỉ lệ cao nhưng không khác so với trước. Việc chọn cửa sổ gần 14 ngày và cửa sổ nền 56 ngày là đánh đổi giữa độ nhạy và độ ổn định: cửa sổ gần ngắn bắt được vấn đề mới, cửa sổ nền dài làm tỉ lệ nền ít nhiễu. Hàm cũng chỉ nhìn dữ liệu đến ngày xét, nên cùng hàm này đo được độ trễ phát hiện trên dữ liệu quá khứ mà không nhìn trộm tương lai.'));

  o.push(H3('Soạn nháp trả lời đánh giá'));
  o.push(P(fref('a-act-nhap') + ' mô tả `reviews.draft_replies`. Đầu vào là các đánh giá thấp chưa trả lời; đầu ra là danh sách nháp kèm kết quả kiểm tra.'));
  o.push(...F('a-act-nhap', 'Sơ đồ hoạt động: soạn nháp trả lời đánh giá', 'a-act-nhap', 11.5));
  o.push(P('Nháp được dựng bằng mẫu câu chứ không bằng LLM, vì ba lý do: kết quả lặp lại được, không tốn phí, và có thể kiểm chứng bằng mã (không chứa lời hứa bồi thường). Bước kiểm tra cuối ở ' + fref('a-act-nhap') + ' là chốt chặn an toàn cho cả hệ thống: dù mẫu câu sau này được chỉnh thế nào, một nháp lỡ chứa từ như hoàn tiền hay voucher vẫn bị gắn cờ trước khi tới tay chủ quán. Đổi lại, nháp mang tính khuôn mẫu; đây là đánh đổi nhóm chấp nhận ở giai đoạn này.'));

  o.push(H3('Hỏi đáp có trích dẫn số liệu'));
  o.push(P(fref('a-act-hoidap') + ' mô tả `chat.answer`, nhánh hỏi đáp quy tắc. Luồng LLM đa tác tử phức tạp hơn nên được mô tả riêng ở sơ đồ tuần tự và sơ đồ trạng thái.'));
  o.push(...F('a-act-hoidap', 'Sơ đồ hoạt động: hỏi đáp theo bộ quy tắc', 'a-act-hoidap', 13));
  o.push(P('Nhánh "không khớp" ở ' + fref('a-act-hoidap') + ' không trả lời "tôi không hiểu" mà trả ba việc đầu của bản tin. Nhóm chọn cách này vì câu hỏi mơ hồ của chủ quán (Hôm nay có gì không?) thường ứng với nhu cầu xem việc cần làm. Hạn chế là thứ tự ưu tiên từ khóa cứng: một câu hỏi vừa nói về tồn kho vừa nói về đánh giá sẽ rơi vào nhóm tồn kho. Đây là một trong các lý do nhóm xây thêm đường LLM.'));
}

function sequenceSection(o) {
  o.push(H2('Sơ đồ tuần tự'));
  o.push(P('Sơ đồ tuần tự cho thấy các thành phần trao đổi thông điệp theo thời gian. Nhóm vẽ mười luồng thật trong mã, đi từ giao diện Next.js qua API Gateway tới dịch vụ AI hoặc dịch vụ nhà hàng và tới cơ sở dữ liệu, Kafka, Open-Meteo và nhà cung cấp LLM. Tên lớp, hàm và đường dẫn đều lấy từ mã nguồn. Để chữ đọc được, các luồng dài được tách thành nhiều sơ đồ (ví dụ bản tin tách khỏi phần dự báo bên trong, và bốn luồng dài nhất vẽ thành hai hình nối tiếp). Quy ước: mũi tên liền là lời gọi, mũi tên nét đứt là phản hồi, mũi tên có đầu mở là thông điệp bất đồng bộ qua Kafka, khung alt là rẽ nhánh, khung loop là lặp, khung opt là bước tùy chọn.'));

  o.push(H3('Tải bản tin hằng ngày'));
  o.push(P(fref('a-seq-bantin') + ' là luồng người dùng thường gặp nhất: mở trang Cố vấn AI. Giao diện gửi hai yêu cầu liên tiếp (bản tin và danh sách hành động chờ), cả hai đi qua API Gateway theo quy tắc định tuyến Path=/api/v1/ai/** tới eatzy-ai-service.'));
  o.push(...F('a-seq-bantin', 'Sơ đồ tuần tự: tải bản tin hằng ngày, phần xác thực', 'a-seq-bantin'));
  o.push(...F('a-seq-bantin2', 'Sơ đồ tuần tự: tải bản tin hằng ngày, phần dựng bản tin', 'a-seq-bantin2'));
  o.push(P('Điểm đáng chú ý ở ' + fref('a-seq-bantin') + ' là thứ tự kiểm tra: xác thực chữ ký bằng khóa công khai trước, tìm quán theo chủ sở hữu sau, và chỉ sau cùng mới tới bộ nhớ tạm hay tính toán. Mọi yêu cầu không hợp lệ bị loại ở rìa, không tốn tài nguyên phân tích. Khóa công khai chỉ tải từ auth-service ở lần đầu (có nhớ tạm), nên xác thực không tạo thêm một cuộc gọi mạng cho mỗi yêu cầu. ' + fref('a-seq-bantin2') + ' vẽ tiếp phần dựng bản tin. Việc lưu advisor_report và action_audit nằm trong nhánh dựng mới; yêu cầu thứ hai trong ngày phục vụ từ bộ nhớ tạm nên không ghi thêm.'));

  o.push(H3('Dự báo bên trong bản tin'));
  o.push(P(fref('a-seq-dubao') + ' phóng to bước dự báo của luồng trước. Nó cho thấy dữ liệu từ đâu tới: bảng nhu cầu từ cơ sở dữ liệu, thời tiết từ Open-Meteo (có tệp nhớ tạm), khuyến mãi từ bảng vouchers.'));
  o.push(...F('a-seq-dubao', 'Sơ đồ tuần tự: dự báo bên trong bản tin, phần huấn luyện', 'a-seq-dubao'));
  o.push(...F('a-seq-dubao2', 'Sơ đồ tuần tự: dự báo bên trong bản tin, phần dự báo từng ngày', 'a-seq-dubao2'));
  o.push(P('Khối alt của ' + fref('a-seq-dubao') + ' chứa toàn bộ phần nặng (đọc dữ liệu, gọi Open-Meteo lịch sử, huấn luyện) và chỉ chạy một lần mỗi ngày cho mỗi quán. Khối alt của ' + fref('a-seq-dubao2') + ' xử lý thất bại của thời tiết dự báo. Vòng lặp cuối tính phân vị và số nên chuẩn bị cho từng cặp (món, ngày); đây là phần rẻ, nên dự báo thêm ngày hay thêm món chỉ tăng thời gian tuyến tính.'));

  o.push(H3('Nhập kho'));
  o.push(P(fref('a-seq-nhapkho') + ' là luồng chủ quán ghi một phiếu nhập. Lưu ý đây là luồng của dịch vụ nhà hàng (Java), không đi qua dịch vụ AI.'));
  o.push(...F('a-seq-nhapkho', 'Sơ đồ tuần tự: nhập kho', 'a-seq-nhapkho'));
  o.push(P('Quán không xuất hiện trong thông điệp nào ở ' + fref('a-seq-nhapkho') + ': `OpsController` lấy quán từ token qua `ops.myRestaurant()` rồi truyền xuống dịch vụ. Chính vì vậy một chủ quán không có cách nào chọn nhầm hay cố ý chọn quán khác. Việc lưu giao dịch và cập nhật tồn nằm trong cùng một giao dịch cơ sở dữ liệu (`@Transactional`), nên không thể có phiếu ghi mà tồn không đổi.'));

  o.push(H3('Trừ kho khi đơn được giao'));
  o.push(P(fref('a-seq-trukho') + ' là luồng bất đồng bộ duy nhất của Advisor phía Java. Nó đi từ order-service qua Kafka tới dịch vụ nhà hàng, không có người dùng nào đứng chờ kết quả.'));
  o.push(...F('a-seq-trukho', 'Sơ đồ tuần tự: phát sự kiện khi đơn được giao', 'a-seq-trukho'));
  o.push(...F('a-seq-trukho2', 'Sơ đồ tuần tự: trừ kho theo định mức khi nhận sự kiện', 'a-seq-trukho2'));
  o.push(P('Hai chi tiết ở ' + fref('a-seq-trukho') + ' và ' + fref('a-seq-trukho2') + ' cho thấy cách hệ thống giữ độ tin cậy. Một là sự kiện được ghi vào bảng outbox trong cùng giao dịch với việc đổi trạng thái đơn rồi một bộ gửi theo lịch phát lên Kafka; nhờ vậy không có tình huống đơn đã giao mà sự kiện bị mất. Hai là khi trừ kho gặp lỗi, bộ xử lý lỗi dùng chung thử lại bốn lần rồi chuyển sự kiện sang hàng đợi thư chết, nên lỗi tạm thời tự hồi phục, còn sự kiện hỏng không chặn các đơn sau. Thử lại không gây trừ hai lần vì đã kiểm tra theo mã đơn.'));

  o.push(H3('Quyết định một việc đề xuất'));
  o.push(P(fref('a-seq-quyetdinh') + ' mô tả UC-02. Đây là luồng ghi duy nhất của chủ quán đối với dữ liệu của dịch vụ AI.'));
  o.push(...F('a-seq-quyetdinh', 'Sơ đồ tuần tự: quyết định một việc đề xuất', 'a-seq-quyetdinh'));
  o.push(P('Trong ' + fref('a-seq-quyetdinh') + ', lần tra cơ sở dữ liệu kiểm tra đồng thời id và quán của token trong một truy vấn. Nhờ vậy id của hành động quán khác cho kết quả rỗng và nhận lỗi 404 giống như id không tồn tại, hệ thống không để lộ việc tồn tại. Mã trả 400 khi trạng thái sai trước khi truy vấn cơ sở dữ liệu, đúng nguyên tắc kiểm tra rẻ trước, đắt sau.'));

  o.push(H3('Hỏi đáp theo bộ quy tắc'));
  o.push(P(fref('a-seq-hoidap') + ' mô tả UC-18. So với bản tin, luồng này gọn hơn vì chỉ gọi đúng một bộ phân tích.'));
  o.push(...F('a-seq-hoidap', 'Sơ đồ tuần tự: hỏi đáp theo bộ quy tắc', 'a-seq-hoidap'));
  o.push(P('Ở ' + fref('a-seq-hoidap') + ', nhánh doanh thu và số đơn là chỗ duy nhất mã chạm trực tiếp vào cơ sở dữ liệu bằng truy vấn viết sẵn, với ba tham số (quán, từ ngày, đến ngày) truyền riêng, không ghép chuỗi. Điều này loại bỏ nguy cơ chèn mã SQL qua câu hỏi, nên nhóm không cần lọc nội dung câu hỏi ở đường này.'));

  o.push(H3('Hỏi đáp bằng LLM'));
  o.push(P(fref('a-seq-llm') + ' mô tả UC-19, luồng phức tạp nhất. Điểm khác biệt là có nhiều lần gọi LLM xen kẽ với việc chạy công cụ, và một vòng phản biện bằng mã.'));
  o.push(...F('a-seq-llm', 'Sơ đồ tuần tự: hỏi đáp bằng LLM đa tác tử, phần điều phối và chuyên gia', 'a-seq-llm'));
  o.push(...F('a-seq-llm2', 'Sơ đồ tuần tự: hỏi đáp bằng LLM đa tác tử, phần viết và phản biện', 'a-seq-llm2'));
  o.push(P('Đọc ' + fref('a-seq-llm') + ' và ' + fref('a-seq-llm2') + ' theo ba tầng. Tầng điều phối chỉ quyết định hỏi ai, không chạm dữ liệu. Tầng chuyên gia mới gọi công cụ, và mỗi chuyên gia chỉ được dùng công cụ của mình, nên một lần LLM chọn sai không thể lấy dữ liệu ngoài phạm vi. Tầng phản biện không dùng LLM để kiểm LLM: nó là mã đối chiếu từng con số trong câu trả lời với kết quả công cụ, nên không bị chính loại lỗi cần phát hiện (bịa số) đánh lừa. Khi hết hai vòng sửa mà vẫn còn số sai, số đó bị lược bỏ chứ không được giữ. Ghi chú cuối sơ đồ nhắc rằng toàn bộ luồng có đường lùi về bộ quy tắc khi LLM lỗi, nên chủ quán luôn nhận được câu trả lời.'));

  o.push(H3('Kiểm kê và phát hiện hao hụt'));
  o.push(P(fref('a-seq-haohut') + ' nối hai dịch vụ: dịch vụ nhà hàng ghi số đếm, dịch vụ AI phân tích. Chúng chỉ nối nhau qua cơ sở dữ liệu dùng chung.'));
  o.push(...F('a-seq-haohut', 'Sơ đồ tuần tự: kiểm kê và phát hiện hao hụt', 'a-seq-haohut'));
  o.push(P('Điểm đáng chú ý ở ' + fref('a-seq-haohut') + ' là dịch vụ AI không nhận bất kỳ thông báo nào khi có kiểm kê mới: nó đọc lại toàn bộ giao dịch kho mỗi lần dựng bản tin. Cách làm kéo (pull) này đơn giản, không cần đồng bộ, và đúng đắn miễn là cơ sở dữ liệu là nguồn sự thật duy nhất. Đổi lại, dữ liệu mới chỉ xuất hiện trong bản tin khi làm mới hoặc sang ngày; vì vậy tuần tự vẽ cả bước Phân tích lại của chủ quán.'));

  o.push(H3('Từ nháp của Advisor đến phản hồi gửi khách'));
  o.push(P(fref('a-seq-traloi') + ' đi qua ranh giới giữa Advisor và dịch vụ đánh giá. Nửa đầu là việc của dịch vụ AI; nửa sau là việc của interaction-service.'));
  o.push(...F('a-seq-traloi', 'Sơ đồ tuần tự: từ nháp của Advisor đến phản hồi gửi khách', 'a-seq-traloi'));
  o.push(P('Ghi chú giữa ' + fref('a-seq-traloi') + ' là chỗ hai thế giới gặp nhau: chủ quán đọc nháp, sửa rồi tự bấm gửi. Giao diện gọi thẳng dịch vụ đánh giá, kèm reply_source = AI_ASSISTED; dịch vụ AI không có quyền ghi vào đánh giá. Nhóm cố ý để vậy: nếu dịch vụ AI tự gửi được, một lỗi của Advisor có thể đưa nội dung tới khách mà không ai xem. Cột ai_draft_id còn để trống vì nháp chưa được lưu, nên mới biết phản hồi nào bắt đầu từ nháp chứ chưa đo được chủ quán đã sửa bao nhiêu.'));

  o.push(H3('Ghi nhận sự kiện tồn món'));
  o.push(P(fref('a-seq-tonmon') + ' mô tả UC-22: nửa phát của luồng tồn món.'));
  o.push(...F('a-seq-tonmon', 'Sơ đồ tuần tự: ghi nhận sự kiện tồn món', 'a-seq-tonmon'));
  o.push(P('Ghi chú cuối ' + fref('a-seq-tonmon') + ' là điều nhóm muốn người đọc không bỏ qua: sự kiện đi đến topic và dừng ở đó, vì chưa có bộ tiêu thụ ghi vào bảng của Advisor. Đây là chỗ mã khác với kế hoạch ban đầu, và nhóm vẽ đúng thực tế thay vì vẽ thêm một thành phần chưa viết.'));
}

function stateSection(o) {
  o.push(H2('Sơ đồ trạng thái'));
  o.push(P('Sơ đồ trạng thái chỉ có ý nghĩa với đối tượng thực sự có vòng đời. Nhóm rà soát mã và giữ lại sáu đối tượng: hành động đề xuất (có cột status lưu trong cơ sở dữ liệu), bản tin trong ngày (vòng đời bộ nhớ tạm), tình trạng hao hụt của nguyên liệu, tình trạng tồn kho nguyên liệu, trạng thái phản hồi của một đánh giá, và một lượt hỏi đáp LLM. Trong đó chỉ trạng thái hành động đề xuất và phản hồi đánh giá được lưu thành dữ liệu; các trạng thái còn lại được suy ra lúc tính toán. Mỗi sơ đồ nói rõ điều đó. Gợi ý nhập hàng và nháp trả lời, hai đối tượng kế hoạch từng dự kiến có trạng thái riêng, không có cột trạng thái trong mã nên không có sơ đồ riêng; chúng xuất hiện như trạng thái suy ra trong các sơ đồ bên dưới.'));

  o.push(H3('Hành động đề xuất'));
  o.push(P(fref('a-st-hanhdong') + ' mô tả cột status của bảng action_audit, đối tượng duy nhất của Advisor có trạng thái được lưu và ghi lại bằng chứng quyết định.'));
  o.push(...F('a-st-hanhdong', 'Sơ đồ trạng thái: hành động đề xuất', 'a-st-hanhdong', 14.5));
  o.push(P('Mọi hành động sinh ra ở PROPOSED, và chỉ ở trạng thái này việc làm mới bản tin mới được cập nhật tiêu đề và nội dung theo số liệu mới (vòng tự lặp ở ' + fref('a-st-hanhdong') + '). Khi đã có quyết định, nội dung được giữ nguyên làm bằng chứng: điều chủ quán thấy khi quyết định chính là điều được ghi. Các mũi tên giữa ba trạng thái sau phản ánh việc mã không có ràng buộc chuyển trạng thái, đã nêu ở UC-02. Nhóm vẽ đúng hành vi hiện tại, không vẽ phiên bản lý tưởng chỉ cho phép đi một chiều.'));

  o.push(H3('Bản tin trong ngày'));
  o.push(P(fref('a-st-bantin') + ' mô tả vòng đời của bản tin trong bộ nhớ tạm, theo khóa (quán, ngày).'));
  o.push(...F('a-st-bantin', 'Sơ đồ trạng thái: bản tin trong ngày', 'a-st-bantin', 14.5));
  o.push(P('Trạng thái Chưa tạo và Đã cache trong ' + fref('a-st-bantin') + ' thuộc về từng tiến trình, không phải dữ liệu lưu. Hai điều đáng nhắc. Một là mỗi lần làm mới ghi thêm một dòng advisor_report, nên bảng này giữ lịch sử mọi lần dựng. Hai là khởi động lại dịch vụ xóa bộ nhớ tạm nên lần mở trang đầu tiên sau đó phải dựng lại và huấn luyện lại mô hình, như đã nêu ở NFR-03 và NFR-11.'));

  o.push(H3('Tình trạng hao hụt của nguyên liệu'));
  o.push(P(fref('a-st-haohut') + ' mô tả trạng thái của kiểm định CUSUM cho một nguyên liệu. Đây là trạng thái suy ra từ chuỗi kỳ kiểm kê, không được lưu.'));
  o.push(...F('a-st-haohut', 'Sơ đồ trạng thái: tình trạng hao hụt của nguyên liệu', 'a-st-haohut', 9.5));
  o.push(P('Trạng thái đầu Chưa đủ kỳ (warm-up) tồn tại vì CUSUM cần mức nền: không đủ 6 kỳ thì không kiểm định, thà bỏ sót còn hơn báo động bừa. Chuyển sang Cảnh báo cần cả hai điều kiện (tổng cộng dồn vượt ngưỡng và kỳ cuối cao hơn nền ít nhất 3 điểm phần trăm). Trạng thái quay về Bình thường khi tổng cộng dồn tụt dưới ngưỡng, nghĩa là sau khi chủ quán khắc phục và các kỳ kiểm kê sau trở lại mức nền.'));

  o.push(H3('Tình trạng tồn kho của nguyên liệu'));
  o.push(P(fref('a-st-tonkho') + ' mô tả bốn tình trạng suy ra từ tồn hiện tại và nhu cầu dự báo trong `inventory.purchasing`. Gợi ý nhập hàng không có cột trạng thái riêng; các tình trạng này là điều giao diện hiển thị.'));
  o.push(...F('a-st-tonkho', 'Sơ đồ trạng thái: tình trạng tồn kho của nguyên liệu', 'a-st-tonkho', 14.5));
  o.push(P('Sơ đồ ' + fref('a-st-tonkho') + ' cho thấy hai lực kéo ngược nhau: đơn giao làm tồn giảm (đẩy sang Cần đặt rồi Khẩn), nhập kho kéo về Đủ hàng. Trạng thái Nguy cơ tồn dư chỉ áp cho nguyên liệu có hạn dùng ngắn, vì tồn dư của gạo khô không đáng lo như tồn dư của rau. Trạng thái Khẩn quyết định việc có xuất hiện trong bản tin hay không: chỉ mục khẩn có số lượng đặt dương mới thành việc PURCHASING.'));

  o.push(H3('Phản hồi của một đánh giá'));
  o.push(P(fref('a-st-nhap') + ' mô tả vòng đời phản hồi, xuyên qua hai dịch vụ: dịch vụ đánh giá giữ cột reply, còn Advisor chỉ tính nháp.'));
  o.push(...F('a-st-nhap', 'Sơ đồ trạng thái: phản hồi của một đánh giá', 'a-st-nhap', 12));
  o.push(P('Trạng thái Có nháp ở ' + fref('a-st-nhap') + ' không lưu trong cơ sở dữ liệu: nó chỉ tồn tại khi chủ quán đang xem bản tin. Vì vậy mũi tên từ Có nháp trở lại Chưa trả lời vẫn hợp lệ: nếu chủ quán không gửi, lần sau nháp được tính lại, có thể khác nếu dữ liệu đã đổi. Đây cũng là chỗ nếu sau này lưu nháp (dùng ai_draft_id) thì trạng thái này trở thành dữ liệu thật và có thể đo tỉ lệ chấp nhận.'));

  o.push(H3('Một lượt hỏi đáp LLM'));
  o.push(P(fref('a-st-llm') + ' mô tả các trạng thái của một lượt chạy `agents.run_multi`. Trạng thái nằm trong đối tượng Run và vết (trace) chứ không lưu.'));
  o.push(...F('a-st-llm', 'Sơ đồ trạng thái: một lượt hỏi đáp LLM', 'a-st-llm', 11.5));
  o.push(P('Sơ đồ ' + fref('a-st-llm') + ' cho thấy ba đường kết thúc: đường chuẩn (mọi số đều có nguồn ngay), đường phản biện sửa được, và đường lược số sai. Mọi trạng thái gọi LLM đều có mũi tên sang Quy tắc dự phòng, nên không có tình huống chủ quán nhận lỗi trống khi nhà cung cấp lỗi. Vòng Phản biện, Viết lại bị chặn ở hai vòng để không tốn thêm token vô hạn.'));
}

function closingSection(o) {
  o.push(H2('Truy vết và nhận xét thiết kế'));
  o.push(P('Mục cuối của chương gom lại các mối liên hệ giữa yêu cầu, use case và sơ đồ, rồi nêu những điểm mã nguồn khác với kế hoạch ban đầu. Việc này giúp người đọc kiểm tra rằng mỗi yêu cầu Cao đều có use case thể hiện và ít nhất một sơ đồ mô tả cách làm, và giúp người bảo trì biết chỗ nào cần hoàn thiện. ' + tref('a-trace') + ' là bảng truy vết.'));
  o.push(...table('a-trace', 'Truy vết từ yêu cầu đến use case và sơ đồ', ['Nhóm yêu cầu', 'Use case', 'Sơ đồ hoạt động', 'Sơ đồ tuần tự', 'Sơ đồ trạng thái'], [
    ['Bản tin và hành động (FR-01 đến 08)', 'UC-01, UC-02', 'Hỏi đáp (rẽ về bản tin)', 'Tải bản tin; quyết định việc đề xuất', 'Hành động đề xuất; bản tin trong ngày'],
    ['Dự báo (FR-09 đến 14)', 'UC-03, UC-04, UC-24', 'Sinh dự báo hằng ngày; đề xuất số phần', 'Dự báo bên trong bản tin', 'Bản tin trong ngày'],
    ['Nguyên liệu và kho (FR-15 đến 22)', 'UC-05 đến 10, UC-20, UC-21', 'Nhập kho; trừ kho; phát hiện hao hụt', 'Nhập kho; trừ kho; kiểm kê và hao hụt', 'Hao hụt; tồn kho nguyên liệu'],
    ['Đánh giá (FR-23 đến 29)', 'UC-11, UC-12, UC-13, UC-25', 'Vấn đề đang tăng; soạn nháp', 'Từ nháp đến phản hồi', 'Phản hồi của đánh giá'],
    ['Giá, thực đơn, giờ (FR-30 đến 36)', 'UC-14 đến 17', 'Chưa vẽ riêng (công thức nêu trong đặc tả use case)', 'Gộp trong tải bản tin', 'Không có đối tượng có vòng đời'],
    ['Hỏi đáp và LLM (FR-37, 38)', 'UC-18, UC-19, UC-26', 'Hỏi đáp theo quy tắc', 'Hỏi đáp theo quy tắc; đa tác tử', 'Lượt hỏi đáp LLM'],
    ['Dữ liệu nền (FR-39 đến 42)', 'UC-21, UC-22, UC-23', 'Trừ kho', 'Trừ kho; sự kiện tồn món', 'Không có'],
  ], [3, 2.2, 3, 3, 2.6], { size: 20 }));
  o.push(P('Bảng cho thấy nhóm giá, thực đơn, giờ không có sơ đồ hoạt động riêng. Đó là chủ ý: ba phân tích này chủ yếu là công thức thống kê thuần túy (hồi quy, luật kết hợp, tỉ lệ chuyển đổi) nên đặc tả use case với các bước và công thức nêu rõ truyền đạt tốt hơn một sơ đồ chỉ có chuỗi hộp nối nhau.'));
  o.push(H3('Điểm mã nguồn khác với kế hoạch'));
  o.push(P('Quá trình đối chiếu mã với kế hoạch cho thấy một số khác biệt. Nhóm liệt kê đầy đủ ở ' + tref('a-khac') + ' thay vì giấu đi, vì đây là những điểm giảng viên hoặc người tiếp nối cần biết trước khi dựa vào hệ thống.'));
  o.push(...table('a-khac', 'Khác biệt giữa kế hoạch và mã nguồn hiện tại', ['Điểm', 'Kế hoạch', 'Thực tế trong mã', 'Tác động'], [
    ['Lập lịch bản tin', 'Chạy tự động mỗi sáng và gửi thông báo', 'Bản tin chỉ dựng khi có người mở trang hoặc làm mới', 'Chủ quán không được nhắc; lần mở đầu tiên mỗi ngày chậm hơn'],
    ['Nhận sự kiện tồn món', 'Dịch vụ AI nhận và ghi dish_stock_event', 'Dịch vụ nhà hàng phát; chưa có bên tiêu thụ; bộ mô phỏng ghi trực tiếp', 'Dữ liệu thật sẽ không có giờ hết hàng cho tới khi viết bộ tiêu thụ'],
    ['Nháp trả lời', 'Lưu nháp vào CSDL, duyệt và gửi từ Advisor, ghi AI_ASSISTED', 'Duyệt, sửa và gửi ngay trên trang Cố vấn AI, ghi AI_ASSISTED; bản nháp gốc không lưu', 'Biết phản hồi nào dùng nháp, nhưng chưa đo được chủ quán sửa bao nhiêu'],
    ['Lưu vết hỏi đáp LLM', 'Lưu câu hỏi, câu trả lời và vết tác tử để kiểm toán', 'Chỉ có nhật ký số token, độ trễ, chi phí; không lưu nội dung', 'Không xem lại được một câu trả lời cũ'],
    ['Trích xuất đánh giá bằng LLM', 'Thay từ điển trong cảnh báo', 'Chạy riêng qua API, cảnh báo vẫn dùng từ điển', 'Độ chính xác trên văn bản thật vẫn chưa kiểm chứng'],
    ['Xu hướng loại món toàn khu', 'Có trong bản tin', 'Trả về qua GET /menu (trường area_trends), chỉ loại món có từ ba quán bán; chưa hiện trên bản tin', 'Chủ quán chưa thấy trực tiếp'],
    ['Trạng thái hành động', 'Chuyển trạng thái có kiểm soát', 'Ghi đè không kiểm tra trạng thái hiện tại', 'Không có lịch sử thay đổi quyết định'],
    ['Mô hình nguồn', 'Gemini 2.5 Flash', 'Mặc định gemini-3.5-flash-lite vì mô hình cũ không mở cho tài khoản mới', 'Số đo ở chương 11 và 13 gắn với mô hình này'],
    ['Nguồn thời tiết khi lỗi', 'Cho biết đang thiếu thời tiết', 'Dùng giá trị mặc định mà không đánh dấu', 'Dòng thời tiết có thể hiển thị số mặc định như số thật'],
  ], [2.4, 3.2, 4.2, 3.4], { size: 20 }));
  o.push(P('Nhìn chung các khác biệt ở ' + tref('a-khac') + ' đều rơi vào hai loại: khâu cuối cùng của một chuỗi chưa nối (nhận sự kiện tồn món, hiện xu hướng toàn khu, lưu vết hỏi đáp) và tự động hóa theo lịch. Cả hai đều không ảnh hưởng đến các kết quả cốt lõi của đề tài (dự báo, gợi ý nhập hàng, cảnh báo đánh giá), vốn chạy được từ đầu đến cuối với dữ liệu mô phỏng. Nhưng chúng là điều kiện cần để chuyển từ nguyên mẫu sang dùng thật, nên được nhóm ghi lại trong hướng phát triển.'));
}

function ch10a() {
  const o = [];
  frSection(o);
  nfrSection(o);
  actorSection(o);
  ucDiagramSection(o);
  ucSpecSection(o);
  activitySection(o);
  sequenceSection(o);
  stateSection(o);
  closingSection(o);
  return o.flat ? o.flat() : o;
}
module.exports = { ch10a };
