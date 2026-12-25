// front.js - bìa, lời cảm ơn, nhận xét, mục lục, danh mục hình/bảng/từ viết tắt, tóm tắt (theo cấu trúc báo cáo SRS).
const ox = require('./ox');
const { run, runs, para, esc } = ox;
const res = require('./res');

const PGSZ = '<w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1135" w:right="1133" w:bottom="851" w:left="1440" w:header="708" w:footer="500" w:gutter="0"/>';
const TAIL = '<w:cols w:space="720"/><w:docGrid w:linePitch="360"/>';
const TEN_DE_TAI = 'PHÁT TRIỂN NỀN TẢNG GIAO ĐỒ ĂN TRỰC TUYẾN SỬ DỤNG KIẾN TRÚC MICROSERVICES VÀ HỆ HỖ TRỢ RA QUYẾT ĐỊNH CHO CHỦ QUÁN';
// bìa: giữ nguyên trình bày của khoa (logo, chữ xanh, bảng sinh viên, khung trang), chỉ thay tên đồ án, tên đề tài và ngày
function cover(da) {
  const src = da.items[da.sect], pg = src.match(/<w:pgBorders[\s\S]*?<\/w:pgBorders>/)[0].replace(' w:display="firstPage"', ''), mar = src.match(/<w:pgMar[^>]*\/>/)[0];
  const setText = (x, first, last) => { let n = 0; return x.replace(/<w:t(?: [^>]*)?>[^<]*<\/w:t>/g, () => `<w:t xml:space="preserve">${esc(n++ === 0 ? first : n === 2 ? last || '' : '')}</w:t>`); };
  const f = da.front.slice(0, 15).map(x => x.replace(/ w14:(paraId|textId)="[^"]*"/g, ''));
  f[7] = setText(f[7], 'BÁO CÁO ĐỒ ÁN 2');
  f[8] = setText(f[8], 'ĐỀ TÀI: ', TEN_DE_TAI).replace(/w:val="50"/g, 'w:val="44"'); // tên đề tài dài hơn: 22 pt để vừa một trang
  f[14] = setText(f[14], ' ', 'Tp. Hồ Chí Minh, 12/2026 ');
  const end = `<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="20" w:lineRule="exact"/><w:sectPr><w:pgSz w:w="11906" w:h="16838"/>${mar}${pg}${TAIL}</w:sectPr></w:pPr></w:p>`;
  return [...f, end];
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
    ['OTP', 'One-Time Password, mã xác minh dùng một lần'], ['P10, P50, P90', 'Phân vị 10%, 50% (trung vị) và 90% của phân phối dự báo'], ['PWA', 'Progressive Web App, ứng dụng web cài được lên màn hình chính'], ['REST', 'Representational State Transfer'],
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
  o.push(ox.P('Lời đầu tiên, nhóm xin gửi lời cảm ơn chân thành đến ThS. Đặng Việt Dũng, giảng viên hướng dẫn, đã tận tình định hướng đề tài, góp ý về kiến trúc hệ thống cách đặt bài toán và cách đánh giá kết quả. Những góp ý đó giúp nhóm đi từ việc “làm cho chạy được” đến việc “chứng minh được nó hữu ích”.'));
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
  o.push(tocParagraph('TOC \\o "1-' + (process.env.BAN === 'thugon' ? 2 : 3) + '" \\h \\z \\u', 'Cập nhật trường để hiển thị mục lục.'));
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
  o.push(para('Heading1', run('TÓM TẮT'), { pageBreakBefore: true }));
  for (const t of res.summaryParas()) o.push(ox.P(t));
  return o;
}
const finalSect = () => `<w:sectPr><w:footerReference w:type="default" r:id="rId153"/>${PGSZ}<w:pgNumType w:start="1"/>${TAIL}</w:sectPr>`;
module.exports = { cover, frontMatter, summary, finalSect };
