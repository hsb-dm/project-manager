const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
function load(){
  let clock=new Date(2026,11,10,12);
  class Clock extends Date {constructor(...args){super(...(args.length?args:[clock.getTime()]));}static now(){return clock.getTime();}}
  const ctx={Date:Clock,S:{},UI_ID:{},TASKS:[],tr:x=>x,isSuccessfulTask:t=>t.status==='done',toast:()=>{},renderScreen:()=>{},TODAY:new Clock(),dateOf:()=>new Clock(),personAssetCredit:(id,ts)=>({count:ts.reduce((n,t)=>n+(t.credit?.[id]||0),0),attributed:false})};vm.createContext(ctx);
  for(const f of ['team-period','teams'])vm.runInContext(fs.readFileSync('src/'+f+'.js','utf8').replace(/<\/?script>/g,''),ctx);
  return {c:ctx,setClock:d=>clock=d};
}
const plain=x=>JSON.parse(JSON.stringify(x));
test('default month rolls over into a new year without mutating records',()=>{
  const {c,setClock}=load();c.TASKS=[{status:'done',completedAt:'2026-12-10T12:00:00',credit:{ana:4}}];
  assert.deepEqual(plain(c.teamPeriodRange()),{from:'2026-12-01',to:'2026-12-31'});assert.equal(c.memberAssets('ana').total,4);
  setClock(new Date(2027,0,1,0));assert.equal(c.memberAssets('ana').total,0);assert.equal(c.TASKS.length,1);
  c.S.teamPeriod={mode:'all'};assert.equal(c.memberAssets('ana').total,4);
});
test('previous month, leap February, year and inclusive custom boundaries',()=>{
  const {c}=load();c.S.teamPeriod={mode:'previous'};assert.deepEqual(plain(c.teamPeriodRange()),{from:'2026-11-01',to:'2026-11-30'});
  c.S.teamPeriod={mode:'pick',month:'2024-02'};assert.deepEqual(plain(c.teamPeriodRange()),{from:'2024-02-01',to:'2024-02-29'});
  c.S.teamPeriod={mode:'year'};assert.deepEqual(plain(c.teamPeriodRange()),{from:'2026-01-01',to:'2026-12-31'});
  c.S.teamPeriod={mode:'custom',from:'2025-05-02',to:'2025-05-03'};
  for(const day of ['2025-05-02T00:00:00','2025-05-03T23:59:59'])assert.equal(c.teamPeriodDone({status:'done',completedAt:day}),true);
  assert.equal(c.teamPeriodDone({status:'done',completedAt:'2025-05-04T00:00:00'}),false);
  c.teamPeriodSet('to','2025-05-01');assert.equal(c.S.teamPeriod.to,'2025-05-03');
});
test('completed output excludes open/declined work and includes archived history by actual completion',()=>{
  const {c}=load();c.TASKS=[{status:'done',completedAt:'2026-12-04T12:00:00',hidden:true,credit:{ana:3}},{status:'open',credit:{ana:20}},{status:'declined',completedAt:'2026-12-04T12:00:00',credit:{ana:50}},{status:'done',dueDate:'2026-12-04',credit:{ana:5}},{status:'done',completedAt:'2025-12-04T12:00:00',credit:{ana:7}}];
  assert.equal(c.memberAssets('ana').total,3);c.S.teamPeriod={mode:'all'};assert.equal(c.memberAssets('ana').total,15);
});
