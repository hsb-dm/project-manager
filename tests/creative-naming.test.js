const {test}=require('node:test'),assert=require('node:assert/strict'),C=require('../shared/creative-naming'),N=require('../shared/file-naming');
test('Creative catalog has the exact 52 templates, 102 sizes, four groups and approved sample names',()=>{
  const ts=C.templates();assert.equal(ts.length,52);assert.equal(new Set(ts.map(t=>t.id)).size,52);assert.equal(ts.reduce((n,t)=>n+t.fields.find(f=>f.id==='size').options.length,0),102);assert.deepEqual([...new Set(ts.map(t=>t.group))],['Social Media','Ads','In-App Banner','Landing Page']);
  for(const t of ts)N.validateTemplate(t);
  for(const [name,expected] of [['Instagram Feed','SM_IG_1080x1440px'],['Instagram Feed Ads','ADS_IG_1080x1350px'],['Home Banner','APP_HOME_800x400px'],['Hero Mobile','LP_HERO-M_780x960px'],['Google Display Mobile','ADS_GDN_320x50px']]){
    const t=ts.find(t=>t.name===name),result=N.render(t,{date:'2026-12-18'},{title:'Promo Akhir Tahun'});assert.equal(result.valid,true);assert.equal(result.name,'20261218_'+expected+'_Promo Akhir Tahun');
  }
});
test('recommendations choose the most specific organic, ads and cover phrase, preserve each output and accept custom sizes',()=>{
  const ts=C.templates().map(t=>({...t,ref:t.id}));
  for(const [text,name] of [['IG Reels Cover','Instagram Reels Cover'],['IG Reels Ads','Instagram Reels Ads'],['IG Reels','Instagram Reels'],['Google Display Mobile','Google Display Mobile']])assert.equal(N.recommend({title:text},ts)[0].templateRef,ts.find(t=>t.name===name).ref);
  const rows=N.recommend({brief:{deliverables:[{text:'IG Story'},{text:'IG Reels'},{text:'Instagram Carousel',quantity:2}]}},ts);assert.equal(rows.length,4);assert.equal(new Set(rows.map(r=>r.deliverableId)).size,4);
  const custom=N.recommend({brief:{deliverables:[{text:'Hero Mobile',width:780,height:1300}]}},ts)[0];assert.equal(custom.values.size,'780x1300px');
  const mixed=N.recommend({brief:{deliverables:'IG Story; IG Reels; Instagram Feed 1080x1440px,1080x1080px'}},ts);assert.equal(mixed.length,4);
  const banner=N.recommend({title:'banner'},ts)[0];assert.equal(banner.templateRef,'');assert.ok(banner.candidates.length>1);
});
test('initial catalog installation is team-scoped and idempotent, and never restores an archived or edited catalog',()=>{
  const {DatabaseSync}=require('node:sqlite'),db=new DatabaseSync(':memory:');db.exec('CREATE TABLE app_meta(key TEXT PRIMARY KEY,value TEXT);CREATE TABLE teams(id TEXT,name TEXT,workspace_id TEXT,is_archived INTEGER);CREATE TABLE sop_documents(id TEXT PRIMARY KEY,workspace_id TEXT,team_id TEXT,acl TEXT,draft TEXT,published_id TEXT,created_by TEXT,updated_at TEXT,archived INTEGER DEFAULT 0);CREATE TABLE sop_revisions(id TEXT PRIMARY KEY,workspace_id TEXT,document_id TEXT,number INTEGER,data TEXT,summary TEXT,author_id TEXT,published_at TEXT);');
  db.prepare('INSERT INTO teams VALUES(?,?,?,0)').run('creative','Creative','ws');db.prepare('INSERT INTO teams VALUES(?,?,?,0)').run('sales','Sales','ws');
  const {install}=require('../server/creative-catalog');install(db,'ws');const doc=db.prepare('SELECT * FROM sop_documents').get(),data=JSON.parse(doc.draft);assert.equal(doc.team_id,'creative');assert.equal(data.blocks.filter(b=>b.template).length,52);
  db.prepare('UPDATE sop_documents SET archived=1,draft=?').run('edited');install(db,'ws');assert.equal(db.prepare('SELECT count(*) n FROM sop_documents').get().n,1);assert.equal(db.prepare('SELECT draft FROM sop_documents').get().draft,'edited');assert.equal(db.prepare('SELECT count(*) n FROM sop_revisions').get().n,1);db.close();
});
