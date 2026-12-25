// da2a.js - chương 2 (cơ sở lý thuyết) và chương 7 (bài toán, dữ liệu)
const L = require('./lib');
const { P, H1, H2, H3, H4, bullets, table, figure, eq, mr, frac, sub, sup, code, note, spacer, center, tref, fref, Paragraph, TextRun, AlignmentType } = L;
const res = require('../res'); const R = res.R;
// Số lượng dữ liệu sau lần sinh lại 23/12/2026 (nguồn: docs/ai-advisor/19-ket-qua-do.md, mục 0); các đại lượng này không có trong results.json
const DS = { orders: 64800, lines: 100055, reviews: 6903, stock: 16567 };
const FIG = require('path').join(__dirname, '..', 'figs') + '/';

function ch2() {
  const o = [];
  o.push(H1('CHƯƠNG 3: CƠ SỞ LÝ THUYẾT VÀ CÔNG TRÌNH LIÊN QUAN'));
  o.push(H2('2.9. Kiến trúc vi dịch vụ và truyền sự kiện tin cậy'));
  o.push(P('Kiến trúc vi dịch vụ chia hệ thống thành các dịch vụ nhỏ, mỗi dịch vụ lo một phần nghiệp vụ, giữ cơ sở dữ liệu riêng và triển khai độc lập [13]. Eatzy theo kiến trúc này với các dịch vụ Spring Boot giao tiếp qua cổng API và Kafka. Khi một nghiệp vụ trải trên nhiều dịch vụ, mẫu Saga chia nó thành các bước có bước bù thay cho một giao dịch chung [14]. Khi một thay đổi dữ liệu phải đi kèm một sự kiện (ví dụ đơn đổi trạng thái), cách an toàn là mẫu transactional outbox [14]: sự kiện được ghi vào bảng outbox trong cùng giao dịch với dữ liệu, rồi một tiến trình riêng đẩy lên Kafka, bảo đảm không mất sự kiện và không phát sự kiện cho giao dịch đã hủy. Eatzy dùng cơ chế này cho mọi sự kiện nghiệp vụ, gồm cả sự kiện trạng thái đơn và tồn món mà hệ cố vấn cần.'));
  o.push(H2('2.1. Hệ hỗ trợ ra quyết định'));
  o.push(P('Hệ hỗ trợ ra quyết định (DSS) là hệ thống thông tin giúp người ra quyết định dùng dữ liệu và mô hình để giải các bài toán bán cấu trúc, trong đó người dùng giữ quyền quyết định cuối cùng. Hai đặc điểm của DSS được áp dụng trực tiếp trong đề tài: đề xuất phải kèm bằng chứng để người dùng kiểm tra được, và quyết định của người dùng được ghi lại để cải thiện hệ thống. Vì vậy mỗi đề xuất của Advisor có tiêu đề, giải thích bằng số liệu, các hành động gợi ý và hai nút “Đã áp dụng” hoặc “Bỏ qua”.'));
  o.push(H2('2.2. Dự báo nhu cầu cho dữ liệu đếm'));
  o.push(H3('2.2.1. Bài toán dự báo số phần bán theo món'));
  o.push(P('Số phần bán của một món trong một ngày là số nguyên không âm, thường nhỏ (vài phần đến vài chục phần) và dao động mạnh. Với dữ liệu đếm như vậy, mô hình hồi quy sai số bình phương cho ra giá trị âm hoặc không nguyên và đánh giá sai độ không chắc chắn. Hai mô hình phân phối thường dùng là Poisson, trong đó phương sai bằng kỳ vọng, và nhị thức âm (NB), cho phép phương sai lớn hơn kỳ vọng thông qua tham số phân tán α [10]:'));
  o.push(eq([mr('Var(Y) = μ + α·'), sup('μ', '2')], '2.1'));
  o.push(P('Khi α → 0, NB tiệm cận Poisson. Với kỳ vọng μ và α, các phân vị của NB cho ta khoảng dự báo (ví dụ P10 đến P90) thay vì một con số duy nhất.'));
  o.push(H3('2.2.2. Cây quyết định tăng cường theo độ dốc và LightGBM'));
  o.push(P('Cây quyết định tăng cường theo độ dốc (GBDT) xây dựng tuần tự nhiều cây nhỏ, mỗi cây sửa phần sai của tổ hợp cây trước. LightGBM [1] là một hiện thực hiệu quả, hỗ trợ trực tiếp hàm mất mát Poisson và biến phân loại, chạy nhanh trên bảng dữ liệu nhỏ. Trong các cuộc thi dự báo bán lẻ quy mô lớn như M5 [8], các mô hình GBDT nằm trong nhóm tốt nhất. Tuy vậy, lợi thế ở mức chi tiết nhất không lớn: đội thắng M5 tốt hơn mốc so sánh 22,4% trên toàn hệ thống cấp bậc, nhưng ở mức từng sản phẩm tại từng cửa hàng, trung bình 50 đội đầu chỉ hơn khoảng 3% [31]. Dữ liệu của một quán nhỏ chỉ có khoảng 100 ngày lịch sử cho mỗi món nên các mô hình học sâu nhiều tham số không phù hợp; đây là lý do đề tài chọn GBDT.'));
  o.push(P('Hai nghiên cứu gần với bài toán của đề tài hơn. Dự báo ngắn hạn bằng học máy tại ba căng tin giúp số suất bỏ đi giảm 14–52% [29]. Với đặt món trực tuyến, dữ liệu trên Meituan cho thấy nhiệt độ, chất lượng không khí và mưa ảnh hưởng rõ đến đơn của đa số nhóm món [30]; vì vậy đề tài đưa thời tiết vào mô hình và đo lại lợi ích của nó (câu hỏi CH1).'));
  o.push(H3('2.2.3. Nhu cầu bị che (censored demand)'));
  o.push(P('Số bán không bằng nhu cầu khi món hết hàng: khách muốn mua nhưng không mua được. Nếu huấn luyện trực tiếp trên số bán, mô hình học rằng “món này bán ít vào cuối ngày” và khuyên nấu ít hơn, làm hết hàng sớm hơn, một vòng lặp tự củng cố. Agrawal và Smith [17] nghiên cứu ước lượng cầu nhị thức âm khi không quan sát được lượng bán bị mất. Đề tài dùng cách đơn giản hơn: ngày món hết hàng sớm, nhu cầu được ước lượng bằng cách bù phần giờ còn lại theo tỷ lệ doanh số trung bình theo giờ, giới hạn tối đa gấp 3 lần số bán.'));
  o.push(H3('2.2.4. Chỉ số đánh giá dự báo'));
  o.push(P('Sai số phần trăm tuyệt đối có trọng số (WAPE) được dùng vì nó ổn định khi nhiều ngày có số bán bằng 0 [6]:'));
  o.push(eq([mr('WAPE = '), frac(['Σ|y − ŷ|'], ['Σ y'])], '2.2'));
  o.push(P('Để đánh giá khoảng dự báo, đề tài dùng độ phủ (tỷ lệ thực tế rơi trong khoảng P10 đến P90, kỳ vọng 80%) và hàm mất mát pinball với phân vị τ [7]:'));
  o.push(eq([sub('L', 'τ'), mr('(y, q) = max( τ(y − q), (τ − 1)(y − q) )')], '2.3'));
  o.push(H2('2.3. Quyết định tồn kho'));
  o.push(H3('2.3.1. Mô hình người bán báo (newsvendor)'));
  o.push(P('Người bán báo phải chọn số tờ báo Q trước khi biết nhu cầu D. Nếu thiếu một đơn vị, mất lợi nhuận gộp cᵤ; nếu thừa một đơn vị, mất phần vốn không thu hồi được cₒ. Số lượng tối ưu là phân vị τ của phân phối nhu cầu, với τ là tỷ lệ tới hạn [2, 3]:'));
  o.push(eq([mr('Q* = '), sup('F', '−1'), mr('(τ),   τ = '), frac([sub('c', 'u')], [sub('c', 'u'), mr(' + '), sub('c', 'o')])], '2.4'));
  o.push(P('Trong đó cᵤ = giá bán − giá vốn và cₒ = giá vốn × (1 − tỷ lệ thu hồi). Điểm quan trọng: khi lãi gộp lớn hơn phần vốn mất (τ > 0,5), số tối ưu **cao hơn** mức dự báo giữa, vì thiếu hàng tốn hơn thừa hàng. Huber và cộng sự [32] nghiên cứu cách đi thẳng từ dữ liệu đến quyết định đặt hàng trong bài toán này; đề tài theo hướng hai bước, dự báo phân phối trước rồi mới lấy phân vị.'));
  o.push(H3('2.3.2. Chính sách đặt hàng order-up-to'));
  o.push(P('Với nguyên liệu, chủ quán đặt hàng định kỳ và hàng về sau một thời gian giao L. Chính sách order-up-to đặt lượng sao cho tồn sau khi hàng về đạt mức mục tiêu S, bằng nhu cầu trong thời gian giao cộng thời gian dự phòng cộng chu kỳ đặt kế tiếp [3]:'));
  o.push(eq([mr('S = d·(L + s + 1),    Q = max(0, S − I)')], '2.5'));
  o.push(P('với d là tiêu hao trung bình mỗi ngày, s số ngày dự phòng, I tồn hiện có. Lượng đặt Q được làm tròn lên theo quy cách gói và không nhỏ hơn số lượng đặt tối thiểu của nhà cung cấp.'));
  o.push(H2('2.4. Phân tích văn bản đánh giá'));
  o.push(P('Phân tích cảm xúc theo khía cạnh (ABSA) tách mỗi đánh giá thành các cặp (khía cạnh, cảm xúc), ví dụ (đóng gói, tiêu cực). Cuộc thi VLSP 2018 [11] cung cấp bộ dữ liệu ABSA tiếng Việt cho miền nhà hàng và khách sạn; phương pháp của Thìn và cộng sự đạt F1 61%, cao nhất của cuộc thi [33]. Cách làm hiện đại dùng mô hình ngôn ngữ lớn hoặc mô hình tinh chỉnh. Đề tài làm cả hai hướng để so sánh: bộ trích xuất bằng từ điển đã bỏ dấu kèm quy tắc phủ định (“không mặn”), chạy tức thì và giải thích được, dùng mặc định trong cảnh báo; và bộ trích xuất bằng mô hình ngôn ngữ lớn có kiểm tra bằng chứng (chương 11).'));
  o.push(P('Để biết một vấn đề đang **tăng** hay chỉ dao động ngẫu nhiên, đề tài so tỷ lệ đánh giá chứa vấn đề đó trong 14 ngày gần nhất với 56 ngày trước đó bằng kiểm định hai tỷ lệ [16]:'));
  o.push(eq([mr('z = '), frac(['p̂₁ − p̂₀'], ['√( p̂(1 − p̂)(1/n₁ + 1/n₀) )']), mr(',    p̂ = '), frac(['k₁ + k₀'], ['n₁ + n₀'])], '2.6'));
  o.push(H2('2.5. Độ co giãn của cầu theo giá'));
  o.push(P('Độ co giãn ε cho biết lượng cầu đổi bao nhiêu phần trăm khi giá đổi 1% [15]. Mô hình log-log hồi quy ln(lượng bán) theo ln(giá) và các biến kiểm soát (thứ trong tuần, mưa, khuyến mãi); hệ số của ln(giá) chính là ε. Khi cầu co giãn (|ε| > 1), giảm giá làm tăng doanh thu nhưng chưa chắc tăng lợi nhuận gộp vì biên lợi nhuận mỗi phần bị cắt. Sai số chuẩn vững với phương sai không đồng đều (HC1) [9] được dùng để khoảng tin cậy không quá lạc quan.'));
  o.push(H2('2.6. Kỹ thuật thực đơn và luật kết hợp'));
  o.push(P('Kasavana và Smith [4] phân loại món theo hai trục: mức độ bán chạy (so với ngưỡng 70% của mức đều chia) và lãi gộp mỗi phần (so với trung bình thực đơn), cho bốn nhóm Star, Plowhorse, Puzzle và Dog. Với combo, độ nâng (lift) của luật “mua A thì mua B” so sánh tần suất cùng xuất hiện với mức kỳ vọng nếu hai món độc lập [5]:'));
  o.push(eq([mr('lift(A, B) = '), frac(['P(A ∧ B)'], ['P(A)·P(B)'])], '2.7'));
  o.push(H2('2.7. Mô hình ngôn ngữ lớn, tác tử và công cụ'));
  o.push(P('Mô hình ngôn ngữ lớn (LLM) hiểu câu hỏi tự do và diễn đạt tốt, nhưng có thể sinh ra nội dung nghe hợp lý mà không có căn cứ, thường gọi là **ảo giác** (hallucination) [21]. Với một hệ cố vấn kinh doanh, một con số bịa nguy hiểm hơn một câu trả lời thiếu. Hướng xử lý phổ biến là cho mô hình **gọi công cụ**: mô hình quyết định cần thông tin gì, chương trình chạy truy vấn hoặc phép tính, mô hình diễn đạt kết quả. ReAct [19] là một mẫu thiết kế tiêu biểu, đan xen bước suy luận và bước gọi công cụ.'));
  o.push(P('**Hệ đa tác tử** chia việc cho nhiều vai, mỗi vai có lời dẫn và bộ công cụ riêng, rồi ghép kết quả qua hội thoại hoặc qua một tác tử điều phối; AutoGen [20] là một khung phổ biến theo hướng này. Lợi ích kỳ vọng là mỗi tác tử tập trung hơn, và có thể thêm một tác tử chuyên phản biện. Cái giá là nhiều lần gọi mô hình hơn, tức tốn token và chậm hơn. Một khảo sát các hệ đa tác tử thống kê 14 kiểu lỗi và ghi nhận mức cải thiện trên các bộ đo phổ biến thường rất nhỏ [35]. Mô hình ngôn ngữ cũng khó tự sửa lỗi suy luận nếu không có thông tin từ bên ngoài [34], nên tác tử phản biện của đề tài đối chiếu bằng mã thay vì nhờ mô hình tự xem lại. Vì lợi ích không hiển nhiên, đề tài đặt nó thành câu hỏi nghiên cứu CH4 và đo trên cùng một bộ câu hỏi.'));
  o.push(P('Một rủi ro riêng của LLM là **chèn lệnh gián tiếp** [22]: văn bản mô hình đọc vào (ở đây là đánh giá của khách) có thể chứa câu ra lệnh cho mô hình. Vì vậy đề tài coi mọi văn bản của khách là dữ liệu không tin cậy, không cho mô hình công cụ nào có quyền ghi, và kiểm tra đầu ra bằng mã.'));
  o.push(H2('2.8. Phát hiện dịch chuyển nhỏ bằng CUSUM'));
  o.push(P('Kiểm định tổng tích lũy CUSUM do Page đề xuất [18] theo dõi một chuỗi quan trắc và cộng dồn phần vượt quá mức cho phép. Một lần lệch nhỏ không đủ báo động, nhưng nhiều lần lệch cùng chiều sẽ cộng lại vượt ngưỡng. So với luật “vượt ngưỡng ở từng lần đo”, CUSUM nhạy hơn với dịch chuyển nhỏ kéo dài, đúng dạng của thất thoát nguyên liệu. Đề tài dùng CUSUM một phía vì chỉ quan tâm hao hụt tăng.'));
  o.push(H2('2.8. Công trình liên quan và khoảng trống'));
  o.push(P('Các giải pháp hiện có phục vụ chủ quán nhỏ thường chia thành ba nhóm riêng rẽ, mỗi nhóm giải một phần bài toán:'));
  o.push(...table('related', 'Các nhóm giải pháp liên quan và khoảng trống mà đề tài giải quyết', ['Nhóm', 'Làm được', 'Hạn chế với chủ quán nhỏ'], [
    ['Trợ lý của nền tảng giao đồ ăn (như Grab AI Merchant Assistant [37])', 'Báo cáo doanh thu, đơn, đánh giá; chatbot trong ứng dụng GrabMerchant (ra mắt 08/04/2025) tư vấn bán hàng, quảng cáo, thực đơn và chủ động gợi ý khuyến mãi', 'Nhóm chưa tìm thấy công bố về gợi ý nhập nguyên liệu theo dự báo từng món, phát hiện hao hụt, hay số đo độ chính xác của lời khuyên'],
    ['Phần mềm quản lý kho, bán hàng (như Sapo, iPOS Inventory)', 'Tồn kho, nhập xuất, báo cáo; Sapo có trợ lý AI tra cứu kho và đơn; iPOS Inventory tính nguyên liệu theo định mức và cảnh báo sắp hết', 'Nhóm chưa tìm thấy công bố về dự báo nhu cầu từng món theo thời tiết để gợi ý nhập, hay về số đo độ chính xác; cũng chưa thấy công bố về việc nối kho với đánh giá của khách'],
    ['Nghiên cứu dự báo bán lẻ (như M5 [8])', 'Dự báo chính xác cho chuỗi lớn', 'Dữ liệu nhiều, không gắn với quyết định chuẩn bị món và nguyên liệu của quán nhỏ'],
    ['Phân tích đánh giá theo khía cạnh (ABSA) [11]', 'Tách khía cạnh và cảm xúc', 'Dừng ở nhãn; không biến thành hành động và không đo lại'],
    ['Trợ lý hỏi đáp dùng LLM (theo hướng ReAct [19], AutoGen [20])', 'Hiểu câu hỏi tự do, diễn đạt tự nhiên', 'Dễ bịa số nếu không kiểm tra; không tự có số liệu của quán'],
    ['**Eatzy Advisor**', 'Nối dự báo, kho, đánh giá, giá, thực đơn thành một danh sách việc nên làm', 'Kết quả mới kiểm chứng trên dữ liệu mô phỏng, chưa thử với quán thật'],
  ], [3, 3.6, 4.6], { zebra: 1 }));
  return o;
}

