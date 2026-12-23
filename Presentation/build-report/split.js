// Tách w:body thành các phần tử cấp cao nhất (w:p, w:tbl, w:sdt, w:sectPr).
function splitBody(doc) {
  const bs = doc.indexOf('<w:body>') + 8, be = doc.lastIndexOf('</w:body>');
  const head = doc.slice(0, bs), tail = doc.slice(be), body = doc.slice(bs, be);
  const items = []; let i = 0; const n = body.length;
  while (i < n) {
    if (body[i] !== '<') { i++; continue; }
    const m = /^<(w:p|w:tbl|w:sdt|w:sectPr|w:bookmarkStart|w:bookmarkEnd|w:proofErr)([ >\/])/.exec(body.slice(i, i + 20));
    if (!m) throw new Error('Phần tử lạ ở ' + i + ': ' + body.slice(i, i + 60));
    const tag = m[1];
    // tìm thẻ đóng tương ứng có tính lồng nhau
    const openRe = new RegExp('<' + tag + '[ >/]', 'g'), closeTag = '</' + tag + '>';
    // trường hợp tự đóng
    const firstEnd = body.indexOf('>', i);
    if (body[firstEnd - 1] === '/') { items.push(body.slice(i, firstEnd + 1)); i = firstEnd + 1; continue; }
    let depth = 0, pos = i;
    for (;;) {
      const nextOpen = (() => { openRe.lastIndex = pos; const x = openRe.exec(body); return x ? x.index : -1; })();
      const nextClose = body.indexOf(closeTag, pos);
      if (nextClose < 0) throw new Error('Thiếu đóng ' + tag);
      if (nextOpen >= 0 && nextOpen < nextClose) {
        const e = body.indexOf('>', nextOpen);
        if (body[e - 1] === '/') { pos = e + 1; continue; }
        depth++; pos = e + 1;
      } else { depth--; pos = nextClose + closeTag.length; if (depth === 0) break; }
      if (depth === 0) break;
    }
    items.push(body.slice(i, pos)); i = pos;
  }
  return { head, tail, items };
}
module.exports = { splitBody };
