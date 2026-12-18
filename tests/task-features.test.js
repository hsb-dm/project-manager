const {test}=require('node:test'),assert=require('node:assert/strict');
const M=require('../shared/task-features');
const task={id:'T-1',team:'creative',assignees:['artist'],reviewer:'lead',assetCount:12,meta:{assetCountAuto:{total:12},assetSplit:{artist:7},assetSplitOk:{total:12},clientId:'client'}};
test('asset layout starts with versions and keeps every section once when reordered',()=>{
  assert.deepEqual(M.normalize({}).layout,['versions','fileNaming','finalFiles','assetCount','commentFiles']);
  assert.deepEqual(M.normalize({layout:['finalFiles','finalFiles','unknown','versions']}).layout,['finalFiles','versions','fileNaming','assetCount','commentFiles']);
});
test('task features default to involved people and owning team, with independent role/team/person additions',()=>{
  const outsider={id:'outsider',role:'member',teams:['sales']};
  assert.equal(M.allowed({},'assetCount',outsider,task),false);
  for(const user of [{id:'artist',role:'member'},{id:'lead',role:'member'},{id:'colleague',role:'member',teams:['creative']},{id:'manager',role:'member',ledTeams:['creative']},{id:'admin',role:'admin'}])assert.equal(M.allowed({},'assetCount',user,task),true);
  const c={assetCount:{people:['outsider']},fileNaming:{involved:false,taskTeam:false,roles:['designer'],teams:['studio']}};
  assert.equal(M.allowed(c,'assetCount',outsider,task),true);assert.equal(M.allowed(c,'fileNaming',outsider,task),false);
  assert.equal(M.allowed(c,'fileNaming',{id:'a',role:'designer'},task),true);assert.equal(M.allowed(c,'fileNaming',{id:'b',teams:['studio']},task),true);
  assert.equal(M.allowed(c,'fileNaming',{id:'artist'},task),false);assert.equal(M.allowed({fileNaming:{everyone:true}},'fileNaming',outsider,task),true);
});
test('redaction removes count metadata without mutating stored data; hidden edits preserve counts and approval',()=>{
  const view=M.redact(task,{assetCount:false,fileNaming:false});assert.equal(view.assetCount,undefined);assert.equal(view.meta.assetSplit,undefined);assert.equal(view.meta.assetCountAuto,undefined);assert.equal(view.meta.assetSplitOk,undefined);assert.equal(view.meta.clientId,'client');assert.equal(task.assetCount,12);
  const next=M.preserve(task,{...view,title:'Edited title',assetCount:0,meta:{clientId:'new'}});assert.equal(next.assetCount,12);assert.deepEqual(next.meta.assetSplit,{artist:7});assert.equal(next.meta.assetSplitOk.total,12);assert.equal(next.meta.clientId,'new');
});
test('workspace access settings require management rights and persist across restart',()=>{
  const {DatabaseSync}=require('node:sqlite'),db=new DatabaseSync(':memory:');db.exec('CREATE TABLE app_meta(key TEXT PRIMARY KEY,value TEXT)');const routes={},deps={route:(m,p,f)=>routes[m+' '+p]=f,can:{manageWorkspace:u=>u.admin},HttpError:class extends Error{constructor(status,msg){super(msg);this.status=status;}}};
  const {register}=require('../server/task-features'),first=register(db,'ws',deps),put=routes['PUT /api/workspace/task-features'];
  assert.throws(()=>put({},null,null,{}),e=>e.status===403);put({admin:true},null,null,{assetCount:{involved:false,taskTeam:false,people:['outsider']}});
  assert.equal(first.allowed({id:'outsider'},task,'assetCount'),true);assert.equal(first.allowed({id:'artist'},task,'assetCount'),false);
  const second=register(db,'ws',deps);assert.deepEqual(second.settings(),first.settings());assert.equal(register(db,'other',deps).allowed({id:'outsider'},task,'assetCount'),false);db.close();
});
