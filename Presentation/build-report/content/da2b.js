// da2b.js - chương 9 (phương pháp đề xuất)
const L = require('./lib');
const { P, H1, H2, H3, H4, bullets, numbered, table, figure, eq, mr, frac, sub, sup, code, note, tref, fref, eref, Paragraph, TextRun, AlignmentType } = L;
const FIG = require('path').join(__dirname, '..', 'figs') + '/';
const SHOT = 'C:/Users/OWNER/source/Eatzy/eatzy_microservices/.local/shots/';

function ch4() {
  const o = [];
  o.push(H1('CHƯƠNG 5: PHƯƠNG PHÁP ĐỀ XUẤT VÀ THIẾT KẾ HỆ THỐNG'));
  o.push(H2('4.1. Kiến trúc tổng thể'));
  o.push(P('Advisor không tạo hệ thống mới mà gắn vào kiến trúc vi dịch vụ của Eatzy. Dữ liệu vận hành (nguyên liệu, định mức, ca làm, giờ mở cửa) nằm ở dịch vụ nhà hàng; mốc thời gian của đơn nằm ở dịch vụ đơn hàng; đánh giá và phản hồi nằm ở dịch vụ tương tác. Các thay đổi quan trọng được phát qua Kafka theo mẫu outbox. Dịch vụ AI (Python, FastAPI, cổng 8089) đọc dữ liệu, tính toán và trả kết quả qua cổng API; ứng dụng chủ quán gọi cổng API bằng mã JWT của chủ quán.'));
  o.push(...figure('arch', 'Kiến trúc của Eatzy Advisor trong hệ thống Eatzy', FIG + 'fig-arch.png', { width: 610 }));
  o.push(...table('svc', 'Vai trò của các dịch vụ liên quan đến Advisor', ['Dịch vụ', 'Cổng', 'Vai trò với Advisor'], [
    ['Cổng API (gateway)', '8080', 'Định tuyến /api/v1/ai/**; không giới hạn thời gian phản hồi cho tuyến AI'],
    ['Xác thực (auth)', '8081', 'Cấp JWT; công khai khóa kiểm tra (JWKS) để dịch vụ AI tự xác thực'],
    ['Nhà hàng (restaurant)', '8082', 'Món, nguyên liệu, định mức, tồn kho, giờ mở cửa, ca làm; phát sự kiện tồn món'],
    ['Đơn hàng (order)', '8083', 'Đơn và mốc thời gian (nhận, xong, lấy hàng); phát sự kiện trạng thái đơn'],
    ['Thanh toán (payment)', '8086', 'Voucher, thêm khung giờ và ngày áp dụng cho khuyến mãi theo giờ'],
    ['Tương tác (interaction)', '8087', 'Đánh giá, phản hồi của chủ quán, nguồn phản hồi (tay hay AI)'],
    ['AI (ai-service)', '8089', 'Mô hình dự báo, quy tắc, bản tin, hỏi đáp; ghi bảng của riêng nó'],
  ], [3, 1, 7], { zebra: 1, center: [1] }));
  o.push(H2('4.2. Luồng xử lý từ dữ liệu đến quyết định'));
  o.push(...figure('flow', 'Luồng dữ liệu của Advisor: từ sự kiện vận hành, qua bộ phân tích, đến đề xuất chủ quán duyệt', FIG + 'fig-flow.png', { width: 610 }));
  o.push(P('Mỗi sáng (hoặc khi chủ quán mở trang) hệ thống dựng một **bản tin**: gom các kết quả của từng bộ phân tích, xếp theo điểm ưu tiên (vấn đề đánh giá đang tăng, hao hụt, đặt hàng gấp, rồi mới đến giá, giờ mở cửa và thực đơn) và lưu vào bảng `advisor_report` để tra lại. Mỗi đề xuất có thể được “Đã áp dụng” hoặc “Bỏ qua”; quyết định ghi vào bảng `action_audit` cùng người quyết định và thời điểm. Nếu bản tin trong ngày được dựng lại, đề xuất đã quyết định giữ nguyên trạng thái và số liệu lúc quyết định để làm bằng chứng; giao diện ghi “Đã xử lý”. Khóa của đề xuất có kèm ngày, nên một vấn đề chưa hết sẽ được nêu lại vào hôm sau.'));
  o.push(H2('4.3. Bộ dự báo nhu cầu và số phần nên chuẩn bị'));
  o.push(...figure('fc', 'Quy trình dự báo: từ đơn đã giao đến số phần nên chuẩn bị', FIG + 'fig-fc.png', { width: 610 }));
  o.push(H3('4.3.1. Bù nhu cầu bị che'));
  o.push(P('Từ ảnh chụp tồn món theo ngày (`dish_stock_snapshot`, có giờ hết hàng), với mỗi ngày có món hết hàng ở giờ h*, nhu cầu ngày đó được ước lượng bằng số bán chia cho phần tỷ trọng đơn của quán đã trôi qua tính đến h* (lấy từ đường cong đơn theo giờ của chính quán). Tỷ lệ bù bị chặn ở mức 3 để không phóng đại các ngày hết hàng sớm. Tác động của bước này được đo ở mục 13.5. Bước này nhằm tránh vòng lặp “ít bán nên nấu ít, nấu ít nên hết sớm”.'));
  o.push(H3('4.3.2. Mô hình dự báo'));
  o.push(P('Mỗi quán có **một mô hình LightGBM** với hàm mất mát Poisson, huấn luyện trên lịch sử món–ngày của quán đó. Cách làm này tránh để quán lớn lấn át quán nhỏ và cho phép hai quán cùng loại có hành vi khác nhau. Các nhóm đặc trưng nêu ở ' + tref('feat') + '.', { keepNext: true }));
  o.push(...table('feat', 'Các nhóm đặc trưng của mô hình dự báo', ['Nhóm', 'Đặc trưng', 'Lý do'], [
    ['Lịch', '`dow` (thứ), `dom` (ngày trong tháng), `early_month`, `is_holiday`, `is_shopping`, `is_lunar` (rằm, mùng 1), `is_exam`', 'Nhu cầu có chu kỳ tuần và tháng; các ngày đặc biệt lệch khỏi chu kỳ'],
    ['Thời tiết', '`rain_mm`, `rain_hours`, `tmax`, `app_max` (nhiệt độ cảm nhận lớn nhất)', 'Câu hỏi nghiên cứu CH1; dùng giá trị đã đo khi huấn luyện, giá trị dự báo khi suy luận'],
    ['Sự kiện', '`match_imp` (độ lớn trận bóng đá trong ngày, 0 nếu không có)', 'Tối có trận lớn, quán ăn vặt và gà rán đông hơn'],
    ['Giá, khuyến mãi', '`price_ratio` (giá bán so với giá trung vị của món), `promo` (có chiến dịch hay không)', 'Cầu phụ thuộc giá'],
    ['Lịch sử gần', '`roll7` (trung bình 7 ngày trước), `roll_dow` (trung bình 4 ngày cùng thứ gần nhất), đều tính trên nhu cầu đã bù', 'Mức nền và xu hướng'],
    ['Món', '`dish_code` (biến phân loại)', 'Để mô hình học riêng từng món trong quán'],
  ], [2.2, 5.6, 4.2], { zebra: 1 }));
  o.push(P('Tổng cộng có 17 đặc trưng, đều biết được trước ngày cần dự báo nên không có rò rỉ thông tin tương lai. Giá trị dự báo μ (kỳ vọng) được kết hợp với tham số phân tán α, ước lượng trên 21 ngày cuối của tập huấn luyện bằng một mô hình phụ không nhìn thấy 21 ngày đó, để tạo phân phối nhị thức âm, từ đó lấy P10, P50 và P90. Thời gian huấn luyện cho 15 quán khoảng một phút nên mô hình được huấn luyện lại mỗi ngày ở lần gọi đầu tiên và lưu trong bộ nhớ đệm đến hết ngày.'));
  o.push(H3('4.3.3. Số phần nên chuẩn bị (newsvendor)'));
  o.push(P('Với mỗi món, cᵤ = giá − giá vốn, cₒ = giá vốn × (1 − tỷ lệ thu hồi), τ = cᵤ/(cᵤ + cₒ) (công thức ' + eref('2.4') + '). Số phần đề xuất là phân vị τ của phân phối NB đã dự báo. Một ví dụ: món giá 45.000 đ, vốn 15.750 đ (35%), không thu hồi: cᵤ = 29.250, cₒ = 15.750, τ = 0,65, nên đề xuất cao hơn dự báo giữa (P50), đúng với trực giác rằng bỏ lỡ một đơn tốn hơn nấu thừa một phần.'));
  o.push(...figure('news', 'Minh họa newsvendor: phân vị chọn theo tỷ lệ chi phí thiếu và thừa', FIG + 'fig-news.png', { width: 560 }));
  o.push(H2('4.4. Quản lý nguyên liệu'));
  o.push(H3('4.4.1. Mô hình dữ liệu và định mức'));
  o.push(P('Mỗi món có một **định mức** (BOM) liệt kê nguyên liệu, số lượng mỗi phần và tỷ lệ hao hụt chế biến. Nguyên liệu gắn với nhà cung cấp, quy cách gói, số lượng đặt tối thiểu, thời gian giao, giờ chốt đơn và hạn dùng. Khi đơn đã giao, hệ thống tự trừ tồn theo định mức; chủ quán nhập hàng (phiếu nhập), hủy đồ hỏng và kiểm kê định kỳ. Nhờ đó tồn lý thuyết luôn tính lại được từ nhật ký giao dịch.'));
  o.push(H3('4.4.2. Gợi ý nhập hàng'));
  o.push(P('Nhu cầu nguyên liệu mỗi ngày trong 3 ngày tới bằng tổng, qua các món, của (số phần chuẩn bị × định mức × (1 + hao hụt)). Mức cần có theo công thức ' + eref('2.5') + ': d × (thời gian giao + ngày dự phòng + 1). Số cần đặt = mức cần có − tồn hiện tại, làm tròn lên theo gói và không dưới mức tối thiểu của nhà cung cấp. Nguyên liệu có thời gian giao dài hơn số ngày còn lại được gắn nhãn “khẩn”; nguyên liệu mau hỏng mà tồn vượt quá 1,2 lần nhu cầu trong hạn dùng được gắn nhãn “nguy cơ dư”.'));
  o.push(...figure('inv', 'Minh họa theo dõi tồn kho: tồn lý thuyết, kiểm kê và mốc đặt hàng', FIG + 'fig-inv.png', { width: 600 }));
  o.push(H3('4.4.3. Phát hiện hao hụt'));
  o.push(P('Giữa hai lần kiểm kê liên tiếp, tồn lý thuyết = tồn đầu kỳ + nhập − tiêu hao theo định mức − hủy. Sai lệch = tồn đếm được − tồn lý thuyết; tỷ lệ hao hụt kỳ đó = −sai lệch / tiêu hao. Một khuyết điểm của cách làm đơn giản là định mức khai báo thường lệch thường xuyên một mức nhỏ, gây cảnh báo nhầm kéo dài. Vì vậy mọi so sánh đều dựa trên **mức nền riêng của chính nguyên liệu đó**, không dựa trên số tuyệt đối.'));
  o.push(P('Bản đầu tiên dùng luật đơn giản: cảnh báo khi hai kỳ gần nhất cùng cao hơn hẳn mức nền. Luật này ít báo nhầm nhưng phải chờ đủ hai lần kiểm kê, tức gần hai tuần. Nhóm thay bằng kiểm định **CUSUM một phía** [18], vốn sinh ra để phát hiện sớm một dịch chuyển nhỏ nhưng kéo dài trong chuỗi quan trắc. Với tỷ lệ hao hụt rᵢ của kỳ i, mức nền mᵢ là trung vị và độ lệch σᵢ là MAD × 1,4826 của các kỳ trước nó (sàn 0,01):'));
  o.push(eq([sub('z', 'i'), mr(' = '), frac([sub('r', 'i'), mr(' − '), sub('m', 'i')], [sub('σ', 'i')]), mr(',    '), sub('C', 'i'), mr(' = max(0, '), sub('C', 'i−1'), mr(' + '), sub('z', 'i'), mr(' − k)')], '4.1'));
  o.push(P('Hệ thống cảnh báo khi Cᵢ > h **và** kỳ đó cao hơn mức nền ít nhất 3 điểm phần trăm, với k = 0,5, h = 5 và 6 kỳ khởi động. Dùng trung vị và MAD thay cho trung bình và độ lệch chuẩn để vài kỳ đã nhiễm hao hụt không kéo mức nền lên theo. Điều kiện 3 điểm phần trăm loại các dịch chuyển có ý nghĩa thống kê nhưng không đáng để chủ quán bận tâm. Tham số được chọn trên bộ dữ liệu sinh lần trước rồi đo lại trên bộ dữ liệu sinh lại; so sánh hai luật nằm ở mục 13.12.'));
  o.push(H2('4.5. Phân tích đánh giá'));
  o.push(...figure('rev', 'Luồng phân tích đánh giá: từ văn bản đến nháp trả lời', FIG + 'fig-rev.png', { width: 610 }));
  o.push(H3('4.5.1. Trích xuất vấn đề'));
  o.push(P('Văn bản được chuyển về chữ thường, bỏ dấu và chuẩn hóa. Tên món được loại ra trước khi khớp để tránh nhầm (ví dụ “Gà sốt cay” không bị tính là “quá cay”). Mười ba mã vấn đề được nhận bằng biểu thức chính quy: SAUCE_SPILL, BOX_DAMAGED, BLAND, TOO_SALTY, TOO_SPICY, LATE, COLD_FOOD, SMALL, EXPENSIVE, RUDE, NOT_FRESH, MISSING_ITEM, DIRTY. Một bộ quy tắc phủ định xử lý các cụm “không mặn”, “không nguội”, “chưa trễ”. Đánh giá từ 4 sao trở lên còn được gắn nhãn khen (ngon, đầy đặn, giá hợp lý, tươi).'));
  o.push(H3('4.5.2. Phát hiện vấn đề đang tăng'));
  o.push(P('Với mỗi mã, hệ thống so tỷ lệ đánh giá có chữ chứa mã đó trong 14 ngày gần nhất (k₁ trên n₁) với 56 ngày trước đó (k₀ trên n₀) bằng kiểm định z (công thức ' + eref('2.6') + '). Cảnh báo được phát khi z ≥ 2,5 và có ít nhất 4 lượt gần đây nhắc đến mã đó. Ngưỡng 2,5 cao hơn mức 1,96 thường dùng vì mỗi lần quét kiểm định cả 13 mã cho mỗi quán, ngưỡng thấp sẽ sinh nhiều cảnh báo nhầm. Hệ thống chỉ nhìn dữ liệu đến ngày đang xét, nên có thể chạy lại cho một ngày bất kỳ trong quá khứ để đo độ trễ.'));
  o.push(H3('4.5.3. Sổ tay hành động và nháp trả lời'));
  o.push(P('Mỗi mã vấn đề gắn với một mục trong sổ tay: khía cạnh, mức nghiêm trọng, các nguyên nhân thường gặp, các hành động đề xuất và vài câu hỏi để chủ quán kiểm tra (ví dụ “có phiếu nhập từ nhà cung cấp mới cùng thời điểm không?”). Nháp trả lời được ghép từ các mẫu theo giọng của quán (thân thiện, trang trọng, ngắn gọn) và theo vấn đề; bước kiểm tra tự động bảo đảm nháp không hứa bồi thường, hoàn tiền hay tặng voucher và không dài quá mức. Chủ quán đọc, sửa nếu cần rồi bấm gửi ngay trên trang Cố vấn AI; phản hồi gửi từ nháp được ghi nguồn `AI_ASSISTED` để sau này so được với phản hồi viết tay.'));
  o.push(H2('4.6. Giá, thực đơn và giờ mở cửa'));
  o.push(H3('4.6.1. Độ co giãn giá và đề xuất khuyến mãi'));
  o.push(P('Với mỗi món có ít nhất hai mức giá, mỗi mức đủ 7 ngày, hệ thống hồi quy log–log nhu cầu theo giá, có kiểm soát thứ trong tuần, mưa, khuyến mãi và xu hướng dài hạn, sai số chuẩn HC1 và khoảng tin cậy 90%. Món không đủ mức giá riêng thì dùng ước lượng gộp của nhóm loại món (có hiệu ứng cố định theo món). Chỉ những món mà giá thật sự đã thay đổi trong lịch sử và khoảng tin cậy hẹp mới được coi là “tin cậy”; các món còn lại chỉ nêu là chưa đủ dữ liệu. Đề xuất khuyến mãi chọn mức giảm trong {5, 10, 15, 20, 25}% sao cho lãi gộp dự kiến không thấp hơn lãi gộp ban đầu và biên còn lại ≥ 15%; hệ thống từ chối đề xuất khi không mức nào thỏa.'));
  o.push(H3('4.6.2. Ma trận thực đơn và combo'));
  o.push(P('Món được xếp vào bốn nhóm theo ma trận Kasavana–Smith trên 28 ngày gần nhất: bán chạy nếu số phần ≥ 70% mức đều chia; lãi cao nếu lãi gộp mỗi phần ≥ trung bình thực đơn. Combo được đề xuất từ các cặp món xuất hiện chung trong cùng đơn với độ hỗ trợ ≥ 1% và lift ≥ 1,2 (công thức ' + eref('2.7') + ').'));
  o.push(...figure('menu', 'Ma trận thực đơn Kasavana–Smith và hành động gợi ý cho từng nhóm', FIG + 'fig-menu.png', { width: 600 }));
  o.push(H3('4.6.3. Giờ mở cửa'));
  o.push(P('Phân tích dùng 56 ngày gần nhất và trả lời hai câu hỏi ngược nhau. **Đang bỏ lỡ giờ nào?** Với mỗi ô (thứ, giờ) lúc quán đóng cửa, số đơn bỏ lỡ được ước lượng bằng lượt xem trang quán (bảng `browse_hourly`) nhân tỷ lệ chuyển đổi cùng giờ khi quán mở; ô nào ước được từ 1 đơn mỗi tuần thì nêu ra kèm lãi gộp ước tính. **Đang mở lỗ giờ nào?** Với mỗi giờ trong khung mở cửa, lãi gộp trung bình của giờ đó được so với chi phí ca làm mỗi giờ; giờ có lãi gộp dưới 90% chi phí ca được liệt kê, kể cả những giờ gần như không có đơn.'));
  o.push(P('Cả hai đều là ước lượng, không phải lệnh: hệ thống nêu giả định đã dùng ngay dưới kết quả và gợi ý thử hai tuần rồi đo lại.'));
  o.push(H3('4.6.4. Xu hướng loại món và sự kiện'));
  o.push(P('Ma trận thực đơn chỉ là ảnh chụp 28 ngày, không cho biết một loại món đang lên hay đang xuống. Mô-đun `trends` bổ sung chiều thời gian: với mỗi loại món, lấy tỷ trọng số phần theo tuần trong các quán có bán loại đó, khớp đường thẳng có trọng số (nghịch đảo phương sai nhị thức) trên 6 tuần gần nhất, rồi gắn nhãn RISING hoặc DECLINING khi |z| ≥ 3 và mức thay đổi tương đối từ 15% trở lên. Vì đây là số liệu gộp nhiều quán, API chỉ trả về loại món có **ít nhất ba quán** cùng bán, để không chủ quán nào suy ra được doanh số của một đối thủ cụ thể.'));
  o.push(P('Sự kiện công khai (hiện là lịch bóng đá) nằm ở bảng `eatzy_ai_db.event` và đi vào mô hình dự báo qua đặc trưng `match_imp`. Mô hình chỉ biết lịch và độ lớn của trận, không biết trước mức tăng đơn.'));
  o.push(H2('4.7. Bản tin và hỏi đáp'));
  o.push(P('Danh sách việc trong bản tin luôn được dựng bằng mẫu câu có điền số liệu: mọi con số đi từ kết quả của các bộ phân tích. Riêng lời mở đầu có thể do mô hình ngôn ngữ lớn viết khi dịch vụ có khóa; lời đó phải qua đúng bước đối chiếu số của tác tử phản biện, nếu có số lạ hoặc nhà cung cấp lỗi thì hệ thống dùng câu dựng sẵn.'));
  o.push(P('Hỏi đáp có ba cách trả lời để chủ quán chọn. **Trả lời nhanh** nhận diện ý định bằng từ khóa đã bỏ dấu (ví dụ “nhập”, “đánh giá”, “giảm giá”), gọi đúng bộ phân tích và trả lời bằng mẫu câu kèm tên nguồn; câu không khớp ý định nào được trả lời bằng ba việc đầu của bản tin. **Hỏi AI** (mặc định khi có khóa) để mô hình ngôn ngữ lớn tự chọn công cụ rồi viết câu trả lời. **Phân tích sâu** giao câu hỏi cho hệ đa tác tử, nêu nhiều thông tin liên quan hơn nhưng chậm hơn. Cả hai đều qua phản biện số liệu; cách làm được trình bày riêng ở chương 11.'));
  o.push(H2('4.8. Bảo mật và cách ly dữ liệu'));
  o.push(...bullets([
    'Dịch vụ AI tự xác thực JWT bằng khóa công khai của dịch vụ xác thực; yêu cầu thiếu hoặc sai mã bị trả 401.',
    'Mã quán (restaurant id) được lấy từ cơ sở dữ liệu theo chủ sở hữu của tài khoản đang đăng nhập, **không** nhận từ người gọi; do đó chủ quán này không thể xem quán khác.',
    'Mã nguồn dịch vụ AI chỉ đọc các cơ sở dữ liệu của dịch vụ khác và chỉ ghi vào lược đồ `eatzy_ai_db` của chính nó. Ranh giới này hiện do mã giữ, vì cấu hình chạy thử chưa tách tài khoản cơ sở dữ liệu riêng; đáp án ẩn `eatzy_sim_db` không nằm trong đường đọc của Advisor.',
    'Tuyến `/api/v1/restaurants/my/**` yêu cầu đăng nhập, bên cạnh các tuyến đọc công khai của khách.',
  ]));
  return o;
}

module.exports = { ch4 };
