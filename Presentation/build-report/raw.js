const fs=require('fs');const d=process.argv[2];const re=new RegExp(process.argv[3]);const n=+process.argv[4]||1;const len=+process.argv[5]||2500;
const doc=fs.readFileSync(d+'/word/document.xml','utf8');let c=0;
for(const m of doc.matchAll(/<w:p[ >][\s\S]*?<\/w:p>/g)){if(re.test(m[0])){console.log(m[0].replace(/ w:rsid\w*="[^"]*"/g,'').slice(0,len));console.log('-----');if(++c>=n)break}}
