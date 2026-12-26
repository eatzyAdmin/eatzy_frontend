const fs=require('fs');
const d=process.argv[2];
const doc=fs.readFileSync(d+'/word/document.xml','utf8');
const st=fs.readFileSync(d+'/word/styles.xml','utf8');
const cnt={};
for(const m of doc.matchAll(/<w:pStyle w:val="([^"]+)"/g))cnt[m[1]]=(cnt[m[1]]||0)+1;
console.log('pStyle usage',JSON.stringify(cnt));
const tc={};for(const m of doc.matchAll(/<w:tblStyle w:val="([^"]+)"/g))tc[m[1]]=(tc[m[1]]||0)+1;
console.log('tblStyle',JSON.stringify(tc));
const f={};for(const m of doc.matchAll(/<w:instrText[^>]*>([^<]*)</g)){const k=m[1].trim().split(/\s+/).slice(0,2).join(' ');f[k]=(f[k]||0)+1}
console.log('fields',JSON.stringify(f));
console.log('sectPr count',(doc.match(/<w:sectPr/g)||[]).length);
for(const m of doc.matchAll(/<w:sectPr[\s\S]*?<\/w:sectPr>/g))console.log(m[0].slice(0,700));
console.log('drawings',(doc.match(/<w:drawing>/g)||[]).length,'tbls',(doc.match(/<w:tbl>/g)||[]).length,'p',(doc.match(/<w:p[ >]/g)||[]).length);
