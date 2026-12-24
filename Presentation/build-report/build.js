// build.js - dựng báo cáo hợp nhất: giữ Đồ án 1, chuẩn hóa theo định dạng SRS, chèn các chương Eatzy Advisor.
// Chạy: node build.js [đầu-ra.docx]      (sau đó: powershell -File finalize.ps1 để cập nhật mục lục và xuất PDF)
const fs = require('fs'), path = require('path');
const JSZip = require('C:/Users/OWNER/source/Eatzy/StructPaper/node_modules/.pnpm/jszip@3.10.2/node_modules/jszip');
const ox = require('./ox'); const { st } = ox;
const D = require('./da1');
const front = require('./front');

const ROOT = __dirname, X1 = path.join(ROOT, 'x1_'), XS = path.join(ROOT, 'xs_');
const rd = (...p) => fs.readFileSync(path.join(...p), 'utf8');

// ---------- style ----------
function patchStyles() {
  let s = rd(X1, 'word/styles.xml'); const srs = rd(XS, 'word/styles.xml');
  const getStyle = (xml, id) => (xml.match(new RegExp('<w:style [^>]*w:styleId="' + id + '"[\\s\\S]*?</w:style>')) || [null])[0];
  s = s.replace(/<w:docDefaults>[\s\S]*?<\/w:docDefaults>/, srs.match(/<w:docDefaults>[\s\S]*?<\/w:docDefaults>/)[0]);
  const rep = ['Normal', 'Heading1', 'Heading2', 'Heading3', 'Heading4', 'Title', 'Caption', 'TOC1', 'TOC2', 'TOC3', 'TableofFigures'];
  for (const id of rep) {
    const n = getStyle(srs, id), o = getStyle(s, id);
    if (!n) throw new Error('thiếu style SRS ' + id);
    s = o ? s.replace(o, () => n) : s.replace('</w:styles>', () => n + '</w:styles>');
  }
  const add = [
    getStyle(srs, 'Thanbai'), getStyle(srs, 'Gachdaudong'), getStyle(srs, 'Obang'), getStyle(srs, 'Chunho'),
    `<w:style w:type="paragraph" w:customStyle="1" w:styleId="Code"><w:name w:val="Code"/><w:basedOn w:val="Normal"/><w:qFormat/><w:pPr><w:keepLines/><w:pBdr><w:left w:val="single" w:sz="12" w:space="6" w:color="7F7F7F"/></w:pBdr><w:shd w:val="clear" w:color="auto" w:fill="F2F2F2"/><w:spacing w:before="0" w:after="0" w:line="240" w:lineRule="auto"/><w:ind w:left="170"/><w:jc w:val="left"/></w:pPr><w:rPr><w:rFonts w:ascii="Consolas" w:hAnsi="Consolas" w:cs="Consolas"/><w:sz w:val="18"/><w:szCs w:val="18"/></w:rPr></w:style>`,
    `<w:style w:type="paragraph" w:customStyle="1" w:styleId="Ghichu"><w:name w:val="Ghi chu"/><w:basedOn w:val="Normal"/><w:qFormat/><w:pPr><w:pBdr><w:left w:val="single" w:sz="18" w:space="8" w:color="7F7F7F"/></w:pBdr><w:spacing w:before="100" w:after="140" w:line="320" w:lineRule="auto"/><w:ind w:left="200"/><w:jc w:val="both"/></w:pPr><w:rPr><w:i/><w:iCs/><w:sz w:val="24"/><w:szCs w:val="24"/></w:rPr></w:style>`,
  ];
  for (const a of add) { const id = a.match(/w:styleId="([^"]+)"/)[1]; const o = getStyle(s, id); s = o ? s.replace(o, () => a) : s.replace('</w:styles>', () => a + '</w:styles>'); }
  // mục lục: dòng dài xuống hàng phải thẳng cột chữ, nếu không số trang rơi vào mốc tab bên trái
  for (const [id, left, hang] of [['TOC2', 1040, 760], ['TOC3', 1560, 1000]]) { const o = getStyle(s, id); const n = o.replace(/<w:ind [^>]*\/>/, `<w:ind w:left="${left}" w:right="500" w:hanging="${hang}"/>`); if (n === o) throw new Error('không thấy thụt lề ' + id); s = s.replace(o, () => n); }
  // bỏ liên kết tới style ký tự tiêu đề cũ (tránh kéo cỡ chữ cũ)
  return s;
}

