// Đọc các migration Flyway của 8 dịch vụ -> lược đồ hợp nhất (content/schema.json)
const fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'../../../eatzy_microservices');
const out={};
const splitTop=s=>{const r=[];let d=0,c='';for(const ch of s){if(ch==='(')d++;if(ch===')')d--;if(ch===','&&!d){r.push(c.trim());c='';}else c+=ch;}if(c.trim())r.push(c.trim());return r;};
for(const s of ['auth','restaurant','cart','order','payment','interaction','communication','system-config']){
 const dir=path.join(root,`eatzy-${s}-service/src/main/resources/db/migration`);const T=out[s]={};
 const files=fs.readdirSync(dir).filter(f=>/\.sql$/.test(f)).sort((a,b)=>+a.match(/V(\d+)/)[1]-+b.match(/V(\d+)/)[1]);
 for(const f of files){const V=f.match(/V(\d+)/)[1];
  const sql=fs.readFileSync(path.join(dir,f),'utf8').replace(/\/\*[\s\S]*?\*\//g,'').replace(/--.*$/gm,'');
  for(let st of sql.split(';')){st=st.replace(/\s+/g,' ').trim();if(!st)continue;let m;
   const col=(t,d)=>{const a=d.match(/^`?(\w+)`? (.*)$/);const n=a[1],r=a[2];let ty=r.match(/^(\w+(?: ?\([^)]*\))?)/)[1].replace(/ \(/,'(');
     t.cols.push({n,t:ty.toUpperCase(),nn:/not null/i.test(r)||/primary key/i.test(r),pk:/primary key/i.test(r),uk:/unique/i.test(r),def:(r.match(/default ([^ ]+)/i)||[])[1],v:V});};
   if(m=st.match(/^create table (?:if not exists )?`?(\w+)`? \((.*)\)[^)]*$/i)){const t=T[m[1]]={cols:[],fk:[],uq:[],v:V};
     for(const d of splitTop(m[2])){let k;
       if(k=d.match(/primary key \(([^)]*)\)/i)){k[1].split(',').forEach(c=>{const x=t.cols.find(y=>y.n===c.trim());if(x){x.pk=true;x.nn=true;}});if(/^(constraint|primary)/i.test(d))continue;}
       if(k=d.match(/foreign key \(([^)]*)\) references (\w+)/i)){t.fk.push([k[1].trim(),k[2]]);continue;}
       if(k=d.match(/^(?:constraint \w+ )?unique(?: key| index)?(?: \w+)? ?\(([^)]*)\)/i)){t.uq.push(k[1].replace(/ /g,''));continue;}
       if(/^(constraint|index|key|check)\b/i.test(d))continue;
       if(/^primary key/i.test(d))continue;
       col(t,d);}
   }else if(m=st.match(/^alter table (\w+) (.*)$/i)){const t=T[m[1]];if(!t){console.log('??',s,st.slice(0,80));continue;}
     for(const d of splitTop(m[2])){let k;
       if(k=d.match(/^add column (.*)$/i))col(t,k[1]);
       else if(k=d.match(/foreign key \(([^)]*)\) references (\w+)/i))t.fk.push([k[1].trim(),k[2]]);
       else if(k=d.match(/unique ?(?:key|index)? ?\w* ?\(([^)]*)\)/i))t.uq.push(k[1].replace(/ /g,''));
       else if(/^drop/i.test(d)){} else console.log('ALT?',s,d.slice(0,100));}
   }else if(m=st.match(/^create unique index \w+ on (\w+) \(([^)]*)\)/i))T[m[1]].uq.push(m[2].replace(/ /g,''));
   else if(/^create index/i.test(st)){} else console.log('ST?',s,V,st.slice(0,110));
  }}
}
fs.writeFileSync(path.join(__dirname,'content','schema.json'),JSON.stringify(out,null,1));
if(process.argv[2]==='p')for(const s in out){console.log('#### '+s+' '+Object.keys(out[s]).length);for(const t in out[s]){const x=out[s][t];console.log(`${t} (V${x.v}): `+x.cols.map(c=>c.n+' '+c.t+(c.pk?' PK':'')+(c.nn&&!c.pk?' NN':'')+(c.v!==x.v?' v'+c.v:'')).join(', ')+(x.fk.length?' | FK '+x.fk.map(f=>f.join('>')).join(' '):'')+(x.uq.length?' | UQ '+x.uq.join(' ; '):''));}}
