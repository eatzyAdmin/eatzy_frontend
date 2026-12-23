const fs=require('fs');const d=process.argv[2];const mode=process.argv[3]||'h';
const doc=fs.readFileSync(d+'/word/document.xml','utf8');
const body=doc.slice(doc.indexOf('<w:body>'));
let i=0;
for(const m of body.matchAll(/<w:p[ >][\s\S]*?<\/w:p>|<w:tbl>|<\/w:tbl>|<w:sectPr/g)){
 const x=m[0];
 if(x==='<w:tbl>'){if(mode==='a')console.log('[TABLE]');continue}
 if(x==='</w:tbl>')continue;
 if(x==='<w:sectPr'){console.log('[SECT]');continue}
 const s=(x.match(/<w:pStyle w:val="([^"]+)"/)||[])[1]||'-';
 const t=[...x.matchAll(/<w:t[ >][^<]*|<w:t>[^<]*/g)].map(a=>a[0].replace(/<w:t[^>]*>/,'')).join('');
 const dr=/<w:drawing>/.test(x)?'[IMG]':'';const br=/w:br w:type="page"/.test(x)?'[PB]':'';const num=/<w:numPr>/.test(x)?'[N]':'';
 if(mode==='a'?(t||dr||br):/^Heading|Title|TOC|Caption/.test(s)&&!/^TOC|TableofF/.test(s)) console.log((i++)+' '+s+num+' '+dr+br+' '+t.slice(0,110));
}
