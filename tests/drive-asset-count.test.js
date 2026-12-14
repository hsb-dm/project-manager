const test = require('node:test'), assert = require('node:assert/strict');
const { DatabaseSync } = require('node:sqlite');
const { folderLink, source, countFolder, register } = require('../server/drive-asset-count');
const folder = id => 'https://drive.google.com/drive/folders/' + id;
const reply = body => ({ ok: true, json: async () => body });

test('final source prefers approved versions, excludes comments, validates Google folder URLs', () => {
  assert.equal(folderLink('https://drive.google.com.evil.test/drive/folders/a'), null);
  assert.equal(folderLink('https://drive.google.com/file/d/a/view'), null);
  assert.deepEqual(folderLink('https://drive.google.com/drive/u/0/folders/a?resourcekey=key'), { id: 'a', resourceKey: 'key' });
  assert.equal(source({ versions: [{ n: 1, state: 'approved', driveUrl: folder('approved') }, { n: 2, state: 'pending', driveUrl: folder('draft') }] }).id, 'approved');
  assert.equal(source({ files: [{ url: folder('comment') }], comments: [{ text: folder('comment') }] }), null);
  assert.equal(source({ meta: { finalFiles: ['promoted'] }, files: [{ id: 'promoted', url: folder('comment') }], comments: [{ text: folder('comment') }] }).id, 'comment');
  assert.equal(source({ files: [{ url: folder('final') }] }).id, 'final');
  assert.equal(folderLink('https://drive.google.com/folders/short').id,'short');
  assert.equal(source({versions:[{n:1,state:'approved',driveUrl:'https://docs.google.com/presentation/d/proposal/edit'}],files:[{url:folder('final')}] }).id,'final','a non-folder approved version must not hide final media folder');
});

test('counts paginated outputs including PDF recursively, deduplicates, and passes resource key', async () => {
  const calls = [];
  const result = await countFolder('token', { id: 'root', resourceKey: 'secret' }, async (url, opts) => {
    calls.push(url); assert.equal(opts.headers['X-Goog-Drive-Resource-Keys'], 'root/secret');
    if (url.includes('/files/root?')) return reply({ mimeType: 'application/vnd.google-apps.folder' });
    const q = new URL(url).searchParams;
    if (q.get('pageToken')) return reply({ files: [{ id: 'v', mimeType: 'video/mp4' }] });
    if (q.get('q').includes("'child'")) return reply({ files: [{ id: 'i2', mimeType: 'image/png' }, { id: 'v', mimeType: 'video/mp4' }] });
    return reply({ nextPageToken: 'p2', files: [{ id: 'i1', mimeType: 'image/jpeg' }, { id: 'doc', mimeType: 'application/pdf' }, { id: 'child', mimeType: 'application/vnd.google-apps.folder' }] });
  });
  assert.deepEqual(result, { total: 4, images: 2, videos: 1, documents:1, others:0, countMode:'all-files-v1' });
  assert.equal(calls.length, 4);
});

test('empty folders count zero; incomplete or inaccessible folders never become false zero counts', async () => {
  assert.deepEqual(await countFolder('t', { id: 'f' }, async url => reply(url.includes('/files/f?') ? { mimeType: 'application/vnd.google-apps.folder' } : { files: [] })), { total: 0, images: 0, videos: 0, documents:0, others:0, countMode:'all-files-v1' });
  await assert.rejects(countFolder('t', { id: 'f' }, async () => ({ ok: false, status: 403 })), /403/);
  await assert.rejects(countFolder('t', { id: 'f' }, async url => reply(url.includes('/files/f?') ? { mimeType: 'application/vnd.google-apps.folder' } : { incompleteSearch: true })), /tidak lengkap/);
});

