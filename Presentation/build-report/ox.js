// ox.js - bộ sinh XML Word (OOXML) theo định dạng báo cáo SRS mẫu (StructPaper).
// Mọi hàm trả về chuỗi XML (một đoạn) hoặc mảng chuỗi (nhiều đoạn); dùng được với toán tử "..." trong mảng nội dung.
// Style dùng: Heading1-4, Thanbai (thân bài), Gachdaudong (gạch đầu dòng), Obang (chữ trong bảng), Chunho, Caption, Code, Ghichu.
const fs = require('fs');
const REFS = require('./content/refs').length; // trích dẫn [k] trong content/: k là vị trí trong refs.js
const path = require('path');

const CONTENT_W = 9333; // 11906 - 1440 - 1133 (dxa)
const NUM = { heading: 9001, bullet: 9002, decimalAbstract: 9003, nextNum: 9100 };
const st = {
  chap: 0, tbl: 0, fig: 0, eq: 0, // bộ đếm hiện tại
  regT: {}, regF: {}, regE: {}, // khóa -> nhãn (lượt 1) ; lượt 2 dùng nhãn này cho tham chiếu
  media: [], // {name, data, rid}
  numExtra: [], // các w:num thêm
  docPr: 5000, mediaN: 0, pass: 1, cites: [], citeLog: [], noCite: false, prevRegT: {}, prevRegF: {}, prevRegE: {},
  stats: { tables: 0, figures: 0, equations: 0, code: 0 },
};
function resetPass(startChap) {
  st.prevRegT = st.regT; st.prevRegF = st.regF; st.prevRegE = st.regE;
  st.regT = {}; st.regF = {}; st.regE = {};
  st.cites = []; st.citeLog = [];
  st.chap = startChap || 0; st.tbl = 0; st.fig = 0; st.eq = 0; st.pass++;
  st.media = []; st.numExtra = []; st.docPr = 5000; st.mediaN = 0; NUM.nextNum = 9100;
  st.stats = { tables: 0, figures: 0, equations: 0, code: 0 };
}
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const tref = k => 'Bảng ' + (st.prevRegT[k] || st.regT[k] || '?');
const fref = k => 'Hình ' + (st.prevRegF[k] || st.regF[k] || '?');
const eref = k => '(' + (st.prevRegE[k] || st.regE[k] || '?') + ')';

