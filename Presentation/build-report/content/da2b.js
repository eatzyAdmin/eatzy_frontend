// Chương 4–7, tài liệu tham khảo, phụ lục
const L = require('./lib');
const { P, H1, H2, H3, H4, bullets, numbered, table, figure, eq, mr, frac, sub, sup, code, note, tref, fref, eref, Paragraph, TextRun, AlignmentType } = L;
const FIG = require('path').join(__dirname, '..', 'figs') + '/';
const SHOT = 'C:/Users/OWNER/source/Eatzy/eatzy_microservices/.local/shots/';

function ch4() {
  const o = [];
  o.push(H1('CHƯƠNG 4: PHƯƠNG PHÁP ĐỀ XUẤT VÀ THIẾT KẾ HỆ THỐNG'));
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
  o.push(P('Từ ảnh chụp tồn món theo ngày (`dish_stock_snapshot`, có giờ hết hàng), với mỗi ngày có món hết hàng ở giờ h*, nhu cầu ngày đó được ước lượng bằng số bán chia cho phần tỷ trọng đơn của quán đã trôi qua tính đến h* (lấy từ đường cong đơn theo giờ của chính quán). Tỷ lệ bù bị chặn ở mức 3 để không phóng đại các ngày hết hàng sớm. Tác động của bước này được đo ở mục 14.5. Bước này nhằm tránh vòng lặp “ít bán nên nấu ít, nấu ít nên hết sớm”.'));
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
  o.push(P('Hệ thống cảnh báo khi Cᵢ > h **và** kỳ đó cao hơn mức nền ít nhất 3 điểm phần trăm, với k = 0,5, h = 5 và 6 kỳ khởi động. Dùng trung vị và MAD thay cho trung bình và độ lệch chuẩn để vài kỳ đã nhiễm hao hụt không kéo mức nền lên theo. Điều kiện 3 điểm phần trăm loại các dịch chuyển có ý nghĩa thống kê nhưng không đáng để chủ quán bận tâm. Tham số được chọn trên bộ dữ liệu sinh lần trước rồi đo lại trên bộ dữ liệu sinh lại; so sánh hai luật nằm ở mục 14.12.'));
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
  o.push(P('Hỏi đáp có ba cách trả lời để chủ quán chọn. **Trả lời nhanh** nhận diện ý định bằng từ khóa đã bỏ dấu (ví dụ “nhập”, “đánh giá”, “giảm giá”), gọi đúng bộ phân tích và trả lời bằng mẫu câu kèm tên nguồn; câu không khớp ý định nào được trả lời bằng ba việc đầu của bản tin. **Hỏi AI** (mặc định khi có khóa) để mô hình ngôn ngữ lớn tự chọn công cụ rồi viết câu trả lời. **Phân tích sâu** giao câu hỏi cho hệ đa tác tử, nêu nhiều thông tin liên quan hơn nhưng chậm hơn. Cả hai đều qua phản biện số liệu; cách làm được trình bày riêng ở chương 13.'));
  o.push(H2('4.8. Bảo mật và cách ly dữ liệu'));
  o.push(...bullets([
    'Dịch vụ AI tự xác thực JWT bằng khóa công khai của dịch vụ xác thực; yêu cầu thiếu hoặc sai mã bị trả 401.',
    'Mã quán (restaurant id) được lấy từ cơ sở dữ liệu theo chủ sở hữu của tài khoản đang đăng nhập, **không** nhận từ người gọi; do đó chủ quán này không thể xem quán khác.',
    'Mã nguồn dịch vụ AI chỉ đọc các cơ sở dữ liệu của dịch vụ khác và chỉ ghi vào lược đồ `eatzy_ai_db` của chính nó. Ranh giới này hiện do mã giữ, vì cấu hình chạy thử chưa tách tài khoản cơ sở dữ liệu riêng; đáp án ẩn `eatzy_sim_db` không nằm trong đường đọc của Advisor.',
    'Tuyến `/api/v1/restaurants/my/**` yêu cầu đăng nhập, bên cạnh các tuyến đọc công khai của khách.',
  ]));
  return o;
}