function setup(t) {
  const db = new DatabaseSync(':memory:'); t.after(() => db.close());
  db.exec("CREATE TABLE tasks(id TEXT, workspace_id TEXT, asset_count INTEGER, meta TEXT, updated_at TEXT, status_id TEXT, project_id TEXT, completed_at TEXT, is_hidden INTEGER DEFAULT 0); CREATE TABLE task_statuses(id TEXT, is_completed INTEGER DEFAULT 0, is_archived INTEGER DEFAULT 0); CREATE TABLE projects(id TEXT,status TEXT); INSERT INTO task_statuses(id) VALUES('active'); INSERT INTO task_statuses(id,is_completed) VALUES('done',1);");
  const content = { id: 'T-1', title: 'Test', versions: [{ n: 1, state: 'pending', driveUrl: folder('root') }], comments: [], files: [] };
  db.prepare('INSERT INTO tasks(id,workspace_id,asset_count,meta,status_id) VALUES(?,?,?,?,?)').run('T-1', 'ws', 9, JSON.stringify({ assetSplit: { person: 9 }, assetSplitOk: { by: 'lead', total: 9, split: { person: 9 } } }), 'active');
  let enabled = true; const routes = {};
  const deps = { route: (method, path, cb) => routes[path] = cb, forbid: (ok) => { if (!ok) throw new Error('Forbidden'); }, can: { manageWorkspace: u => u.admin, editTask: u => u.edit }, drive: { config: () => ({ assetCountAuto: enabled }), accessToken: async () => 'token' }, sz: { readTask: (db, id) => { const r = db.prepare('SELECT * FROM tasks WHERE id=?').get(id); return r ? { ...content, id, assetCount: r.asset_count, meta: JSON.parse(r.meta) } : null; } }, now: () => new Date().toISOString(), changed: () => {}, forViewer: (u, t) => t };
  const feature = register(db, 'ws', deps);
  const originalFetch = global.fetch; t.after(() => global.fetch = originalFetch);
  global.fetch = async url => reply(url.includes('/files/root?') ? { mimeType: 'application/vnd.google-apps.folder' } : { files: [{ id: 'image', mimeType: 'image/png' }] });
  return { db, deps, content, routes, feature, setEnabled: v => enabled = v, read: () => deps.sz.readTask(db, 'T-1') };
}

test('refresh updates only count metadata, keeps decisions and lead approval; failures retain last valid total', async t => {
  const s = setup(t);
  await s.feature.refresh('T-1');
  let task = s.read(); assert.equal(task.assetCount, 1); assert.equal(task.meta.assetCountAuto.images, 1);
  assert.deepEqual(task.meta.assetSplit, {person:9}, 'recount preserves allocations for review when the total decreases'); assert.equal(task.meta.assetSplitOk.by, 'lead'); assert.equal(task.meta.assetSplitOk.total, 9);
  assert.equal(task.versions[0].state, 'pending');
  global.fetch = async () => ({ ok: false, status: 403 });
  await s.feature.refresh('T-1', true); task = s.read();
  assert.equal(task.assetCount, 1); assert.match(task.meta.assetCountAuto.error, /403/);
  s.content.versions[0].driveUrl = folder('changed'); await s.feature.refresh('T-1', true);
  assert.equal(s.read().meta.assetCountAuto.at, undefined, 'failed replacement cannot claim the old count is auto for the new folder');
});

test('PDF, SVG, native documents, archives and direct file links count as outputs; shortcut targets are deduplicated',async()=>{
  const r=await countFolder('token',{id:'root'},async url=>reply(url.includes('/files/root?')?{mimeType:'application/vnd.google-apps.folder'}:{files:[{id:'svg',mimeType:'image/svg+xml'},{id:'pdf',mimeType:'application/pdf'},{id:'slides',mimeType:'application/vnd.google-apps.presentation'},{id:'zip',mimeType:'application/zip'},{id:'shortcut',mimeType:'application/vnd.google-apps.shortcut',shortcutDetails:{targetId:'pdf',targetMimeType:'application/pdf'}}]}));
  assert.equal(r.total,4);assert.equal(r.images,1);assert.equal(r.documents,2);assert.equal(r.others,1);
  assert.equal((await countFolder('token',{id:'pdf',kind:'file'},async()=>reply({mimeType:'application/pdf'}))).total,1);
  assert.equal(source({files:[{url:'https://www.figma.com/design/abc/Project?node-id=1-2'}]}),null,'Figma remains a regular link, without a token integration');
});

test('Figma-only output keeps its manual count and reports an explicit reason without any API calls',async t=>{
  const s=setup(t);s.content.versions=[];s.content.files=[{url:'https://www.figma.com/design/abc/Project?node-id=1-2'}];
  global.fetch=async()=>{throw new Error('No external requests expected');};
  const r=await s.feature.refresh('T-1',true);assert.equal(r.skipped,true);assert.match(r.reason,/manual/);assert.equal(s.read().assetCount,9);assert.equal(s.read().meta.assetCountAuto.at,undefined);
});
test('recount includes recently completed visible tasks but excludes auto-archived history',async t=>{
  const s=setup(t);s.db.prepare("UPDATE tasks SET status_id='done',completed_at=?").run(new Date().toISOString());
  assert.equal((await s.routes['/api/cloud/gdrive/asset-count/recount']({admin:true})).updated,1);
  s.db.prepare('UPDATE tasks SET completed_at=?').run('2000-01-01T00:00:00Z');assert.equal((await s.routes['/api/cloud/gdrive/asset-count/recount']({admin:true})).updated,0);
});