// ---- chạy chữ (run)
function rpr(o = {}) {
  let s = '';
  if (o.font) s += `<w:rFonts w:ascii="${o.font}" w:hAnsi="${o.font}" w:cs="${o.font}"/>`;
  if (o.bold) s += '<w:b/><w:bCs/>';
  if (o.italic) s += '<w:i/><w:iCs/>';
  if (o.color) s += `<w:color w:val="${o.color}"/>`;
  if (o.size) s += `<w:sz w:val="${o.size}"/><w:szCs w:val="${o.size}"/>`;
  if (o.sup) s += '<w:vertAlign w:val="superscript"/>';
  return s ? `<w:rPr>${s}</w:rPr>` : '';
}
const run = (t, o = {}) => `<w:r>${rpr(o)}<w:t xml:space="preserve">${esc(t)}</w:t></w:r>`;
// trích dẫn [k] hoặc [k], [m] -> số nhỏ ở trên, đánh số theo thứ tự xuất hiện đầu tiên trong báo cáo
function citeNo(k) { let i = st.cites.indexOf(k); if (i < 0) { st.cites.push(k); i = st.cites.length - 1; } return i + 1; }
const CITE = /\s*\[\d+(?:, ?\d+)*\](?:, ?\[\d+(?:, ?\d+)*\])*/g;
function textRuns(t, o) {
  if (st.noCite) return run(t, o);
  let s = '', last = 0;
  for (const m of t.matchAll(CITE)) {
    const ks = m[0].match(/\d+/g).map(Number);
    if (!ks.every(k => k >= 1 && k <= REFS)) continue;
    const before = t.slice(last, m.index); if (before) s += run(before, o);
    st.citeLog.push([t.slice(Math.max(0, m.index - 40), m.index), m[0]]);
    const ns = [...new Set(ks.map(citeNo))].sort((a, b) => a - b);
    const so = { ...o, bold: false, italic: false, sup: true };
    s += /\d$/.test(before) ? run('\u2009', so) : ''; // chữ số liền trước: chèn khoảng hẹp để không đọc nhầm thành số mũ
    s += ns.map(n => `<w:hyperlink w:anchor="TLTK${n}" w:history="1">${run(n, so)}</w:hyperlink>`).join(run(',', so));
    last = m.index + m[0].length;
  }
  if (last < t.length) s += run(t.slice(last), o);
  return s;
}
// **đậm**, `mã`, __nghiêng__
function runs(text, o = {}) {
  const out = []; const re = /(\*\*[^*]+\*\*|`[^`]+`|__[^_]+__)/g; let last = 0, m;
  text = String(text);
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(textRuns(text.slice(last, m.index), o));
    const t = m[0];
    if (t.startsWith('**')) out.push(textRuns(t.slice(2, -2), { ...o, bold: true }));
    else if (t.startsWith('__')) out.push(textRuns(t.slice(2, -2), { ...o, italic: true }));
    else out.push(run(t.slice(1, -1), { ...o, font: 'Consolas', size: (o.size || 26) - 3 }));
    last = m.index + t.length;
  }
  if (last < text.length) out.push(textRuns(text.slice(last), o));
  return out.join('');
}
const field = (instr, cached, o = {}) => `<w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> ${instr} </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r><w:r>${rpr(o)}<w:t>${esc(cached)}</w:t></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r>`;

// ---- đoạn văn
function para(style, inner, o = {}) {
  let p = `<w:pStyle w:val="${style}"/>`;
  if (o.keepNext) p += '<w:keepNext/>';
  if (o.keepLines) p += '<w:keepLines/>';
  if (o.pageBreakBefore) p += '<w:pageBreakBefore/>';
  if (o.numId !== undefined) p += `<w:numPr><w:ilvl w:val="${o.ilvl || 0}"/><w:numId w:val="${o.numId}"/></w:numPr>`;
  if (o.tabs) p += `<w:tabs>${o.tabs}</w:tabs>`;
  if (o.spacing) p += `<w:spacing ${o.spacing}/>`;
  if (o.ind) p += `<w:ind ${o.ind}/>`;
  if (o.align) p += `<w:jc w:val="${o.align}"/>`;
  return `<w:p><w:pPr>${p}</w:pPr>${inner}</w:p>`;
}
// P(text, {align:'left'|'center'|'right'|'both', noindent, keepNext, bold, italic})
const P = (text, o = {}) => para('Thanbai', runs(text, o), { ...o, ind: o.noindent ? 'w:firstLine="0"' : o.ind, align: o.align === 'justify' ? 'both' : o.align });
const intro = text => P(text, { italic: true }); // đoạn dẫn đầu chương (nghiêng) theo SRS

// ---- tiêu đề (đánh số tự động theo danh sách nhiều cấp, mẫu SRS)
function stripNum(t) { return t.replace(/^\s*(CHƯƠNG|Chương)\s+\d+\s*[:.]\s*/, '').replace(/^\s*\d+(\.\d+)*\.?\s+/, ''); }
const H1 = (t, o = {}) => { if (o.numbered !== false) { st.chap++; st.tbl = 0; st.fig = 0; st.eq = 0; }
  return para('Heading1', run(o.numbered === false ? t.toUpperCase() : stripNum(t).toUpperCase()), { pageBreakBefore: o.pageBreak !== false, numId: o.numbered === false ? undefined : NUM.heading, ilvl: 0 }); };
const H2 = (t, o = {}) => para('Heading2', run(stripNum(t)), o.numbered === false ? {} : { numId: NUM.heading, ilvl: 1 });
const H3 = t => para('Heading3', run(stripNum(t)), { numId: NUM.heading, ilvl: 2 });
const H4 = t => para('Thanbai', run(t, { bold: true }), { keepNext: true, ind: 'w:firstLine="0"' }); // nhãn đậm, không đánh số
const H4n = t => para('Heading4', run(stripNum(t)), { numId: NUM.heading, ilvl: 3 });

// ---- danh sách
const bullets = (items, o = {}) => items.map(t => para('Gachdaudong', runs(t), { numId: NUM.bullet, ilvl: o.level || 0 }));
function numbered(items) {
  const id = NUM.nextNum++;
  st.numExtra.push(`<w:num w:numId="${id}"><w:abstractNumId w:val="${NUM.decimalAbstract}"/><w:lvlOverride w:ilvl="0"><w:startOverride w:val="1"/></w:lvlOverride></w:num>`);
  return items.map(t => para('Gachdaudong', runs(t), { numId: id, ilvl: 0 }));
}

// ---- chú thích (caption) có trường SEQ theo chương
function captionP(kind, key, text, o = {}) {
  text = String(text).replace(/`/g, "");
  const isT = kind === 'Bảng';
  if (isT) st.tbl++; else st.fig++;
  const n = isT ? st.tbl : st.fig;
  const label = `${st.chap}.${n}`;
  (isT ? st.regT : st.regF)[key] = label;
  if (isT) st.stats.tables++; else st.stats.figures++;
  return para('Caption', run(`${kind} ${st.chap}.`) + field(`SEQ ${kind} \\* ARABIC \\s 1`, String(n), { noProof: false }) + run(': ' + text), { keepNext: isT });
}

