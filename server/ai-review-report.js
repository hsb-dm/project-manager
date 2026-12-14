/* Review reports use persisted decisions, then activity, then version state. Never count the same decision twice. */
const json=(s,f)=>{try{return JSON.parse(s)??f;}catch{return f;}};
const day=value=>{if(!value)return null;const d=new Date(/^[\d-]+ [\d:]+$/.test(value)?value.replace(' ','T')+'Z':value);return isNaN(d)?null:d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
const inRange=(at,r)=>{const d=day(at);return d?(!r.from||d>=r.from)&&(!r.to||d<=r.to):!r.from&&!r.to;};
const rate=(n,d)=>d?Math.round(n/d*1000)/10:null;
function period(input,clock=new Date()){
  const valid=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&day(s+'T12:00:00')===s;
  if(input&&input.all===true)return {from:null,to:null};
  if(input&&(!input.from||valid(input.from))&&(!input.to||valid(input.to))&&(valid(input.from)||valid(input.to))){const r={from:valid(input.from)?input.from:null,to:valid(input.to)?input.to:null};if(!r.from||!r.to||r.from<=r.to)return r;}
  return {from:day(new Date(clock.getFullYear(),clock.getMonth(),1)),to:day(new Date(clock.getFullYear(),clock.getMonth()+1,0))};
}
function decisions(versions,canonical,activity,statuses){
  const byId=new Map(versions.map(v=>[v.id,v])),byNumber=new Map(versions.map(v=>[v.task_id+':'+v.version_number,v]));
  const events=[],have=new Set(),tasksWithRevision=new Set(),tasksWithApproval=new Set();
  const key=e=>e.taskId+':'+(e.version||'?')+':'+e.kind;
  for(const r of canonical){const v=byId.get(r.version_id),e={taskId:r.task_id,version:v?.version_number||null,by:v?.uploaded_by||null,kind:r.kind,at:r.created_at,source:'decision'};events.push(e);have.add(key(e));if(e.kind==='revision')tasksWithRevision.add(e.taskId);if(e.kind==='approved')tasksWithApproval.add(e.taskId);}
  const acts=activity.map(a=>({...a,p:json(a.payload,{})}));
  // Explicit version decisions take precedence over a simultaneous stage transition.
  for(const a of acts){if(a.action==='revision')tasksWithRevision.add(a.entity_id);if(a.action==='approved')tasksWithApproval.add(a.entity_id);}
  for(const a of acts){let kind=a.action;
    if(kind==='moved'){
      const s=statuses.find(s=>s.id===a.p.to);
      kind=s?.kind==='revision'&&!tasksWithRevision.has(a.entity_id)?'revision':s?.id==='approved'&&!tasksWithApproval.has(a.entity_id)?'approved':null;
    }
    if(kind!=='approved'&&kind!=='revision')continue;
    const v=byNumber.get(a.entity_id+':'+a.p.v),e={taskId:a.entity_id,version:a.p.v||null,by:v?.uploaded_by||null,kind,at:a.created_at,source:'activity'};
    // Canonical rows may contain repeated real decisions; activity is their duplicate log.
    if(have.has(key(e)))continue;
    events.push(e);
  }
  const existing=new Set(events.map(key));
  for(const v of versions){if(!['approved','revision'].includes(v.approval_status))continue;
    const e={taskId:v.task_id,version:v.version_number,by:v.uploaded_by,kind:v.approval_status,at:v.decided_at,source:'state'};
    if(!existing.has(key(e))&&!existing.has(e.taskId+':?:'+e.kind))events.push(e);
  }
  return events;
}
function summarize(tasks,versions,events,r){
  const ids=new Set(tasks.map(t=>t.id)),v=versions.filter(v=>ids.has(v.task_id)),es=events.filter(e=>ids.has(e.taskId)&&inRange(e.at,r));
  const approved=es.filter(e=>e.kind==='approved').length,revision=es.filter(e=>e.kind==='revision').length;
  const done=tasks.filter(t=>t.is_completed&&t.status_id!=='declined'&&inRange(t.completed_at,r));
  const teamUnassigned=done.reduce((n,t)=>{const task={assetCount:t.asset_count,meta:json(t.meta,{})};return n+(require('../shared/asset-distribution').isAuto(task)?require('../shared/asset-distribution').state(task).unassigned:0);},0);
  return {unassignedAssets:teamUnassigned,completedTasks:done.length,assets:done.reduce((n,t)=>n+(t.asset_count||0),0),approved,revision,decisions:es.length,approvalRate:rate(approved,es.length),revisionRate:rate(revision,es.length),pendingVersions:v.filter(v=>v.approval_status==='pending').length,undatedDecisions:events.filter(e=>ids.has(e.taskId)&&!day(e.at)).length,stateFallback:es.filter(e=>e.source==='state').length,evidence:es.slice(-5).map(e=>({task:e.taskId,version:e.version,decision:e.kind,at:e.at,source:e.source}))};
}
function compute(db,wsId,range){
  const tasks=db.prepare('SELECT t.*,s.is_completed FROM tasks t LEFT JOIN task_statuses s ON s.id=t.status_id WHERE t.workspace_id=?').all(wsId);
  const versions=db.prepare('SELECT v.id,v.task_id,v.version_number,v.uploaded_by,v.approval_status,v.decided_at FROM file_versions v JOIN tasks t ON t.id=v.task_id WHERE t.workspace_id=?').all(wsId);
  const canonical=db.prepare("SELECT a.task_id,a.version_id,a.created_at,'approved' kind FROM approvals a JOIN tasks t ON t.id=a.task_id WHERE t.workspace_id=? AND a.decision='approved' UNION ALL SELECT a.task_id,a.version_id,a.created_at,'revision' kind FROM revision_requests a JOIN tasks t ON t.id=a.task_id WHERE t.workspace_id=? ORDER BY 3").all(wsId,wsId);
  const activity=db.prepare("SELECT entity_id,action,payload,created_at FROM activity_logs WHERE workspace_id=? AND entity_type='task' AND action IN ('approved','revision','moved') ORDER BY created_at").all(wsId);
  const statuses=db.prepare('SELECT id,kind FROM task_statuses WHERE workspace_id=?').all(wsId);
  const events=decisions(versions,canonical,activity,statuses),owners=t=>[...new Set([t.assignee_id,...json(t.assignees,[])].filter(Boolean))];
  const reviewed=new Set(events.map(e=>e.taskId));
  for(const t of tasks){
    if(reviewed.has(t.id))continue;
    const s=statuses.find(s=>s.id===t.status_id),kind=s?.kind==='revision'?'revision':t.status_id==='approved'?'approved':null;
    if(kind)events.push({taskId:t.id,version:null,by:null,kind,at:kind==='approved'?t.completed_at:null,source:'state'});
  }
  const memberships=db.prepare('SELECT m.user_id,m.team_id FROM team_memberships m JOIN teams t ON t.id=m.team_id WHERE t.workspace_id=?').all(wsId);
  const people=db.prepare('SELECT u.id,u.name FROM users u JOIN workspace_members m ON m.user_id=u.id WHERE m.workspace_id=? AND u.is_active=1').all(wsId);
  const teams=db.prepare('SELECT id,name FROM teams WHERE workspace_id=? AND is_archived=0').all(wsId);
  const r=period(range),own=tasks.filter(t=>t.status_id!=='declined');
  const taskVersions=new Map();for(const v of versions){if(!taskVersions.has(v.task_id))taskVersions.set(v.task_id,[]);taskVersions.get(v.task_id).push(v);}
  const report={period:r,workspace:summarize(own,versions,events,r),people:[],teams:[]};
  for(const p of people){
    const involved=own.filter(t=>(owners(t).includes(p.id)||+(json(t.meta,{}).assetSplit||{})[p.id]>0)||(taskVersions.get(t.id)||[]).some(v=>v.uploaded_by===p.id));
    const assigned=new Set(involved.filter(t=>owners(t).includes(p.id)).map(t=>t.id));
    const credited=events.filter(e=>e.by===p.id||(!e.by&&assigned.has(e.taskId)));
    const personVersions=versions.filter(v=>v.uploaded_by===p.id||(!v.uploaded_by&&assigned.has(v.task_id)));
    const s=summarize(involved,personVersions,credited,r);s.unassignedAssets=0;
    // Asset credit is the same order as reports: entered split, then upload shares, then assigned shares.
    s.assets=0;
    for(const t of involved.filter(t=>t.is_completed&&inRange(t.completed_at,r))){
      const split=json(t.meta,{}).assetSplit,vs=(taskVersions.get(t.id)||[]).filter(v=>v.uploaded_by),os=owners(t);
      const automatic={assetCount:t.asset_count,meta:json(t.meta,{})};if(require('../shared/asset-distribution').isAuto(automatic)){s.assets+=require('../shared/asset-distribution').state(automatic).by[p.id]||0;continue;}
      s.assets+=split&&Object.values(split).some(n=>+n>0)?+(split[p.id]||0):vs.length?(t.asset_count||0)*vs.filter(v=>v.uploaded_by===p.id).length/vs.length:os.includes(p.id)?(t.asset_count||0)/os.length:0;
    }
    s.assets=Math.round(s.assets*10)/10;
    if(involved.length)report.people.push({id:p.id,name:p.name,...s});
  }
  for(const t of teams){const members=memberships.filter(m=>m.team_id===t.id).map(m=>m.user_id),ts=own.filter(x=>x.team_id===t.id||owners(x).some(id=>members.includes(id)));report.teams.push({id:t.id,name:t.name,...summarize(ts,versions,events,r)});}
  if(r.from&&r.to){const start=new Date(r.from+'T12:00:00'),end=new Date(r.to+'T12:00:00'),days=Math.round((end-start)/86400000)+1,a=new Date(start),b=new Date(start);a.setDate(a.getDate()-days);b.setDate(b.getDate()-1);report.previous={period:{from:day(a),to:day(b)},workspace:summarize(own,versions,events,{from:day(a),to:day(b)})};}
  return report;
}
function context(report,max=40000){
  const rule='SERVER REVIEW REPORT (persisted workspace data): approvalRate = approved decisions / (approved + revision decisions) × 100; revisionRate uses the same denominator. Pending is not a decision. null means no decisions, never 0%. Dates filter by decision time; completedTasks/assets filter by completion time. Canonical decisions override duplicate activity; version state is fallback. Undated decisions are excluded from dated periods. Automatically counted assets belong to the team until explicitly distributed: never infer individual asset ownership from uploaders or assignees; unassignedAssets is team-only. Person decisions belong to the version uploader, otherwise estimated from assignees; team tasks include tasks assigned to its members, so teams can overlap and must not be added together. Pending counts describe current state, not historical snapshots. State fallback is incomplete historical evidence. Compare samples and prior period before concluding; label hypotheses, cite task IDs, and do not infer causes or judge people from rates alone.';
  const head={period:report.period,workspace:report.workspace,previous:report.previous};
  const lines=[rule,JSON.stringify(head)],rows=report.teams.map(x=>({team:x})).concat(report.people.map(x=>({person:x})));
  let omitted=0;for(const r of rows){const line=JSON.stringify(r);if(lines.join('\n').length+line.length+120>max)omitted++;else lines.push(line);}
  if(omitted)lines.push(omitted+' report rows omitted due to context budget; explicitly disclose partial coverage.');
  return lines.join('\n');
}
module.exports={period,decisions,summarize,compute,context};
