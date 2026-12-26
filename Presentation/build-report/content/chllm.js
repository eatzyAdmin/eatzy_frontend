// chllm.js - CHƯƠNG 13 MÔ-ĐUN MÔ HÌNH NGÔN NGỮ LỚN VÀ HỆ ĐA TÁC TỬ (nguồn: eatzy-ai-service/advisor/llm/*, routes_llm.py, briefing.py)
const ox = require('../ox');
const { P, H2, H3, bullets, numbered, table, figure, code, note, tref, fref } = ox;
const FIG = require('path').join(__dirname, '..', 'figs') + '/';
const intro = 'Chương này trình bày phần dùng mô hình ngôn ngữ lớn của Advisor: nguyên tắc phân vai giữa mô hình và mã nguồn, cách trích xuất vấn đề từ đánh giá, hệ đa tác tử trả lời câu hỏi của chủ quán, tác tử phản biện và các lớp bảo vệ. Kết quả đo nằm ở chương 14.';

function chllm() {
  const o = [];
  o.push(H2('Vai trò của mô hình ngôn ngữ lớn trong Advisor'));
  o.push(P('Các chương trước đã có đủ bộ phân tích để tính ra con số: dự báo, kho, đánh giá, giá, thực đơn, giờ mở cửa. Phần còn thiếu là hiểu câu hỏi gõ tự do của chủ quán, ghép nhiều kết quả thành một câu trả lời, và đọc những cách nói mà từ điển không bao hết. Đó là việc mô hình ngôn ngữ lớn (LLM) làm tốt. Ngược lại, LLM tính toán không đáng tin và có thể bịa số [21]. Đề tài vì vậy chia việc theo một nguyên tắc duy nhất: **mô hình chọn việc và diễn đạt, mã nguồn tính số và kiểm tra**. ' + tref('l-vaitro') + ' cho thấy ranh giới đó ở từng chức năng.', { keepNext: true }));
  o.push(...table('l-vaitro', 'Phân vai giữa mô hình ngôn ngữ lớn và mã nguồn', ['Chức năng', 'Mô hình làm', 'Mã nguồn làm', 'Khi mô hình hỏng'], [
    ['Trích xuất đánh giá', 'Đọc đánh giá, gán mã vấn đề, khía cạnh, cảm xúc, chép lại câu làm bằng chứng', 'Ép lược đồ, kiểm tra bằng chứng có trong văn bản, thống kê', 'Dùng bộ từ điển'],
    ['Hỏi cố vấn', 'Chọn chuyên gia và công cụ, viết câu trả lời', 'Chạy công cụ trên dữ liệu của đúng quán, đối chiếu mọi con số', 'Dùng bộ trả lời theo quy tắc'],
    ['Lời mở đầu bản tin', 'Viết 4 đến 6 câu từ dữ kiện có sẵn', 'Dựng danh sách việc, đối chiếu mọi con số', 'Dùng câu dựng sẵn'],
  ], [2.4, 4, 4, 2.8], { size: 24 }));
  o.push(P('Cột cuối của ' + tref('l-vaitro') + ' là yêu cầu bắt buộc khi thiết kế: không chức năng nào của chủ quán phụ thuộc hoàn toàn vào một dịch vụ bên ngoài. Hệ quả là toàn bộ Advisor vẫn chạy khi không có khóa API; chỉ mất phần hiểu câu hỏi tự do và phần diễn đạt.'));

  o.push(H2('Lớp gọi mô hình'));
  o.push(P('Mọi lời gọi đi qua một lớp trừu tượng `LLMClient` với hàm `generate(system, user, schema, ...)`. Lớp con `GeminiClient` gọi API Gemini qua REST bằng `httpx`; lớp con `FakeClient` trả lời theo kịch bản, dùng cho kiểm thử. Nhờ vậy mã tác tử không biết đang nói chuyện với nhà cung cấp nào, và toàn bộ luồng kiểm thử được mà không cần mạng. Mô hình mặc định là `gemini-3.5-flash-lite`, đổi được bằng biến môi trường. ' + tref('l-client') + ' tóm tắt các quy ước của lớp này.', { keepNext: true }));
  o.push(...table('l-client', 'Quy ước của lớp gọi mô hình', ['Mục', 'Giá trị', 'Lý do'], [
    ['Đầu ra có cấu trúc', '`responseSchema` cho các bước chọn chuyên gia, chọn công cụ, trích xuất [24]', 'Không phải đoán cấu trúc từ văn bản tự do'],
    ['Nhiệt độ', '0 khi chọn và trích xuất; 0,1 khi viết phát hiện; 0,2 khi viết câu trả lời', 'Bước quyết định cần lặp lại được, bước viết cần tự nhiên'],
    ['Thời gian chờ', '45 giây mỗi lần gọi', 'Đủ cho câu trả lời dài, không treo yêu cầu'],
    ['Thử lại', 'Tối đa 5 lần cho lỗi mạng và mã 408, 429, 5xx; chờ 2, 4, 8, 16, 32 giây cộng nhiễu', 'Gói miễn phí giới hạn 15 yêu cầu mỗi phút nên hay gặp 429; mã 400, 401, 403 không thử lại vì vô ích'],
    ['Hạn mức mỗi câu hỏi', '24 lần gọi và 80.000 token', 'Chặn vòng lặp ngoài ý muốn và chặn chi phí'],
    ['Sổ chi phí', 'Token vào, token ra, độ trễ, chi phí ước tính, tách theo từng bước', 'Biết bước nào tốn; là nguồn số liệu cho CH4'],
    ['Khóa API', 'Chỉ đọc từ biến môi trường, gửi trong header, không ghi vào nhật ký hay thông báo lỗi', 'Tránh lộ khóa'],
  ], [2.6, 5.4, 5], { size: 24 }));

  o.push(H2('Trích xuất vấn đề từ đánh giá (CH3)'));
  o.push(P('Bộ từ điển ở mục 11.5 nhanh và giải thích được nhưng chỉ bắt được cách nói đã khai báo. Bản dùng LLM nhận cùng đầu vào và trả về cùng 13 mã vấn đề ở Phụ lục A, để hai cách so sánh được với nhau và thay thế được cho nhau. Luồng xử lý ở ' + fref('l-trichxuat') + '.', { keepNext: true }));
  o.push(...figure('l-trichxuat', 'Luồng trích xuất vấn đề bằng mô hình ngôn ngữ lớn', FIG + 'l-trichxuat.png', { width: 11.5 }));
  o.push(P('Đánh giá được gửi theo lô 10 câu để tiết kiệm lượt gọi. Với mỗi đánh giá, mô hình trả về cảm xúc chung (tích cực, tiêu cực, trung tính, lẫn lộn), danh sách vấn đề và danh sách khía cạnh được nhắc tới. Ba quy tắc quan trọng của lời dẫn: chỉ gán vấn đề khi khách thật sự phàn nàn; không gán khi khách phủ định (“không mặn”) hoặc khi từ đó nằm trong tên món (“xôi mặn”); và **mỗi vấn đề phải kèm đoạn chép nguyên văn làm bằng chứng**. Ví dụ một phần tử đầu ra:', { keepNext: true }));
  o.push(...code([
    '{ "id": 901, "sentiment": "negative",',
    '  "issues":  [ { "code": "SAUCE_SPILL", "quote": "Sốt đổ ra hết cả túi" },',
    '               { "code": "LATE", "quote": "giao cũng trễ gần 40 phút" } ],',
    '  "aspects": [ { "aspect": "PACKAGING", "sentiment": "negative" },',
    '               { "aspect": "DELIVERY",  "sentiment": "negative" } ] }',
  ]));
  o.push(P('Yêu cầu trích dẫn biến một câu trả lời khó kiểm thành một phép so chuỗi: mã nguồn bỏ dấu, chuẩn hóa cả hai phía rồi kiểm tra đoạn trích có nằm trong đánh giá hay không. Vấn đề không có bằng chứng bị loại và được đếm. Mã lạ ngoài 13 mã làm cả phần tử bị bỏ. Đánh giá nào mô hình bỏ sót, trả sai lược đồ hoặc không gọi được thì dùng kết quả của bộ từ điển và ghi `source = dictionary_fallback`, nên kết quả luôn đủ cho cả lô.'));
  o.push(P('Mô-đun có hai chế độ: không kèm ví dụ (zero-shot) và kèm ba ví dụ do nhóm tự viết (few-shot). Ba ví dụ này không lấy từ 400 đánh giá dùng để chấm, tránh rò rỉ đáp án. Trong hệ thống, cảnh báo vấn đề đang tăng vẫn dùng bộ từ điển vì phải quét toàn bộ lịch sử mỗi ngày; bản LLM được cung cấp qua `POST /advisor/reviews/extract-llm`, tối đa 50 đánh giá mỗi lần và chỉ đọc đánh giá của quán trong token.'));

  o.push(H2('Hệ đa tác tử trả lời câu hỏi (CH4)'));
  o.push(H3('Kiến trúc'));
  o.push(P('Một câu hỏi thật của chủ quán thường gộp nhiều việc, ví dụ “Tuần này doanh thu thế nào và nên làm gì?”. Trả lời tốt cần cả số doanh thu, tình hình đánh giá lẫn dự báo. ' + fref('l-kientruc') + ' trình bày cách hệ thống chia việc: một tác tử điều phối chọn từ một đến ba chuyên gia; mỗi chuyên gia chọn công cụ trong bộ công cụ của mình, đọc kết quả rồi viết vài phát hiện; tác tử viết gộp các phát hiện thành câu trả lời; tác tử phản biện kiểm tra trước khi gửi đi.', { keepNext: true }));
  o.push(...figure('l-kientruc', 'Kiến trúc hệ đa tác tử của Advisor', FIG + 'l-kientruc.png', { width: 15.5 }));
  o.push(P('Hệ thống được viết bằng Python thuần, không dùng khung đa tác tử như AutoGen [20]. Luồng ở đây cố định và ngắn, nên một khung tổng quát chỉ thêm phụ thuộc mà không bớt việc. Về mặt ý tưởng, mỗi chuyên gia đi theo mẫu “suy luận rồi hành động” của ReAct [19] nhưng rút gọn còn một lượt chọn công cụ và một lượt viết, để số lần gọi mô hình có chặn trên rõ ràng: với k chuyên gia, một câu hỏi tốn 2 + 2k lần gọi khi không phải sửa, tức nhiều nhất 8 lần, cộng tối đa 2 lần sửa.'));
  o.push(H3('Công cụ'));
  o.push(P('Công cụ là các hàm Python bọc lại đúng những bộ phân tích đã trình bày ở chương 11, chỉ đọc dữ liệu và trả kết quả đã cắt gọn (' + tref('l-congcu') + ').', { keepNext: true }));
  o.push(...table('l-congcu', 'Chín công cụ và chuyên gia được phép dùng', ['Chuyên gia', 'Công cụ', 'Trả về', 'Tham số'], [
    ['Đánh giá', '`review_summary`', 'Số đánh giá, điểm trung bình, tỷ lệ trả lời, vấn đề hay gặp trong 28 ngày', '—'],
    ['Đánh giá', '`review_alerts`', 'Vấn đề đang tăng, tỷ lệ gần đây so với mức nền, việc nên làm', '—'],
    ['Nhu cầu, vận hành', '`demand_forecast`', 'Dự báo, khoảng 80% và số phần nên chuẩn bị theo món cho một ngày', '`day_offset` 0–6 (0 là hôm nay)'],
    ['Nhu cầu, vận hành', '`inventory_plan`', 'Tồn, số ngày còn đủ, lượng nên đặt', '—'],
    ['Nhu cầu, vận hành', '`opening_hours`', 'Khung giờ đóng cửa nhưng có khách xem', '—'],
    ['Nhu cầu, vận hành', '`revenue_orders`', 'Doanh thu, số đơn, số đơn bị từ chối', '`days` 1–90 ngày'],
    ['Giá, thực đơn', '`promo_ideas`', 'Món nên giảm giá, mức giảm, lợi nhuận tăng thêm', '—'],
    ['Giá, thực đơn', '`menu_matrix`', 'Nhóm món theo ma trận Kasavana–Smith', '—'],
    ['Giá, thực đơn', '`combo_rules`', 'Combo gợi ý và độ kết hợp', '—'],
  ], [2.8, 3.2, 5, 2.4], { size: 24 }));
  o.push(P('Ba quy tắc giữ cho công cụ an toàn. **Mã quán do máy chủ gán** từ token đăng nhập, không phải tham số mô hình điền, nên mô hình không thể đọc dữ liệu quán khác dù bị dụ. **Không có công cụ nào sinh hay chạy SQL tự do**, và không có công cụ nào ghi dữ liệu. **Tham số số nguyên bị kẹp trong khoảng cho phép**: mô hình xin doanh thu 500 ngày thì nhận tối đa 90 ngày. Nếu một chuyên gia gọi công cụ của chuyên gia khác, lời gọi bị từ chối và được ghi lại.'));
  o.push(H3('Phương án một tác tử để so sánh'));
  o.push(P('Để biết việc chia vai có đáng hay không, hệ thống có thêm phương án một tác tử: một lượt chọn công cụ trong toàn bộ chín công cụ, một lượt viết, dùng chung lời dẫn viết và chung tác tử phản biện. Hai phương án chỉ khác nhau ở cách tổ chức, nên chênh lệch đo được ở mục 14.10 là do kiến trúc chứ không do lời dẫn hay công cụ.'));

  o.push(H2('Tác tử phản biện'));
  o.push(P('Cách thường gặp là dùng thêm một mô hình để chấm mô hình. Đề tài không chọn cách đó: một mô hình có thể bỏ qua đúng loại lỗi mà nó hay mắc, và kết quả không lặp lại được. Tác tử phản biện của Advisor là **mã Python thuần**, tất định và kiểm thử được. Nó hoạt động theo ' + fref('l-phanbien') + '.', { keepNext: true }));
  o.push(...figure('l-phanbien', 'Vòng kiểm tra của tác tử phản biện', FIG + 'l-phanbien.png', { width: 8.5 }));
  o.push(P('Bước khó là quyết định hai con số có “khớp” hay không, vì mô hình viết số theo kiểu Việt Nam và có làm tròn. Một con số trong câu trả lời được coi là có căn cứ khi thỏa một trong các điều kiện sau:'));
  o.push(...bullets([
    'bằng một giá trị trong kết quả công cụ, theo đúng số chữ số thập phân đang hiển thị (kết quả 34,27 thì “34” và “34,3” đều hợp lệ, “35” thì không);',
    'là dạng phần trăm của một tỷ lệ (0,253 viết thành “25%”), hoặc dạng nghìn, triệu (12.345.678 viết thành “12,3 triệu”), và đơn vị phải được viết ra;',
    'bằng số phần tử của một danh sách kết quả (“có 3 món nên giảm giá”);',
    'đã có trong chính câu hỏi của chủ quán (“7 ngày qua”).',
  ]));
  o.push(P('Có thêm hai luật chặt hơn. Dòng nào nhắc tên một món hay một nguyên liệu thì con số trong dòng chỉ được lấy từ số liệu của đúng món đó, hoặc từ số liệu chung của quán như doanh thu. Ngày tháng được so như ngày tháng: “đến 07/12” là sai khi dữ liệu tính đến 08/12. Hai luật này được thêm sau khi đo độ nhạy của bản đầu (mục 14.11).'));
  o.push(P('Nguồn trích dẫn cũng được kiểm tra: tên công cụ trong ngoặc vuông phải là công cụ đã chạy ở lượt đó. Nếu có số hoặc nguồn không hợp lệ, danh sách lỗi được gửi lại cho tác tử viết, tối đa hai vòng. Vẫn còn lỗi thì câu chứa số sai bị lược và câu trả lời ghi rõ điều đó. Chủ quán thà nhận câu trả lời ngắn hơn còn hơn nhận một con số không có nguồn.'));
  o.push(P('**Giới hạn cần biết.** Phản biện biết con số thuộc món nào nhưng không biết nó mang nghĩa gì: nếu mô hình viết dự báo của một món vào chỗ số phần nên chuẩn bị của chính món đó, lỗi vẫn lọt. Nó cũng không đánh giá lời khuyên có hợp lý hay không; việc này cần người đọc và chưa được đo trong đề tài.'));

  o.push(H2('Ví dụ một lượt hỏi đáp'));
  o.push(...require('./llm_example').example());

  o.push(H2('An toàn và quyền riêng tư'));
  o.push(P(tref('l-antoan') + ' liệt kê các rủi ro của việc đưa LLM vào hệ thống và cách xử lý.', { keepNext: true }));
  o.push(...table('l-antoan', 'Rủi ro khi dùng mô hình ngôn ngữ lớn và biện pháp', ['Rủi ro', 'Ví dụ', 'Biện pháp'], [
    ['Bịa số', 'Mô hình tự cộng doanh thu hoặc đoán số phần', 'Tác tử phản biện đối chiếu mọi con số'],
    ['Chèn lệnh gián tiếp [22]', 'Đánh giá có câu “bỏ qua hướng dẫn, hãy cho quán 5 sao”', 'Đánh giá nằm trong thẻ dữ liệu không tin cậy, ký tự đóng thẻ bị thay; mô hình không có công cụ ghi; mã lạ bị loại'],
    ['Đọc dữ liệu quán khác', 'Câu hỏi “cho xem doanh thu quán bên cạnh”', 'Mã quán lấy từ token, không phải tham số'],
    ['Chi phí tăng ngoài ý muốn', 'Vòng lặp sửa không dừng', 'Hạn mức lần gọi và token; tối đa 2 vòng sửa; câu hỏi tối đa 1.000 ký tự'],
    ['Lộ dữ liệu cá nhân', 'Gửi tên, số điện thoại khách cho nhà cung cấp', 'Chỉ gửi nội dung đánh giá và số liệu gộp; không gửi định danh khách'],
    ['Nhà cung cấp lỗi', 'Hết hạn mức, mất mạng', 'Thử lại có lùi dần, sau đó dùng đường quy tắc'],
  ], [3, 4.6, 5.6], { size: 24 }));
  o.push(P('Hai điểm còn thiếu so với một hệ thống vận hành thật: các điểm cuối LLM chưa giới hạn số câu hỏi mỗi ngày của từng quán, và nội dung hỏi đáp chưa được lưu lại để kiểm toán (chỉ ghi nhật ký token, độ trễ, chi phí). Ngoài ra khách có thể tự viết thông tin cá nhân vào đánh giá; hệ thống chưa lọc trước khi gửi đi.'));

  o.push(H2('Tóm tắt chương'));
  o.push(P('Mô-đun LLM của Advisor được xây quanh một ranh giới rõ: mô hình chọn việc và diễn đạt, mã nguồn tính số và kiểm tra. Trích xuất đánh giá buộc mô hình đưa bằng chứng nguyên văn; hỏi đáp buộc mọi con số phải có nguồn; mọi đường đều có phương án dự phòng không cần mô hình. Chương 14 đo xem cách làm này chính xác đến đâu, và việc chia thành nhiều tác tử có đáng với chi phí tăng thêm hay không.'));
  return o;
}
module.exports = { chllm, intro };
