// Trang bìa, phần đầu, chương 1–3
const L = require('./lib');
const { P, H1, H2, H3, H4, bullets, table, figure, eq, mr, frac, sub, sup, code, note, spacer, center, tref, fref, Paragraph, TextRun, AlignmentType } = L;
const res = require('../res'); const R = res.R;
// Số lượng dữ liệu sau lần sinh lại 23/12/2026 (nguồn: docs/ai-advisor/19-ket-qua-do.md, mục 0); các đại lượng này không có trong results.json
const DS = { orders: 64800, lines: 100055, reviews: 6903, stock: 16567 };
const FIG = require('path').join(__dirname, '..', 'figs') + '/';

function cover() {
  const c = [];
  c.push(center('ĐẠI HỌC QUỐC GIA THÀNH PHỐ HỒ CHÍ MINH', { bold: true, size: 28, after: 0 }));
  c.push(center('TRƯỜNG ĐẠI HỌC CÔNG NGHỆ THÔNG TIN', { bold: true, size: 28, after: 0 }));
  c.push(center('KHOA CÔNG NGHỆ PHẦN MỀM', { bold: true, size: 28, after: 700 }));
  c.push(center('BÁO CÁO ĐỒ ÁN 2', { bold: true, size: 44, after: 360 }));
  c.push(center('ĐỀ TÀI', { bold: true, size: 28, after: 120 }));
  c.push(center('EATZY ADVISOR: HỆ HỖ TRỢ RA QUYẾT ĐỊNH CHO CHỦ CỬA HÀNG ĂN UỐNG TRÊN NỀN TẢNG GIAO ĐỒ ĂN, KẾT HỢP DỰ BÁO NHU CẦU THEO THỜI TIẾT, QUẢN LÝ NGUYÊN LIỆU VÀ PHÂN TÍCH ĐÁNH GIÁ KHÁCH HÀNG', { bold: true, size: 30, after: 700, line: 340 }));
  c.push(center('GVHD: ThS. Đặng Việt Dũng', { bold: true, size: 26, after: 360 }));
  c.push(center('Sinh viên thực hiện', { bold: true, size: 26, after: 120 }));
  const bd = { style: L.D.BorderStyle.SINGLE, size: 4, color: '000000' }, b = { top: bd, bottom: bd, left: bd, right: bd };
  const cell = (t, w, bold) => new L.D.TableCell({ width: { size: w, type: L.D.WidthType.DXA }, borders: b, margins: { top: 60, bottom: 60, left: 100, right: 100 }, children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: t, font: L.FONT, size: 26, bold })] })] });
  const rows = [['STT', 'Họ và tên', 'MSSV', true], ['1', 'Nguyễn Hoàng Hiến', '23520461'], ['2', 'Dương Đình Hiếu', '23520474']];
  c.push(new L.D.Table({ width: { size: 7000, type: L.D.WidthType.DXA }, columnWidths: [900, 3900, 2200], alignment: AlignmentType.CENTER, rows: rows.map(r => new L.D.TableRow({ children: [cell(r[0], 900, r[3]), cell(r[1], 3900, r[3]), cell(r[2], 2200, r[3])] })) }));
  c.push(center('', { after: 900 }));
  c.push(center('Tp. Hồ Chí Minh, 12/2026', { bold: true, size: 26 }));
  return c;
}

function frontMatter() {
  const o = [];
  // Nhận xét của giảng viên
  o.push(new Paragraph({ children: [new TextRun({ text: 'NHẬN XÉT CỦA GIẢNG VIÊN HƯỚNG DẪN', bold: true, font: L.FONT, size: 28 })], alignment: AlignmentType.CENTER, spacing: { after: 240 } }));
  for (let i = 0; i < 16; i++) o.push(new Paragraph({ children: [new TextRun({ text: '.'.repeat(92), font: L.FONT, color: '808080' })], spacing: { after: 100 }, alignment: AlignmentType.LEFT }));
  o.push(new Paragraph({ children: [new TextRun({ text: 'Tp. Hồ Chí Minh, ngày ....... tháng ....... năm 2026', font: L.FONT, italics: true })], alignment: AlignmentType.RIGHT, spacing: { before: 240, after: 60 } }));
  o.push(new Paragraph({ children: [new TextRun({ text: 'Giảng viên hướng dẫn', font: L.FONT, bold: true })], alignment: AlignmentType.RIGHT }));
  return o;
}

