/* Count media in the final Drive folder. Decisions and lead validation are never written here. */
const FOLDER = 'application/vnd.google-apps.folder';
function folderLink(value) {
  try {
    const u = new URL(value);
    if (u.protocol !== 'https:' || u.hostname !== 'drive.google.com') return null;
    const id = (u.pathname.match(/^\/drive\/(?:u\/\d+\/)?folders\/([-\w]+)\/?$/) || [])[1]
      || (/^\/(?:open|folderview)$/.test(u.pathname) ? u.searchParams.get('id') : null);
    return id && /^[-\w]+$/.test(id) ? { id, resourceKey: u.searchParams.get('resourcekey') || '' } : null;
  } catch { return null; }
}
function source(task) {
  const versions = (task.versions || []).filter(v => v.driveUrl || v.url);
  const approved = versions.filter(v => v.state === 'approved');
  const v = (approved.length ? approved : versions).slice().sort((a, b) => b.n - a.n)[0];
  if (v) return folderLink(v.driveUrl || v.url);
  const promoted = (task.meta || {}).finalFiles || [];
  const files = (task.files || []).filter(f => promoted.includes(f.id) || !(task.comments || []).some(c =>
    (f.url && String(c.text || '').includes(f.url)) || (c.attachments || []).some(a => a && !a.from &&
      ((f.url && a.url === f.url) || (f.preview && a.preview === f.preview) || (f.driveId && a.driveId === f.driveId)))));
  return files.map(f => folderLink(f.url)).find(Boolean) || null;
}
async function countFolder(token, folder, request = fetch) {
  const deadline = AbortSignal.timeout(60000);
  const headers = { Authorization: 'Bearer ' + token };
  if (folder.resourceKey && /^[-\w]+$/.test(folder.resourceKey)) headers['X-Goog-Drive-Resource-Keys'] = folder.id + '/' + folder.resourceKey;
  const read = async url => {
    const r = await request(url, { headers, signal: AbortSignal.any([deadline, AbortSignal.timeout(20000)]) });
    if (!r.ok) throw new Error('Folder Drive tidak dapat dibaca (' + r.status + '). Periksa akses akun Drive dan hubungkan ulang untuk izin baca metadata.');
    return r.json();
  };
  const root = await read('https://www.googleapis.com/drive/v3/files/' + encodeURIComponent(folder.id) + '?supportsAllDrives=true&fields=id,mimeType,trashed');
  if (root.trashed || root.mimeType !== FOLDER) throw new Error('Link final asset harus menunjuk ke folder Google Drive yang aktif.');
  const queue = [folder.id], folders = new Set(), media = new Set();
  let images = 0, videos = 0, pages = 0;
  while (queue.length) {
    const id = queue.shift(); if (folders.has(id)) continue; folders.add(id);
    let page;
    do {
      if (++pages > 1000 || folders.size > 1000) throw new Error('Folder terlalu besar untuk dihitung sekaligus. Gunakan folder final asset yang lebih kecil.');
      const q = new URLSearchParams({ q: "'" + id + "' in parents and trashed = false", fields: 'nextPageToken,incompleteSearch,files(id,mimeType)', pageSize: '1000', supportsAllDrives: 'true', includeItemsFromAllDrives: 'true' });
      if (page) q.set('pageToken', page);
      const data = await read('https://www.googleapis.com/drive/v3/files?' + q);
      if (data.incompleteSearch) throw new Error('Google Drive mengembalikan hasil tidak lengkap. Coba hitung ulang.');
      for (const f of data.files || []) {
        if (f.mimeType === FOLDER) queue.push(f.id);
        else if (!media.has(f.id) && /^(image|video)\//.test(f.mimeType)) {
          media.add(f.id); if (f.mimeType.startsWith('image/')) images++; else videos++;
        }
      }
      page = data.nextPageToken;
    } while (page);
  }
  return { total: images + videos, images, videos };
}
function register(db, wsId, deps) {
  const { route, forbid, can, drive, sz, now, changed } = deps;
  const enabled = () => drive.config(db, wsId).assetCountAuto === true;
  const readTask = id => db.prepare('SELECT 1 FROM tasks WHERE id=? AND workspace_id=?').get(id, wsId) ? sz.readTask(db, id) : null;
  async function refresh(id, force = false) {
    const task = readTask(id); if (!task || !enabled()) return { skipped: true };
    const folder = source(task), old = (task.meta || {}).assetCountAuto;
    if (!folder) {
      if (old) { const meta = { ...task.meta }; delete meta.assetCountAuto; db.prepare('UPDATE tasks SET meta=?,updated_at=? WHERE id=? AND workspace_id=?').run(JSON.stringify(meta), now(), id, wsId); changed(id); }
      return { skipped: true };
    }
    if (!force && old && old.folderId === folder.id && old.resourceKey === folder.resourceKey && !old.error) return { skipped: true };
    let result, error;
    try { result = await countFolder(await (drive.assetCountToken || drive.accessToken)(db, wsId), folder); } catch (e) { error = e.message; }
    // Network work is outside a transaction; re-read so concurrent edits and approvals survive.
    const current = readTask(id);
    if (!current || !enabled() || JSON.stringify(source(current)) !== JSON.stringify(folder)) return { skipped: true };
    const meta = { ...current.meta };
    if (error) {
      const prior = meta.assetCountAuto;
      meta.assetCountAuto = { ...(prior && prior.folderId === folder.id && prior.resourceKey === folder.resourceKey ? prior : {}), folderId: folder.id, resourceKey: folder.resourceKey, error, attemptedAt: now() };
      db.prepare('UPDATE tasks SET meta=?,updated_at=? WHERE id=? AND workspace_id=?').run(JSON.stringify(meta), now(), id, wsId);
    } else {
      meta.assetCountAuto = { folderId: folder.id, resourceKey: folder.resourceKey, ...result, at: now() };
      // A folder supplies a total, not authorship. Stale individual counts must not override it.
      if (meta.assetSplit && Object.values(meta.assetSplit).reduce((a, n) => a + (+n || 0), 0) !== result.total) delete meta.assetSplit;
      db.prepare('UPDATE tasks SET asset_count=?,meta=?,updated_at=? WHERE id=? AND workspace_id=?').run(result.total, JSON.stringify(meta), now(), id, wsId);
    }
    changed(id);
    return error ? { error } : result;
  }
  route('POST', '/api/tasks/:id/asset-count/refresh', async (u, p) => {
    const t = readTask(p.id); forbid(t && can.editTask(u, t), 'recount assets on this task');
    await refresh(p.id, true); return deps.forViewer(u, readTask(p.id));
  });
  let busy = false;
  route('POST', '/api/cloud/gdrive/asset-count/recount', async u => {
    forbid(can.manageWorkspace(u), 'recount active tasks');
    if (!enabled()) throw new Error('Aktifkan hitung otomatis terlebih dahulu.');
    if (busy) throw new Error('Penghitungan ulang masih berjalan.');
    busy = true;
    const summary = { updated: 0, skipped: 0, errors: [] };
    try {
      const ids = db.prepare("SELECT t.id FROM tasks t JOIN task_statuses s ON s.id=t.status_id LEFT JOIN projects p ON p.id=t.project_id WHERE t.workspace_id=? AND t.is_hidden=0 AND s.is_completed=0 AND s.is_archived=0 AND coalesce(p.status,'')!='archived'").all(wsId);
      for (const { id } of ids) { const r = await refresh(id, true); if (r.error) summary.errors.push({ id, error: r.error }); else if (r.skipped) summary.skipped++; else summary.updated++; }
      return summary;
    } finally { busy = false; }
  });
  return { refresh, source, enabled };
}
module.exports = { folderLink, source, countFolder, register };
