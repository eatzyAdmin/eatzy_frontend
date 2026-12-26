const fs=require('fs');const JSZip=require('C:/Users/OWNER/source/Eatzy/StructPaper/node_modules/.pnpm/jszip@3.10.2/node_modules/jszip');
(async()=>{const z=await JSZip.loadAsync(fs.readFileSync(process.argv[2]));const d=await z.file('word/document.xml').async('string');
const t=d.replace(/<w:p[ >]/g,'\n<w:p ').replace(/<[^>]+>/g,'');
const bad=[...t.matchAll(/.*(Bảng \?|Hình \?|Error!|Lỗi!|\(\?\)|\{\{|undefined|NaN|\[object).*/g)].map(m=>m[0].slice(0,160));
console.log('dòng nghi lỗi:',bad.length);bad.slice(0,30).forEach(x=>console.log(' -',x));
console.log('instr SEQ:',(d.match(/SEQ (Bảng|Hình)/g)||[]).length,'TOC:',(d.match(/ TOC /g)||[]).length);
// tiêu đề chương
const h=[...d.matchAll(/<w:p[ >](?:(?!<\/w:p>)[\s\S])*?w:pStyle w:val="Heading1"(?:(?!<\/w:p>)[\s\S])*?<\/w:p>/g)].map(m=>m[0].replace(/<[^>]+>/g,''));console.log(h.join(' | '));
})();