// ---- bảng (chú thích phía trên, theo SRS)
const BD = '<w:top w:val="single" w:sz="4" w:space="0" w:color="000000"/><w:left w:val="single" w:sz="4" w:space="0" w:color="000000"/><w:bottom w:val="single" w:sz="4" w:space="0" w:color="000000"/><w:right w:val="single" w:sz="4" w:space="0" w:color="000000"/>';
function tc(w, content, o = {}) {
  const shd = o.fill ? `<w:shd w:val="clear" w:color="auto" w:fill="${o.fill}"/>` : '';
  const span = o.span ? `<w:gridSpan w:val="${o.span}"/>` : '';
  return `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/>${span}<w:tcBorders>${BD}</w:tcBorders>${shd}<w:tcMar><w:top w:w="40" w:type="dxa"/><w:left w:w="90" w:type="dxa"/><w:bottom w:w="40" w:type="dxa"/><w:right w:w="90" w:type="dxa"/></w:tcMar><w:vAlign w:val="${o.valign || 'center'}"/></w:tcPr>${content}</w:tc>`;
}
function cellParas(t, o) {
  return String(t).split('\n').map(l => {
    const bl = l.startsWith('• ');
    return para('Obang', runs(bl ? '• ' + l.slice(2) : l, { bold: o.bold, size: o.size }), { align: o.align, ...(bl ? { ind: 'w:left="200" w:hanging="200"' } : {}) });
  }).join('');
}
function tblXml(widths, headerCells, rowsCells, o = {}) {
  const total = widths.reduce((a, b) => a + b, 0);
  const w = widths.map(x => Math.round(x * (o.width || CONTENT_W) / total));
  w[w.length - 1] += (o.width || CONTENT_W) - w.reduce((a, b) => a + b, 0);
  let x = `<w:tbl><w:tblPr><w:tblW w:w="${o.width || CONTENT_W}" w:type="dxa"/><w:jc w:val="center"/><w:tblBorders>${BD}<w:insideH w:val="single" w:sz="4" w:space="0" w:color="000000"/><w:insideV w:val="single" w:sz="4" w:space="0" w:color="000000"/></w:tblBorders><w:tblLayout w:type="fixed"/><w:tblLook w:val="04A0" w:firstRow="1" w:lastRow="0" w:firstColumn="1" w:lastColumn="0" w:noHBand="0" w:noVBand="1"/></w:tblPr><w:tblGrid>${w.map(v => `<w:gridCol w:w="${v}"/>`).join('')}</w:tblGrid>`;
  if (headerCells) x += `<w:tr><w:trPr><w:cantSplit/><w:tblHeader/><w:jc w:val="center"/></w:trPr>${headerCells(w)}</w:tr>`;
  for (const r of rowsCells) x += `<w:tr><w:trPr>${o.splitRows ? '' : '<w:cantSplit/>'}<w:jc w:val="center"/></w:trPr>${r(w)}</w:tr>`;
  return x + '</w:tbl>';
}
// table(key, caption, header[], rows[][], widths[], {center:[cols], size, note, group:[...]})
function table(key, caption, header, rows, widths, o = {}) {
  const size = o.size; const out = [captionP('Bảng', key, caption)];
  const hc = w => header.map((h, i) => tc(w[i], cellParas(h, { bold: true, align: 'center', size }), { fill: 'D9D9D9' })).join('');
  const rc = rows.map(r => w => {
    if (r.group) return tc(w.reduce((a, b) => a + b, 0), cellParas(r.group, { bold: true, size }), { span: w.length, fill: 'F2F2F2' });
    return r.map((c, i) => tc(w[i], cellParas(c, { align: o.center && o.center.includes(i) ? 'center' : undefined, bold: o.boldFirst && i === 0, size }), {})).join('');
  });
  out.push(tblXml(widths, hc, rc, o));
  out.push(o.note ? para('Chunho', runs(o.note, { italic: true }), { spacing: 'w:before="60" w:after="120"' }) : spacer());
  return out;
}
// bảng đặc tả use case: hàng tiêu đề trải 2 cột + các cặp (nhãn, nội dung)
function ucTable(key, caption, title, pairs, o = {}) {
  const out = [captionP('Bảng', key, caption)];
  const widths = o.widths || [2000, 7333];
  const hc = w => tc(w[0] + w[1], cellParas(title, { bold: true, align: 'center' }), { span: 2, fill: 'D9D9D9' });
  const rc = pairs.map(([a, b]) => w => tc(w[0], cellParas(a, { bold: false }), {}) + tc(w[1], cellParas(b, {}), { valign: 'top' }));
  out.push(tblXml(widths, hc, rc, { splitRows: true }));
  out.push(spacer());
  return out;
}
const spacer = () => `<w:p><w:pPr><w:pStyle w:val="Chunho"/><w:spacing w:after="0" w:line="160" w:lineRule="exact"/></w:pPr></w:p>`;

