// preview.js - dựng nhanh MỘT hoặc VÀI hàm nội dung thành .docx nhỏ để xem định dạng (không cần dựng cả báo cáo).
// Dùng: node preview.js <đường-dẫn-module> <tên-hàm[,tên-hàm...]> [số-chương-bắt-đầu=10] [đầu-ra.docx]
// Ví dụ: node preview.js content/ch10a.js ch10a 10 work/prev-10a.docx   rồi:  powershell -File finalize.ps1 <docx> <docx-f> <pdf>
const fs = require('fs'), path = require('path');
const ox = require('./ox'); const { st } = ox;
const B = require('./build');
(async () => {
  const [mod, fns, chap = '10', out = 'work/preview.docx'] = process.argv.slice(2);
  const m = require(path.resolve(mod)); const names = fns.split(',');
  const run = () => ox.flat([ox.H1('XEM THỬ NỘI DUNG (chương ' + chap + ')'), ...names.map(n => m[n]())]);
  ox.resetPass(+chap - 1); run(); ox.resetPass(+chap - 1); const body = run();
  const da = B.rd(B.X1, 'word/document.xml'); const head = da.slice(0, da.indexOf('<w:body>') + 8);
  const PG = '<w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1135" w:right="1133" w:bottom="851" w:left="1440" w:header="708" w:footer="500" w:gutter="0"/>';
  const doc = head + body + `<w:sectPr><w:footerReference w:type="default" r:id="rId153"/>${PG}</w:sectPr></w:body></w:document>`;
  let rels = B.rd(B.X1, 'word/_rels/document.xml.rels').replace(/<Relationship [^>]*relationships\/image"[^>]*\/>/g, '');
  rels = rels.replace('</Relationships>', st.media.map(x => `<Relationship Id="${x.rid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/${x.name}"/>`).join('') + '</Relationships>');
  const parts = { 'word/document.xml': doc, 'word/styles.xml': B.patchStyles(), 'word/numbering.xml': B.patchNumbering(), 'word/_rels/document.xml.rels': rels, '[Content_Types].xml': B.rd(B.X1, '[Content_Types].xml'), 'word/footer1.xml': B.rd(B.XS, 'word/footer1.xml') };
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  const size = await B.pack(path.resolve(out), parts, { skipMedia: true });
  console.log('đã ghi', out, Math.round(size / 1024) + ' KB', JSON.stringify(st.stats));
})().catch(e => { console.error(e); process.exit(1); });
