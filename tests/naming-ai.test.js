const {test}=require('node:test'),assert=require('node:assert/strict'),N=require('../shared/file-naming'),C=require('../shared/creative-naming'),AI=require('../server/naming-ai');
const templates=()=>C.templates().map(t=>({...t,ref:'rev:'+t.id,timeZone:'Asia/Bangkok'}));
const task=()=>({id:'T-1',title:'Promo Akhir Tahun',description:'',brief:{deliverables:'IG Story dan IG Reels'},assetCount:12,meta:{assetSplit:{ana:12}},versions:[{state:'approved'}]});
const story={templateId:'creative-instagram-story',size:'1080x1920px',variant:'Story',reason:'Brief meminta Story'};
test('AI naming accepts only allowed catalog choices, validates custom sizes and generates unique names with server-owned title/date',()=>{
  const t=task(),ts=templates(),json=suggestions=>JSON.stringify({suggestions,summary:'Tinjau output',assumptions:['Label pembeda perlu konfirmasi.']});
  const r=AI.parseSuggestion(json([story,{...story,templateId:'creative-instagram-reels',variant:'Reels',title:'AI title',date:'1990-01-01',finalName:'hacked'}]),t,ts,{});
  assert.equal(r.recommendations.length,2);assert.match(r.recommendations[1].preview,/_SM_IG_1080x1920px_Promo Akhir Tahun_Reels$/);assert.doesNotMatch(r.recommendations[1].preview,/hacked|19900101|AI title/);
  assert.throws(()=>AI.parseSuggestion(json([{...story,templateId:'private-template'}]),t,ts,{}),/kategori/);
  assert.throws(()=>AI.parseSuggestion(json([story,story]),t,ts,{}),/duplikat/);
  assert.throws(()=>AI.parseSuggestion(json([{...story,size:'700x900px'}]),t,ts,{}),/brief/);
  t.brief.deliverables='IG Story 700 × 900 px';assert.equal(AI.parseSuggestion(json([{...story,size:'700x900px'}]),t,ts,{}).recommendations[0].customSize,true);
  assert.throws(()=>AI.parseSuggestion(json([{...story,size:'0x900px'}]),t,ts,{}),/Ukuran/);
  assert.throws(()=>AI.parseSuggestion('not JSON',t,ts,{}),/JSON/);assert.throws(()=>AI.parseSuggestion(json([]),t,ts,{}),/output/);
});
function setup(){
  const routes={},t=task(),state={allow:true,edit:true,ai:true,processing:{},fetches:0,body:null,hook:null,user:null};
  const signature=()=>JSON.stringify([t.title,t.brief]),sop={taskNames:u=>{if(!u||!state.allow)throw Object.assign(Error('Denied'),{status:403});return {signature:signature(),lists:{}};},taskTemplates:()=>templates()};
  AI.register({},'ws',{route:(m,p,f)=>routes[p]=f,sop,sz:{readTask:()=>t,readAIRaw:()=>({processing:state.processing})},can:{editTask:()=>state.edit,useAIHub:()=>state.ai},forbid:(v,m)=>{if(!v)throw Object.assign(Error(m),{status:403});},HttpError:class extends Error{constructor(status,msg){super(msg);this.status=status;}},aiConf:(kind,purpose)=>{assert.equal(kind,'chat');assert.equal(purpose,'intelligence');return {endpoint:'https://api.openai.com/v1/chat/completions',model:'test',key:'test-key'};},chatFormat:require('../server/ai-chat-format'),aiFetch:async(url,req)=>{state.fetches++;state.body=JSON.parse(req.body);if(state.hook)await state.hook();return {choices:[{message:{content:JSON.stringify({suggestions:[story],summary:'AI review'})}}]};},userContext:()=>state.user||{id:'person'}});
  return {state,t,call:()=>routes['/api/tasks/:id/naming/suggest']({id:'person'},{id:'T-1'})};
}
test('AI naming uses Intelligence, sends scoped brief/catalog, and never changes saved naming, count, distribution or approval',async()=>{
  const {state,t,call}=setup(),before=JSON.stringify(t),result=await call();assert.equal(result.basis,'ai');assert.equal(result.recommendations.length,1);assert.equal(JSON.stringify(t),before);assert.equal(state.fetches,1);
  const context=JSON.parse(state.body.messages.at(-1).content);assert.equal(context.catalog.length,52);assert.equal(context.task.assetCount,undefined);assert.equal(context.task.meta,undefined);assert.equal(context.task.versions,undefined);assert.equal(context.task.title,t.title);
});
test('AI access and processing settings are enforced before provider calls; concurrent requests and stale results are refused',async()=>{
  for(const flag of ['allow','edit','ai']){const s=setup();s.state[flag]=false;await assert.rejects(s.call(),e=>e.status===403);assert.equal(s.state.fetches,0);}
  for(const setting of ['externalEnabled','workspaceContextEnabled']){const s=setup();s.state.processing[setting]=false;await assert.rejects(s.call(),e=>e.status===403);assert.equal(s.state.fetches,0);}
  const s=setup();let finish;s.state.hook=()=>new Promise(r=>finish=r);const first=s.call();await assert.rejects(s.call(),e=>e.status===429);s.t.title='Changed during request';finish();await assert.rejects(first,e=>e.status===409);
  const revoked=setup();revoked.state.hook=()=>{revoked.state.allow=false;};await assert.rejects(revoked.call(),e=>e.status===403);
});
