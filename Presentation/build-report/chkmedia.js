const fs=require('fs');const JSZip=require('C:/Users/OWNER/source/Eatzy/StructPaper/node_modules/.pnpm/jszip@3.10.2/node_modules/jszip');
(async()=>{for(const f of process.argv.slice(2)){const z=await JSZip.loadAsync(fs.readFileSync(f));
const rels=await z.file('word/_rels/document.xml.rels').async('string');
const t=[...rels.matchAll(/Target="(media\/[^"]+)"/g)].map(m=>m[1]);
const bad=[];let zero=[];for(const m of t){const e=z.file('word/'+m);if(!e)bad.push(m);else{const b=await e.async('uint8array');if(b.length<200)zero.push(m+':'+b.length)}}
console.log(f,'rels media',t.length,'missing',bad.length,bad.slice(0,5),'tiny',zero.slice(0,10));}})();
