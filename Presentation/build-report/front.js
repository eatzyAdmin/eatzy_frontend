// front.js - bìa, lời cảm ơn, nhận xét, mục lục, danh mục hình/bảng/từ viết tắt, tóm tắt (theo cấu trúc báo cáo SRS).
const ox = require('./ox');
const { run, runs, para, esc } = ox;
const res = require('./res');

const PGSZ = '<w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1135" w:right="1133" w:bottom="851" w:left="1440" w:header="708" w:footer="500" w:gutter="0"/>';
const BORDER = '<w:pgBorders w:offsetFrom="page"><w:top w:val="thinThickSmallGap" w:sz="24" w:space="24" w:color="000000"/><w:left w:val="thinThickSmallGap" w:sz="24" w:space="24" w:color="000000"/><w:bottom w:val="thickThinSmallGap" w:sz="24" w:space="24" w:color="000000"/><w:right w:val="thickThinSmallGap" w:sz="24" w:space="24" w:color="000000"/></w:pgBorders>';
const TAIL = '<w:cols w:space="720"/><w:docGrid w:linePitch="360"/>';
const cp = (t, o = {}) => para('Normal', run(t, { bold: o.bold, size: o.size, italic: o.italic }), { align: o.align || 'center', spacing: o.spacing, ind: o.ind });

function logoDrawing(da) {
  for (const x of da.front) { const m = x.match(/<w:r>(?:(?!<\/w:r>)[\s\S])*?<w:drawing>[\s\S]*?<\/w:drawing><\/w:r>/); if (m) return m[0].replace(/<w:rPr>[\s\S]*?<\/w:rPr>/, '').replace(/ w14:\w+="[^"]*"/g, '').replace(/ wp14:\w+="[^"]*"/g, '').replace(/<wp:docPr [^>]*\/>/, '<wp:docPr id="4999" name="logo" descr="Logo trường"/>'); }
  return '';
}
function cover(da) {
  const o = [];
  o.push(cp('ĐẠI HỌC QUỐC GIA TP. HỒ CHÍ MINH', { bold: true, size: 28 }));
  o.push(cp('TRƯỜNG ĐẠI HỌC CÔNG NGHỆ THÔNG TIN', { bold: true, size: 28 }));
  o.push(cp('KHOA CÔNG NGHỆ PHẦN MỀM', { bold: true, size: 28 }));
  o.push(`<w:p><w:pPr><w:spacing w:before="600" w:after="600"/><w:jc w:val="center"/></w:pPr>${logoDrawing(da)}</w:p>`);
  o.push(cp('BÁO CÁO ĐỒ ÁN', { bold: true, size: 28, spacing: 'w:after="240"' }));
  o.push(cp('XÂY DỰNG NỀN TẢNG GIAO ĐỒ ĂN TRỰC TUYẾN EATZY THEO KIẾN TRÚC MICROSERVICES', { bold: true, size: 34, spacing: 'w:line="300" w:lineRule="auto"' }));
  o.push(cp('VÀ HỆ HỖ TRỢ RA QUYẾT ĐỊNH EATZY ADVISOR CHO CHỦ CỬA HÀNG', { bold: true, size: 34, spacing: 'w:line="300" w:lineRule="auto"' }));
  o.push(cp('(Đồ án 1 và Đồ án 2)', { italic: true, spacing: 'w:before="120"' }));
  o.push(cp('GIẢNG VIÊN HƯỚNG DẪN:', { bold: true, size: 28, spacing: 'w:before="700"' }));
  o.push(cp('ThS. ĐẶNG VIỆT DŨNG', { bold: true, size: 28 }));
  o.push(cp('SINH VIÊN THỰC HIỆN:', { bold: true, size: 28, spacing: 'w:before="360"' }));
  o.push(cp('Nguyễn Hoàng Hiến – 23520461', { size: 28 }));
  o.push(cp('Dương Đình Hiếu – 23520474', { size: 28 }));
  o.push(`<w:p><w:pPr><w:spacing w:before="1500"/><w:jc w:val="center"/><w:sectPr>${PGSZ}${BORDER}${TAIL}</w:sectPr></w:pPr>${run('TP. HỒ CHÍ MINH, THÁNG 12 NĂM 2026', { bold: true })}</w:p>`);
  return o;
}

