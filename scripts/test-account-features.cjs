const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),ts=require('typescript');
function load(file,fakes={}){
 const full=path.resolve(__dirname,'..',file),mod=new Module(full),own=Module.createRequire(full);mod.filename=full;
 mod.require=id=>id in fakes?fakes[id]:own(id);
 mod._compile(ts.transpileModule(fs.readFileSync(full,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020,jsx:ts.JsxEmit.ReactJSX}}).outputText,full);
 return mod.exports;
}
const zod=Module.createRequire(path.resolve(__dirname,'../packages/lib/src/zod.ts'))('zod');
const forms=load('apps/driver/src/features/onboarding/schemas/forms.ts',{'@repo/lib/zod':zod});
const {driverApplication}=load('apps/driver/src/features/onboarding/application.ts',{'./schemas/forms':forms});
const {newPasswordProblem,passwordMessage}=load('packages/ui/src/auth/usePasswordReset.ts',{react:{useEffect(){},useState(){}}});

test('password calls use the backend paths and bodies',async()=>{
 const calls=[],{authApi}=load('packages/api/src/auth.ts',{'./http':{http:{post:async(...args)=>{calls.push(args);return{};}}}});
 await authApi.registerDriver({email:'a@example.test',password:'fixture-only'});await authApi.forgotPassword('a@example.test');
 await authApi.checkPasswordCode('a@example.test','012345');await authApi.resetPassword('a@example.test','012345','fixture-new');await authApi.changePassword('fixture-old','fixture-new');
 assert.deepEqual(calls,[
  ['/api/v1/auth/register/driver',{email:'a@example.test',password:'fixture-only'}],
  ['/api/v1/auth/password/forgot',{email:'a@example.test'}],
  ['/api/v1/auth/password/check',{email:'a@example.test',code:'012345'}],
  ['/api/v1/auth/password/reset',{email:'a@example.test',code:'012345',newPassword:'fixture-new'}],
  ['/api/v1/auth/password/change',{currentPassword:'fixture-old',newPassword:'fixture-new'}]]);
});
test('a new password is checked like the backend does',()=>{
 assert.match(newPasswordProblem('short','short','en'),/8 characters/);
 assert.match(newPasswordProblem('ế'.repeat(30),'ế'.repeat(30),'en'),/too long/);
 assert.match(newPasswordProblem('long-enough','different-one','vi'),/không khớp/);
 assert.equal(newPasswordProblem('long-enough','long-enough','en'),'');
 assert.equal(passwordMessage({message:'That code is not right'},'vi'),'Mã không đúng.');
 assert.match(passwordMessage({message:'secret internals'},'vi'),/thử lại/);
});
test('the application carries every document and nothing an admin decides',()=>{
 const sent=driverApplication(7,{fullName:' Nguyễn Văn A ',phoneNumber:'0901234567',dob:'2000-01-01',gender:'female',address:'1 Lê Lợi',city:'Hà Nội',
  idNumber:'012345678901',idFrontImageUrl:'f',idBackImageUrl:'b',selfieImageUrl:'s',driverLicenseNumber:'790123',driverLicenseClass:'A2',driverLicenseExpiry:'',driverLicenseImageUrl:'l',
  vehicleType:'MANUAL',brand:'Honda',model:'Wave',plateNumber:'59-X1 1',year:'2022',registrationImageUrl:'r',insuranceImageUrl:'i',vehiclePhotoUrl:'v',
  criminalRecordNumber:'123456',criminalRecordIssueDate:'2026-05-01',criminalRecordImageUrl:'c',bankName:'ACB',bankAccountName:'A',bankAccountNumber:'012345',taxCode:'80123456',bankAccountImageUrl:'k'});
 assert.deepEqual({...sent.user,age:undefined},{id:7,name:'Nguyễn Văn A',phoneNumber:'0901234567',address:'1 Lê Lợi, Hà Nội',gender:'FEMALE',age:undefined});
 assert.equal(sent.user.age,forms.ageOf('2000-01-01'));assert.equal(sent.vehicle_year,2022);assert.equal(sent.driver_license_expiry,undefined);
 const pictures=Object.entries(sent).filter(([,value])=>typeof value==='string'&&value.length===1&&value!=='A').map(([key])=>key).sort();
 assert.deepEqual(pictures,['bank_account_image','criminal_record_image','driver_license_image','national_id_back','national_id_front','profile_photo','vehicle_insurance_image','vehicle_photo','vehicle_registration_image']);
 assert.equal(Object.keys(sent).some(key=>/status|limit|rejection/i.test(key)),false);
});
test('age counts full years',()=>{
 assert.equal(forms.ageOf('2000-12-28',new Date(2026,11,27)),25);assert.equal(forms.ageOf('2000-12-27',new Date(2026,11,27)),26);
});
test('only the sign-in family skips the session, so a wrong code never signs anybody out',()=>{
 const source=fs.readFileSync(path.resolve(__dirname,'../packages/api/src/http.ts'),'utf8');
 for(const p of ['register/driver','password/forgot','password/check','password/reset'])assert.ok(source.includes(`"/api/v1/auth/${p}"`),p);
 assert.equal(source.includes('/password/change"'),false);
});
test('the profile picture is part of what a customer saves, and only when it changed',()=>{
 const {customerProfileWrite}=load('packages/api/src/customer.ts',{'./http':{http:{}}});
 assert.equal(customerProfileWrite({user:{avatar:'https://x.test/api/v1/files/1'}}).user.avatar,'https://x.test/api/v1/files/1');
 assert.equal(JSON.stringify(customerProfileWrite({user:{name:'A'}})),'{"user":{"name":"A"}}');
});
