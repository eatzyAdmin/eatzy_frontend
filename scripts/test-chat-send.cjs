const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),ts=require('typescript');
function load(file,dependencies){const full=path.resolve(__dirname,'..',file),mod=new Module(full);mod.require=id=>{if(id in dependencies)return dependencies[id];throw Error(id)};mod._compile(ts.transpileModule(fs.readFileSync(full,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020,jsx:ts.JsxEmit.ReactJSX}}).outputText,full);return mod.exports;}
const react={useCallback:f=>f,useMemo:f=>f(),useEffect:()=>{},useRef:value=>({current:value})};
test('chat and typing preserve the actual transport result despite stale connected state',()=>{
 for(const connected of [false,true])for(const result of [false,true]){
  const calls=[];const {useOrderChat}=load('packages/socket/src/hooks/useOrderChat.ts',{'react':react,'../SocketProvider':{useSocket:()=>({connected,publish:(...a)=>{calls.push(a);return result}})}});
  const hook=useOrderChat(10,()=>{});assert.equal(hook.sendMessage('demo'),connected&&result);assert.equal(hook.sendTypingStatus(true),connected&&result);assert.equal(calls.length,connected?2:0);
 }
});
for(const app of ['customer','driver'])test(`${app}: rejected publish never inserts a phantom message; retry inserts once`,()=>{
 let accepted=false,rows=[],events=[];const stateReact={...react,useState:initial=>[initial,value=>{if(Array.isArray(initial))rows=typeof value==='function'?value(rows):value}]};
 const oldWindow=global.window,oldEvent=global.CustomEvent;global.window={dispatchEvent:event=>events.push(event)};global.CustomEvent=class{constructor(type,init){this.type=type;this.detail=init.detail}};
 try{
 const {useChatSession}=load(`apps/${app}/src/features/messages/hooks/useChatSession.ts`,{'react':stateReact,'@repo/api':{},'@repo/socket':{useOrderChat:()=>({sendMessage:()=>accepted})},'@/features/auth/hooks/useAuth':{useAuth:()=>({user:{id:18}})},'./useChatTyping':{useChatTyping:()=>({})}});
 const hook=useChatSession({chatId:'order_10',initialMessages:[]});assert.equal(hook.sendMessage('draft'),false);assert.equal(rows.length,0);assert.equal(events.length,0);accepted=true;assert.equal(hook.sendMessage('draft'),true);assert.equal(rows.length,1);assert.equal(events.length,1);assert.equal(rows[0].text,'draft');assert.equal(hook.sendMessage('  '),false);assert.equal(rows.length,1);
 }finally{global.window=oldWindow;global.CustomEvent=oldEvent;}
});
const {mergeChatHistory}=load('packages/socket/src/chat-history.ts',{});
const msg=(id,text,time=0,isMe=false)=>({id,text,timestamp:new Date(1790000000000+time).toISOString(),isMe});
test('late history cannot overwrite a realtime frame received during the request',()=>assert.deepEqual(mergeChatHistory([msg('h1','old')],[msg('old-ui','old'),msg('live','new',1000)],new Set(['old-ui'])).map(m=>m.text),['old','new']));
test('history and realtime overlap match one-to-one, retaining repeated legitimate messages',()=>{
 const history=[msg('h1','same',100),msg('h2','same',200)];const live=[msg('w1','same',110),msg('w2','same',210),msg('w3','same',310)];assert.equal(mergeChatHistory(history,live,new Set()).length,3);
});
test('opposite senders with identical text are never collapsed',()=>assert.equal(mergeChatHistory([msg('saved','same',100,true)],[msg('live','same',110,false)],new Set()).length,2));
test('old snapshot rows do not leak into refreshed history',()=>assert.deepEqual(mergeChatHistory([msg('new','new')],[msg('old','private old')],new Set(['old'])),[msg('new','new')]));
for(const app of ['customer','driver'])test(`${app}: CONNECT schedules history backfill, offline state does not`,()=>{
 for(const connected of [false,true]){
  const effects=[],updates=[];const mockReact={...react,useEffect:(fn,deps)=>effects.push({fn,deps}),useState:initial=>[initial,value=>{if(initial===0)updates.push(typeof value==='function'?value(0):value)}]};
  const {useChatSession}=load(`apps/${app}/src/features/messages/hooks/useChatSession.ts`,{'react':mockReact,'@repo/api':{},'@repo/socket':{useOrderChat:()=>({connected,sendMessage:()=>true})},'@/features/auth/hooks/useAuth':{useAuth:()=>({user:{id:18}})},'./useChatTyping':{useChatTyping:()=>({})}});
  useChatSession({chatId:'order_66',initialMessages:[]});effects.find(e=>e.deps[0]===connected&&e.deps.length===2).fn();assert.deepEqual(updates,connected?[1]:[]);
 }
});
for(const app of ['customer','driver'])test(`${app}: retired history requests cannot update the new chat or mark old messages read`,async()=>{
 const effects=[],writes=[];let complete;const pending=new Promise(resolve=>complete=resolve);let marks=0;
 const mockReact={...react,useEffect:(fn,deps)=>effects.push({fn,deps}),useState:initial=>[initial,value=>writes.push(value)]};
 const {useChatSession}=load(`apps/${app}/src/features/messages/hooks/useChatSession.ts`,{'react':mockReact,'@repo/api':{orderApi:{getOrderById:async()=>({statusCode:200,data:{}})},chatApi:{getOrderChatHistory:()=>pending,markAsRead:async()=>marks++}},'@repo/socket':{useOrderChat:()=>({connected:false,sendMessage:()=>false}),mergeChatHistory},'@/features/auth/hooks/useAuth':{useAuth:()=>({user:{id:18}})},'./useChatTyping':{useChatTyping:()=>({})}});
 useChatSession({chatId:'order_66',initialMessages:[]});const cleanup=effects[0].fn();cleanup();writes.length=0;complete({statusCode:200,data:[{senderType:'DRIVER',message:'old private',timestamp:'2026-11-29T01:00:00Z'}]});await new Promise(setImmediate);assert.equal(writes.length,0);assert.equal(marks,0);
});