const title = (t, brk = true) => para('Title', run(t), { pageBreakBefore: brk });
function tocParagraph(instr, hint) {
  return `<w:p><w:pPr><w:pStyle w:val="TOC1"/></w:pPr><w:r><w:fldChar w:fldCharType="begin" w:dirty="true"/></w:r><w:r><w:instrText xml:space="preserve"> ${instr} </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:t>${esc(hint)}</w:t></w:r></w:p>` +
    // dấu kết thúc trường nằm ở đoạn riêng cao 1 pt, để mục lục đầy trang không sinh thêm một trang trắng
    `<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="20" w:lineRule="exact"/></w:pPr><w:r><w:rPr><w:sz w:val="2"/></w:rPr><w:fldChar w:fldCharType="end"/></w:r></w:p>`;
}
function abbreviations() {
  const rows = [
    ['ABSA', 'Aspect-Based Sentiment Analysis, phân tích cảm xúc theo khía cạnh'], ['AI', 'Artificial Intelligence, trí tuệ nhân tạo'], ['API', 'Application Programming Interface, giao diện lập trình ứng dụng'],
    ['BOM', 'Bill of Materials, định mức nguyên liệu của một món'], ['CI', 'Confidence Interval, khoảng tin cậy'], ['COD', 'Cash on Delivery, thanh toán khi nhận hàng'],
    ['DDD', 'Domain-Driven Design, thiết kế hướng miền'], ['DSS', 'Decision Support System, hệ hỗ trợ ra quyết định'], ['GBDT', 'Gradient Boosted Decision Trees, cây quyết định tăng cường theo độ dốc'],
    ['GoF', 'Gang of Four, nhóm bốn tác giả của các mẫu thiết kế hướng đối tượng'], ['HC1', 'Heteroskedasticity-Consistent estimator (biến thể 1), ước lượng sai số chuẩn vững'],
    ['JWT', 'JSON Web Token'], ['KYC', 'Know Your Customer, xác minh danh tính (ở đây là hồ sơ tài xế)'], ['LLM', 'Large Language Model, mô hình ngôn ngữ lớn'], ['MAE', 'Mean Absolute Error, sai số tuyệt đối trung bình'], ['MASE', 'Mean Absolute Scaled Error'],
    ['MOQ', 'Minimum Order Quantity, số lượng đặt tối thiểu'], ['NB', 'Negative Binomial, phân phối nhị thức âm'], ['OLS', 'Ordinary Least Squares, bình phương tối thiểu'],
    ['OTP', 'One-Time Password, mã xác minh dùng một lần'], ['P10, P50, P90', 'Phân vị 10%, 50% (trung vị) và 90% của phân phối dự báo'], ['PWA', 'Progressive Web App, ứng dụng web cài được lên màn hình chính'], ['RAG', 'Retrieval-Augmented Generation, sinh văn bản có truy hồi tri thức (phương án thiết kế ban đầu, không hiện thực)'], ['REST', 'Representational State Transfer'],
    ['SRS', 'Software Requirements Specification, đặc tả yêu cầu phần mềm'], ['UML', 'Unified Modeling Language, ngôn ngữ mô hình hóa thống nhất'], ['WAPE', 'Weighted Absolute Percentage Error, sai số phần trăm tuyệt đối có trọng số'],
  ];
  const w = [2300, 7033];
  const hc = ww => ox.tc(ww[0], para('Obang', run('Từ viết tắt', { bold: true }), { align: 'center' }), { fill: 'D9D9D9' }) + ox.tc(ww[1], para('Obang', run('Ý nghĩa', { bold: true }), { align: 'center' }), { fill: 'D9D9D9' });
  const rc = rows.map(r => ww => ox.tc(ww[0], para('Obang', runs(r[0], { bold: true }))) + ox.tc(ww[1], para('Obang', runs(r[1]))));
  return [ox.tblXml(w, hc, rc, {})];
}
function frontMatter() {
  const o = [];
  o.push(title('LỜI CẢM ƠN', false));
  o.push(ox.P('Lời đầu tiên, nhóm xin gửi lời cảm ơn chân thành đến ThS. Đặng Việt Dũng, giảng viên hướng dẫn, đã tận tình định hướng đề tài, góp ý về kiến trúc hệ thống và về cách đặt bài toán, cách đánh giá cho phần mở rộng ở Đồ án 2. Những góp ý đó giúp nhóm đi từ việc “làm cho chạy được” đến việc “chứng minh được nó hữu ích”.'));
  o.push(ox.P('Nhóm xin cảm ơn quý Thầy Cô Khoa Công nghệ Phần mềm, Trường Đại học Công nghệ Thông tin, ĐHQG-HCM đã trang bị kiến thức nền tảng về phân tích, thiết kế phần mềm, cơ sở dữ liệu, hệ phân tán và trí tuệ nhân tạo để nhóm hoàn thành đề tài.'));
  o.push(ox.P('Do kinh nghiệm và thời gian còn hạn chế, báo cáo không tránh khỏi thiếu sót. Nhóm kính mong nhận được sự góp ý của quý Thầy Cô để đề tài được hoàn thiện hơn.'));
  o.push(ox.P('Nhóm xin chân thành cảm ơn!'));
  o.push(para('Normal', run('Nhóm sinh viên thực hiện', { bold: true }), { align: 'right', spacing: 'w:before="360"' }));
  o.push(para('Normal', run('Nguyễn Hoàng Hiến'), { align: 'right' }));
  o.push(para('Normal', run('Dương Đình Hiếu'), { align: 'right' }));
  // nhận xét của giảng viên
  o.push(title('NHẬN XÉT CỦA GIẢNG VIÊN HƯỚNG DẪN'));
  for (let i = 0; i < 16; i++) o.push(para('Normal', run('.'.repeat(88)), { spacing: 'w:after="60"' }));
  o.push(para('Normal', run('TP. Hồ Chí Minh, ngày ....... tháng ....... năm 2026', { italic: true }), { align: 'right', spacing: 'w:before="240"' }));
  o.push(para('Normal', run('Giảng viên hướng dẫn', { bold: true }), { align: 'right' }));
  o.push(title('MỤC LỤC'));
  o.push(tocParagraph('TOC \\o "1-3" \\h \\z \\u', 'Cập nhật trường để hiển thị mục lục.'));
  o.push(title('DANH MỤC HÌNH'));
  o.push(tocParagraph('TOC \\h \\z \\c "Hình"', 'Cập nhật trường để hiển thị danh mục hình.'));
  o.push(title('DANH MỤC BẢNG'));
  o.push(tocParagraph('TOC \\h \\z \\c "Bảng"', 'Cập nhật trường để hiển thị danh mục bảng.'));
  o.push(title('DANH MỤC TỪ VIẾT TẮT'));
  o.push(...abbreviations());
  o.push(`<w:p><w:pPr><w:sectPr>${PGSZ}${TAIL}</w:sectPr></w:pPr></w:p>`);
  return o;
}
function summary() {
  const o = [];
  o.push(para('Heading1', run('TÓM TẮT ĐỒ ÁN'), { pageBreakBefore: true }));
  for (const t of res.summaryParas()) o.push(ox.P(t));
  return o;
}
const finalSect = () => `<w:sectPr><w:footerReference w:type="default" r:id="rId153"/>${PGSZ}<w:pgNumType w:start="1"/>${TAIL}</w:sectPr>`;
module.exports = { cover, frontMatter, summary, finalSect };