// ---- hình
function pngSize(file) { const b = fs.readFileSync(file); return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) }; }
function addMedia(file) {
  const ex = st.media.find(m => m.file === file); if (ex) return ex;
  const ext = path.extname(file).slice(1).toLowerCase().replace('jpg', 'jpeg');
  const m = { file, name: `x${++st.mediaN}.${ext === 'jpeg' ? 'jpg' : ext}`, rid: `rIdX${st.mediaN}`, data: fs.readFileSync(file) };
  st.media.push(m); return m;
}
function drawing(file, widthCm, o = {}) {
  const m = addMedia(file); const { w, h } = pngSize(file);
  let cx = Math.round(widthCm * 360000), cy = Math.round(cx * h / w);
  const maxH = Math.round((o.maxHcm || 19.5) * 360000);
  if (cy > maxH) { cx = Math.round(cx * maxH / cy); cy = maxH; }
  const id = st.docPr++;
  return `<w:r><w:rPr><w:noProof/></w:rPr><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:effectExtent l="0" t="0" r="0" b="0"/><wp:docPr id="${id}" name="Hình ${id}" descr="${esc(o.alt || '')}"/><wp:cNvGraphicFramePr><a:graphicFrameLocks xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" noChangeAspect="1"/></wp:cNvGraphicFramePr><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${id}" name="${m.name}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${m.rid}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`;
}
// figure(key, caption, file, {width: cm (mặc định 15.5)})
function figure(key, caption, file, o = {}) {
  if (!fs.existsSync(file)) throw new Error('Thiếu hình: ' + file);
  const out = [para('Thanbai', drawing(file, o.width || 15.5, { alt: caption, maxHcm: o.maxH }), { keepNext: true, align: 'center', ind: 'w:firstLine="0"', spacing: 'w:before="120" w:after="60"' }), captionP('Hình', key, caption)];
  if (o.source) out.push(para('Chunho', runs(o.source, { italic: true }), { align: 'center', spacing: 'w:after="120"' }));
  return out;
}

