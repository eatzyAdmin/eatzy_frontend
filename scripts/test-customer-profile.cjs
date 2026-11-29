const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),ts=require('typescript');
function fixture({result=null,failure=null,userId=48}={}){
 const file=path.resolve(__dirname,'../apps/customer/src/features/profile/hooks/useCustomerProfile.ts');
 const mod=new Module(file),queries=[],mutations=[],calls=[];mod.filename=file;
 mod.require=id=>{
  if(id==='react')return {useCallback:fn=>fn};
  if(id==='@tanstack/react-query')return {useQuery:o=>{queries.push(o);return {data:result,isLoading:false}},useMutation:o=>{mutations.push(o);return {}},useQueryClient:()=>({invalidateQueries:async()=>{}})};
  if(id==='../api')return {getMyCustomerProfile:async()=>{if(failure)throw failure;return {data:result}},createCustomerProfile:async v=>calls.push(['POST',v]),updateCustomerProfile:async v=>calls.push(['PUT',v])};
  if(id==='@/features/auth/hooks/useAuth')return {useAuth:()=>({user:{id:userId},isAuthenticated:true})};
  if(id==='@/components/DynamicIslandToast')return {sileo:{}};
  throw Error('Unexpected dependency '+id);
 };
 mod._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText,file);
 mod.exports.useCustomerProfile();return {queries,mutations,calls};
}
test('only the exact missing-profile response becomes an empty profile for a new account',async()=>{
 const f=fixture({failure:{statusCode:400,message:'Customer profile not found for current user'}});assert.equal(await f.queries[0].queryFn(),null);
});
test('authorization and infrastructure failures remain errors',async()=>{
 for(const failure of [{statusCode:403,message:'Access Denied'},{statusCode:503,message:'Unavailable'},{statusCode:400,message:'Invalid request'}]){
  const f=fixture({failure});await assert.rejects(f.queries[0].queryFn(),error=>error===failure);
 }
});
test('first save creates a profile; later saves update the existing profile',async()=>{
 const input={hometown:'Demo'};for(const result of [null,{id:1}]){const f=fixture({result});await f.mutations[0].mutationFn(input);assert.deepEqual(f.calls,[[result===null?'POST':'PUT',input]]);}
});
test('customer profile cache is separated by account ID',()=>{
 assert.notDeepEqual(fixture({userId:18}).queries[0].queryKey,fixture({userId:48}).queries[0].queryKey);
});
function loadCustomerApi(http){
 const file=path.resolve(__dirname,'../packages/api/src/customer.ts'),mod=new Module(file);mod.filename=file;
 mod.require=id=>{if(id==='./http')return {http};throw Error('Unexpected dependency '+id)};
 mod._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText,file);return mod.exports;
}
test('write adapter maps read DOB and strips IDs/privileges and empty gender',()=>{
 const body=loadCustomerApi({}).customerProfileWrite({id:99,date_of_birth:'2000-11-03',hometown:'Demo',user:{id:2,name:'Alice',phoneNumber:'No data',gender:'',role:{id:1},email:'foreign@example.test',password:'injected'}});
 assert.deepEqual(JSON.parse(JSON.stringify(body)),{dateOfBirth:'2000-11-03',hometown:'Demo',user:{name:'Alice'}});
});
test('first POST and later PUT both use the same write contract',async()=>{
 const calls=[],api=loadCustomerApi({post:async(...a)=>calls.push(['POST',...a]),put:async(...a)=>calls.push(['PUT',...a])}).customerApi;
 const input={date_of_birth:'2000-11-03',hometown:'Demo'};await api.createMyProfile(input);await api.updateMyProfile(input);
 assert.deepEqual(calls.map(v=>v[0]),['POST','PUT']);assert.deepEqual(calls[0][2],calls[1][2]);assert.equal(calls[0][2].dateOfBirth,'2000-11-03');
});
