// content/index.js - ghép phần sau chương 6 (ĐA1): chương 7-14 (Advisor), chương 15 (kết luận chung), tài liệu tham khảo, phụ lục.
const ox = require('../ox'); const { st, P, H2, H3, H4, bullets, table, code, note, tref } = ox;
const a = require('./da2a'), b = require('./da2b'), refs = require('./refs');
const ch10a = require('./ch10a').ch10a, ch10b = require('./ch10b').ch10b, ch12 = require('./ch12').ch12, ch14 = require('./ch14').ch14;
const llm = require('./chllm');
// chương mới viết theo API ox nhưng trích dẫn đánh số từ 1 như refs.js: dịch theo số tài liệu của Đồ án 1
const withRefs = (N, fn) => { st.refOff = N; const x = fn(); st.refOff = 0; return x; };

// gọi hàm ĐA2 cũ: bỏ tiêu đề chương (H1 cũ) và thay bằng tiêu đề mới (giữ nguyên bộ đếm chương)
function viaOld(fn, title, introText, refShift) {
  st.refOff = refShift ? refShift : 0;
  const arr = [fn()].flat(Infinity).filter(Boolean); st.refOff = 0;
  const first = arr.splice(0, 1)[0] || '';
  const h1 = first.replace(/<w:t xml:space="preserve">[^<]*<\/w:t>/, `<w:t xml:space="preserve">${ox.esc(title.toUpperCase())}</w:t>`);
  return [h1, ox.intro(introText), ...arr];
}
const ABOUT_REFS = n => n; // chỗ nối tham chiếu

function afterDa1(da, D, log) {
  const o = [];
  const refs1 = da.refList.filter(x => !D.isEmptyP(x) && D.unesc(D.txt(x)).trim()); // bản gốc có đoạn chỉ chứa khoảng trắng
  const N = refs1.length;
  // ---- Phần mở rộng Advisor
  o.push(viaOld(a.ch1, 'Hệ cố vấn Eatzy Advisor: tổng quan', 'Chương này mở đầu phần mở rộng của đề tài (Đồ án 2). Từ nền tảng Eatzy đã xây dựng ở các chương 1 đến 6, nhóm bổ sung một lớp “cố vấn” giúp chủ cửa hàng ra quyết định hằng ngày bằng dữ liệu: bối cảnh, bài toán, mục tiêu, câu hỏi nghiên cứu, phạm vi và đóng góp.', N));
  o.push(viaOld(a.ch2, 'Cơ sở lý thuyết và công trình liên quan', 'Chương này trình bày các nền tảng lý thuyết dùng cho Advisor: hệ hỗ trợ ra quyết định, dự báo nhu cầu dạng đếm, quyết định tồn kho, phân tích đánh giá, độ co giãn của cầu, kỹ thuật thực đơn, mô hình ngôn ngữ lớn và tác tử, CUSUM và truyền sự kiện tin cậy, cùng các công trình liên quan.', N));
  o.push(viaOld(a.ch3, 'Định nghĩa bài toán và dữ liệu', 'Chương này phát biểu chính thức bài toán hỗ trợ quyết định, nêu nguyên tắc minh bạch về dữ liệu mô phỏng, mô tả cách thiết kế bộ mô phỏng có đáp án ẩn và thống kê bộ dữ liệu thu được.', N));
  // ---- Phân tích và thiết kế
  o.push(ox.H1('Phân tích và thiết kế hệ thống Advisor'));
  o.push(ox.intro('Chương này phân tích yêu cầu và thiết kế hệ thống Advisor theo cách trình bày của một đặc tả yêu cầu phần mềm: yêu cầu chức năng và phi chức năng, tác nhân và use case, đặc tả use case, sơ đồ hoạt động, tuần tự và trạng thái; sau đó là kiến trúc, thiết kế dữ liệu, thiết kế API, thiết kế giao diện và ma trận truy vết.'));
  o.push(ch10a()); o.push(ch10b());
  // ---- Phương pháp
  o.push(viaOld(b.ch4, 'Phương pháp đề xuất', 'Chương này trình bày phương pháp xử lý của từng chức năng: bù nhu cầu bị che, mô hình dự báo, số phần nên chuẩn bị theo newsvendor, quản lý nguyên liệu, phân tích đánh giá, định giá, thực đơn, giờ mở cửa, xu hướng món, bản tin và hỏi đáp, cùng các biện pháp bảo mật.', N));
  // ---- Hiện thực
  o.push(ox.H1('Hiện thực hệ thống Advisor'));
  o.push(ox.intro('Chương này mô tả cách hiện thực Advisor trên mã nguồn thật: công nghệ, cấu trúc mã, từng mô-đun phân tích, giao diện chủ quán, truyền sự kiện, bảo mật, triển khai và kiểm thử, kèm các chỗ mã khác với thiết kế ban đầu.'));
  o.push(ch12());
  o.push(ox.H1('Mô-đun mô hình ngôn ngữ lớn và hệ đa tác tử')); o.push(ox.intro(llm.intro)); o.push(withRefs(N, llm.chllm));
  // ---- Thực nghiệm
  o.push(ox.H1('Thực nghiệm và kết quả'));
  o.push(ox.intro('Chương này báo cáo các phép đo hệ thống Advisor trên dữ liệu mô phỏng. Toàn bộ số liệu được sinh từ các tệp kết quả của script đánh giá nên có thể lặp lại; các kết quả không có lợi được nêu thẳng.'));
  o.push(withRefs(N, ch14));
  // ---- Kết luận chung
  o.push(conclusion(da, D, log, N));
  // ---- Tài liệu tham khảo
  o.push(ox.H1('TÀI LIỆU THAM KHẢO', { numbered: false }));
  o.push(P('Mục [1] đến [' + N + '] là các nguồn dùng ở phần hệ thống nền (chương 1 đến 6); mục [' + (N + 1) + '] đến [' + (N + refs.length) + '] là các tài liệu học thuật và kỹ thuật dùng ở phần Advisor (chương 7 đến 15).', { italic: true }));
  refs1.forEach((p, i) => {
    const t = D.unesc(D.txt(p)).trim();
    o.push(ox.para('Thanbai', ox.runs(`[${i + 1}] ${t}`), { ind: 'w:left="600" w:hanging="600" w:firstLine="0"', align: 'left' }).replace('<w:ind w:left="600" w:hanging="600" w:firstLine="0"/>', '<w:ind w:left="600" w:hanging="600"/>'));
  });
  refs.forEach((t, i) => o.push(ox.para('Thanbai', ox.runs(`[${N + i + 1}] ${t}`), { ind: 'w:left="600" w:hanging="600"', align: 'left' })));
  o.push(appendix());
  return o;
}

