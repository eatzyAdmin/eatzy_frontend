const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),ts=require('typescript');
for(const app of ['customer','driver'])test(`${app} chat header displays assigned/rejected and preserves unknown status`,()=>{
 const appRequire=Module.createRequire(path.resolve(__dirname,`../apps/${app}/package.json`));const {renderToStaticMarkup}=appRequire('react-dom/server');
 const file=path.resolve(__dirname,`../apps/${app}/src/features/messages/components/StickyOrderHeaderCard.tsx`),mod=new Module(file);
 mod.require=id=>{if(id==='react/jsx-runtime')return appRequire(id);if(id==='@repo/ui/motion')return {motion:{div:'div'}};if(id==='@repo/ui/icons')return {Store:()=>null,ChevronRight:()=>null};if(id==='@repo/ui')return {ImageWithFallback:()=>null};if(id==='@repo/lib')return {formatVnd:String};throw Error(id)};
 mod._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,target:ts.ScriptTarget.ES2020}}).outputText,file);
 for(const compact of [false,true])for(const [status,label] of [['DRIVER_ASSIGNED','Driver assigned'],['REJECTED','Rejected'],['NEW_STATE','NEW_STATE'],[undefined,'Unknown']]){
  const html=renderToStaticMarkup(mod.exports.StickyOrderHeaderCard({order:{status,restaurantName:'Demo',total:53000},compact}));assert.ok(html.includes(label),html);assert.ok(!html.includes('Pending'),html);
 }
});
