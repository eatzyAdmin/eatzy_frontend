// da1.js - chuyển nội dung Đồ án 1 (document.xml gốc) sang định dạng chuẩn SRS: style, đánh số tiêu đề, bảng, chú thích.
const ox = require('./ox');
const { st } = ox;
const { splitBody } = require('./split');

const txt = x => [...x.matchAll(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>/g)].map(a => a[1]).join('');
const styleOf = x => (x.match(/<w:pStyle w:val="([^"]+)"/) || [])[1] || '';
const hasDrawing = x => /<w:drawing>/.test(x);
const isEmptyP = x => x.startsWith('<w:p') && !/<w:t[ >]/.test(x) && !hasDrawing(x) && !/<w:sectPr/.test(x);
const unesc = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');

// làm sạch run: bỏ cỡ chữ, màu, phông trực tiếp (để theo style), giữ đậm/nghiêng/chỉ số
function cleanRPr(rpr) {
  const keep = [];
  for (const tag of ['rStyle', 'b', 'bCs', 'i', 'iCs', 'u', 'vertAlign', 'noProof']) {
    const m = rpr.match(new RegExp('<w:' + tag + '(?: [^>]*)?/>'));
    if (m) keep.push(m[0]);
  }
  if (/w:rFonts[^>]*Consolas|Courier/.test(rpr)) keep.unshift('<w:rFonts w:ascii="Consolas" w:hAnsi="Consolas" w:cs="Consolas"/>');
  // thứ tự lược đồ: rStyle, rFonts, b, bCs, i, iCs, ..., u, ..., vertAlign
  const order = ['rStyle', 'rFonts', 'b', 'bCs', 'i', 'iCs', 'noProof', 'u', 'vertAlign'];
  keep.sort((a, b) => order.indexOf(a.match(/<w:(\w+)/)[1]) - order.indexOf(b.match(/<w:(\w+)/)[1]));
  return keep.length ? '<w:rPr>' + keep.join('') + '</w:rPr>' : '';
}
function cleanInline(inner) {
  return inner
    .replace(/<w:proofErr[^>]*\/>/g, '').replace(/<w:lastRenderedPageBreak\/>/g, '')
    .replace(/<w:bookmarkStart[^>]*\/>/g, '').replace(/<w:bookmarkEnd[^>]*\/>/g, '')
    .replace(/<w:rPr>[\s\S]*?<\/w:rPr>/g, m => cleanRPr(m))
    .replace(/ w:rsid\w*="[^"]*"/g, '').replace(/ w14:(paraId|textId)="[^"]*"/g, '')
    .replace(/<w:fldSimple[^>]*>([\s\S]*?)<\/w:fldSimple>/g, '$1');
}
function parts(p) {
  const ppr = (p.match(/<w:pPr>([\s\S]*?)<\/w:pPr>/) || ['', ''])[1];
  const afterPPr = p.replace(/^<w:p[^>]*>/, '').replace(/<w:pPr>[\s\S]*?<\/w:pPr>/, '').replace(/<\/w:p>$/, '');
  return { ppr, inner: cleanInline(afterPPr) };
}
function numPrOf(ppr) { const m = ppr.match(/<w:numPr>[\s\S]*?<\/w:numPr>/); return m ? m[0] : ''; }
const allBold = inner => { const rs = [...inner.matchAll(/<w:r>([\s\S]*?)<\/w:r>/g)].filter(r => /<w:t[ >]/.test(r[1])); return rs.length > 0 && rs.every(r => /<w:b\/>/.test(r[1])); };

function bodyPara(p) {
  const { ppr, inner } = parts(p);
  const num = numPrOf(ppr), s = styleOf(p);
  const jc = (ppr.match(/<w:jc w:val="(\w+)"/) || [])[1];
  if (hasDrawing(p) && !/<w:t[ >]/.test(p)) return `<w:p><w:pPr><w:pStyle w:val="Thanbai"/><w:keepNext/><w:spacing w:before="120" w:after="60"/><w:ind w:firstLine="0"/><w:jc w:val="center"/></w:pPr>${inner}</w:p>`;
  if (num || s === 'ListParagraph') return `<w:p><w:pPr><w:pStyle w:val="Gachdaudong"/>${num || ''}</w:pPr>${inner}</w:p>`;
  if (allBold(inner) && txt(p).length < 140) return `<w:p><w:pPr><w:pStyle w:val="Thanbai"/><w:keepNext/><w:ind w:firstLine="0"/></w:pPr>${inner}</w:p>`;
  return `<w:p><w:pPr><w:pStyle w:val="Thanbai"/>${jc === 'center' ? '<w:ind w:firstLine="0"/><w:jc w:val="center"/>' : ''}</w:pPr>${inner}</w:p>`;
}