function summary() {
  const o = [];
  o.push(new Paragraph({ heading: L.D.HeadingLevel.HEADING_1, pageBreakBefore: true, children: [new TextRun({ text: 'TÓM TẮT', font: L.FONT })] }));
  o.push(P('Chủ một quán ăn nhỏ trên nền tảng giao đồ ăn mỗi ngày phải quyết định nhiều việc tốn tiền: nấu bao nhiêu phần mỗi món, đặt thêm nguyên liệu nào, có nên giảm giá hay không, khách đang chê điều gì. Trang quản trị hiện có của nền tảng chỉ cho biết điều đã xảy ra (doanh thu, số đơn, số sao), chưa cho biết nên làm gì tiếp theo. Đề tài xây dựng **Eatzy Advisor**, một hệ hỗ trợ ra quyết định cho chủ quán, nằm trong hệ thống giao đồ ăn Eatzy vốn được xây dựng theo kiến trúc vi dịch vụ ở Đồ án 1.'));
  o.push(P('Hệ thống gồm tám nhóm chức năng: (1) dự báo số phần bán của từng món kèm khoảng dao động; (2) đề xuất số phần nên chuẩn bị theo mô hình người bán báo (newsvendor); (3) quản lý nguyên liệu, tự trừ kho theo định mức, gợi ý nhập hàng và phát hiện hao hụt; (4) phân tích đánh giá của khách, phát hiện vấn đề đang tăng bằng kiểm định thống kê, gợi ý hành động và soạn nháp trả lời; (5) ước lượng độ co giãn của cầu theo giá và đề xuất khuyến mãi không gây lỗ; (6) phân loại thực đơn theo ma trận Kasavana–Smith và gợi ý combo theo chỉ số lift; (7) phân tích giờ mở cửa; (8) bản tin hằng ngày và hỏi đáp có số liệu trích dẫn. Mọi con số do mã nguồn tính, chủ quán là người quyết định cuối cùng.'));
  o.push(P('Vì chưa có người dùng thật, dữ liệu được sinh bằng một bộ mô phỏng gồm 15 quán, 96 món, 2.000 khách, 60 tài xế, ' + res.int(DS.orders) + ' đơn và ' + res.int(R.extraction.n_reviews_with_text) + ' đánh giá có lời, trong giai đoạn 01/09 đến 08/12/2026. Thời tiết (Open-Meteo) và ngày lễ là dữ liệu thật; lịch bóng đá và các sự cố là tự đặt. Bộ mô phỏng giữ kín “đáp án” (độ co giãn thật, nhu cầu bị mất vì hết hàng, các sự cố cài sẵn) để chấm điểm hệ thống một cách khách quan.'));
  o.push(P('Số liệu đo (sinh từ tệp kết quả, xem chương 13): ' + res.summaryParas()[2].replace(/^.*?Kết quả đo trên dữ liệu mô phỏng: /, '').replace(/ Báo cáo nêu rõ.*$/, '') + ' Báo cáo nêu rõ các giới hạn: văn bản đánh giá do mẫu sinh ra nên chỉ số trích xuất là cận trên; các phần dùng mô hình ngôn ngữ lớn xem chương 12 và 13 để biết đã đo hay chưa.'));
  o.push(P('**Từ khóa:** hệ hỗ trợ ra quyết định, dự báo nhu cầu, LightGBM, newsvendor, quản lý nguyên liệu, phân tích đánh giá, độ co giãn giá, kiến trúc vi dịch vụ.', { align: AlignmentType.LEFT }));
  return o;
}

