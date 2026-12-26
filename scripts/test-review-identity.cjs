const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),ts=require('typescript');
function fixture(){
 const file=path.resolve(__dirname,'../apps/customer/src/features/restaurant/hooks/useRestaurantReviews.ts');
 const mod=new Module(file),queries=[],calls=[];mod.filename=file;
 mod.require=id=>{
  if(id==='react')return {useMemo:fn=>fn(),useCallback:fn=>fn};
  if(id==='@tanstack/react-query')return {useQuery:options=>{queries.push(options);return {data:[],refetch:async()=>{}};},useQueryClient:()=>({invalidateQueries:async()=>{}})};
  if(id==='@repo/api')return {reviewApi:{getAllReviews:async input=>{calls.push(input);return {statusCode:200,data:{result:[]}};}}};
  throw Error('Unexpected dependency '+id);
 };
 mod._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText,file);
 return {hook:mod.exports.useRestaurantReviews,queries,calls};
}
test('restaurant review lookup and cache identity use persisted ID rather than a mutable name',async()=>{
 const f=fixture();f.hook(7);await f.queries[0].queryFn();
 assert.equal(f.calls[0].filter,"reviewTarget:'restaurant' and targetId:7");
 assert.equal(f.queries[0].enabled,true);
 f.hook(8);await f.queries[1].queryFn();
 assert.notDeepEqual(f.queries[0].queryKey,f.queries[1].queryKey);
 assert.equal(f.calls[1].filter,"reviewTarget:'restaurant' and targetId:8");
});
test('invalid target IDs and a closed reviews modal cannot poll or submit a target filter',async()=>{
 for(const id of [null,0,-1,NaN,1.5,"7 or targetId:8"]){
  const f=fixture();f.hook(id);assert.equal(f.queries[0].enabled,false);
  await assert.rejects(f.queries[0].queryFn(),/Restaurant ID/);assert.equal(f.calls.length,0);
 }
 const f=fixture();f.hook(7,{}, {enabled:false});assert.equal(f.queries[0].enabled,false);
});

function ownerFixture(summaryError=null,older=null,queries=[]){
 const file=path.resolve(__dirname,'../apps/restaurant/src/features/store/hooks/useReviews.ts');
 const mod=new Module(file);mod.filename=file;
 const list={data:[{id:1,rating:1,reply:null,createdAt:'2026-12-01T00:00:00Z'}],isLoading:false,isFetching:false,error:null,refetch:async()=>{}};
 const summary={data:{totalReviews:120,averageRating:4.5,ratingDistribution:{oneStar:1,twoStar:2,threeStar:7,fourStar:36,fiveStar:74}},isLoading:false,isFetching:false,error:summaryError,refetch:async()=>{}};
 mod.require=id=>{
  if(id==='react')return {useMemo:fn=>fn()};
  if(id==='@tanstack/react-query')return {useQuery:options=>{queries.push(options);return options.queryKey.includes('older')&&older?older:list;}};
  if(id==='@repo/api')return {reviewApi:{getMyRestaurantReviews:async(page,size)=>({statusCode:200,data:{result:[{id:page,size}]}})}};
  if(id==='@/components/DynamicIslandToast')return {};
  if(id==='@/features/reports/hooks/useReviewsReport')return {useReviewsReport:()=>summary};
  throw Error('Unexpected dependency '+id);
 };
 mod._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText,file);
 return mod.exports.useMyRestaurantReviews();
}
test('owner overall ratings include reviews beyond the loaded page',()=>{
 const result=ownerFixture();
 assert.equal(result.reviews.length,1);
 assert.equal(result.totalReviews,120);
 assert.equal(result.averageRating,4.5);
 assert.equal(result.ratingDistribution.fiveStar,74);
 assert.equal(result.ratingDistribution.oneStar,1);
});
test('owner list merges older pages once and polls only the newest page',async()=>{
 const review=(id,createdAt,reply=null)=>({id,createdAt,reply,rating:5});
 const older={data:[review(2,'2026-12-02T00:00:00Z'),review(1,'2026-12-01T00:00:00Z','stale copy')],isLoading:false,isFetching:false,error:null,refetch:async()=>{}};
 const queries=[],result=ownerFixture(null,older,queries);
 assert.deepEqual(result.reviews.map(r=>r.id).sort(),[1,2]);
 assert.equal(result.reviews.find(r=>r.id===1).reply,null);
 assert.equal(queries[0].refetchInterval,2000);
 assert.equal(queries[1].refetchInterval,undefined);
 assert.equal(queries[1].enabled,true);
 assert.deepEqual(await queries[1].queryFn(),[{id:2,size:100}]);
});
test('failed overall rating fetch is surfaced instead of displaying partial-page totals as complete',()=>{
 const error=Error('summary unavailable');
 assert.equal(ownerFixture(error).error,error);
});
test('restaurant detail preserves the server review count and the projected star breakdown',()=>{
 const file=path.resolve(__dirname,'../packages/api/src/restaurant/mappers/restaurant.mapper.ts');
 const mod=new Module(file);mod.filename=file;
 mod._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText,file);
 const map=mod.exports.mapBackendRestaurantDetail;
 const detail=map({id:1,name:'Renamed',reviewCount:120,averageRating:4.5,oneStarCount:1,twoStarCount:2,threeStarCount:7,fourStarCount:36,fiveStarCount:74});
 assert.equal(detail.reviewCount,120);assert.equal(detail.fiveStarCount,74);assert.equal(detail.rating,4.5);
 assert.equal(map({id:1,name:'Older server',reviewCount:1,averageRating:5}).reviewCount,1);
 assert.equal(map({id:1,name:'Counter-only server',fiveStarCount:2}).reviewCount,2);
});