function ch5() {
  const o = [];
  o.push(H1('CHƯƠNG 5: HIỆN THỰC HỆ THỐNG'));
  o.push(H2('5.1. Công nghệ sử dụng'));
  o.push(...table('tech', 'Công nghệ sử dụng', ['Lớp', 'Công nghệ', 'Ghi chú'], [
    ['Dịch vụ Java', 'Spring Boot 4, Java 17/21, Gradle, Flyway', 'Cấu trúc bảng mới qua tệp migration; ddl-auto chỉ kiểm tra (validate)'],
    ['Dịch vụ AI', 'Python 3.12, FastAPI, pandas, LightGBM 4.5, statsmodels, scipy, SQLAlchemy', 'Gói cài có mã băm (`--require-hashes`), chạy bằng người dùng không đặc quyền'],
    ['Cơ sở dữ liệu', 'MariaDB (cổng 3307), Redis', 'Mỗi dịch vụ một cơ sở dữ liệu; AI có lược đồ riêng'],
    ['Hàng đợi', 'Apache Kafka, mẫu outbox', 'Sự kiện đơn và tồn món'],
    ['Giao diện', 'Next.js 14 (monorepo), React, TypeScript, Tailwind', 'Ứng dụng chủ quán `apps/restaurant`'],
    ['Bộ mô phỏng', 'Python (tools/eatzy-sim)', 'Sinh dữ liệu và đáp án ẩn'],
    ['Triển khai local', 'Docker Compose, script khởi tạo', 'Chỉ chạy trên máy phát triển'],
  ], [2.4, 4.6, 4.8], { zebra: 1 }));
  o.push(H2('5.2. Thiết kế cơ sở dữ liệu'));
  o.push(P('Các bảng mới được thêm bằng bốn tệp migration Flyway (V4 của dịch vụ nhà hàng, V3 của đơn hàng, V3 của tương tác, V2 của thanh toán). Cả bốn đã được chạy tuần tự trên một cơ sở dữ liệu MariaDB trống để bảo đảm hợp lệ.'));
  o.push(...figure('er', 'Sơ đồ quan hệ của các bảng vận hành thêm cho Advisor (dịch vụ nhà hàng)', FIG + 'fig-er.png', { width: 600 }));
  o.push(...table('db', 'Các bảng và cột mới', ['Dịch vụ', 'Bảng / cột', 'Mục đích'], [
    ['Nhà hàng', '`dishes` (giá vốn, thu hồi, độ dễ hỏng, mức tồn tối thiểu, cờ tự trừ kho…)', 'Tính lãi gộp và newsvendor'],
    ['Nhà hàng', '`suppliers`, `ingredients`, `dish_ingredients`, `ingredient_stock`', 'Nguyên liệu, định mức, tồn'],
    ['Nhà hàng', '`stock_transactions` (RECEIPT, CONSUMPTION, STOCKTAKE, WASTE, ADJUST)', 'Nhật ký kho, nền tảng của phát hiện hao hụt'],
    ['Nhà hàng', '`opening_hours`, `restaurant_closures`, `staff_shifts`', 'Giờ mở cửa, ngày nghỉ, ca làm'],
    ['Đơn hàng', '`orders` (7 cột mốc: nhận, xong, lấy hàng, từ chối, lý do…)', 'Thời gian chế biến, độ trễ'],
    ['Tương tác', '`reviews` (replied_at, reply_source, ai_draft_id, restaurant_id)', 'Phản hồi và nguồn phản hồi'],
    ['Thanh toán', '`vouchers` (khung giờ, ngày trong tuần, …)', 'Khuyến mãi theo giờ'],
    ['AI', '`advisor_report`, `action_audit`, `model_metric`, `browse_hourly`, `dish_stock_event`, `dish_stock_snapshot`', 'Kết quả, quyết định, số đo, lượt xem, tồn món'],
  ], [2, 6.8, 3.6], { zebra: 1 }));
  o.push(H2('5.3. Giao diện chủ quán'));
  o.push(P('Ứng dụng chủ quán có thêm trang **Cố vấn AI** (bản tin, đề xuất, dự báo, nhập hàng, đánh giá, giá, thực đơn) và mở rộng các trang quản lý thực đơn, kho nguyên liệu (định mức, nhập kho, kiểm kê, hủy) và ca làm. Các hình sau chụp giao diện thật với dữ liệu mô phỏng; cách chụp nêu ở chương 10.'));
  o.push(...figure('ui1', 'Trang Cố vấn AI: bản tin hằng ngày với các việc cần làm xếp theo mức cần xử lý', SHOT + 'advisor.png', { width: 400 }));
  o.push(...figure('ui2', 'Trang kho nguyên liệu: tồn, nhập, kiểm kê và trạng thái từng nguyên liệu', FIG + 'crop-inventory.png', { width: 580 }));
  o.push(...figure('ui3', 'Màn hình định mức nguyên liệu của một món', FIG + 'crop-recipe.png', { width: 580 }));
  o.push(...figure('ui4', 'Trang thực đơn có cột tồn và liên kết với định mức', FIG + 'crop-menu.png', { width: 580 }));
  o.push(H2('5.4. Các điểm kỹ thuật đáng chú ý'));
  o.push(...bullets([
    '**Sự kiện giàu thông tin qua outbox.** Khi đơn đổi trạng thái, `OrderService` ghi cột mốc (acceptedAt, readyAt, pickedUpAt…) và đưa sự kiện vào outbox trong cùng giao dịch; sự kiện tồn món đi theo cùng cách từ `DishService`.',
    '**Bộ phát sự kiện tùy chọn.** `DishService` nhận bộ phát sự kiện qua `ObjectProvider` để các kiểm thử tích hợp với ngữ cảnh rút gọn vẫn khởi động được; khi thiếu bộ phát, việc trừ tồn vẫn đúng, chỉ không phát sự kiện.',
    '**Khuyến mãi theo giờ.** `VoucherDiscountPolicy` kiểm tra khung giờ và ngày trong tuần theo giờ Việt Nam trước khi cho áp dụng, để đề xuất “giảm giá giờ vắng” trở thành voucher thật.',
    '**Khởi tạo bảng AI trong vòng đời ứng dụng.** Bảng của lược đồ AI được tạo lúc khởi động, gọi từ `lifespan` của FastAPI.',
    '**Tuyến AI dài.** Cổng API đặt `response-timeout: -1` cho tuyến AI vì lần huấn luyện đầu có thể kéo dài hơn thời gian chờ mặc định.',
  ]));
  o.push(H2('5.5. Kiểm thử'));
  o.push(P('Kết quả chạy lại sau khi gộp nhánh `main` vào nhánh Advisor (ngày 23/12/2026):', { keepNext: true }));
  o.push(...table('tests', 'Kết quả kiểm thử tự động sau khi gộp nhánh', ['Thành phần', 'Số kiểm thử', 'Kết quả'], [
    ['Dịch vụ thanh toán', '121', 'Đạt hết'],
    ['Dịch vụ đơn hàng', '740 (2 bỏ qua)', 'Đạt hết'],
    ['Dịch vụ nhà hàng', '203 (2 bỏ qua)', 'Đạt hết (sau khi sửa lỗi bộ phát sự kiện tùy chọn)'],
    ['Dịch vụ AI (pytest)', '22 (2 bỏ qua)', '20 đạt; 2 kiểm thử hạn mức Redis bị bỏ qua khi không có Redis'],
    ['Migration Flyway', '4 dịch vụ', 'Chạy tuần tự trên DB trống, đều thành công'],
    ['Giao diện (tsc)', '—', 'Còn 8 lỗi kiểu có sẵn từ trước (ref React, useZodForm…), không thuộc Advisor'],
  ], [4, 2.6, 5.4], { zebra: 1, center: [1], note: 'Dịch vụ tương tác chưa có kiểm thử Java trong repo. Chưa có kiểm thử giao diện tự động cho trang Advisor.' }));
  return o;
}