test('a shared final source is read once per bulk recount instead of repeatedly spending API quota',async t=>{
  const s=setup(t);s.db.prepare('INSERT INTO tasks(id,workspace_id,asset_count,meta,status_id) VALUES(?,?,?,?,?)').run('T-2','ws',0,'{}','active');
  let calls=0;global.fetch=async url=>{calls++;return reply(url.includes('/files/root?')?{mimeType:'application/vnd.google-apps.folder'}:{files:[{id:'pdf',mimeType:'application/pdf'}]});};
  const result=await s.routes['/api/cloud/gdrive/asset-count/recount']({admin:true});assert.equal(result.updated,2);assert.equal(calls,2);assert.equal(result.results[1].total,1);
});

test('multiple final sources count all outputs once, including a PDF already in the linked folder',async t=>{
  const s=setup(t);s.content.files=[{url:'https://drive.google.com/file/d/pdf/view'},{url:'https://drive.google.com/file/d/archive/view'}];
  global.fetch=async url=>reply(url.includes('/files/root?')?{mimeType:'application/vnd.google-apps.folder'}:url.includes('/files/pdf?')?{mimeType:'application/pdf'}:url.includes('/files/archive?')?{mimeType:'application/zip'}:{files:[{id:'pdf',mimeType:'application/pdf'},{id:'svg',mimeType:'image/svg+xml'}]});
  const r=await s.feature.refresh('T-1',true);assert.equal(r.total,3);assert.equal(r.images,1);assert.equal(r.documents,1);assert.equal(r.others,1);assert.equal(s.read().assetCount,3);
});

test('concurrent folder replacement discards in-flight results; recount requires admin and skips completed/hidden tasks', async t => {
  const s = setup(t); let release;
  global.fetch = async url => { if(url.includes('/files/root?')) await new Promise(r => release = r); return reply({ mimeType: 'application/vnd.google-apps.folder', files: [] }); };
  const pending = s.feature.refresh('T-1');
  await new Promise(setImmediate); s.content.versions[0].driveUrl = 'https://example.com/final'; release();
  // Return empty listing on the second request.
  global.fetch = async () => reply({ files: [] });
  assert.deepEqual(await pending, { skipped: true }); assert.equal(s.read().assetCount, 9);
  await assert.rejects(s.routes['/api/cloud/gdrive/asset-count/recount']({}), /Forbidden/);
  s.content.versions[0].driveUrl = folder('root');
  s.db.exec("UPDATE tasks SET status_id='done'");
  assert.deepEqual(await s.routes['/api/cloud/gdrive/asset-count/recount']({ admin: true }), { updated: 0, skipped: 0, errors: [], results: [], skippedTasks: [] });
  s.db.exec("UPDATE tasks SET status_id='active',is_hidden=1");
  assert.equal((await s.routes['/api/cloud/gdrive/asset-count/recount']({ admin: true })).updated, 0);
  s.setEnabled(false); assert.deepEqual(await s.feature.refresh('T-1'), { skipped: true });
});

test('recount reports exact media totals; comment folders produce a visible reason until promoted to final',async t=>{
  const s=setup(t);s.content.versions=[];
  s.content.files=[{id:'folder',name:'Final folder',url:folder('root')}];s.content.comments=[{text:folder('root')}];
  let r=await s.routes['/api/cloud/gdrive/asset-count/recount']({admin:true});
  assert.equal(r.skipped,1);assert.match(r.skippedTasks[0].reason,/Mark as final/);assert.match(s.read().meta.assetCountAuto.note,/Mark as final/);assert.equal(s.read().assetCount,9);
  const m=s.read().meta;m.finalFiles=['folder'];s.db.prepare('UPDATE tasks SET meta=? WHERE id=?').run(JSON.stringify(m),'T-1');
  s.content.versions=[{n:1,state:'approved',driveUrl:'https://docs.google.com/presentation/d/proposal/edit'}];
  r=await s.routes['/api/cloud/gdrive/asset-count/recount']({admin:true});
  assert.equal(r.updated,1);assert.deepEqual([r.results[0].images,r.results[0].videos,r.results[0].total],[1,0,1]);assert.equal(s.read().assetCount,1);assert.equal(s.read().versions[0].state,'approved');assert.equal(s.read().meta.assetSplitOk.by,'lead');
});
