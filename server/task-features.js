const model=require('../shared/task-features');
function register(db,ws,{route,can,HttpError}){
  const key='task_features:'+ws;let stored={};try{stored=JSON.parse(db.prepare('SELECT value FROM app_meta WHERE key=?').get(key)?.value||'{}');}catch{}
  let settings=model.normalize(stored);
  const allowed=(u,t,k)=>model.allowed(settings,k,u,t);
  route('PUT','/api/workspace/task-features',(u,p,q,b)=>{if(!can.manageWorkspace(u))throw new HttpError(403,'Hanya pengelola workspace yang dapat mengatur fitur task.');const next=model.normalize(b);db.prepare('INSERT INTO app_meta(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').run(key,JSON.stringify(next));settings=next;return settings;});
  return {settings:()=>settings,allowed,redact:(u,t)=>model.redact(t,Object.fromEntries(model.keys.map(k=>[k,allowed(u,t,k)]))),preserve:model.preserve};
}
module.exports={register};