// ---------- đánh số ----------
function patchNumbering() {
  let n = rd(X1, 'word/numbering.xml'); const srs = rd(XS, 'word/numbering.xml');
  let head = srs.match(/<w:abstractNum w:abstractNumId="2"[\s\S]*?<\/w:abstractNum>/)[0].replace('w:abstractNumId="2"', `w:abstractNumId="${ox.NUM.heading}"`).replace(/<w:nsid w:val="[0-9A-F]+"\/>/, '<w:nsid w:val="5A7C1D01"/>').replace(/<w:tmpl [^>]*\/>/, '');
  // (suff tab bỏ: làm Word treo)
  // số ba cấp như "10.12.6." rộng hơn thụt lề gốc nên chữ dính vào số: nới thụt lề
  head = head.replace('w:left="720" w:hanging="720"', 'w:left="800" w:hanging="800"').replace('w:left="862" w:hanging="862"', 'w:left="1060" w:hanging="1060"').replace('w:left="1080" w:hanging="1080"', 'w:left="1300" w:hanging="1300"');
  const bul = srs.match(/<w:abstractNum w:abstractNumId="3"[\s\S]*?<\/w:abstractNum>/)[0].replace('w:abstractNumId="3"', `w:abstractNumId="${ox.NUM.bullet}"`).replace(/<w:nsid w:val="[0-9A-F]+"\/>/, '<w:nsid w:val="5A7C1D02"/>').replace(/<w:tmpl [^>]*\/>/, '');
  let lv = ''; for (let i = 0; i < 9; i++) lv += `<w:lvl w:ilvl="${i}"><w:start w:val="1"/><w:numFmt w:val="${i % 2 ? 'lowerLetter' : 'decimal'}"/><w:lvlText w:val="%${i + 1}."/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="${720 + 360 * i}" w:hanging="360"/></w:pPr></w:lvl>`;
  const dec = `<w:abstractNum w:abstractNumId="${ox.NUM.decimalAbstract}"><w:nsid w:val="5A7C1D03"/><w:multiLevelType w:val="hybridMultilevel"/>${lv}</w:abstractNum>`;
  const abs = head + bul + dec;
  const nums = `<w:num w:numId="${ox.NUM.heading}"><w:abstractNumId w:val="${ox.NUM.heading}"/></w:num><w:num w:numId="${ox.NUM.bullet}"><w:abstractNumId w:val="${ox.NUM.bullet}"/></w:num>` + st.numExtra.join('');
  const firstNum = n.indexOf('<w:num ');
  n = n.slice(0, firstNum) + abs + n.slice(firstNum);
  return n.replace('</w:numbering>', () => nums + '</w:numbering>');
}

// ---------- gói ----------
async function pack(outFile, parts, o = {}) {
  const zip = new JSZip();
  const walk = (dir, rel = '') => { for (const e of fs.readdirSync(path.join(dir, rel), { withFileTypes: true })) { const r = rel ? rel + '/' + e.name : e.name; if (e.isDirectory()) walk(dir, r); else if (!(r in parts) && !(o.skipMedia && r.startsWith('word/media/'))) zip.file(r, fs.readFileSync(path.join(dir, r))); } };
  zip.file('[Content_Types].xml', parts['[Content_Types].xml']);
  walk(X1);
  for (const k in parts) if (k !== '[Content_Types].xml') zip.file(k, parts[k]);
  for (const m of st.media) zip.file('word/media/' + m.name, m.data);
  const buf = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE', compressionOptions: { level: 6 } });
  fs.writeFileSync(outFile, buf); return buf.length;
}