function ch6() {
  const o = [];
  o.push(H1('CHƯƠNG 6: THỰC NGHIỆM VÀ KẾT QUẢ'));
  o.push(H2('6.1. Thiết lập thực nghiệm'));
  o.push(P('Tất cả phép đo chạy bằng script `eval/run_eval.py` và `eval/run_weather_ablation.py`, ghi kết quả vào `results.json` và `weather_ablation.json` để lặp lại được. Các nguyên tắc:'));
  o.push(...bullets([
    '**Không nhìn trước tương lai.** Với mỗi thời điểm đánh giá, mô hình chỉ được dùng dữ liệu đến ngày trước đó; 14 ngày cuối của dữ liệu là tập kiểm tra.',
    '**Có mốc so sánh.** Dự báo được so với trung bình 7 ngày gần nhất và trung bình cùng thứ trong 4 tuần; chính sách chuẩn bị được so với “trung bình 7 ngày × 1,1”.',
    '**Đáp án chỉ dùng để chấm.** Script đọc bảng ẩn `sim_*`; Advisor không đọc.',
    '**Báo cáo cả kết quả không có lợi.**',
  ]));
  o.push(H2('6.2. Độ chính xác dự báo (MT1)'));
  o.push(...figure('wape', 'Sai số WAPE của mô hình và hai mốc so sánh trên 14 ngày cuối', FIG + 'fig-wape.png', { width: 600 }));
  o.push(...table('fcres', 'Kết quả dự báo trên 14 ngày cuối (trung bình 15 quán)', ['Chỉ số', 'Mô hình LightGBM', 'Trung bình 7 ngày', 'Trung bình cùng thứ'], [
    ['WAPE (thấp hơn là tốt hơn)', '0,3536', '0,3577', '0,3599'],
    ['Pinball loss, phân vị 0,5', '2,5035', '2,5269', '—'],
    ['Độ phủ khoảng 80% (mục tiêu 0,80)', '0,8162', '—', '—'],
  ], [4.6, 2.4, 2.4, 2.4], { zebra: 1, center: [1, 2, 3] }));
  o.push(P('Mô hình tốt hơn các mốc so sánh nhưng chênh lệch **nhỏ** (khoảng 1,1% so với mốc tốt nhất). Điều này hợp lý: dữ liệu mô phỏng chủ yếu có quy luật theo thứ và nhiễu NB lớn, nên một mức trung bình gần đây đã bắt được phần lớn tín hiệu. Điểm đáng giá hơn là khoảng dự báo được **hiệu chuẩn tốt**: khoảng P10–P90 phủ 81,6% quan sát, gần với kỳ vọng 80%.'));
  o.push(H2('6.3. Thời tiết có giúp dự báo không? (CH1)'));
  o.push(P('Để trả lời CH1, đề tài huấn luyện hai mô hình giống hệt nhau, một có và một không có các đặc trưng thời tiết, rồi so WAPE trên cùng 4.032 dòng món–ngày thuộc 14 ngày cuối của 15 quán.', { keepNext: true }));
  o.push(...figure('wx', 'WAPE có và không có đặc trưng thời tiết, theo điều kiện thời tiết', FIG + 'fig-wx.png', { width: 600 }));
  o.push(...table('wxres', 'Kết quả thí nghiệm thời tiết (WAPE)', ['Nhóm ngày', 'Số dòng', 'Có thời tiết', 'Không có', 'Chênh lệch'], [
    ['Tất cả các ngày', '4.032', '0,3323', '0,3327', 'Tốt hơn 0,12%'],
    ['Ngày khô (< 1 mm)', '1.536', '0,3271', '0,3301', 'Tốt hơn 0,88%'],
    ['Ngày mưa (≥ 5 mm)', '672', '0,3559', '0,3491', 'Kém hơn 1,93%'],
    ['Ngày nóng (tmax ≥ 34°C)', '0', '—', '—', 'Không có ngày nào để đo'],
  ], [3.6, 1.6, 2, 2, 2.4], { zebra: 1, center: [1, 2, 3, 4], note: 'Có 6/15 quán mô hình có thời tiết tốt hơn.' }));
  o.push(note('**Kết luận trung thực:** trên dữ liệu mô phỏng này, đặc trưng thời tiết **không** cải thiện dự báo một cách đo được; trong ngày mưa nó còn hơi kém. Không nên suy ra thời tiết vô dụng ngoài đời. Có ba lý do khiến kết quả có thể thấp hơn kỳ vọng: (1) mọi quán cùng một khu vực nên cùng một thời tiết, mô hình khó tách ảnh hưởng của thời tiết khỏi ảnh hưởng của thứ trong tuần; (2) 14 ngày kiểm tra chỉ có vài ngày mưa lớn; (3) chưa có ngày nóng nào trong khoảng đo, nên chưa kiểm được nhóm quán trà sữa (nhạy nhiệt nhất).'));
  o.push(P('Bài học thiết kế rút ra: thời tiết vẫn được giữ làm đặc trưng (không hại) và dùng để **giải thích** biến động cho chủ quán, nhưng báo cáo này không tuyên bố nó nâng độ chính xác.'));
  o.push(H2('6.4. Số phần chuẩn bị theo newsvendor (CH2, MT2)'));
  o.push(P('Mô phỏng lại 14 ngày cuối: mỗi ngày mỗi món, chính sách chuẩn (trung bình 7 ngày × 1,1) và chính sách newsvendor (phân vị τ) cùng chuẩn bị số phần, sau đó nhu cầu thật (đáp án ẩn) quyết định số bán, số thừa và số thiếu.', { keepNext: true }));
  o.push(...table('nv', 'So sánh hai chính sách chuẩn bị (tổng 15 quán, 14 ngày)', ['Chỉ số', 'Chính sách chuẩn', 'Newsvendor', 'Chênh lệch'], [
    ['Lãi gộp (đ)', '356.143.530', '356.725.420', '+0,16%'],
    ['Số phần phục vụ được', '15.135', '15.413', '+278 phần'],
  ], [3.6, 2.6, 2.6, 2.4], { zebra: 1, center: [1, 2, 3] }));
  o.push(P('Lợi ích có chiều đúng nhưng **rất nhỏ** (0,16%), nằm trong dao động ngẫu nhiên của một lần mô phỏng; đề tài không kết luận newsvendor tốt hơn một cách có ý nghĩa thống kê. Lý do: chính sách chuẩn đã dùng hệ số 1,1 nên gần với phân vị τ ≈ 0,6 của nhiều món; khác biệt thực sự sẽ lớn hơn ở các món có τ cực đoan (món rẻ vốn, lãi gộp rất cao hoặc món rất dễ hỏng).'));
  o.push(H2('6.5. Phát hiện sự cố chất lượng qua đánh giá (MT4)'));
  o.push(...figure('delay', 'Độ trễ phát hiện ba sự cố chất lượng', FIG + 'fig-delay.png', { width: 600 }));
  o.push(...table('delayres', 'Phát hiện sự cố cài sẵn', ['Kịch bản', 'Quán', 'Độ trễ phát hiện', 'Nhận định'], [
    ['S1 – sốt đổ, hộp kém', 'Gà rán A', '5 ngày', 'Phát hiện đúng mã SAUCE_SPILL'],
    ['S3 – nước dùng nhạt', 'Bún bò C', '6 ngày', 'Phát hiện đúng mã BLAND'],
    ['S14 – món mặn', 'Cơm tấm B', '3 ngày', 'Phát hiện đúng mã TOO_SALTY'],
    ['Báo nhầm', 'Cả 15 quán, 150 quán–tuần', '3/150', '2% số lần xét'],
  ], [3.8, 3, 2.2, 3.4], { zebra: 1, center: [2] }));
  o.push(P('Ba sự cố được phát hiện sau 3 đến 6 ngày kể từ lúc bắt đầu, nhanh hơn nhiều so với việc chủ quán tự đọc từng đánh giá (thường vài tuần mới thấy xu hướng). Tỷ lệ báo nhầm 2% là chấp nhận được cho một hệ chỉ nhắc nhở.'));
  o.push(H2('6.6. Chất lượng trích xuất vấn đề'));
  o.push(...figure('f1', 'F1 theo từng mã vấn đề của bộ trích xuất bằng từ điển', FIG + 'fig-f1.png', { width: 600 }));
  o.push(P('Trên 5.881 đánh giá có lời, bộ trích xuất đạt độ chính xác (precision) 1,00, độ phủ (recall) 0,908 và F1 0,952; F1 từng mã dao động 0,83 (TOO_SPICY) đến 1,00 (TOO_SALTY). **Cần đọc con số này với sự thận trọng:** văn bản đánh giá do mẫu câu sinh ra và từ điển do cùng nhóm viết, nên đây là cận trên. Chỉ số trên văn bản người viết thật (CH3) chưa đo được.'));
  o.push(H2('6.7. Phát hiện hao hụt nguyên liệu (MT3)'));
  o.push(P('Với kịch bản S9 (thất thoát đùi gà từ 23/11), hệ thống chỉ bắt được “Đùi gà” ở mốc đánh giá 08/12, tức muộn hơn kỳ vọng; ở các mốc sớm hơn nó chưa đủ hai kỳ liên tiếp vượt mức nền. Ở 14 quán còn lại, không có cờ nào được bật. Đây là sự đánh đổi có chủ ý của quy tắc “hai kỳ liên tiếp cao hơn mức nền” để giảm cảnh báo nhầm, và là điểm cần cải thiện (ví dụ dùng khoảng thời gian kiểm kê dày hơn hoặc kiểm định CUSUM).'));
  o.push(H2('6.8. Độ co giãn giá (MT5)'));
  o.push(P('Trong 96 món, 8 món có độ co giãn “tin cậy” (giá thật sự thay đổi đủ nhiều, khoảng tin cậy hẹp); với 8 món này sai số tuyệt đối trung bình so với giá trị thật của mô phỏng là 0,325. Với 50 món ước lượng được nhưng chưa đủ tin cậy, sai số trung bình là 1,679, tức không dùng được để ra quyết định. Điều này khẳng định lựa chọn thiết kế: chỉ đề xuất khuyến mãi dựa trên các món có ước lượng tin cậy, còn lại hệ thống nói rõ “chưa đủ dữ liệu, hãy chạy thử khuyến mãi có kiểm soát”.'));
  o.push(H2('6.9. Tổng hợp kết quả và hạn chế'));
  o.push(...table('summary', 'Tổng hợp mục tiêu, kết quả và độ tin cậy của kết luận', ['Nội dung', 'Kết quả', 'Độ tin cậy'], [
    ['Dự báo (MT1)', 'WAPE 0,354; phủ 81,6%', 'Tốt hơn mốc nhẹ; khoảng dự báo hiệu chuẩn tốt'],
    ['Thời tiết (CH1)', 'Không cải thiện đo được', 'Giới hạn do mô phỏng cùng khu vực'],
    ['Chuẩn bị (CH2, MT2)', 'Lãi +0,16%', 'Nhỏ, chưa có ý nghĩa thống kê'],
    ['Phát hiện sự cố (MT4)', 'Trễ 3–6 ngày; nhầm 2%', 'Tốt; sự cố do mô phỏng cài'],
    ['Hao hụt (MT3)', 'Bắt 1/1 sự cố ở mốc cuối', 'Chậm; cần cải thiện'],
    ['Trích xuất (MT4)', 'F1 0,952', 'Cận trên (văn bản sinh từ mẫu)'],
    ['Độ co giãn (MT5)', '8/96 món tin cậy, MAE 0,325', 'Hạn chế dữ liệu thay đổi giá'],
    ['LLM, đa tác tử (CH3, CH4)', 'Chưa làm', '—'],
  ], [3.4, 4, 4.4], { zebra: 1 }));
  o.push(P('**Các hạn chế chính:** (1) dữ liệu mô phỏng, một khu vực và 100 ngày; (2) văn bản đánh giá sinh từ mẫu; (3) chỉ ba kịch bản (S1, S3, S14) được đo độ trễ và một kịch bản hao hụt (S9); (4) chưa có người dùng thật để đo đề xuất nào được áp dụng; (5) chưa có kiểm thử giao diện tự động.'));
  return o;
}