function abbreviations() {
  const o = [];
  o.push(new Paragraph({ heading: L.D.HeadingLevel.HEADING_1, pageBreakBefore: true, children: [new TextRun({ text: 'DANH MỤC TỪ VIẾT TẮT', font: L.FONT })] }));
  const rows = [
    ['ABSA', 'Aspect-Based Sentiment Analysis, phân tích cảm xúc theo khía cạnh'], ['BOM', 'Bill of Materials, định mức nguyên liệu của một món'],
    ['CI', 'Confidence Interval, khoảng tin cậy'], ['DSS', 'Decision Support System, hệ hỗ trợ ra quyết định'],
    ['GBDT', 'Gradient Boosted Decision Trees, cây quyết định tăng cường theo độ dốc'], ['HC1', 'Heteroskedasticity-Consistent estimator, ước lượng sai số chuẩn vững với phương sai không đồng đều (biến thể 1)'],
    ['JWT', 'JSON Web Token'], ['MAE', 'Mean Absolute Error, sai số tuyệt đối trung bình'], ['MOQ', 'Minimum Order Quantity, số lượng đặt tối thiểu'],
    ['NB', 'Negative Binomial, phân phối nhị thức âm'], ['OLS', 'Ordinary Least Squares, bình phương tối thiểu'],
    ['WAPE', 'Weighted Absolute Percentage Error, sai số phần trăm tuyệt đối có trọng số'], ['MASE', 'Mean Absolute Scaled Error'],
    ['P10, P50, P90', 'Phân vị 10%, 50% (trung vị), 90% của phân phối dự báo'], ['SRS', 'Software Requirements Specification, đặc tả yêu cầu phần mềm'],
  ];
  o.push(...table('abbr', 'Các từ viết tắt dùng trong báo cáo', ['Từ viết tắt', 'Ý nghĩa'], rows, [2, 8], { zebra: 1 }));
  return o;
}