function conclusion(da, D, log, N) {
  const o = [];
  const it = da.conclusion; const txt = x => D.unesc(D.txt(x)).trim();
  const idx = re => it.findIndex(x => re.test(txt(x)));
  const iKQ = idx(/^Những kết quả đạt được$/), iHC = idx(/^Những mặt hạn chế còn tồn tại$/), iHP = idx(/^Hướng phát triển trong tương lai$/), iAI = idx(/^Mở rộng ứng dụng Trí tuệ nhân tạo/);
  const iForecast = it.findIndex((x, i) => i > iAI && /Dự báo nhu cầu đặt đơn và Điều phối tài xế/.test(txt(x)));
  o.push(ox.H1('Kết luận và hướng phát triển'));
  o.push(ox.intro('Chương này tổng kết toàn bộ đề tài gồm hai giai đoạn: hệ thống nền Eatzy (Đồ án 1) và hệ cố vấn Eatzy Advisor (Đồ án 2), nêu các hạn chế còn tồn tại và hướng phát triển tiếp theo.'));
  o.push(H2('Kết luận'));
  o.push(H3('Kết quả đạt được ở hệ thống nền Eatzy (Đồ án 1)'));
  o.push(D.convert(it.slice(iKQ + 1, iHC), log));
  o.push(H3('Kết quả đạt được ở hệ cố vấn Eatzy Advisor (Đồ án 2)'));
  o.push(...bullets([
    'Xây dựng được Eatzy Advisor chạy trọn vẹn trên hệ thống Eatzy: dữ liệu từ các dịch vụ Java, bộ phân tích Python và giao diện của chủ quán, kèm bộ mô phỏng có đáp án ẩn.',
    'Hiện thực tám nhóm chức năng và một vòng khép kín “đề xuất, chủ quán duyệt, ghi vết”.',
    'Đưa mô hình ngôn ngữ lớn và hệ đa tác tử vào hỏi đáp mà mọi con số vẫn kiểm chứng được bằng mã; có so sánh định lượng với từ điển và với một tác tử.',
    'Có số đo cho từng chức năng chính (chương 14) và trả lời đủ bốn câu hỏi nghiên cứu, kể cả các kết quả không có lợi: newsvendor không tăng lãi, thời tiết chỉ giúp dự báo một chút.',
    'Tích hợp với hệ thống nền theo đúng kiến trúc sự kiện đã có: tồn món và đơn hàng đi qua Kafka, dữ liệu vận hành nằm ở dịch vụ nhà hàng, kiểm thử tự động của các dịch vụ Java đều đạt.',
  ]));
  o.push(H3('Những mặt hạn chế còn tồn tại ở hệ thống nền'));
  o.push(D.convert(it.slice(iHC + 1, iHP), log));
  o.push(H3('Hạn chế của hệ cố vấn Eatzy Advisor'));
  o.push(P('Hạn chế của Advisor được nêu chi tiết ở mục 9.6, mục 13.5 và mục 14.16. Quan trọng nhất: kết luận chỉ có giá trị trong phạm vi dữ liệu mô phỏng, chưa kiểm chứng với dữ liệu thật; văn bản đánh giá do mẫu sinh và nhãn chấm do mô hình gán nên chỉ số trích xuất là cận trên; chưa có người chấm chất lượng câu trả lời của trợ lý hỏi đáp; một số thiếu sót kỹ thuật được ghi ở bảng khác biệt giữa thiết kế và mã (chương 12).'));
  o.push(H2('Hướng phát triển trong tương lai'));
  const keep = it.slice(iHP + 1, iForecast >= 0 ? iForecast : it.length);
  o.push(D.convert(keep, log));
  if (iForecast >= 0) o.push(P('Bài toán dự báo nhu cầu đặt đơn theo khung giờ, vốn được nêu ở đây như một hướng phát triển, đã được hiện thực ở mức từng món của từng quán trong Eatzy Advisor (chương 7 đến 14); hướng còn lại là mở rộng sang dự báo theo khu vực để điều phối tài xế trước.'));
  o.push(H3('Hướng phát triển cho hệ cố vấn Eatzy Advisor'));
  o.push(...table('future', 'Công việc tiếp theo cho Advisor', ['Việc', 'Mô tả', 'Điều kiện'], [
    ['Kiểm chứng LLM bằng người', 'Hai người gán nhãn độc lập một mẫu đánh giá thật rồi đo lại F1; chủ quán chấm mức hữu ích của câu trả lời', 'Người tham gia'],
    ['Hiệu chuẩn lại khoảng dự báo', 'Thu hẹp khoảng 80% đang hơi rộng, rồi đo lại lợi nhuận của newsvendor', '—'],
    ['Dự báo theo khung giờ', 'Tận dụng lịch bóng đá và chi phí ca theo giờ, vốn bị pha loãng khi gộp theo ngày', 'Thêm dữ liệu'],
    ['Phản biện sâu hơn', 'Hiện đã kiểm con số theo đúng món và nguyên liệu; cần kiểm thêm theo đúng khoảng thời gian và đúng loại chỉ số', '—'],
    ['Vận hành thật cho LLM', 'Hạn mức câu hỏi mỗi ngày theo quán, lưu vết hỏi đáp, lọc thông tin cá nhân trong đánh giá trước khi gửi', '—'],
    ['Chạy bản tin tự động', 'Tác vụ sáng sớm và nhận sự kiện tồn món qua Kafka thay cho tính khi mở trang', '—'],
    ['Thử với quán thật', 'Triển khai thí điểm 1–2 quán, đo tỷ lệ đề xuất được áp dụng và tác động thực', 'Quán đồng ý, dữ liệu thật'],
    ['Kiểm thử giao diện', 'Thêm kiểm thử tự động cho trang Advisor', '—'],
  ], [3.6, 6, 2.8]));
  o.push(H2('Lời kết'));
  o.push(P('Đề tài đi từ việc xây dựng một nền tảng giao đồ ăn nhiều bên có thể mở rộng, chịu tải và chịu lỗi theo kiến trúc vi dịch vụ, đến việc tận dụng chính dữ liệu mà nền tảng đã có để xây một lớp “cố vấn” biến số liệu thành việc cụ thể cho chủ quán nhỏ. Điểm cốt lõi của phần sau không phải mô hình phức tạp mà là **đúng bài toán, con số có nguồn và trung thực về mức độ tin cậy**. Phần còn lại của kế hoạch (dữ liệu thật, đánh giá bằng người, thử với chủ quán) là hướng tiếp theo với điều kiện cần đã được xác định rõ.'));
  return o;
}