function ch7() {
  const o = [];
  o.push(H1('CHƯƠNG 7: KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN'));
  o.push(H2('7.1. Kết quả đạt được'));
  o.push(...bullets([
    'Xây dựng được Eatzy Advisor chạy trọn vẹn trên hệ thống Eatzy: dữ liệu từ các dịch vụ Java, bộ phân tích Python và giao diện của chủ quán, kèm bộ mô phỏng có đáp án ẩn.',
    'Hiện thực tám nhóm chức năng và một vòng khép kín “đề xuất → chủ quán duyệt → ghi vết”.',
    'Có số đo cho từng chức năng chính, báo cáo cả kết quả không có lợi (thời tiết, newsvendor).',
    'Gộp thành công các thay đổi của nhánh `main` (Flyway, outbox, bảo mật chặt, AI viết lại) vào nhánh Advisor, kiểm thử tự động của các dịch vụ Java đều đạt.',
  ]));
  o.push(H2('7.2. Hạn chế'));
  o.push(P('Hạn chế được nêu ở mục 9.6 và 6.9. Quan trọng nhất: kết luận chỉ có giá trị trong phạm vi dữ liệu mô phỏng; chưa kiểm chứng với dữ liệu thật; chưa có mô hình ngôn ngữ lớn và hệ đa tác tử.'));
  o.push(H2('7.3. Hướng phát triển'));
  o.push(...table('future', 'Công việc tiếp theo', ['Việc', 'Mô tả', 'Điều kiện'], [
    ['Dùng LLM trích xuất khía cạnh (CH3)', 'Thay hoặc bổ sung từ điển bằng Gemini; so F1 trên 400 đánh giá do người gán nhãn', 'Khóa API; bộ gán nhãn người'],
    ['Hỏi đáp có kiểm tra con số', 'LLM chọn công cụ và diễn đạt; bước kiểm tra đối chiếu con số trích dẫn với kết quả bộ phân tích', 'Khóa API'],
    ['Hệ đa tác tử (CH4)', 'Tác tử điều phối, chuyên gia và phản biện (ví dụ LangGraph); so với một tác tử', 'Hoàn thành hai việc trên'],
    ['Mở rộng kịch bản mô phỏng', 'Cài S10–S13 (bóng đá, xu hướng món, nhu cầu khuya, giờ vắng); mở rộng khu vực', 'Thời gian'],
    ['Cải thiện phát hiện hao hụt', 'Kiểm định CUSUM, kiểm kê dày hơn', '—'],
    ['Thử với quán thật', 'Triển khai thí điểm 1–2 quán, đo tỷ lệ đề xuất được áp dụng và tác động thực', 'Quán đồng ý, dữ liệu thật'],
    ['Kiểm thử giao diện', 'Thêm kiểm thử tự động cho trang Advisor', '—'],
  ], [3.6, 6, 2.8], { zebra: 1 }));
  o.push(H2('7.4. Lời kết'));
  o.push(P('Đề tài cho thấy với dữ liệu mà một nền tảng giao đồ ăn vốn đã có, có thể xây một lớp “cố vấn” biến số liệu thành việc cụ thể cho chủ quán nhỏ, trong đó điểm cốt lõi không phải mô hình phức tạp mà là **đúng bài toán, đúng dữ liệu và trung thực về mức độ tin cậy**. Phần còn lại của kế hoạch (mô hình ngôn ngữ lớn, hệ đa tác tử, dữ liệu thật) là hướng tiếp theo, đã được xác định rõ điều kiện cần.'));
  return o;
}