function ch3() {
  const o = [];
  o.push(H1('CHƯƠNG 4: ĐỊNH NGHĨA BÀI TOÁN VÀ DỮ LIỆU'));
  o.push(H2('3.1. Phát biểu bài toán'));
  o.push(P('Với một quán r và ngày hiện tại t, hệ thống nhận đầu vào gồm: lịch sử đơn hàng theo ngày và món; tồn món lúc mở cửa, lúc hết và lúc đóng cửa; giao dịch nguyên liệu (nhập, tiêu hao, kiểm kê, hủy); đánh giá của khách; giờ mở cửa, ca làm; thời tiết đã đo và dự báo; lịch lễ và lịch thi. Đầu ra là một **tập đề xuất có thứ tự**, mỗi đề xuất gồm: loại, tiêu đề, giải thích bằng số liệu, hành động gợi ý và mức ưu tiên. Ba ràng buộc chi phối thiết kế:'));
  o.push(...bullets([
    '**Con số do mã tính.** Mọi số hiển thị truy ngược được về câu truy vấn hoặc công thức; văn bản chỉ diễn giải.',
    '**Cách ly giữa các quán.** Mỗi yêu cầu chỉ đọc dữ liệu của quán gắn với tài khoản đang đăng nhập.',
    '**Người dùng quyết định.** Không đề xuất nào tự chạy; quyết định được lưu để đo lại.',
  ]));
  o.push(H2('3.2. Nguồn dữ liệu và nguyên tắc minh bạch'));
  o.push(P('Hệ thống Eatzy chưa có người dùng thật nên các số liệu kinh doanh được mô phỏng. Để bảo đảm kết quả không bị hiểu sai, đề tài tuân theo nguyên tắc: **ghi rõ phần nào thật, phần nào mô phỏng** và chỉ kết luận trong phạm vi dữ liệu mô phỏng cho phép.', { keepNext: true }));
  o.push(...table('src', 'Nguồn dữ liệu của đề tài', ['Loại dữ liệu', 'Nguồn', 'Thật hay mô phỏng'], [
    ['Thời tiết theo giờ (mưa, nhiệt độ, nhiệt độ cảm nhận)', 'Open-Meteo Historical Weather API [12]; tọa độ 10,87 N, 106,80 E', 'Thật'],
    ['Ngày lễ Việt Nam và các ngày ảnh hưởng đến nhu cầu (20/10, 20/11…)', 'Khai báo từ lịch công bố', 'Thật'],
    ['Lịch học, mùa thi khu làng đại học', 'Ước lượng từ lịch năm học công khai', 'Gần thật (ghi rõ là ước lượng)'],
    ['Quán, món, giá, giá vốn, khách, tài xế', 'Bộ mô phỏng', 'Mô phỏng (tên quán hư cấu)'],
    ['Đơn hàng, lượt xem, tồn món, giao dịch nguyên liệu', 'Bộ mô phỏng', 'Mô phỏng'],
    ['Văn bản đánh giá', 'Sinh từ mẫu câu theo vấn đề cài sẵn', 'Mô phỏng (không phải văn bản người thật)'],
  ], [4.2, 4.4, 2.6], { zebra: 1 }));
  o.push(P('Đề tài không thu thập đánh giá từ Google Maps hay ShopeeFood: điều khoản dịch vụ của các nền tảng này cấm thu thập tự động, nội dung thuộc về người viết, và dữ liệu cào về không có đơn hàng, giá, tồn món tương ứng nên không dùng được cho dự báo hay định giá.'));
  o.push(H2('3.3. Thiết kế bộ mô phỏng'));
  o.push(...figure('sim', 'Sơ đồ bộ mô phỏng: dữ liệu thật và cấu hình đi vào bộ sinh đơn; kết quả tách thành dữ liệu hệ thống (AI được đọc) và đáp án ẩn (chỉ script chấm điểm đọc)', FIG + 'fig-sim.png'));
  o.push(H3('3.3.1. Khu vực, quán, khách và tài xế'));
  o.push(P('Khu vực mô phỏng là Thủ Đức quanh làng đại học, gồm 15 quán hư cấu thuộc 8 loại (' + tref('types') + '); mỗi quán có 5–10 món (tổng 96 món) với giá, giá vốn (28–42% giá), mức dễ hỏng, tỷ lệ thu hồi khi dư và độ hợp với thời tiết. Có 2.000 khách chia ba nhóm (sinh viên 60%, nhân viên văn phòng 30%, gia đình 10%) khác nhau về độ nhạy giá, giờ hay đặt và phong cách viết đánh giá, cùng 60 tài xế.', { keepNext: true }));
  o.push(...table('types', 'Các loại quán trong bộ mô phỏng và đặc trưng nhu cầu', ['Loại quán', 'Số quán', 'Đặc trưng nhu cầu'], [
    ['Cơm văn phòng, cơm tấm', '3', 'Đỉnh trưa 11–13h, ổn định, nhạy giá'],
    ['Bún, phở, hủ tiếu', '2', 'Tăng khi mưa hoặc trời mát'],
    ['Gà rán, pizza, đồ ăn nhanh', '2', 'Đỉnh tối và cuối tuần, nhạy khuyến mãi'],
    ['Trà sữa, đồ uống', '3', 'Tăng mạnh khi nóng, chiều 14–17h'],
    ['Ăn vặt', '2', 'Sinh viên, tối, mùa thi'],
    ['Lẩu, nướng phần', '1', 'Tăng khi mưa, cuối tuần'],
    ['Chay', '1', 'Đỉnh ngày rằm và mùng 1 âm lịch'],
    ['Bánh mì, đồ sáng', '1', 'Đỉnh 6–9h'],
  ], [4.4, 1.6, 5.2], { zebra: 1, center: [1] }));
  o.push(H3('3.3.2. Mô hình sinh số đơn'));
  o.push(P('Cường độ đơn của quán r ở giờ t là tích của các hệ số, và số đơn thực tế lấy từ phân phối nhị thức âm để có độ phân tán như dữ liệu thật:'));
  o.push(eq([sub('λ', 'r'), mr('(t) = '), sub('B', 'r'), mr(' · DOW · HOUR · CAL · WX · REP · PROMO · TREND')], '3.1'));
  o.push(P('trong đó B là quy mô quán, DOW hệ số thứ trong tuần, HOUR đường cong theo giờ của loại quán, CAL hệ số lịch (lễ, đầu tháng, mùa thi), WX hệ số thời tiết, REP hệ số uy tín (theo điểm đánh giá trượt 14 ngày), PROMO hệ số khuyến mãi theo độ co giãn và TREND xu hướng dài hạn kèm sự cố. Hệ số thời tiết (đáp án ẩn) được nêu ở ' + tref('wx') + '.'));
  o.push(...table('wx', 'Hệ số tác động của thời tiết lên số đơn trong mô phỏng (đáp án ẩn)', ['Điều kiện', 'Cơm', 'Bún/phở', 'Gà rán', 'Trà sữa', 'Ăn vặt', 'Lẩu'], [
    ['Mưa nhẹ 0,5–2,5 mm/giờ', '×1,10', '×1,20', '×1,10', '×0,90', '×1,05', '×1,25'],
    ['Mưa vừa, lớn > 2,5 mm/giờ', '×1,20', '×1,35', '×1,15', '×0,80', '×1,00', '×1,40'],
    ['Nóng ≥ 33°C (cảm nhận)', '×0,95', '×0,85', '×1,00', '×1,35', '×1,10', '×0,80'],
    ['Mát ≤ 25°C', '×1,00', '×1,15', '×1,05', '×0,90', '×1,00', '×1,20'],
  ], [3.8, 1.2, 1.3, 1.2, 1.3, 1.2, 1.2], { zebra: 1, center: [1, 2, 3, 4, 5, 6], note: 'Mưa lớn còn làm thời gian giao tăng khoảng 35% và giảm số tài xế sẵn sàng.' }));
  o.push(H3('3.3.3. Chọn món, hết hàng và chính sách của chủ quán'));
  o.push(P('Mỗi đơn chọn món theo mô hình logit đa thức, trong đó độ thỏa dụng của món gồm độ hợp thời tiết, giá tương đối so với giá tham chiếu nhân độ co giãn ε của món (đáp án ẩn), khuyến mãi và combo. Món hết hàng bị loại khỏi tập lựa chọn; khách đổi món hoặc bỏ đơn (35%), và lượng cầu bị mất được ghi vào bảng ẩn `sim_lost_demand`. Đây chính là “nhu cầu bị che” mà bộ dự báo phải xử lý.'));
  o.push(P('Chính sách **chuẩn** của chủ quán trong mô phỏng: mỗi sáng đặt số phần bằng trung bình 7 ngày cùng loại nhân 1,1 và nhiễu ±10%. Đề xuất của Advisor được so với chính sách này.'));
  o.push(H3('3.3.4. Đánh giá của khách'));
  o.push(P('Xác suất viết đánh giá phụ thuộc trải nghiệm (tệ hoặc rất tốt làm tăng xác suất) và tính cách khách. Số sao suy ra từ mức hài lòng ẩn (chất lượng món, độ trễ, đóng gói, giá). Mỗi đánh giá có lời được ghép từ các mẫu câu tương ứng với vấn đề thật trong đơn; vấn đề đáp án được lưu ở bảng ẩn `sim_review_truth`. Văn bản có các biến thể về cách viết (không dấu, viết tắt, nhiều cảm thán) nhưng vẫn là văn bản sinh từ mẫu, một giới hạn được nêu ở mục 7.6.'));
  o.push(H2('3.4. Sự cố cài sẵn và đáp án ẩn'));
  o.push(P('Để dữ liệu “có chuyện để kể” và để đo khả năng phát hiện, bộ mô phỏng cài một số kịch bản. Chúng được lưu ở bảng ẩn `sim_scenario`; hệ thống Advisor **không** đọc các bảng `sim_*`, chỉ script chấm điểm `eval/run_eval.py` mới đọc.', { keepNext: true }));
  o.push(...table('scen', 'Các kịch bản cài sẵn và việc đo chúng', ['Mã', 'Quán', 'Thời gian', 'Điều gì xảy ra', 'Đo bằng'], [
    ['S1', 'Gà rán A', '05/10–18/10', 'Đổi hộp, sốt hay đổ: đánh giá “đóng gói” tiêu cực tăng từ 4% lên khoảng 25%', 'Độ trễ phát hiện'],
    ['S3', 'Bún bò C', '02/11–15/11', 'Đầu bếp mới, nước dùng nhạt', 'Độ trễ phát hiện'],
    ['S14', 'Cơm tấm B', 'từ 09/11', 'Ướp mặn sau khi đổi nguồn nước mắm', 'Độ trễ phát hiện'],
    ['S9', 'Gà rán A', 'từ 23/11', 'Thất thoát 8% đùi gà và ức gà ngoài định mức', 'Phát hiện hao hụt'],
    ['S4', 'Trà sữa D', 'các đợt nắng nóng', 'Cầu tăng mạnh, hết hàng nhiều buổi chiều', 'Bù nhu cầu bị che (mục 13.5)'],
    ['S2, S5–S8', 'nhiều quán', 'rải rác', 'Tăng giá, mùa thi, mưa lớn, combo trưa, ngày rằm', 'Dữ liệu có quy luật, chưa chấm riêng'],
    ['S10–S13', '—', '—', 'Trận bóng đá (lịch tự đặt), xu hướng loại món, nhu cầu khuya, khung giờ vắng', 'Đã đo (mục 13.6, 13.14, 13.15)'],
  ], [1.2, 1.7, 2, 5.3, 2.2], { zebra: 1 }));
  o.push(H2('3.5. Thống kê bộ dữ liệu'));
  o.push(...table('stats', 'Thống kê dữ liệu sau khi chạy bộ mô phỏng (01/09/2026 đến 08/12/2026)', ['Đối tượng', 'Số lượng'], [
    ['Quán / món', '15 quán / 96 món'], ['Khách hàng / tài xế / chủ quán', '2.000 / 60 / 15'],
    ['Đơn hàng', res.int(DS.orders)], ['Dòng món trong đơn', res.int(DS.lines)],
    ['Đánh giá (tổng / có lời)', res.int(DS.reviews) + ' / ' + res.int(R.extraction.n_reviews_with_text)], ['Nguyên liệu / dòng định mức / nhà cung cấp', '89 / 277 / 60'],
    ['Giao dịch kho (nhập, tiêu hao, kiểm kê, hủy)', res.int(DS.stock)], ['Ca làm (dòng)', '210 dòng'],
  ], [6, 5], { zebra: 1 }));
  o.push(H2('3.6. Ảnh hưởng của dữ liệu mô phỏng đến kết luận'));
  o.push(P('Việc dùng dữ liệu mô phỏng cho phép đo những điều dữ liệu thật không cho đo, nhưng cũng đặt ra giới hạn cần nêu rõ ngay từ đầu:'));
  o.push(...bullets([
    '**Quy luật nằm sẵn trong dữ liệu.** Mô hình chỉ có thể tìm lại quy luật mà bộ mô phỏng đã cài; kết quả chứng minh hệ thống **hoạt động đúng và phát hiện được điều đã biết trước**, không chứng minh độ chính xác ngoài đời.',
    '**Văn bản đánh giá sinh từ mẫu.** Chỉ số trích xuất vấn đề (F1 ' + res.num(R.extraction.micro.f1, 2) + ') là cận trên, vì từ điển và mẫu câu cùng do nhóm viết; không suy ra độ chính xác trên văn bản người thật.',
    '**Tất cả quán cùng một khu vực.** Hệ số thời tiết và lịch gần như giống nhau giữa các quán, nên mô hình có ít thông tin để phân biệt tác động của thời tiết (xem mục 13.3).',
    '**Bù đắp.** Thời tiết và lịch là dữ liệu thật; mỗi kết quả đều ghi kèm cấu hình đo; và phương pháp (chứ không phải con số) là phần có thể chuyển sang dữ liệu thật khi nền tảng có người dùng.',
  ]));
  return o;
}

module.exports = { ch2, ch3 };
