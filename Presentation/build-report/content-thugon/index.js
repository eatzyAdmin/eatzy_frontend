// content-thugon/ là bản thu gọn của content/ (bản đầy đủ giữ nguyên ở content/).
// index.js - ghép các chương theo đúng thứ tự trong báo cáo, rồi kết luận, tài liệu tham khảo, phụ lục.
const ox = require('../ox'); const { st, P, H1, H2, H3, intro, table, code, tref } = ox;
const refs = require('./refs');
const ch = f => require('./' + f);

// chương 2, 7, 9 viết kèm tiêu đề chương cũ: thay bằng tiêu đề và đoạn dẫn ở đây (giữ nguyên bộ đếm chương)
function chapter(fn, title, introText) {
  const h = H1(title), i = intro(introText), chap = st.chap; st.chap--; // hàm gọi H1 của nó, tăng bộ đếm trở lại
  const arr = [fn()].flat(Infinity).filter(Boolean); if (st.chap !== chap) throw new Error('lệch bộ đếm chương: ' + title);
  return [h, i, ...arr.slice(1)];
}

function body() {
  const o = [];
  o.push(ch('n1')(structure)); // 1. Tổng quan
  o.push(chapter(ch('da2a').ch2, 'Cơ sở lý thuyết và công trình liên quan', 'Chương này trình bày các nền tảng lý thuyết của đề tài: kiến trúc vi dịch vụ và truyền sự kiện tin cậy, hệ hỗ trợ ra quyết định, dự báo nhu cầu dạng đếm, quyết định tồn kho, phân tích đánh giá, độ co giãn của cầu, kỹ thuật thực đơn, mô hình ngôn ngữ lớn và tác tử, CUSUM, cùng các công trình liên quan.'));
  o.push(ch('n2').make()); // 3. Phân tích hệ thống
  o.push(ch('n3')()); // 4. Thiết kế hệ thống
  o.push(ch('n4')()); // 5. Cơ sở dữ liệu
  o.push(ch('n5')()); // 6. Giao diện
  o.push(chapter(ch('da2a').ch3, 'Bài toán hỗ trợ quyết định và dữ liệu', 'Chương này phát biểu chính thức bài toán hỗ trợ quyết định cho chủ quán, nêu nguyên tắc minh bạch về dữ liệu mô phỏng, mô tả cách thiết kế bộ mô phỏng có đáp án ẩn và thống kê bộ dữ liệu thu được.'));
  o.push(H1('Phân tích và thiết kế Eatzy Advisor'));
  o.push(intro('Chương này phân tích yêu cầu và thiết kế Eatzy Advisor: yêu cầu, tác nhân, use case, các sơ đồ trạng thái, hoạt động và tuần tự tiêu biểu; sau đó là kiến trúc và dữ liệu. Giao diện của phần này đã trình bày ở chương 6.'));
  o.push(ch('ch10a').ch10a()); o.push(ch('ch10b').ch10b());
  o.push(chapter(ch('da2b').ch4, 'Phương pháp đề xuất', 'Chương này trình bày phương pháp xử lý của từng chức năng hỗ trợ quyết định: bù nhu cầu bị che, mô hình dự báo, số phần nên chuẩn bị theo newsvendor, quản lý nguyên liệu, phân tích đánh giá, định giá, thực đơn, giờ mở cửa, xu hướng món, bản tin và hỏi đáp. Kiến trúc và cách ly dữ liệu đã nêu ở mục 8.9.'));
  o.push(H1('Mô-đun mô hình ngôn ngữ lớn và hệ đa tác tử')); o.push(intro(ch('chllm').intro)); o.push(ch('chllm').chllm());
  o.push(ch('n6')()); // 12. Cài đặt và kiểm thử
  o.push(H1('Thực nghiệm và kết quả'));
  o.push(intro('Chương này báo cáo các phép đo phần hỗ trợ ra quyết định trên dữ liệu mô phỏng. Toàn bộ số liệu được sinh từ các tệp kết quả của script đánh giá nên có thể lặp lại; các kết quả không có lợi được nêu thẳng.'));
  o.push(ch('ch14').ch14());
  o.push(conclusion()); // 14
  o.push(references());
  o.push(appendix());
  return o;
}

function conclusion() {
  const n = ch('n14');
  return [
    H1('Kết luận và hướng phát triển'),
    intro('Chương này tổng kết kết quả của đề tài, nêu các hạn chế còn tồn tại và hướng phát triển tiếp theo.'),
    H2('Kết luận'), H3('Những kết quả đạt được'), n.results(),
    H3('Những mặt hạn chế còn tồn tại'), n.limits(),
    H2('Hướng phát triển trong tương lai'), n.future(),
    H2('Lời kết'),
    P('Đề tài xây dựng một nền tảng giao đồ ăn nhiều bên và dùng chính dữ liệu của nền tảng để đưa ra việc cụ thể cho chủ quán nhỏ. Điểm cốt lõi là **đúng bài toán, con số có nguồn và trung thực về mức độ tin cậy**.'),
  ];
}