function refs() {
  const o = [];
  o.push(new Paragraph({ heading: L.D.HeadingLevel.HEADING_1, pageBreakBefore: true, children: [new TextRun({ text: 'TÀI LIỆU THAM KHẢO', font: L.FONT })] }));
  const R = [
    'G. Ke et al., “LightGBM: A Highly Efficient Gradient Boosting Decision Tree,” Advances in Neural Information Processing Systems 30 (NeurIPS), 2017.',
    'M. Khouja, “The single-period (news-vendor) problem: literature review and suggestions for future research,” Omega, vol. 27, no. 5, pp. 537–553, 1999.',
    'E. A. Silver, D. F. Pyke and D. J. Thomas, Inventory and Production Management in Supply Chains, 4th ed., CRC Press, 2016.',
    'M. L. Kasavana and D. I. Smith, Menu Engineering: A Practical Guide to Menu Analysis, Hospitality Publications, 1982.',
    'R. Agrawal, T. Imieliński and A. Swami, “Mining association rules between sets of items in large databases,” ACM SIGMOD Record, vol. 22, no. 2, pp. 207–216, 1993.',
    'R. J. Hyndman and A. B. Koehler, “Another look at measures of forecast accuracy,” International Journal of Forecasting, vol. 22, no. 4, pp. 679–688, 2006.',
    'T. Gneiting and A. E. Raftery, “Strictly proper scoring rules, prediction, and estimation,” Journal of the American Statistical Association, vol. 102, no. 477, pp. 359–378, 2007.',
    'S. Makridakis, E. Spiliotis and V. Assimakopoulos, “The M5 competition: Background, organization, and implementation,” International Journal of Forecasting, vol. 38, no. 4, pp. 1325–1336, 2022.',
    'J. G. MacKinnon and H. White, “Some heteroskedasticity-consistent covariance matrix estimators with improved finite sample properties,” Journal of Econometrics, vol. 29, no. 3, pp. 305–325, 1985.',
    'A. C. Cameron and P. K. Trivedi, Regression Analysis of Count Data, 2nd ed., Cambridge University Press, 2013.',
    'VLSP 2018 Shared Task: Aspect Based Sentiment Analysis, Vietnamese Language and Speech Processing Workshop, 2018.',
    'Open-Meteo, “Historical Weather API,” https://open-meteo.com/en/docs/historical-weather-api (truy cập 12/2026).',
    'S. Newman, Building Microservices, 2nd ed., O’Reilly Media, 2021.',
    'C. Richardson, Microservices Patterns, Manning Publications, 2018 (mẫu Transactional Outbox).',
    'H. R. Varian, Intermediate Microeconomics: A Modern Approach, W. W. Norton, 2014 (độ co giãn của cầu).',
    'D. C. Montgomery và G. C. Runger, Applied Statistics and Probability for Engineers, Wiley, 2014 (kiểm định hai tỷ lệ).',
    'N. Agrawal và S. A. Smith, “Estimating negative binomial demand for retail inventory management with unobservable lost sales,” Naval Research Logistics, vol. 43, no. 6, pp. 839–861, 1996.',
  ];
  R.forEach((t, i) => o.push(new Paragraph({ children: L.runs(`[${i + 1}] ${t}`), alignment: AlignmentType.JUSTIFIED, spacing: { after: 100, line: 340 }, indent: { left: 600, hanging: 600 } })));
  o.push(note('Các tài liệu được trích dẫn theo thông tin thư mục chuẩn của từng công trình; nhóm chưa mở lại từng bài tại thời điểm viết báo cáo, nên cần đối chiếu số trang và năm xuất bản trước khi nộp bản chính thức.'));
  return o;
}

