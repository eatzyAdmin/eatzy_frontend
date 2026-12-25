// check-refs.js - soát tệp Word thô: tham chiếu chương/mục, trích dẫn sót, chữ cấm. Chạy: node check-refs.js work/raw.docx
const ox = require('./ox'), JSZip = require('C:/Users/OWNER/source/Eatzy/StructPaper/node_modules/.pnpm/jszip@3.10.2/node_modules/jszip'), fs = require('fs');
(async () => {
  const z = await JSZip.loadAsync(fs.readFileSync(process.argv[2])); const x = await z.file('word/document.xml').async('string');
  const ps = [...x.matchAll(/<w:p[ >][\s\S]*?<\/w:p>/g)].map(m => m[0]); const n = [0, 0, 0], heads = {}; const texts = [];
  for (const p of ps) {
    const t = [...p.matchAll(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>/g)].map(a => a[1]).join(''); const h = (p.match(/<w:pStyle w:val="Heading([123])"/) || [])[1];
    if (h && /<w:numPr>/.test(p)) { n[h - 1]++; for (let i = +h; i < 3; i++) n[i] = 0; heads[n.slice(0, h).join('.')] = t; }
    texts.push([n.slice().join('.'), t]);
  }
  if (process.argv[3] === 'heads') { for (const k in heads) if (k.split('.').length < 3 || process.argv[4]) console.log(k, heads[k]); }
  const seen = new Set();
  for (const [at, t] of texts) {
    for (const m of t.matchAll(/(mục|chương) (\d+(?:\.\d+)*(?:(?:, mục |, | và mục | và | đến )\d+(?:\.\d+)*)*)/gi)) for (const k of m[2].match(/\d+(?:\.\d+)*/g)) { if (/mục/i.test(m[1]) && !k.includes('.')) continue; const s = `${m[1]} ${k} [${heads[k] || 'KHÔNG CÓ'}] <- ở ${at}: …${t.slice(Math.max(0, m.index - 70), m.index)}`; if (!seen.has(s)) { seen.add(s); if (process.argv[3] !== 'heads') console.log(s); } }
    if (/(^|[^\w`])\[\d+(, ?\d+)*\]/.test(t)) console.log('CÒN [n] ở', at, t.slice(0, 140));
    if (/đồ án 1|giai đoạn (hai|một|1|2)\b|hệ thống nền|phần mở rộng|undefined|NaN|n\/a|Bảng \?|Hình \?|\(\?\)/i.test(t)) console.log('CHỮ CẦN XEM ở', at, t.slice(0, 200));
  }
})();
