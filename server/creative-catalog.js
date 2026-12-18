/* One initial, editable catalog per creative production team. Published snapshots remain immutable. */
const {createHash}=require('node:crypto'),Creative=require('../shared/creative-naming');
function install(db,ws){
  const teams=db.prepare("SELECT id,name FROM teams WHERE workspace_id=? AND coalesce(is_archived,0)=0").all(ws).filter(t=>/creative|design|motion|social/i.test(t.name));
  for(const team of teams){
    const marker='creative_catalog_v1:'+ws+':'+team.id;if(db.prepare('SELECT 1 FROM app_meta WHERE key=?').get(marker))continue;
    const id='creative-catalog-'+createHash('sha256').update(ws+':'+team.id).digest('hex').slice(0,16),revision=id+'-v1',at=new Date().toISOString();
    const data={title:'Creative File Naming Templates',folderId:null,icon:'file',color:'#e8eeff',category:'File Naming',tags:['Creative','Naming'],metadata:{},pageTemplate:false,blocks:[{id:'introduction',type:'text',title:'Katalog awal Creative',text:'52 kategori dan 102 pilihan ukuran. Ukuran preset dapat diedit sesuai brief dan spesifikasi placement yang disetujui.'},...Creative.templates().map(t=>({id:t.id,type:'naming',title:t.name,template:{...t,id:id+'-'+t.catalogKey}}))]};
    db.exec('BEGIN');try{
      db.prepare('INSERT OR IGNORE INTO sop_documents(id,workspace_id,team_id,acl,draft,published_id,created_by,updated_at) VALUES(?,?,?,?,?,?,?,?)').run(id,ws,team.id,JSON.stringify({readers:[],editors:[],publishers:[]}),JSON.stringify(data),revision,'system',at);
      db.prepare('INSERT OR IGNORE INTO sop_revisions(id,workspace_id,document_id,number,data,summary,author_id,published_at) VALUES(?,?,?,?,?,?,?,?)').run(revision,ws,id,1,JSON.stringify(data),'Katalog awal dari ZenCrevia Creative Naming Templates v1.0.','system',at);
      db.prepare('INSERT INTO app_meta(key,value) VALUES(?,?)').run(marker,at);db.exec('COMMIT');
    }catch(e){db.exec('ROLLBACK');throw e;}
  }
}
module.exports={install};