function appendix() {
  const o = [];
  o.push(H1('PHỤ LỤC'));
  o.push(H2('Phụ lục A. Các điểm cuối (endpoint) của dịch vụ AI'));
  o.push(...table('api', 'Các điểm cuối của Advisor, tiền tố /api/v1/ai/advisor', ['Phương thức', 'Đường dẫn', 'Chức năng'], [
    ['GET', '/briefing', 'Bản tin hằng ngày'], ['GET', '/forecast', 'Dự báo theo món'], ['GET', '/forecast/evaluation', 'Độ chính xác dự báo của quán'],
    ['GET', '/inventory/plan', 'Gợi ý nhập hàng'], ['GET', '/inventory/variance', 'Chênh lệch kiểm kê, hao hụt'],
    ['GET', '/reviews/summary', 'Tóm tắt đánh giá, cảnh báo, vấn đề'], ['GET', '/reviews/drafts', 'Nháp trả lời đánh giá'],
    ['GET', '/pricing/elasticity', 'Độ co giãn giá'], ['GET', '/pricing/ideas', 'Đề xuất khuyến mãi'],
    ['GET', '/menu', 'Ma trận thực đơn và combo'], ['GET', '/hours', 'Phân tích giờ mở cửa'],
    ['GET', '/actions', 'Danh sách đề xuất và trạng thái'], ['POST', '/actions/{id}/decision', 'Ghi quyết định áp dụng hoặc bỏ qua'],
    ['POST', '/chat', 'Hỏi đáp'], ['GET', '/status', 'Tình trạng mô hình và dữ liệu'],
  ], [2, 4.4, 5.6], { zebra: 1, center: [0], size: 21 }));
  o.push(H2('Phụ lục B. Các điểm cuối của dịch vụ nhà hàng (vận hành)'));
  o.push(...table('api2', 'Các điểm cuối /api/v1/restaurants/my/**', ['Phương thức', 'Đường dẫn', 'Chức năng'], [
    ['GET/PUT', '/dish-ops, /dish-ops/{id}', 'Thông tin vận hành của món'],
    ['GET/POST', '/inventory/suppliers, /inventory/ingredients', 'Nhà cung cấp, nguyên liệu'],
    ['GET/PUT', '/inventory/bom, /inventory/bom/{dishId}', 'Định mức'], ['GET', '/inventory/stock', 'Tồn kho'],
    ['POST', '/inventory/receipts, /stocktakes, /waste', 'Nhập kho, kiểm kê, hủy'], ['GET', '/inventory/variance', 'Chênh lệch kiểm kê'],
    ['GET/PUT', '/opening-hours', 'Giờ mở cửa'], ['GET/POST/DELETE', '/closures', 'Ngày nghỉ'], ['GET/PUT', '/shifts', 'Ca làm'],
  ], [2.4, 5.6, 4], { zebra: 1, size: 21 }));
  o.push(H2('Phụ lục C. Mười ba mã vấn đề đánh giá'));
  o.push(...table('codes', 'Mã vấn đề, khía cạnh và mức nghiêm trọng', ['Mã', 'Nhãn tiếng Việt', 'Khía cạnh', 'Mức'], [
    ['SAUCE_SPILL', 'Sốt đổ, bao bì không kín', 'Đóng gói', 'Cao'], ['BOX_DAMAGED', 'Hộp móp, rách', 'Đóng gói', 'Trung bình'],
    ['BLAND', 'Vị nhạt', 'Hương vị', 'Cao'], ['TOO_SALTY', 'Vị mặn', 'Hương vị', 'Cao'], ['TOO_SPICY', 'Quá cay', 'Hương vị', 'Thấp'],
    ['LATE', 'Giao trễ', 'Giao hàng', 'Cao'], ['COLD_FOOD', 'Đồ nguội', 'Giao hàng', 'Trung bình'], ['SMALL', 'Phần ăn ít', 'Khẩu phần', 'Trung bình'],
    ['EXPENSIVE', 'Giá cao', 'Giá', 'Thấp'], ['RUDE', 'Thái độ phục vụ', 'Phục vụ', 'Trung bình'], ['NOT_FRESH', 'Nguyên liệu không tươi', 'Độ tươi', 'Cao'],
    ['MISSING_ITEM', 'Thiếu hoặc nhầm món', 'Sai món', 'Trung bình'], ['DIRTY', 'Vệ sinh', 'Vệ sinh', 'Cao'],
  ], [3, 4.6, 2.6, 2], { zebra: 1, size: 21 }));
  o.push(H2('Phụ lục D. Cách chạy lại các phép đo'));
  o.push(...code([
    '# Dữ liệu và dịch vụ chạy local (xem docs/ai-advisor/README.md)',
    'cd eatzy-ai-service',
    'python eval/run_eval.py                 # ghi eval/results.json',
    'python eval/run_weather_ablation.py     # ghi eval/weather_ablation.json',
    'pytest tests                            # 20 đạt, 2 bỏ qua',
  ]));
  return o;
}

module.exports = { ch4, ch5, ch6, ch7, refs, appendix };
