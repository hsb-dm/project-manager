/* Count media in the final Drive folder. Decisions and lead validation are never written here. */
const FOLDER = 'application/vnd.google-apps.folder';
function folderLink(value) {
  try {
    const u = new URL(value);
    if (u.protocol !== 'https:' || u.hostname !== 'drive.google.com') return null;
    const id = (u.pathname.match(/^\/(?:drive\/(?:u\/\d+\/)?)?folders\/([-\w]+)\/?$/) || [])[1]
      || (/^\/(?:open|folderview)$/.test(u.pathname) ? u.searchParams.get('id') : null);
    return id && /^[-\w]+$/.test(id) ? { id, resourceKey: u.searchParams.get('resourcekey') || '' } : null;
  } catch { return null; }
}
function outputLink(value){
  const folder=folderLink(value);if(folder)return folder;
  try{const u=new URL(value);if(u.protocol!=='https:'||!['drive.google.com','docs.google.com'].includes(u.hostname))return null;const id=(u.pathname.match(/\/(?:d|files)\/([-\w]+)/)||[])[1];return id?{id,resourceKey:u.searchParams.get('resourcekey')||'',kind:'file'}:null;}catch{return null;}
}
function finalFiles(task){
  const promoted=(task.meta||{}).finalFiles||[];
  return (task.files||[]).filter(f=>promoted.includes(f.id)||!(task.comments||[]).some(c=>(f.url&&String(c.text||'').includes(f.url))||(c.attachments||[]).some(a=>a&&!a.from&&((f.url&&a.url===f.url)||(f.preview&&a.preview===f.preview)||(f.driveId&&a.driveId===f.driveId)))));
}
function primarySource(task) {
  const versions = (task.versions || []).filter(v => v.driveUrl || v.url);
  const approved = versions.filter(v => v.state === 'approved');
  const newestFolder = list => list.slice().sort((a,b)=>b.n-a.n).map(v=>folderLink(v.driveUrl||v.url)).find(Boolean);
  const approvedFolder = newestFolder(approved);
  if(approvedFolder)return approvedFolder;
  const files=finalFiles(task);
  // A Slides/Figma/file version must not mask a folder explicitly filed as final work.
  return files.map(f => folderLink(f.url)).find(Boolean) || newestFolder(versions)
    || approved.slice().sort((a,b)=>b.n-a.n).map(v=>outputLink(v.driveUrl||v.url)).find(Boolean)
    || files.map(f=>outputLink(f.url)).find(Boolean)
    || versions.slice().sort((a,b)=>b.n-a.n).map(v=>outputLink(v.driveUrl||v.url)).find(Boolean) || null;
}
function source(task){
  const primary=primarySource(task);if(!primary)return null;
  const versionUrls=new Set((task.versions||[]).map(v=>v.driveUrl||v.url).filter(Boolean)),items=[primary],keys=new Set([JSON.stringify(primary)]);
  for(const f of finalFiles(task)){
    const item=outputLink(f.url);if(!item)continue;const key=JSON.stringify(item);
    // Files belonging to older versions are history, not additional outputs.
    if(versionUrls.has(f.url)&&key!==JSON.stringify(primary))continue;
    if(!keys.has(key)){keys.add(key);items.push(item);}
  }
  return items.length===1?primary:{provider:'bundle',id:primary.id,resourceKey:primary.resourceKey,items};
}
function sourceIssue(task){
  if([...(task.files||[]).map(f=>f.url),...(task.versions||[]).map(v=>v.driveUrl||v.url)].some(url=>{try{return ['figma.com','www.figma.com'].includes(new URL(url).hostname);}catch{return false;}}))return 'Isi page/frame Figma tidak dihitung otomatis. Link tetap dapat dibuka dan dipreview; isi jumlah asset per orang secara manual atau gunakan folder hasil export di Google Drive.';
  if((task.files||[]).some(f=>folderLink(f.url)))return 'Folder Drive masih di From comments. Klik Mark as final pada folder yang berisi hasil akhir, lalu hitung ulang.';
  return 'Belum ada link output Google Drive pada Final files atau versi. Tandai output dari komentar sebagai final terlebih dahulu.';
}
async function countFolder(token, folder, request = fetch, seen = null) {
  const deadline = AbortSignal.timeout(60000);
  const headers = { Authorization: 'Bearer ' + token };
  if (folder.resourceKey && /^[-\w]+$/.test(folder.resourceKey)) headers['X-Goog-Drive-Resource-Keys'] = folder.id + '/' + folder.resourceKey;
  const read = async url => {
    const r = await request(url, { headers, signal: AbortSignal.any([deadline, AbortSignal.timeout(20000)]) });
    if (!r.ok) { if(r.status===401)throw new Error('Sesi Google Drive kedaluwarsa. Hubungkan ulang akun Drive.');
      throw new Error('Folder Drive tidak dapat dibaca (' + r.status + '). Pastikan folder dibagikan ke akun Drive yang terhubung dan izin baca metadata sudah diberikan.'); }
    return r.json();
  };
  const root = await read('https://www.googleapis.com/drive/v3/files/' + encodeURIComponent(folder.id) + '?supportsAllDrives=true&fields=id,mimeType,trashed');
  if(!root.mimeType)throw new Error('Google Drive tidak mengembalikan tipe file. Coba hitung ulang.');
  if (root.trashed) throw new Error('Output Google Drive sudah berada di Trash.');
  const queue = [folder.id], folders = new Set(), media = seen || new Set();
  let images = 0, videos = 0, documents=0, others=0, pages = 0;
  const add=(id,mime)=>{if(media.has(id))return;media.add(id);if(mime.startsWith('image/'))images++;else if(mime.startsWith('video/'))videos++;else if(mime==='application/pdf'||/^application\/vnd\.google-apps\.(document|presentation|spreadsheet|drawing)$/.test(mime))documents++;else others++;};
  if(root.mimeType!==FOLDER){add(folder.id,root.mimeType||'');return {total:images+videos+documents+others,images,videos,documents,others,countMode:'all-files-v1'};}
  while (queue.length) {
    const id = queue.shift(); if (folders.has(id)) continue; folders.add(id);
    let page;
    do {
      if (++pages > 1000 || folders.size > 1000) throw new Error('Folder terlalu besar untuk dihitung sekaligus. Gunakan folder final asset yang lebih kecil.');
      const q = new URLSearchParams({ q: "'" + id + "' in parents and trashed = false", fields: 'nextPageToken,incompleteSearch,files(id,mimeType,shortcutDetails)', pageSize: '1000', supportsAllDrives: 'true', includeItemsFromAllDrives: 'true' });
      if (page) q.set('pageToken', page);
      const data = await read('https://www.googleapis.com/drive/v3/files?' + q);
      if (data.incompleteSearch) throw new Error('Google Drive mengembalikan hasil tidak lengkap. Coba hitung ulang.');
      for (const f of data.files || []) {
        const shortcut=f.shortcutDetails,target=shortcut?.targetId||f.id,mime=shortcut?.targetMimeType||f.mimeType||'';
        if (mime === FOLDER) queue.push(target);else add(target,mime);
      }
      page = data.nextPageToken;
    } while (page);
  }
  return { total: images + videos + documents + others, images, videos, documents, others,countMode:'all-files-v1' };
}
async function countSources(db,wsId,drive,item){
  const items=item.provider==='bundle'?item.items:[item],seenDrive=new Set();let driveToken;
  const total={total:0,images:0,videos:0,documents:0,others:0,countMode:'all-files-v1'};
  for(const src of items){
    driveToken=driveToken||await (drive.assetCountToken||drive.accessToken)(db,wsId);
    const r=await countFolder(driveToken,src,fetch,seenDrive);
    for(const k of ['total','images','videos','documents','others'])total[k]+=r[k]||0;
  }
  return total;
}
function register(db, wsId, deps) {
  const { route, forbid, can, drive, sz, now, changed } = deps;
  const enabled = () => drive.config(db, wsId).assetCountAuto === true;
  const readTask = id => db.prepare('SELECT 1 FROM tasks WHERE id=? AND workspace_id=?').get(id, wsId) ? sz.readTask(db, id) : null;
  async function refresh(id, force = false, jobCache = null) {
    const task = readTask(id); if (!task || !enabled()) return { skipped: true };
    const folder = source(task), old = (task.meta || {}).assetCountAuto;
    if (!folder) {
      const reason=sourceIssue(task);
      if (old || force) { const meta = { ...task.meta, assetCountAuto:{note:reason,attemptedAt:now()} }; db.prepare('UPDATE tasks SET meta=?,updated_at=? WHERE id=? AND workspace_id=?').run(JSON.stringify(meta), now(), id, wsId); changed(id); }
      return { skipped: true, reason };
    }
    const sourceKey=JSON.stringify(folder);
    if (!force && old && old.sourceKey===sourceKey && old.countMode==='all-files-v1' && !old.error) return { skipped: true };
    let result, error;
    try {
      const cached=jobCache?.get(sourceKey);
      if(cached?.error)throw new Error(cached.error);
      result=cached?.result||await countSources(db,wsId,drive,folder);
      if(jobCache)jobCache.set(sourceKey,{result});
    } catch (e) { error = e.message;if(jobCache)jobCache.set(sourceKey,{error}); }
    // Network work is outside a transaction; re-read so concurrent edits and approvals survive.
    const current = readTask(id);
    if (!current || !enabled() || JSON.stringify(source(current)) !== JSON.stringify(folder)) return { skipped: true };
    const meta = { ...current.meta };
    if (error) {
      const prior = meta.assetCountAuto;
      const sameSource=prior&&(prior.sourceKey?prior.sourceKey===sourceKey:!folder.provider&&prior.folderId===folder.id&&prior.resourceKey===folder.resourceKey);
      meta.assetCountAuto = { ...(sameSource ? prior : {}), folderId: folder.id, resourceKey: folder.resourceKey, sourceKey,error, attemptedAt: now() };
      db.prepare('UPDATE tasks SET meta=?,updated_at=? WHERE id=? AND workspace_id=?').run(JSON.stringify(meta), now(), id, wsId);
    } else {
      meta.assetCountAuto = { folderId: folder.id, resourceKey: folder.resourceKey, sourceKey, ...result, at: now() };
      // A folder supplies a total, not authorship. Stale individual counts must not override it.
      // Keep explicit allocations, including partial ones. A smaller folder total is flagged for review by the shared distribution rule.
      db.prepare('UPDATE tasks SET asset_count=?,meta=?,updated_at=? WHERE id=? AND workspace_id=?').run(result.total, JSON.stringify(meta), now(), id, wsId);
    }
    changed(id);
    return error ? { error } : result;
  }
  route('POST', '/api/tasks/:id/asset-count/refresh', async (u, p) => {
    const t = readTask(p.id); forbid(t && can.editTask(u, t) && (!deps.taskFeatureAllowed||deps.taskFeatureAllowed(u,t,'assetCount')), 'recount assets on this task');
    await refresh(p.id, true); return deps.forViewer(u, readTask(p.id));
  });
  let busy = false;
  route('POST', '/api/cloud/gdrive/asset-count/recount', async u => {
    forbid(can.manageWorkspace(u), 'recount active tasks');
    if (!enabled()) throw new Error('Aktifkan hitung otomatis terlebih dahulu.');
    if (busy) throw new Error('Penghitungan ulang masih berjalan.');
    busy = true;
    const summary = { updated: 0, skipped: 0, errors: [], results: [], skippedTasks: [] };
    try {
      const cfg=sz.readWorkspace?sz.readWorkspace(db,wsId)?.autoHide||{}:{},mode=cfg.tasks||'month';
      const cutoff=new Date();cutoff.setHours(0,0,0,0);
      if(mode==='month')cutoff.setDate(1);else if(mode==='quarter')cutoff.setMonth(Math.floor(cutoff.getMonth()/3)*3,1);else if(mode==='days')cutoff.setTime(Date.now()-Math.max(1,+cfg.taskDays||30)*86400000);
      const ids = db.prepare("SELECT t.id,t.completed_at,s.is_completed FROM tasks t JOIN task_statuses s ON s.id=t.status_id LEFT JOIN projects p ON p.id=t.project_id WHERE t.workspace_id=? AND t.is_hidden=0 AND s.is_archived=0 AND coalesce(p.status,'')!='archived'").all(wsId).filter(t=>!t.is_completed||(t.completed_at&&(mode==='off'||new Date(t.completed_at)>=cutoff)));
      const jobCache=new Map();
      for (const { id } of ids) { const r = await refresh(id, true,jobCache),title=readTask(id)?.title||id;
        if (r.error) summary.errors.push({ id, title, error: r.error });
        else if (r.skipped) {summary.skipped++;summary.skippedTasks.push({id,title,reason:r.reason||'Link berubah saat penghitungan berjalan. Coba lagi.'});}
        else {summary.updated++;summary.results.push({id,title,...r,folderId:source(readTask(id))?.id});} }
      return summary;
    } finally { busy = false; }
  });
  return { refresh, source, enabled };
}
module.exports = { folderLink, source, sourceIssue, countFolder, register };