function ch1() {
  const o = [];
  o.push(H1('CHƯƠNG 1: TỔNG QUAN ĐỀ TÀI'));
  o.push(H2('1.1. Bối cảnh và động lực nghiên cứu'));
  o.push(P('Giao đồ ăn trực tuyến đã trở thành kênh bán hàng chính của rất nhiều quán nhỏ. Có thêm đơn không có nghĩa là quán được vận hành tốt hơn. Mỗi ngày chủ quán phải đưa ra hàng chục quyết định nhỏ mà mỗi quyết định sai đều tốn tiền thật: nấu thừa thì đổ bỏ, nấu thiếu thì mất đơn và khách hủy; nhập dư nguyên liệu tươi thì hỏng, nhập thiếu thì hết hàng giữa giờ cao điểm; giảm giá sai món thì bán nhiều hơn nhưng lãi ít đi.'));
  o.push(P('Quy mô của bài toán không nhỏ. Tổng giá trị giao dịch giao đồ ăn trực tuyến tại Việt Nam năm 2025 vào khoảng 2,1 tỷ USD, tăng 19% [25]. Cả nước có khoảng 329.500 cửa hàng ăn uống; trong khảo sát 3.001 chủ nhà hàng và quán cà phê, 69,38% cơ sở chịu áp lực giá nguyên vật liệu tăng [26]. Trên thế giới, ngành dịch vụ ăn uống lãng phí 290 triệu tấn thực phẩm trong năm 2022, khoảng 28% của tổng 1,05 tỷ tấn [27]. Đánh giá của khách cũng gắn với tiền: nghiên cứu trên Yelp cho thấy thêm một sao đi cùng doanh thu tăng 5–9%, và chỉ thấy ở quán độc lập [28].'));
  o.push(P('Đồ án 1 đã xây dựng nền tảng Eatzy theo kiến trúc vi dịch vụ, trong đó ứng dụng của chủ quán có trang báo cáo doanh thu. Trang báo cáo này của Eatzy trả lời câu hỏi “chuyện gì đã xảy ra”, nhưng chưa trả lời “vì sao” và “nên làm gì”. Khoảng trống đó là động lực của đề tài: biến dữ liệu mà nền tảng đã có (đơn hàng, tồn món, đánh giá) cùng dữ liệu bên ngoài (thời tiết, lịch) thành những đề xuất cụ thể, có bằng chứng, mà chủ quán có thể duyệt chỉ trong vài giây.'));
  o.push(H2('1.2. Bài toán đặt ra'));
  o.push(P('Bảng sau liệt kê các câu hỏi thường gặp của chủ quán và hệ quả khi trả lời sai. Đây là cơ sở để xác định các chức năng của hệ thống.', { keepNext: true }));
  o.push(...table('qs', 'Các quyết định hằng ngày của chủ quán và hệ quả khi sai', ['Câu hỏi của chủ quán', 'Hệ quả nếu sai', 'Chức năng của Advisor'], [
    ['Ngày mai nấu bao nhiêu phần mỗi món?', 'Thừa thì đổ bỏ; thiếu thì mất đơn', 'Dự báo + số phần nên chuẩn bị'],
    ['Mai cần nhập nguyên liệu gì, bao nhiêu, chốt đơn trước mấy giờ?', 'Hết nguyên liệu giữa giờ cao điểm hoặc nhập thừa rồi hỏng', 'Kho nguyên liệu + gợi ý nhập hàng'],
    ['Nguyên liệu có bị hao hụt bất thường không?', 'Thất thoát kéo dài không ai biết', 'Đối chiếu kiểm kê với tồn lý thuyết'],
    ['Khách đang phàn nàn điều gì, từ khi nào?', 'Vấn đề âm ỉ làm tụt doanh thu nhiều tuần', 'Phân tích đánh giá + phát hiện vấn đề tăng'],
    ['Trả lời khách thế nào cho đúng giọng và đúng chính sách?', 'Trả lời chung chung hoặc hứa quá khả năng', 'Nháp phản hồi theo mẫu, có kiểm tra'],
    ['Có nên giảm giá món X không, bao nhiêu?', 'Bán nhiều hơn nhưng lãi ít hơn', 'Độ co giãn giá + đề xuất khuyến mãi'],
    ['Món nào nên giữ, món nào nên bỏ hoặc làm lại?', 'Thực đơn phình to, tốn nguyên liệu', 'Ma trận thực đơn + gợi ý combo'],
    ['Khung giờ nào nên mở thêm, khung nào nên nghỉ?', 'Trả lương cho giờ không có khách', 'Phân tích giờ mở cửa'],
  ], [4, 3.6, 3.4], { zebra: 1 }));
  o.push(P('Từ đó, bài toán của đề tài được phát biểu như sau: **xây dựng một hệ thống đọc dữ liệu của một quán, tính ra các đề xuất hành động có bằng chứng và độ tin cậy, trình bày chúng theo mức độ cần xử lý, và ghi lại quyết định của chủ quán để đo lại hiệu quả**. Hệ thống không tự thực hiện hành động nào khi chủ quán chưa đồng ý.'));
  o.push(H2('1.3. Mục tiêu đề tài'));
  o.push(H3('1.3.1. Mục tiêu tổng quát'));
  o.push(P('Xây dựng một hệ hỗ trợ ra quyết định (Decision Support System) cho chủ quán, tích hợp vào hệ thống Eatzy hiện có, kết hợp dữ liệu giao dịch, đánh giá của khách và dữ liệu bên ngoài, với các đề xuất đo được độ chính xác và luôn để chủ quán quyết định cuối cùng.'));
  o.push(H3('1.3.2. Mục tiêu cụ thể'));
  o.push(...table('goals', 'Mục tiêu cụ thể, cách đo và mức độ hoàn thành', ['Mã', 'Mục tiêu', 'Đo bằng', 'Tình trạng'], [
    ['MT1', 'Dự báo số phần bán theo món, 1–7 ngày, có khoảng dao động', 'WAPE, pinball loss, độ phủ khoảng 80%', 'Đã làm, đã đo'],
    ['MT2', 'Đề xuất số phần chuẩn bị giảm chi phí thừa và thiếu', 'Lãi so với chính sách của chủ quán', 'Đã làm, đã đo'],
    ['MT3', 'Quản lý nguyên liệu: định mức, tự trừ kho, gợi ý nhập, phát hiện hao hụt', 'Trừ kho đúng định mức; độ trễ phát hiện hao hụt', 'Đã làm, đã đo'],
    ['MT4', 'Phân tích đánh giá, phát hiện vấn đề tăng, gợi ý hành động, nháp trả lời', 'F1 theo mã; độ trễ phát hiện; cảnh báo nhầm', 'Đã làm, đã đo'],
    ['MT5', 'Độ co giãn giá và đề xuất khuyến mãi không lỗ', 'Sai số so với độ co giãn thật của mô phỏng', 'Đã làm, đã đo'],
    ['MT6', 'Ma trận thực đơn, combo, giờ mở cửa', 'Đối chiếu kịch bản cài sẵn; lift', 'Đã làm; giờ mở cửa và xu hướng món đã đo'],
    ['MT7', 'Bản tin hằng ngày và hỏi đáp có trích dẫn', 'Số trích dẫn khớp với dữ liệu', 'Đã làm, có cả trả lời nhanh và phân tích bằng AI'],
    ['MT8', 'Dùng mô hình ngôn ngữ lớn để trích xuất đánh giá và trả lời câu hỏi tự do', 'F1 so với bộ nhãn 400 đánh giá; tỷ lệ con số có căn cứ', 'Đã làm, đã đo (chương 13, mục 14.9)'],
    ['MT9', 'Hệ đa tác tử có tác tử phản biện, so với một tác tử', 'Độ đúng và độ phủ số liệu, token, chi phí, độ trễ', 'Đã làm, đã đo (mục 14.10)'],
  ], [0.9, 4.2, 3.4, 2.4], { zebra: 1, center: [0] }));
  o.push(H2('1.4. Câu hỏi nghiên cứu'));
  o.push(...table('rq', 'Bốn câu hỏi nghiên cứu và tình trạng', ['Mã', 'Câu hỏi', 'Tình trạng'], [
    ['CH1', 'Thêm đặc trưng thời tiết thì dự báo nhu cầu món ăn giao tận nơi tốt hơn bao nhiêu?', 'Đã đo (mục 14.3): sai số giảm ' + res.num(res.W.all.relative_gain_pct, 1) + '% tương đối, nhỏ và không đều giữa các quán'],
    ['CH2', 'Số phần chuẩn bị theo newsvendor giảm được bao nhiêu chi phí so với quy tắc “trung bình 7 ngày × 1,1”?', 'Đã đo (mục 14.4): lãi gộp tăng ' + res.num(R.stock_policy.all_folds.gain_pct, 1) + '%, tiền hàng thừa giảm ' + res.num(Math.abs(R.stock_policy.all_folds.waste_cost_change_pct), 1) + '%; có dấu hiệu tốt nhưng khoảng tin cậy còn chạm 0'],
    ['CH3', 'Mô hình ngôn ngữ lớn trích xuất khía cạnh từ đánh giá tiếng Việt chính xác đến đâu?', 'Đã đo (mục 14.9): F1 ' + res.num(res.L.ch3.llm_zero_shot.issues.micro.f1, 3) + ' so với ' + res.num(res.L.ch3.dictionary.issues.micro.f1, 3) + ' của từ điển, trên văn bản mô phỏng và nhãn do mô hình gán'],
    ['CH4', 'Hệ đa tác tử có tác tử phản biện trả lời đúng hơn một tác tử, với chi phí bao nhiêu?', res.ch4Short()],
  ], [0.8, 6.2, 4.2], { zebra: 1, center: [0] }));
  o.push(H2('1.5. Đối tượng và phạm vi'));
  o.push(P('**Trong phạm vi.** Phía chủ quán (ứng dụng `apps/restaurant`); các chức năng ở mục 7.3 đã làm; sửa và bổ sung các dịch vụ hiện có để có đủ dữ liệu (giá vốn, nguyên liệu, giờ mở cửa, ca làm, mốc thời gian của đơn); bộ mô phỏng dữ liệu; khu vực Thủ Đức, TP. Hồ Chí Minh.'));
  o.push(P('**Ngoài phạm vi.** Chức năng AI cho khách và tài xế; tự động đổi giá theo từng khách; kho kiểu ERP (theo lô, nhiều kho); tự gửi đơn đặt hàng cho nhà cung cấp; thu thập dữ liệu từ nền tảng bên ngoài (bị cấm bởi điều khoản dịch vụ và không có đơn hàng tương ứng).'));
  o.push(H2('1.6. Đóng góp của đề tài'));
  o.push(...bullets([
    '**Một pipeline hỗ trợ quyết định chạy được từ đầu đến cuối** trên hệ thống thật: sự kiện đơn và tồn món đi qua Kafka (cơ chế outbox), dữ liệu vận hành lưu ở dịch vụ nhà hàng, bộ phân tích trong một dịch vụ Python riêng, kết quả hiển thị trên ứng dụng chủ quán.',
    '**Bộ mô phỏng thị trường giao đồ ăn có đáp án ẩn**: dùng thời tiết thật nhưng cho phép đo những thứ dữ liệu thật không cho đo (độ co giãn thật, nhu cầu bị che bởi hết hàng, độ trễ phát hiện sự cố).',
    '**Quy trình chuẩn bị số phần dựa trên phân phối dự báo**: bù nhu cầu bị che, dự báo đếm có khoảng dao động, rồi chọn phân vị theo tỷ lệ chi phí thiếu và thừa.',
    '**Vòng khép kín từ ý kiến khách đến hành động**: mã vấn đề, kiểm định thống kê, sổ tay hành động có tham số, chủ quán duyệt, lưu vết để đo lại.',
    '**Hỏi đáp bằng mô hình ngôn ngữ lớn mà con số vẫn kiểm chứng được**: mô hình chỉ chọn công cụ và diễn đạt, tác tử phản biện viết bằng mã đối chiếu từng con số với kết quả công cụ trước khi câu trả lời tới chủ quán.',
    '**Báo cáo trung thực các kết quả yếu hoặc không có lợi**: chính sách chuẩn bị theo newsvendor chỉ có dấu hiệu lãi hơn, chưa chắc chắn về thống kê; chia thành nhiều tác tử không đúng hơn một tác tử; thời tiết chỉ giúp dự báo một chút, chỉ ' + R.elasticity.reliable + '/' + R.elasticity.dishes + ' món đủ dữ liệu để kết luận độ co giãn.',
  ]));
  o.push(H2('1.7. Cấu trúc báo cáo'));
  o.push(P('Phần mở rộng này gồm các chương 7 đến 15 của báo cáo: chương 8 trình bày cơ sở lý thuyết, chương 9 định nghĩa bài toán và dữ liệu, chương 10 phân tích và thiết kế hệ thống, chương 11 phương pháp, chương 12 hiện thực, chương 13 mô-đun mô hình ngôn ngữ lớn và hệ đa tác tử, chương 14 thực nghiệm và kết quả, chương 15 kết luận chung của toàn đề tài.'));
  return o;
}

