const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),ts=require('typescript');
test('a settled swipe request permits the next action and retry without remounting',()=>{
 const values=[],deps=[];let cursor=0,effects=[],tree;
 const react={useState(initial){const i=cursor++;if(!(i in values))values[i]=initial;return [values[i],value=>values[i]=typeof value==='function'?value(values[i]):value]},useRef(initial){const i=cursor++;return values[i]??(values[i]={current:initial})},useEffect(fn,next){const i=cursor++;if(!deps[i]||next.some((v,j)=>v!==deps[i][j])){deps[i]=next;effects.push(fn)}}};
 const jsx=(type,props)=>({type,props});const full=path.resolve(__dirname,'../packages/ui/src/primitives/SwipeToConfirm.tsx'),mod=new Module(full);
 mod.require=id=>({'react':react,'react/jsx-runtime':{jsx,jsxs:jsx},'lucide-react':{ChevronsRight:()=>null},'../tokens/colors':{colors:{primary:'green'}},'./SwipeToConfirm.module.css':{default:{}}}[id]);
 mod._compile(ts.transpileModule(fs.readFileSync(full,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText,full);
 const oldWindow=global.window;global.window={addEventListener(){},removeEventListener(){}};
 let calls=0;const props={onComplete:()=>calls++,isLoading:false};
 const walk=node=>{if(!node||typeof node!=='object')return;if(node.props?.ref)node.props.ref.current={offsetWidth:node.props.onMouseDown?320:node===tree?320:44};for(const child of [node.props?.children].flat())walk(child)};
 const render=()=>{cursor=0;tree=mod.exports.SwipeToConfirm(props);walk(tree);const run=effects;effects=[];run.forEach(fn=>fn());};
 const capture=()=>tree.props.children.find(child=>child?.props?.onMouseDown).props;
 const swipe=()=>{capture().onMouseDown({clientX:0});render();capture().onMouseMove({clientX:320,preventDefault(){}});render();};
 try{render();render();swipe();assert.equal(calls,1);swipe();assert.equal(calls,1,'no duplicate while completed');props.isLoading=true;render();props.isLoading=false;render();render();swipe();assert.equal(calls,2,'retry/next stage becomes usable');}finally{global.window=oldWindow;}
});
