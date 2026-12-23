const fs=require('fs');const d=process.argv[2];const ids=process.argv.slice(3);
const st=fs.readFileSync(d+'/word/styles.xml','utf8');
const dd=st.match(/<w:docDefaults>[\s\S]*?<\/w:docDefaults>/);console.log(dd&&dd[0]);
for(const m of st.matchAll(/<w:style [^>]*w:styleId="([^"]+)"[\s\S]*?<\/w:style>/g)){if(ids.includes(m[1])||ids[0]==='ALL')console.log(m[0].replace(/ w:rsid\w*="[^"]*"/g,''));}