function ch2() {
  const o = [];
  o.push(H1('CHƯƠNG 2: CƠ SỞ LÝ THUYẾT VÀ CÔNG TRÌNH LIÊN QUAN'));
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
  o.push(P('Phân tích cảm xúc theo khía cạnh (ABSA) tách mỗi đánh giá thành các cặp (khía cạnh, cảm xúc), ví dụ (đóng gói, tiêu cực). Cuộc thi VLSP 2018 [11] cung cấp bộ dữ liệu ABSA tiếng Việt cho miền nhà hàng và khách sạn; phương pháp của Thìn và cộng sự đạt F1 61%, cao nhất của cuộc thi [33]. Cách làm hiện đại dùng mô hình ngôn ngữ lớn hoặc mô hình tinh chỉnh. Đề tài làm cả hai hướng để so sánh: bộ trích xuất bằng từ điển đã bỏ dấu kèm quy tắc phủ định (“không mặn”), chạy tức thì và giải thích được, dùng mặc định trong cảnh báo; và bộ trích xuất bằng mô hình ngôn ngữ lớn có kiểm tra bằng chứng (chương 13).'));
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
  o.push(H2('2.9. Kiến trúc vi dịch vụ và truyền sự kiện tin cậy'));
  o.push(P('Hệ thống Eatzy gồm các dịch vụ Spring Boot độc lập, mỗi dịch vụ một cơ sở dữ liệu, giao tiếp qua cổng API và Kafka. Khi một thay đổi dữ liệu phải đi kèm một sự kiện (ví dụ đơn đổi trạng thái), cách an toàn là mẫu transactional outbox [14]: sự kiện được ghi vào bảng outbox trong cùng giao dịch với dữ liệu, rồi một tiến trình riêng đẩy lên Kafka, bảo đảm không mất sự kiện và không phát sự kiện cho giao dịch đã hủy. Advisor dùng đúng cơ chế này cho sự kiện trạng thái đơn và tồn món.'));
  o.push(H2('2.8. Công trình liên quan và khoảng trống'));
  o.push(P('Các giải pháp hiện có phục vụ chủ quán nhỏ thường chia thành ba nhóm riêng rẽ, mỗi nhóm giải một phần bài toán:'));
  o.push(...table('related', 'Các nhóm giải pháp liên quan và khoảng trống mà đề tài giải quyết', ['Nhóm', 'Làm được', 'Hạn chế với chủ quán nhỏ'], [
    ['Trợ lý của nền tảng giao đồ ăn (như Grab AI Merchant Assistant [37])', 'Báo cáo doanh thu, đơn, đánh giá; chatbot trong ứng dụng GrabMerchant (ra mắt 08/04/2025) tư vấn bán hàng, quảng cáo, thực đơn và chủ động gợi ý khuyến mãi', 'Nhóm chưa tìm thấy công bố về gợi ý nhập nguyên liệu theo dự báo từng món, phát hiện hao hụt, hay số đo độ chính xác của lời khuyên'],
    ['Phần mềm quản lý kho, bán hàng (như Sapo, iPOS Inventory)', 'Tồn kho, nhập xuất, báo cáo; Sapo có trợ lý AI tra cứu kho và đơn; iPOS Inventory tính nguyên liệu theo định mức và cảnh báo sắp hết', 'Nhóm chưa tìm thấy công bố về dự báo nhu cầu từng món theo thời tiết để gợi ý nhập, hay về số đo độ chính xác; cũng chưa thấy công bố về việc nối kho với đánh giá của khách'],
    ['Nghiên cứu dự báo bán lẻ (như M5 [8])', 'Dự báo chính xác cho chuỗi lớn', 'Dữ liệu nhiều, không gắn với quyết định chuẩn bị món và nguyên liệu của quán nhỏ'],
    ['Phân tích đánh giá (ABSA, [11])', 'Tách khía cạnh và cảm xúc', 'Dừng ở nhãn; không biến thành hành động và không đo lại'],
    ['Trợ lý hỏi đáp dùng LLM (theo hướng [19], [20])', 'Hiểu câu hỏi tự do, diễn đạt tự nhiên', 'Dễ bịa số nếu không kiểm tra; không tự có số liệu của quán'],
    ['**Eatzy Advisor**', 'Nối dự báo, kho, đánh giá, giá, thực đơn thành một danh sách việc nên làm', 'Kết quả mới kiểm chứng trên dữ liệu mô phỏng, chưa thử với quán thật'],
  ], [3, 3.6, 4.6], { zebra: 1 }));
  return o;
}

