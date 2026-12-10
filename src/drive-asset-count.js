<script>
function driveCountActive(tk){ return !!(gdCfg().assetCountAuto&&tk&&tk.meta&&tk.meta.assetCountAuto&&tk.meta.assetCountAuto.at); }
function driveCountBadge(tk){
  var a=tk&&tk.meta&&tk.meta.assetCountAuto;
  if(!a||!a.at) return '';
  return '<small class="badge" style="margin-left:4px" title="'+attr((a.images||0)+' image · '+(a.videos||0)+' video · '+a.at+(a.error?' · '+a.error:''))+'">Auto</small>';
}
function driveCountControls(tk,ed){
  var a=tk.meta&&tk.meta.assetCountAuto, on=gdCfg().assetCountAuto===true;
  return driveCountBadge(tk)+(on&&a&&(a.error||a.note)?'<span class="hint" role="status">'+esc(a.error||a.note)+'</span>':'')
    +(ed&&on&&!tk._draft?'<button class="btn xs ghost" type="button" onclick="driveCountRefresh()">Hitung ulang</button>':'');
}
function driveCountSplitControls(tk,ed){return gdCfg().assetCountAuto===true?'<div class="drive-count-status">'+driveCountControls(tk,ed)+'</div>':'';}
var DRIVE_COUNT_BUSY=false;
function driveCountRefresh(){
  var tk=task(S.drawerTask); if(!tk||!API.on||DRIVE_COUNT_BUSY) return;
  DRIVE_COUNT_BUSY=true;
  apiFetch('POST','/api/tasks/'+encodeURIComponent(tk.id)+'/asset-count/refresh',{}).then(function(d){
    replaceInto(tk,hTask(d)); requestRefresh();
    var error=d.meta&&d.meta.assetCountAuto&&(d.meta.assetCountAuto.error||d.meta.assetCountAuto.note);
    toast(error||'Asset count diperbarui',error?'bad':undefined);
  }).catch(function(e){ toast(e.message,'bad'); }).finally(function(){ DRIVE_COUNT_BUSY=false; });
}
function driveCountSettings(){
  var ed=canI.manageWorkspace(), on=gdCfg().assetCountAuto===true;
  return sp('Asset count dari Google Drive',
    '<label class="pref"><span class="pl"><b>Hitung otomatis dari folder final asset</b><span>Jumlah image dan video termasuk subfolder. Approval final asset dan validasi team lead tetap diperlukan seperti biasa.</span></span>'
    +'<input type="checkbox" role="switch" aria-label="Hitung otomatis asset count"'+(on?' checked':'')+(!ed||!API.on?' disabled':'')+' onchange="driveCountToggle(this.checked)"></label>'
    +'<p class="hint">Setelah mengaktifkan, hubungkan ulang akun bersama Google Drive di Integrations untuk memberikan izin baca metadata. Akun tersebut harus memiliki akses folder final asset. Link folder dihitung saat disimpan; gunakan tombol di bawah untuk memperbarui isi folder yang berubah.</p>'
    +'<div id="driveCountResult" role="status">'+driveCountResultHtml()+'</div>',
    ed?'<button class="btn primary" type="button"'+(!on||!API.on||DRIVE_COUNT_BUSY?' disabled':'')+' onclick="driveCountRecount(this)">'+(DRIVE_COUNT_BUSY?'Menghitung…':'Hitung ulang semua task aktif')+'</button>':'',I.sync);
}
function driveCountToggle(on){
  var cfg=gdCfg(), old=cfg.assetCountAuto; cfg.assetCountAuto=on;
  Promise.resolve(persistWS()).then(function(saved){if(saved===false){cfg.assetCountAuto=old;renderScreen(false);return;} renderScreen(false);toast(on?'Hitung otomatis aktif. Hubungkan ulang Google Drive untuk izin baca metadata.':'Hitung otomatis dinonaktifkan');},function(e){cfg.assetCountAuto=old;renderScreen(false);toast(e.message,'bad');});
}
var DRIVE_COUNT_RESULT={key:null,value:null};
function driveCountResultKey(){return 'cos.drive-count.result.'+String(WS.id||'')+'.'+String(ME||'');}
function driveCountResultGet(){var key=driveCountResultKey();if(DRIVE_COUNT_RESULT.key!==key){var value=null;try{value=JSON.parse(sessionStorage.getItem(key)||'null');}catch(e){}DRIVE_COUNT_RESULT={key:key,value:value};}return DRIVE_COUNT_RESULT.value;}
function driveCountResultSave(result){var key=driveCountResultKey();DRIVE_COUNT_RESULT={key:key,value:result};try{sessionStorage.setItem(key,JSON.stringify(result));}catch(e){}}
function driveCountResultHtml(){
  var saved=driveCountResultGet(),r=saved&&saved.summary,h=DRIVE_COUNT_BUSY?'<p>Menghitung folder final pada task aktif…</p>':'';
  if(!saved)return h;
  h+='<p class="hint">Hasil terakhir · '+esc(saved.at||'')+'</p>';
  if(saved.error)return h+'<p>'+esc(saved.error)+'</p>';
  if(!r)return h;
  h+='<p>'+r.updated+' task diperbarui · '+r.skipped+' dilewati · '+(r.errors||[]).length+' gagal</p>';
  (r.results||[]).forEach(function(x){h+='<p class="hint">'+esc(x.id+(x.title?' · '+x.title:'')+': '+x.images+' image + '+x.videos+' video = '+x.total+' asset')+(x.total===0?' — folder berhasil dibaca, tidak ditemukan image/video.':'')+'</p>';});
  (r.errors||[]).forEach(function(x){h+='<p class="hint">'+esc(x.id+': '+x.error)+'</p>';});
  if((r.skippedTasks||[]).length)h+='<details><summary>Alasan task dilewati ('+r.skippedTasks.length+')</summary>'+r.skippedTasks.map(function(x){return '<p class="hint">'+esc(x.id+(x.title?' · '+x.title:'')+': '+x.reason)+'</p>';}).join('')+'</details>';
  if(saved.refreshError)h+='<p class="hint">Hitungan tersimpan. Penyegaran board gagal: '+esc(saved.refreshError)+'</p>';
  return h;
}
function driveCountRepaint(){if(S.screen==='settings'&&S.settingsTab==='automation')renderScreen(false);}
function driveCountRecount(btn){
  if(DRIVE_COUNT_BUSY)return;DRIVE_COUNT_BUSY=true;driveCountRepaint();
  apiFetch('POST','/api/cloud/gdrive/asset-count/recount',{}).then(function(r){
    var result={at:new Date().toLocaleString(),summary:r};driveCountResultSave(result);
    return reloadAll().catch(function(e){result.refreshError=e.message;driveCountResultSave(result);}).then(function(){toast('Penghitungan ulang selesai. Rincian tersimpan di Automation.');});
  }).catch(function(e){driveCountResultSave({at:new Date().toLocaleString(),error:e.message});toast(e.message,'bad');}).finally(function(){DRIVE_COUNT_BUSY=false;driveCountRepaint();});
}
(function(){var base=setAutomation;setAutomation=function(){return base.apply(this,arguments)+driveCountSettings();};})();
</script>
