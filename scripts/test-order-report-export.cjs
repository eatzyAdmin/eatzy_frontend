const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),ts=require('typescript');
const file=path.resolve(__dirname,'../apps/restaurant/src/features/reports/orderReportExport.ts');
const mod=new Module(file);mod._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,file);
const csv=mod.exports.orderReportCsv;
const row={id:59,orderCode:'EZ59',customerName:'Customer',customerPhone:'0900000000',orderTime:'2026-11-27T01:00:00Z',deliveredTime:null,status:'DELIVERED',paymentMethod:'COD',paymentStatus:'PAID',subtotal:35000,deliveryFee:15000,discountAmount:0,totalAmount:50000,itemsCount:1};
test('CSV preserves actual COD values with BOM and CRLF',()=>{
 const value=csv([row]);assert.ok(value.startsWith('\uFEFF'));assert.ok(value.includes('"COD","PAID","35000","15000","0","50000"'));assert.ok(value.endsWith('\r\n'));
});
test('untrusted names cannot become Excel formulas and embedded quotes/newlines are escaped',()=>{
 const value=csv([{...row,customerName:' \t=HYPERLINK("x")',cancellationReason:'line1\nline2 "quoted"',deliveryFee:-5}]);
 assert.ok(value.includes('"\' \t=HYPERLINK(""x"")"'));assert.ok(value.includes('"line1\nline2 ""quoted"""'));assert.ok(value.includes('"-5"'));assert.ok(!value.includes("'-5"));
});
test('oversized, duplicate, invalid and non-finite datasets fail before download',()=>{
 assert.throws(()=>csv(Array(501).fill(row)),/500/);assert.throws(()=>csv([row,row]),/duplicate/);assert.throws(()=>csv([{...row,id:null}]),/invalid/);assert.throws(()=>csv([{...row,totalAmount:NaN}]),/invalid number/);assert.throws(()=>csv(null),/500/);
});
test('zero orders exports a header without fabricated records',()=>{
 const value=csv([]);assert.equal(value.split('\r\n').length,2);assert.ok(!value.includes('EZ59'));
});

const metricsFile=path.resolve(__dirname,'../apps/restaurant/src/features/reports/orderReportMetrics.ts');
const metricsMod=new Module(metricsFile);metricsMod._compile(ts.transpileModule(fs.readFileSync(metricsFile,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText,metricsFile);
const metrics=metricsMod.exports.orderReportMetrics;
test('reported GMV excludes rejected, cancelled, active-paid and delivered-unpaid orders',()=>{
 const input=[row,{...row,id:58,totalAmount:61500},{...row,id:65},
  ...Array.from({length:5},(_,i)=>({...row,id:60+i,status:'REJECTED'})),
  {...row,id:70,status:'READY'}, {...row,id:71,paymentStatus:'PENDING'}];
 const result=metrics(input);
 assert.equal(result.total,10);assert.equal(result.delivered,4);assert.equal(result.cancelled,5);assert.equal(result.settledGmv,161500);
 assert.equal(metrics([{...row,status:'CANCELLED'}]).cancelled,1);
});
test('payment distribution counts actual methods rather than inventing walk-in orders',()=>{
 const result=metrics([row,{...row,id:60,paymentMethod:'WALLET'},{...row,id:61,paymentMethod:'WALLET'},{...row,id:62,paymentMethod:''}]);
 assert.deepEqual(result.paymentDistribution,[{name:'COD',value:1},{name:'WALLET',value:2},{name:'Chưa xác định',value:1}]);
 assert.equal(result.paymentDistribution.reduce((sum,r)=>sum+r.value,0),4);
});
test('hourly chart includes midnight orders and uses Vietnam time independently of device timezone',()=>{
 const result=metrics([{...row,orderTime:'2026-11-27T18:30:00Z'},{...row,id:60,orderTime:'2026-11-27T18:45:00Z'},row]);
 assert.equal(result.hourlyDistribution.length,24);
 assert.equal(result.hourlyDistribution[1].count,2);assert.equal(result.hourlyDistribution[8].count,1);
 assert.deepEqual(result.peak,{hour:'1:00',count:2});
});
test('empty report has no invented payment counts or peak hour',()=>{
 const result=metrics([]);assert.equal(result.total,0);assert.equal(result.settledGmv,0);assert.equal(result.peak,null);assert.deepEqual(result.paymentDistribution,[]);
});
const dashboardMetrics=metricsMod.exports.dashboardOrderMetrics;
test('dashboard does not count an active order as completed',()=>{
 const result=dashboardMetrics({totalOrders:9,completedOrders:3,cancelledOrders:5});assert.equal(result.activeCount,1);assert.equal(result.completedRate.toFixed(1),'33.3');assert.equal(result.cancelledRate.toFixed(1),'55.6');assert.equal(result.activeRate.toFixed(1),'11.1');assert.ok(Math.abs(result.completedRate+result.cancelledRate+result.activeRate-100)<1e-8);
});
test('empty dashboard has zero percentages rather than a fabricated completion rate',()=>assert.deepEqual(dashboardMetrics({totalOrders:0,completedOrders:0,cancelledOrders:0}),{completedRate:0,cancelledRate:0,activeCount:0,activeRate:0}));
