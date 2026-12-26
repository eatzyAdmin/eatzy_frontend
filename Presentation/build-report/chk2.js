const fs=require('fs'),crypto=require('crypto');const JSZip=require('C:/Users/OWNER/source/Eatzy/StructPaper/node_modules/.pnpm/jszip@3.10.2/node_modules/jszip');
(async()=>{const h=async f=>{const z=await JSZip.loadAsync(fs.readFileSync(f));const s=new Set();let docRefs=0;
for(const n of Object.keys(z.files)) if(!z.files[n].dir && /^word\/media\//.test(n)) s.add(crypto.createHash('md5').update(await z.file(n).async('uint8array')).digest('hex'));
const d=await z.file('word/document.xml').async('string');return {s,blips:(d.match(/<a:blip /g)||[]).length,linked:(d.match(/r:link=/g)||[]).length,pics:(d.match(/<pic:pic /g)||[]).length}};
const a=await h('build-report/work/raw.docx'),b=await h('BaoCao_DoAn_Eatzy_HoanChinh.docx');
console.log('raw',a.s.size,a.blips,a.pics,'final',b.s.size,b.blips,b.pics,'linked',b.linked);
const miss=[...a.s].filter(x=>!b.s.has(x));console.log('hash missing in final',miss.length);
})();