// danh mục theo thứ tự trích dẫn; chỉ gồm tài liệu có được trích dẫn trong báo cáo
function references() {
  const o = [H1('TÀI LIỆU THAM KHẢO', { numbered: false })];
  st.noCite = true;
  st.cites.forEach((k, i) => {
    const p = ox.para('Thanbai', ox.runs((i + 1) + '.') + '<w:r><w:tab/></w:r>' + ox.runs(refs[k - 1]), { tabs: '<w:tab w:val="left" w:pos="600"/>', ind: 'w:left="600" w:hanging="600"', align: 'left' });
    o.push(p.replace('</w:pPr>', `</w:pPr><w:bookmarkStart w:id="${7000 + i}" w:name="TLTK${i + 1}"/>`).replace(/<\/w:p>$/, `<w:bookmarkEnd w:id="${7000 + i}"/></w:p>`));
  });
  st.noCite = false;
  const un = refs.map((_, i) => i + 1).filter(k => !st.cites.includes(k)); if (un.length && st.pass % 2) console.log('tài liệu không được trích dẫn, đã bỏ khỏi danh mục:', un.join(', '));
  return o;
}

function appendix() {
  const o = [];
  o.push(ox.H1('PHỤ LỤC', { numbered: false }));
  const chap = ox.st.chap; ox.st.chap = 'A'; ox.st.tbl = 0; // bảng trong phụ lục: A.1, không trùng số với chương cuối
  o.push(H2('Phụ lục A. Mười ba mã vấn đề đánh giá', { numbered: false }));
  o.push(P(tref('codes') + ' liệt kê các mã vấn đề mà bộ phân tích đánh giá của Advisor sử dụng (mục 9.3), cùng khía cạnh và mức nghiêm trọng mặc định.', { keepNext: true }));
  o.push(...table('codes', 'Mã vấn đề, khía cạnh và mức nghiêm trọng', ['Mã', 'Nhãn tiếng Việt', 'Khía cạnh', 'Mức'], [
    ['SAUCE_SPILL', 'Sốt đổ, bao bì không kín', 'Đóng gói', 'Cao'], ['BOX_DAMAGED', 'Hộp móp, rách', 'Đóng gói', 'Trung bình'],
    ['BLAND', 'Vị nhạt', 'Hương vị', 'Cao'], ['TOO_SALTY', 'Vị mặn', 'Hương vị', 'Cao'], ['TOO_SPICY', 'Quá cay', 'Hương vị', 'Thấp'],
    ['LATE', 'Giao trễ', 'Giao hàng', 'Cao'], ['COLD_FOOD', 'Đồ nguội', 'Giao hàng', 'Trung bình'], ['SMALL', 'Phần ăn ít', 'Khẩu phần', 'Trung bình'],
    ['EXPENSIVE', 'Giá cao', 'Giá', 'Thấp'], ['RUDE', 'Thái độ phục vụ', 'Phục vụ', 'Trung bình'], ['NOT_FRESH', 'Nguyên liệu không tươi', 'Độ tươi', 'Cao'],
    ['MISSING_ITEM', 'Thiếu hoặc nhầm món', 'Sai món', 'Trung bình'], ['DIRTY', 'Vệ sinh', 'Vệ sinh', 'Cao'],
  ], [3, 4.6, 2.6, 2], { size: 22 }));
  ox.st.chap = chap;
  o.push(H2('Phụ lục B. Cách chạy lại các phép đo và dựng lại báo cáo', { numbered: false }));
  o.push(P('Các phép đo của chương 12 và toàn bộ báo cáo này có thể dựng lại bằng các lệnh sau. Số liệu trong chương 12, tóm tắt và các biểu đồ được lấy từ các tệp JSON kết quả.', { keepNext: true }));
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
    'node build.js work/raw.docx             # ghép các chương thành tệp Word',
    'powershell -File finalize.ps1 work\\raw.docx work\\final.docx work\\final.pdf   # Word cập nhật mục lục/danh mục và xuất PDF',
  ]));
  return o;
}

function structure() {
  return [
    P('Báo cáo gồm 13 chương:'),
    ...ox.bullets([
      '**Chương 1. Tổng quan đề tài:** bối cảnh, mục tiêu, phạm vi, công nghệ và đóng góp.',
      '**Chương 2. Cơ sở lý thuyết và công trình liên quan.**',
      '**Chương 3. Phân tích hệ thống:** yêu cầu và các use case tiêu biểu.',
      '**Chương 4. Thiết kế hệ thống:** kiến trúc, hành vi và các mẫu thiết kế.',
      '**Chương 5. Thiết kế cơ sở dữ liệu:** dữ liệu từng dịch vụ, Kafka và Redis.',
      '**Chương 6. Thiết kế giao diện:** màn hình của bốn ứng dụng.',
      '**Chương 7. Bài toán hỗ trợ quyết định và dữ liệu:** bài toán và bộ mô phỏng.',
      '**Chương 8. Phân tích và thiết kế Eatzy Advisor:** yêu cầu, sơ đồ, dữ liệu.',
      '**Chương 9. Phương pháp đề xuất:** thuật toán của từng chức năng.',
      '**Chương 10. Mô-đun mô hình ngôn ngữ lớn và hệ đa tác tử.**',
      '**Chương 11. Cài đặt và kiểm thử hệ thống:** cách chạy, kịch bản, kết quả.',
      '**Chương 12. Thực nghiệm và kết quả:** các phép đo theo câu hỏi nghiên cứu.',
      '**Chương 13. Kết luận và hướng phát triển.**',
    ]),
  ];
}
module.exports = { body };
