const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{spawn}=require('node:child_process'),{DatabaseSync}=require('node:sqlite');
const D=require('../shared/asset-distribution'),{parseSuggestion}=require('../server/asset-distribution');
const automatic=(total,split)=>({assetCount:total,meta:{assetCountAuto:{at:'2026-12-10',total},assetSplit:split||{}},versions:[{by:'ana'},{by:'ana'},{by:'budi'}]});
test('automatic assets stay on the team until explicitly distributed, with partial allocations and conflicts',()=>{
  assert.deepEqual(D.state(automatic(10)).by,{});assert.equal(D.state(automatic(10)).unassigned,10);
  const s=D.state(automatic(10,{ana:3,budi:2}));assert.equal(s.distributed,5);assert.equal(s.unassigned,5);
  const conflict=D.state(automatic(4,{ana:3,budi:2}));assert.equal(conflict.conflict,true);assert.deepEqual(conflict.by,{});assert.equal(conflict.unassigned,4);assert.equal(conflict.entered.ana,3);
});
test('recommendations only allocate the remaining integer units and preserve existing allocations',()=>{
  const s=D.suggest(automatic(10,{ana:3}),['ana','budi']);assert.equal(s.split.ana+s.split.budi,10);assert.ok(s.split.ana>=3);assert.equal(s.basis,'uploads');
  assert.deepEqual(D.suggest({...automatic(5),versions:[]},['ana','budi']).split,{ana:3,budi:2});
});
test('AI additions are checked for eligibility, integer counts and total, and never overwrite existing shares',()=>{
  const t=automatic(10,{ana:3});assert.deepEqual(parseSuggestion('{"additions":{"budi":7},"reason":"Review"}',t,['ana','budi']).split,{ana:3,budi:7});
  for(const additions of [{other:2},{ana:8},{ana:-1},{ana:2.5}])assert.throws(()=>parseSuggestion(JSON.stringify({additions}),t,['ana','budi']));
});
test('server holds auto totals, accepts team recipients and partial shares, refuses over-allocation, and AI is review-only',{timeout:30000},async t=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'zc-distribution-'));
  const child=spawn(process.execPath,['--no-warnings','-r',path.resolve('tests/fake-chat-provider.js'),'server/server.js'],{cwd:path.resolve('.'),env:{...process.env,NODE_ENV:'production',PORT:'0',COS_DATA_DIR:dir,COS_SEED_DEMO:'0',COS_ADMIN_EMAIL:'admin@distribution.test',COS_ADMIN_PASSWORD:'Distribution!Pass234',COS_SECRET_KEY:'distribution-secret-key-longer-than-32!!',COS_BACKUP_KEY:'distribution-backup-key-longer-than-32!!',COS_BACKUP_INTERVAL_HOURS:'0'}});
  let output='';child.stdout.on('data',d=>output+=d);child.stderr.on('data',d=>output+=d);t.after(async()=>{if(child.exitCode===null){child.kill();await new Promise(r=>child.once('exit',r));}fs.rmSync(dir,{recursive:true,force:true,maxRetries:5,retryDelay:100});});
  const port=await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(new Error(output)),12000);child.stdout.on('data',()=>{const m=output.match(/localhost:(\d+)/);if(m){clearTimeout(timer);resolve(m[1]);}});});const base='http://127.0.0.1:'+port;
  let cookie;const req=(method,url,body)=>fetch(base+url,{method,headers:{'content-type':'application/json',origin:base,...(cookie?{cookie}:{})},body:body===undefined?undefined:JSON.stringify(body)});
  cookie=(await req('POST','/api/auth/login',{email:'admin@distribution.test',password:'Distribution!Pass234'})).headers.get('set-cookie').split(';')[0];
  let boot=await(await req('GET','/api/bootstrap')).json(),me=Object.keys(boot.people)[0],ws=boot.ws;
  for(const name of ['Recipient','Outsider'])await req('POST','/api/members',{name,email:name.toLowerCase()+'@distribution.test',perm:'member',cap:40});
  boot=await(await req('GET','/api/bootstrap')).json();const member=name=>Object.keys(boot.people).find(id=>boot.people[id].name===name),recipient=member('Recipient'),outsider=member('Outsider');
  await req('POST','/api/teams',{id:'creative',name:'Creative',color:'blue',lead:me});for(const id of [me,recipient])await req('POST','/api/members/'+id+'/team',{teamId:'creative',isPrimary:true});
  ws.cloud.find(c=>c.id==='gdrive').config.assetCountAuto=true;ws.ai.chat={provider:'openai',endpoint:'https://api.openai.com/v1/chat/completions',model:'gpt-4o-mini',key:'sk-dummy-distribution'};assert.equal((await req('PUT','/api/workspace',ws)).status,200);
  const r=await req('POST','/api/tasks',{title:'Auto distribution',team:'creative',status:ws.workflow[1].id,assignee:me,assignees:[me],reviewer:me,assetCount:10,versions:[{n:1,state:'pending',driveUrl:'https://drive.google.com/drive/folders/root',color:'#123456'}]});assert.equal(r.status,200,await r.clone().text());const id=(await r.json()).id;
  const db=new DatabaseSync(path.join(dir,'creative-os.db'));db.prepare('UPDATE tasks SET asset_count=10,meta=? WHERE id=?').run(JSON.stringify({assetCountAuto:{at:new Date().toISOString(),folderId:'root',resourceKey:'',total:10},assetSplitOk:{by:me,total:10,split:{}}}),id);db.close();
  const get=async()=>await(await req('GET','/api/tasks/'+id)).json();
  let doc=await get();doc.assetCount=99;doc.meta.assetSplit={[recipient]:3};let saved=await req('PUT','/api/tasks/'+id,doc);assert.equal(saved.status,200,await saved.clone().text());doc=await saved.json();assert.equal(doc.assetCount,10);assert.equal(doc.meta.assetSplit[recipient],3);assert.equal(D.state(doc).unassigned,7);assert.equal(doc.versions[0].state,'pending');assert.equal(doc.meta.assetSplitOk.by,me);
  const good=structuredClone(doc);doc.meta.assetSplit={[recipient]:11};assert.equal((await req('PUT','/api/tasks/'+id,doc)).status,400);doc=structuredClone(good);doc.meta.assetSplit={[outsider]:1};assert.equal((await req('PUT','/api/tasks/'+id,doc)).status,400);
  const suggestion=await req('POST','/api/tasks/'+id+'/asset-distribution/suggest',{});assert.equal(suggestion.status,200,(await suggestion.clone().text())+output);const proposal=await suggestion.json();assert.equal(proposal.basis,'ai');assert.equal(Object.values(proposal.split).reduce((a,n)=>a+n,0),10);assert.deepEqual((await get()).meta.assetSplit,good.meta.assetSplit,'AI never applies the proposal automatically');
});