function appendix() {
  const o = [];
  o.push(ox.H1('PHỤ LỤC', { numbered: false }));
  const chap = ox.st.chap; ox.st.chap = 'A'; ox.st.tbl = 0; // bảng trong phụ lục: A.1, không trùng số với chương cuối
  o.push(H2('Phụ lục A. Mười ba mã vấn đề đánh giá', { numbered: false }));
  o.push(P(tref('codes') + ' liệt kê các mã vấn đề mà bộ phân tích đánh giá của Advisor sử dụng (mục 11.5), cùng khía cạnh và mức nghiêm trọng mặc định.', { keepNext: true }));
  o.push(...table('codes', 'Mã vấn đề, khía cạnh và mức nghiêm trọng', ['Mã', 'Nhãn tiếng Việt', 'Khía cạnh', 'Mức'], [
    ['SAUCE_SPILL', 'Sốt đổ, bao bì không kín', 'Đóng gói', 'Cao'], ['BOX_DAMAGED', 'Hộp móp, rách', 'Đóng gói', 'Trung bình'],
    ['BLAND', 'Vị nhạt', 'Hương vị', 'Cao'], ['TOO_SALTY', 'Vị mặn', 'Hương vị', 'Cao'], ['TOO_SPICY', 'Quá cay', 'Hương vị', 'Thấp'],
    ['LATE', 'Giao trễ', 'Giao hàng', 'Cao'], ['COLD_FOOD', 'Đồ nguội', 'Giao hàng', 'Trung bình'], ['SMALL', 'Phần ăn ít', 'Khẩu phần', 'Trung bình'],
    ['EXPENSIVE', 'Giá cao', 'Giá', 'Thấp'], ['RUDE', 'Thái độ phục vụ', 'Phục vụ', 'Trung bình'], ['NOT_FRESH', 'Nguyên liệu không tươi', 'Độ tươi', 'Cao'],
    ['MISSING_ITEM', 'Thiếu hoặc nhầm món', 'Sai món', 'Trung bình'], ['DIRTY', 'Vệ sinh', 'Vệ sinh', 'Cao'],
  ], [3, 4.6, 2.6, 2], { size: 22 }));
  ox.st.chap = chap;
  o.push(H2('Phụ lục B. Cách chạy lại các phép đo và dựng lại báo cáo', { numbered: false }));
  o.push(P('Các phép đo của chương 14 và toàn bộ báo cáo này có thể dựng lại bằng các lệnh sau. Số liệu trong chương 14, tóm tắt và các biểu đồ được lấy từ các tệp JSON kết quả.', { keepNext: true }));
  o.push(...code([
    '# 1. Đo lại (dịch vụ AI, dữ liệu mô phỏng đã nạp)',
    'cd eatzy_microservices/eatzy-ai-service',
    'python -m eval.run_eval                          # dự báo, sự cố, co giãn, newsvendor -> results.json',
    'python -m eval.scenarios_eval                    # S4, S9 đến S13 -> results.json',
    'python -m eval.run_weather_ablation --workers 3  # CH1 -> weather_ablation.json',
    'python -m eval.run_llm_eval                      # CH3, CH4 (cần khóa Gemini) -> llm_eval.json',
    'python -m pytest tests',
    '',
    '# 2. Dựng lại báo cáo (eatzy_frontend/Presentation/build-report)',
    'node charts.js                          # biểu đồ từ JSON -> figs/c-*.png',
    'node mmd.js                             # sơ đồ Mermaid mới đổi -> figs/*.png',
    'node build.js work/raw.docx             # ghép Word từ Đồ án 1 và nội dung chương mới',
    'powershell -File finalize.ps1 work\\raw.docx work\\final.docx work\\final.pdf   # Word cập nhật mục lục/danh mục và xuất PDF',
  ]));
  return o;
}
// thay đoạn “Cấu trúc báo cáo” của Đồ án 1 (đã không còn đúng) bằng cấu trúc hợp nhất 15 chương
function structure() {
  return [
    P('Báo cáo trình bày một đề tài xuyên suốt gồm hai phần nối tiếp nhau: **phần hệ thống nền Eatzy** (chương 1 đến 6, Đồ án 1) và **phần hệ cố vấn Eatzy Advisor** (chương 7 đến 15, Đồ án 2). Nội dung các chương như sau:'),
    ...bullets([
      '**Chương 1. Tổng quan đề tài:** bối cảnh, thách thức, mục tiêu, phạm vi, công nghệ, đóng góp và cấu trúc báo cáo.',
      '**Chương 2. Phân tích hệ thống:** yêu cầu chức năng và phi chức năng, sơ đồ use case và đặc tả các use case tiêu biểu của hệ thống nền.',
      '**Chương 3. Thiết kế hệ thống:** kiến trúc vi dịch vụ, cơ chế giao tiếp, thiết kế hướng miền, mô hình hành vi và các mẫu thiết kế.',
      '**Chương 4. Thiết kế cơ sở dữ liệu:** các cơ sở dữ liệu của từng dịch vụ, quan hệ liên dịch vụ, đồng bộ qua Kafka và tối ưu bằng Redis.',
      '**Chương 5. Thiết kế giao diện:** hệ thống thiết kế và các giao diện của khách hàng, tài xế, nhà hàng và quản trị viên.',
      '**Chương 6. Cài đặt và kiểm thử hệ thống:** cài đặt, kịch bản kiểm thử đầu cuối, kiểm thử tải và khả năng chịu lỗi.',
      '**Chương 7. Hệ cố vấn Eatzy Advisor, tổng quan:** bài toán hỗ trợ quyết định cho chủ quán, mục tiêu, câu hỏi nghiên cứu, phạm vi và đóng góp.',
      '**Chương 8. Cơ sở lý thuyết và công trình liên quan:** dự báo nhu cầu, newsvendor, phân tích đánh giá, độ co giãn giá, kỹ thuật thực đơn, mô hình ngôn ngữ lớn và tác tử, CUSUM.',
      '**Chương 9. Định nghĩa bài toán và dữ liệu:** phát biểu bài toán, nguyên tắc minh bạch về dữ liệu mô phỏng, bộ mô phỏng và thống kê dữ liệu.',
      '**Chương 10. Phân tích và thiết kế hệ thống Advisor:** yêu cầu, use case, sơ đồ hoạt động, tuần tự, trạng thái, kiến trúc, dữ liệu, API, giao diện và ma trận truy vết.',
      '**Chương 11. Phương pháp đề xuất:** thuật toán của từng chức năng.',
      '**Chương 12. Hiện thực hệ thống Advisor:** mã nguồn, mô-đun, giao diện, sự kiện, bảo mật, triển khai và kiểm thử.',
      '**Chương 13. Mô-đun mô hình ngôn ngữ lớn và hệ đa tác tử:** trích xuất đánh giá, hỏi đáp nhiều tác tử, tác tử phản biện và an toàn.',
      '**Chương 14. Thực nghiệm và kết quả:** các phép đo trên dữ liệu mô phỏng, trả lời bốn câu hỏi nghiên cứu và nêu hạn chế.',
      '**Chương 15. Kết luận và hướng phát triển:** tổng kết hai giai đoạn của đề tài, hạn chế và việc tiếp theo.',
    ]),
  ];
}
const hooks = () => [{ re: /^Cấu trúc báo cáo/, fn: structure }];
module.exports = { afterDa1, hooks };