// ---- công thức OMML
const mr = t => `<m:r><m:rPr><m:sty m:val="p"/></m:rPr><w:rPr><w:rFonts w:ascii="Cambria Math" w:hAnsi="Cambria Math"/></w:rPr><m:t xml:space="preserve">${esc(t)}</m:t></m:r>`;
const mx = a => (Array.isArray(a) ? a : [a]).map(x => typeof x === 'string' && !x.startsWith('<m:') ? mr(x) : x).join('');
const frac = (n, d) => `<m:f><m:num>${mx(n)}</m:num><m:den>${mx(d)}</m:den></m:f>`;
const sub = (b, s) => `<m:sSub><m:e>${mx(b)}</m:e><m:sub>${mx(s)}</m:sub></m:sSub>`;
const sup = (b, s) => `<m:sSup><m:e>${mx(b)}</m:e><m:sup>${mx(s)}</m:sup></m:sSup>`;
const sqrt = a => `<m:rad><m:radPr><m:degHide m:val="1"/></m:radPr><m:deg/><m:e>${mx(a)}</m:e></m:rad>`;
// eq(thành phần OMML[], khóa) - tự đánh số (chương.số) căn phải
function eq(children, key) {
  st.eq++; const lab = `${st.chap}.${st.eq}`; if (key) st.regE[key] = lab; st.stats.equations++;
  return para('Thanbai', `<w:r><w:tab/></w:r><m:oMath>${mx(children)}</m:oMath><w:r><w:tab/></w:r>${run('(' + lab + ')')}`, { tabs: `<w:tab w:val="center" w:pos="4666"/><w:tab w:val="right" w:pos="9333"/>`, ind: 'w:firstLine="0"', spacing: 'w:before="80" w:after="120"' });
}

// ---- khối mã
function code(lines) {
  const arr = (Array.isArray(lines) ? lines : String(lines).replace(/\n$/, '').split('\n')); st.stats.code++;
  // khối ngắn thì giữ trọn trên một trang
  const giu = arr.length <= 16;
  return arr.map((l, i) => para('Code', `<w:r><w:t xml:space="preserve">${esc(l === '' ? ' ' : l)}</w:t></w:r>`, { keepNext: giu && i < arr.length - 1 }));
}
const note = t => para('Ghichu', runs(t));
const center = (t, o = {}) => para(o.style || 'Normal', runs(t, o), { align: 'center', spacing: o.spacing });
const pageBreak = () => '<w:p><w:r><w:br w:type="page"/></w:r></w:p>';

const flat = a => a.flat(Infinity).filter(Boolean).join('');

module.exports = { CONTENT_W, NUM, st, resetPass, esc, run, runs, field, para, P, intro, H1, H2, H3, H4, H4n, bullets, numbered, captionP, table, ucTable, tc, tblXml, spacer, figure, drawing, eq, mr, frac, sub, sup, sqrt, code, note, center, pageBreak, tref, fref, eref, flat, rpr };