// Hai ảnh điện thoại đặt cạnh nhau (chương 5): lề mới hẹp hơn nên cặp ảnh bị rớt dòng. Thu nhỏ, canh giữa, bỏ thụt dòng.
function pairPhones(xml, log) {
  return xml.replace(/<w:p[ >](?:(?!<\/w:p>)[\s\S])*<\/w:p>/g, p => {
    const d = [...p.matchAll(/<wp:extent cx="(\d+)" cy="(\d+)"/g)];
    if (d.length !== 2 || !d.every(m => +m[2] > 3600000)) return p;
    log.pairs = (log.pairs || 0) + 1;
    const k = 6.5 * 360000 / Math.max(+d[0][1], +d[1][1]);
    let q = p.replace(/(<(?:wp:extent|a:ext) cx=")(\d+)(" cy=")(\d+)"/g, (m, a, x, b, y) => a + Math.round(x * k) + b + Math.round(y * k) + '"');
    const ppr = (q.match(/<w:pPr>[\s\S]*?<\/w:pPr>/) || [''])[0];
    const style = (ppr.match(/<w:pStyle [^>]*>/) || [''])[0];
    const neu = `<w:pPr>${style}<w:keepNext/><w:spacing w:before="60" w:after="60"/><w:ind w:firstLine="0"/><w:jc w:val="center"/></w:pPr>`;
    return ppr ? q.replace(ppr, () => neu) : q.replace(/^<w:p[^>]*>/, m => m + neu);
  });
}

// Chương 6 của Đồ án 1: bỏ liên kết kiểu Markdown trỏ vào ổ đĩa cá nhân, đưa dòng lệnh ra khỏi danh sách đánh số.
function cleanDa1Text(xml, log) {
  const CMD = /^(#\s|[A-Z_]{6,}=|cd |python |source |pip |pnpm |docker-compose )/;
  return xml.replace(/<w:p[ >](?:(?!<\/w:p>)[\s\S])*<\/w:p>/g, p => {
    const ts = [...p.matchAll(/(<w:t(?: [^>]*)?>)([^<]*)(<\/w:t>)/g)]; if (!ts.length) return p;
    const all = ts.map(m => m[2]).join('');
    if (all.includes('](file:///')) {
      const del = new Set();
      for (const m of all.matchAll(/\[([^\]]+)\]\(file:\/\/\/[^)]*\)/g)) { del.add(m.index); for (let i = m.index + 1 + m[1].length; i < m.index + m[0].length; i++) del.add(i); }
      let pos = 0; log.links = (log.links || 0) + 1;
      return p.replace(/(<w:t(?: [^>]*)?>)([^<]*)(<\/w:t>)/g, (m, o, t, c) => { const r = [...t].length === t.length ? t.split('').filter((_, i) => !del.has(pos + i)).join('') : t; pos += t.length; return '<w:t xml:space="preserve">' + r + c; });
    }
    if (all.length < 90 && CMD.test(all.trim()) && !/w:val="Code"/.test(p)) {
      log.cmds = (log.cmds || 0) + 1;
      return ox.para('Code', '<w:r><w:t xml:space="preserve">' + all.trim() + '</w:t></w:r>', { ind: 'w:left="567"' });
    }
    return p;
  });
}

function makeBody(da, opt) {
  const log = {}; const out = [];
  const content = require('./content');
  out.push(...front.cover(da), ...front.frontMatter(), ...front.summary());
  // ĐA1 chương 1-6 (đã chuyển định dạng)
  out.push(cleanDa1Text(ox.flat([...D.convert(da.chapters, log, content.hooks())]), log));
  out.push(...content.afterDa1(da, D, log));
  return { body: pairPhones(ox.flat(out), log), log };
}

async function main() {
  const outFile = path.resolve(process.argv[2] || path.join(ROOT, 'work', 'hoanchinh-raw.docx'));
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  const da = D.load(rd(X1, 'word/document.xml'));
  ox.resetPass(0); makeBody(da, {}); // lượt 1: thu thập số bảng, hình, công thức
  ox.resetPass(0); const { body, log } = makeBody(da, {});
  const bodyXml = body + front.finalSect();
  const docXml = da.head + bodyXml + da.tail;
  let rels = rd(X1, 'word/_rels/document.xml.rels');
  rels = rels.replace('</Relationships>', st.media.map(m => `<Relationship Id="${m.rid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/${m.name}"/>`).join('') + '</Relationships>');
  let ct = rd(X1, '[Content_Types].xml');
  for (const ext of ['png', 'jpeg']) if (!ct.includes('Extension="' + ext + '"')) ct = ct.replace('<Default ', `<Default Extension="${ext}" ContentType="image/${ext}"/><Default `);
  const parts = {
    'word/document.xml': docXml, 'word/styles.xml': patchStyles(), 'word/numbering.xml': patchNumbering(),
    'word/_rels/document.xml.rels': rels, '[Content_Types].xml': ct, 'word/footer1.xml': rd(XS, 'word/footer1.xml'),
  };
  const size = await pack(outFile, parts);
  console.log('đã ghi', outFile, Math.round(size / 1024) + ' KB', JSON.stringify({ ...st.stats, chap: st.chap }), JSON.stringify(log));
}
module.exports = { patchStyles, patchNumbering, pack, rd, X1, XS };
if (require.main === module) main().catch(e => { console.error(e); process.exit(1); });