// ---- bảng
function gridOf(tbl) { return [...tbl.matchAll(/<w:gridCol w:w="(\d+)"/g)].map(m => +m[1]); }
function normTable(tbl) {
  let grid = gridOf(tbl); const total = grid.reduce((a, b) => a + b, 0) || 1;
  let w = grid.map(x => Math.round(x * ox.CONTENT_W / total)); w[w.length - 1] += ox.CONTENT_W - w.reduce((a, b) => a + b, 0);
  const rows = [...tbl.matchAll(/<w:tr[ >][\s\S]*?<\/w:tr>/g)].map(m => m[0]);
  let out = `<w:tbl><w:tblPr><w:tblW w:w="${ox.CONTENT_W}" w:type="dxa"/><w:jc w:val="center"/><w:tblBorders>${ox.tc(0, '').match(/<w:tcBorders>([\s\S]*?)<\/w:tcBorders>/)[1]}<w:insideH w:val="single" w:sz="4" w:space="0" w:color="000000"/><w:insideV w:val="single" w:sz="4" w:space="0" w:color="000000"/></w:tblBorders><w:tblLayout w:type="fixed"/><w:tblLook w:val="04A0" w:firstRow="1" w:lastRow="0" w:firstColumn="1" w:lastColumn="0" w:noHBand="0" w:noVBand="1"/></w:tblPr><w:tblGrid>${w.map(v => `<w:gridCol w:w="${v}"/>`).join('')}</w:tblGrid>`;
  rows.forEach((tr, ri) => {
    const head = ri === 0;
    out += `<w:tr><w:trPr><w:cantSplit/>${head ? '<w:tblHeader/>' : ''}<w:jc w:val="center"/></w:trPr>`;
    let col = 0;
    for (const m of tr.matchAll(/<w:tc>([\s\S]*?)<\/w:tc>/g)) {
      const c = m[1]; const tcpr = (c.match(/<w:tcPr>([\s\S]*?)<\/w:tcPr>/) || ['', ''])[1];
      const span = +((tcpr.match(/<w:gridSpan w:val="(\d+)"/) || [])[1] || 1);
      const vm = (tcpr.match(/<w:vMerge(?: [^>]*)?\/>/) || [''])[0];
      const width = w.slice(col, col + span).reduce((a, b) => a + b, 0); col += span;
      const ps = [...c.matchAll(/<w:p(?: [^>]*[^\/>])?>[\s\S]*?<\/w:p>/g)].map(x => x[0]);
      let body = ps.map(p => {
        const { ppr, inner } = parts(p); const num = numPrOf(ppr);
        const jc = (ppr.match(/<w:jc w:val="(\w+)"/) || [])[1];
        const al = head ? 'center' : (hasDrawing(p) ? 'center' : (jc === 'center' || jc === 'right' ? jc : ''));
        let inn = inner; if (head) inn = inn.replace(/<w:r>(?!<w:rPr>)/g, '<w:r><w:rPr><w:b/><w:bCs/></w:rPr>').replace(/<w:rPr>(?![\s\S]*?<w:b\/>)(?=<w:(?:rStyle|i|u|vertAlign|noProof))/g, '<w:rPr><w:b/><w:bCs/>');
        return `<w:p><w:pPr><w:pStyle w:val="Obang"/>${num}${al ? `<w:jc w:val="${al}"/>` : ''}</w:pPr>${inn}</w:p>`;
      }).join('');
      if (!body) body = '<w:p><w:pPr><w:pStyle w:val="Obang"/></w:pPr></w:p>';
      out += `<w:tc><w:tcPr><w:tcW w:w="${width}" w:type="dxa"/>${span > 1 ? `<w:gridSpan w:val="${span}"/>` : ''}${vm}<w:tcBorders>${ox.tc(0, '').match(/<w:tcBorders>([\s\S]*?)<\/w:tcBorders>/)[1]}</w:tcBorders>${head ? '<w:shd w:val="clear" w:color="auto" w:fill="D9D9D9"/>' : ''}<w:tcMar><w:top w:w="40" w:type="dxa"/><w:left w:w="90" w:type="dxa"/><w:bottom w:w="40" w:type="dxa"/><w:right w:w="90" w:type="dxa"/></w:tcMar><w:vAlign w:val="center"/></w:tcPr>${body}</w:tc>`;
    }
    out += '</w:tr>';
  });
  return out + '</w:tbl>';
}