function ch3() {
  const o = [];
  o.push(H1('CHƯƠNG 3: ĐỊNH NGHĨA BÀI TOÁN VÀ DỮ LIỆU'));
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
  o.push(P('Xác suất viết đánh giá phụ thuộc trải nghiệm (tệ hoặc rất tốt làm tăng xác suất) và tính cách khách. Số sao suy ra từ mức hài lòng ẩn (chất lượng món, độ trễ, đóng gói, giá). Mỗi đánh giá có lời được ghép từ các mẫu câu tương ứng với vấn đề thật trong đơn; vấn đề đáp án được lưu ở bảng ẩn `sim_review_truth`. Văn bản có các biến thể về cách viết (không dấu, viết tắt, nhiều cảm thán) nhưng vẫn là văn bản sinh từ mẫu, một giới hạn được nêu ở mục 9.6.'));
  o.push(H2('3.4. Sự cố cài sẵn và đáp án ẩn'));
  o.push(P('Để dữ liệu “có chuyện để kể” và để đo khả năng phát hiện, bộ mô phỏng cài một số kịch bản. Chúng được lưu ở bảng ẩn `sim_scenario`; hệ thống Advisor **không** đọc các bảng `sim_*`, chỉ script chấm điểm `eval/run_eval.py` mới đọc.', { keepNext: true }));
  o.push(...table('scen', 'Các kịch bản cài sẵn và việc đo chúng', ['Mã', 'Quán', 'Thời gian', 'Điều gì xảy ra', 'Đo bằng'], [
    ['S1', 'Gà rán A', '05/10–18/10', 'Đổi hộp, sốt hay đổ: đánh giá “đóng gói” tiêu cực tăng từ 4% lên khoảng 25%', 'Độ trễ phát hiện'],
    ['S3', 'Bún bò C', '02/11–15/11', 'Đầu bếp mới, nước dùng nhạt', 'Độ trễ phát hiện'],
    ['S14', 'Cơm tấm B', 'từ 09/11', 'Ướp mặn sau khi đổi nguồn nước mắm', 'Độ trễ phát hiện'],
    ['S9', 'Gà rán A', 'từ 23/11', 'Thất thoát 8% đùi gà và ức gà ngoài định mức', 'Phát hiện hao hụt'],
    ['S4', 'Trà sữa D', 'các đợt nắng nóng', 'Cầu tăng mạnh, hết hàng nhiều buổi chiều', 'Bù nhu cầu bị che (mục 14.5)'],
    ['S2, S5–S8', 'nhiều quán', 'rải rác', 'Tăng giá, mùa thi, mưa lớn, combo trưa, ngày rằm', 'Dữ liệu có quy luật, chưa chấm riêng'],
    ['S10–S13', '—', '—', 'Trận bóng đá (lịch tự đặt), xu hướng loại món, nhu cầu khuya, khung giờ vắng', 'Đã đo (mục 14.6, 14.14, 14.15)'],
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
    '**Tất cả quán cùng một khu vực.** Hệ số thời tiết và lịch gần như giống nhau giữa các quán, nên mô hình có ít thông tin để phân biệt tác động của thời tiết (xem mục 14.3).',
    '**Bù đắp.** Thời tiết và lịch là dữ liệu thật; mỗi kết quả đều ghi kèm cấu hình đo; và phương pháp (chứ không phải con số) là phần có thể chuyển sang dữ liệu thật khi nền tảng có người dùng.',
  ]));
  return o;
}

module.exports = { cover, frontMatter, summary, abbreviations, ch1, ch2, ch3 };
