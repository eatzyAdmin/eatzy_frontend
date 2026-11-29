const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),ts=require('typescript');
function client(answer={statusCode:200,data:{success:true}}){
 const file=path.resolve(__dirname,'../packages/api/src/auth.ts'),calls=[],mod=new Module(file);mod.filename=file;
 mod.require=id=>{assert.equal(id,'./http');return {http:{post:async(...args)=>{calls.push(args);if(answer instanceof Error)throw answer;return answer;}}};};
 mod._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText,file);
 return {api:mod.exports.authApi,calls};
}
test('registration sends public profile fields without role, activation or session assignment',async()=>{
 const {api,calls}=client();await api.register({name:'Synthetic',email:'fixture@example.test',password:'public-fixture-only',phoneNumber:'0900000000',age:20,role:{id:1},isActive:true,sessionId:'injected'});
 assert.deepEqual(calls,[['/api/v1/auth/register',{name:'Synthetic',email:'fixture@example.test',password:'public-fixture-only',phoneNumber:'0900000000',age:20}]]);
});
test('six digit OTP is sent to the server, including the former mock code',async()=>{
 const {api,calls}=client();await api.verifyEmailOtp('fixture@example.test','123456');
 assert.deepEqual(calls,[['/api/v1/email/verify-otp',{email:'fixture@example.test',otpCode:'123456'}]]);
});
test('invalid OTP shape never reaches the server',async()=>{
 const {api,calls}=client();for(const code of ['12345','1234567','12x456',''])await assert.rejects(api.verifyEmailOtp('fixture@example.test',code),/six digits/);
 assert.equal(calls.length,0);
});
test('HTTP failure or success false cannot be reported as verified',async()=>{
 await assert.rejects(client(new Error('Invalid OTP')).api.verifyEmailOtp('fixture@example.test','123456'),/Invalid OTP/);
 await assert.rejects(client({statusCode:200,data:{success:false}}).api.verifyEmailOtp('fixture@example.test','654321'),/not confirmed/);
});
test('resend calls the existing endpoint without inventing or exposing a code',async()=>{
 const {api,calls}=client('Request accepted');assert.equal(await api.resendVerification('fixture@example.test'),'Request accepted');
 assert.deepEqual(calls,[['/api/v1/email/resend',{email:'fixture@example.test'}]]);
});

test('calendar selection in Vietnam uses the form date format without moving back a day',()=>{
 const previous=process.env.TZ;process.env.TZ='Asia/Ho_Chi_Minh';
 try{
  const file=path.resolve(__dirname,'../apps/customer/src/components/auth/EatzyDatePicker.tsx');
  const localRequire=Module.createRequire(file),mod=new Module(file);let state=0,chosen;
  mod.filename=file;
  mod.require=id=>{
   if(id==='react')return {useState:()=>[state++===0?true:state===2?new Date(2000,0,1):null,()=>{}],useEffect:()=>{},useRef:()=>({current:null})};
   if(id==='@repo/ui/motion')return {motion:{div:'div'},AnimatePresence:'div'};
   if(id==='@repo/ui/icons')return {ChevronLeft:'i',ChevronRight:'i',Calendar:'i'};
   return localRequire(id);
  };
  mod._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,file);
  const tree=mod.exports.default({label:'Birth Date',value:'',onChange:value=>chosen=value});
  const nodes=[];function visit(node){if(!node||typeof node!=='object')return;if(Array.isArray(node)){node.forEach(visit);return;}nodes.push(node);visit(node.props?.children);}visit(tree);
  nodes.find(node=>node.type==='button'&&node.props.children===3).props.onClick({stopPropagation(){}});
  assert.equal(chosen,'03/01/2000');
  const schemaFile=path.resolve(__dirname,'../apps/customer/src/components/auth/schemas/registerSchema.ts'),schema=new Module(schemaFile);
  const schemaRequire=Module.createRequire(schemaFile);
  schema.require=id=>id==='@repo/lib/zod'?Module.createRequire(path.resolve(__dirname,'../packages/lib/src/zod.ts'))('zod'):schemaRequire(id);
  schema._compile(ts.transpileModule(fs.readFileSync(schemaFile,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,schemaFile);
  assert.equal(schema.exports.userInfoSchema.safeParse({fullName:'Demo User',dateOfBirth:chosen,phoneNumber:'0900000048',password:'EatzyDev123!',confirmPassword:'EatzyDev123!'}).success,true);
 }finally{if(previous===undefined)delete process.env.TZ;else process.env.TZ=previous;}
});