// ---- chuyển một dải phần tử ĐA1 (đã gồm tiêu đề chương) sang XML chuẩn; trả về {xml, log}
function convert(items, log, hooks = []) {
  const out = []; let i = 0; let skipping = false;
  const capOf = p => { const t = unesc(txt(p)); const m = t.match(/^(Bảng|Hình)\s*\d*\s*[:.]?\s*(.*)$/s); return m ? { kind: m[1], text: m[2].trim() } : null; };
  while (i < items.length) {
    const x = items[i]; i++;
    if (skipping) { if (/^Heading/.test(styleOf(x))) skipping = false; else continue; }
    if (x.startsWith('<w:bookm') || x.startsWith('<w:sectPr')) continue;
    if (x.startsWith('<w:tbl>')) {
      // chú thích bảng (nằm sau bảng trong ĐA1) -> đưa lên trên bảng
      let j = i; while (j < items.length && isEmptyP(items[j])) j++;
      const nx = items[j];
      if (nx && styleOf(nx) === 'Caption' && /^Bảng/.test(unesc(txt(nx)).trim())) {
        const c = capOf(nx); out.push(ox.captionP('Bảng', 'd1t' + i, c.text)); out.push(normTable(x)); out.push(ox.spacer()); i = j + 1; log.tblMoved = (log.tblMoved || 0) + 1;
      } else { out.push(normTable(x)); out.push(ox.spacer()); log.tblNoCap = (log.tblNoCap || 0) + 1; }
      continue;
    }
    const s = styleOf(x); const t = unesc(txt(x)).trim();
    if (s === 'Caption') {
      const c = capOf(x); if (!c) { out.push(bodyPara(x)); continue; }
      if (c.kind === 'Bảng') { // chú thích bảng đứng trước bảng (đã có sẵn ở trên)
        out.push(ox.captionP('Bảng', 'd1t' + i, c.text)); log.capAbove = (log.capAbove || 0) + 1;
      } else out.push(ox.captionP('Hình', 'd1f' + i, c.text));
      continue;
    }
    if (s === 'Heading1') { if (!t) continue; out.push(ox.H1(t)); continue; }
    if (/^Heading[23]$/.test(s)) {
      if (!t) continue;
      if (t.length > 160) { out.push(bodyPara(x.replace(/<w:pStyle w:val="Heading\d"\/>/, '').replace(/<w:numPr>[\s\S]*?<\/w:numPr>/, ''))); log.headBody = (log.headBody || 0) + 1; continue; }
      out.push((s === 'Heading2' ? ox.H2 : ox.H3)(t));
      for (const h of hooks) if (h.re.test(t)) { out.push(h.fn()); skipping = true; }
      continue;
    }
    if (isEmptyP(x)) continue;
    if (/<w:br w:type="page"\/>/.test(x) && !/<w:t[ >]/.test(x)) continue;
    if (/<w:t[ >]/.test(x) || hasDrawing(x)) out.push(bodyPara(x));
  }
  return out;
}

// Cắt ĐA1 thành: đầu (bìa, tóm tắt...), chương 1..6, kết luận, tài liệu tham khảo
function load(docXml) {
  const { head, tail, items } = splitBody(docXml);
  const idx = f => items.findIndex(f);
  const firstH1 = idx(x => styleOf(x) === 'Heading1');
  const concl = idx((x, ) => styleOf(x) === 'Heading1' && /KẾT LUẬN VÀ HƯỚNG/.test(txt(x)));
  const refs = idx(x => /^TÀI LIỆU THAM KHẢO$/.test(unesc(txt(x)).trim()));
  const sect = items.length - 1;
  return { head, tail, items, firstH1, concl, refs, sect, front: items.slice(0, firstH1), chapters: items.slice(firstH1, concl), conclusion: items.slice(concl, refs), refList: items.slice(refs + 1, sect) };
}
module.exports = { load, convert, normTable, txt, styleOf, unesc, isEmptyP, parts, cleanInline, hasDrawing };
