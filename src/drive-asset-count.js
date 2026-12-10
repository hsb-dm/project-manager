<script>
function driveCountActive(tk){ return !!(gdCfg().assetCountAuto&&tk&&tk.meta&&tk.meta.assetCountAuto&&tk.meta.assetCountAuto.at); }
function driveCountBadge(tk){
  var a=tk&&tk.meta&&tk.meta.assetCountAuto;
  if(!a||!a.at) return '';
  return '<small class="badge" style="margin-left:4px" title="'+attr((a.images||0)+' image · '+(a.videos||0)+' video · '+a.at+(a.error?' · '+a.error:''))+'">Auto</small>';
}
function driveCountControls(tk,ed){
  var a=tk.meta&&tk.meta.assetCountAuto, on=gdCfg().assetCountAuto===true;
  return driveCountBadge(tk)+(a&&a.error?'<span class="hint" role="status">'+esc(a.error)+'</span>':'')
    +(ed&&on&&!tk._draft?'<button class="btn xs ghost" type="button" onclick="driveCountRefresh()">Hitung ulang</button>':'');
}
var DRIVE_COUNT_BUSY=false;
function driveCountRefresh(){
  var tk=task(S.drawerTask); if(!tk||!API.on||DRIVE_COUNT_BUSY) return;
  DRIVE_COUNT_BUSY=true;
  apiFetch('POST','/api/tasks/'+encodeURIComponent(tk.id)+'/asset-count/refresh',{}).then(function(d){
    replaceInto(tk,hTask(d)); requestRefresh();
    var error=d.meta&&d.meta.assetCountAuto&&d.meta.assetCountAuto.error;
    toast(error||'Asset count diperbarui',error?'bad':undefined);
  }).catch(function(e){ toast(e.message,'bad'); }).finally(function(){ DRIVE_COUNT_BUSY=false; });
}
function driveCountSettings(){
  var ed=canI.manageWorkspace(), on=gdCfg().assetCountAuto===true;
  return sp('Asset count dari Google Drive',
    '<label class="pref"><span class="pl"><b>Hitung otomatis dari folder final asset</b><span>Jumlah image dan video termasuk subfolder. Approval final asset dan validasi team lead tetap diperlukan seperti biasa.</span></span>'
    +'<input type="checkbox" role="switch" aria-label="Hitung otomatis asset count"'+(on?' checked':'')+(!ed||!API.on?' disabled':'')+' onchange="driveCountToggle(this.checked)"></label>'
    +'<p class="hint">Setelah mengaktifkan, hubungkan ulang akun bersama Google Drive di Integrations untuk memberikan izin baca metadata. Akun tersebut harus memiliki akses folder final asset. Link folder dihitung saat disimpan; gunakan tombol di bawah untuk memperbarui isi folder yang berubah.</p>'
    +'<div id="driveCountResult" role="status"></div>',
    ed?'<button class="btn primary" type="button"'+(!on||!API.on||DRIVE_COUNT_BUSY?' disabled':'')+' onclick="driveCountRecount(this)">'+(DRIVE_COUNT_BUSY?'Menghitung…':'Hitung ulang semua task aktif')+'</button>':'',I.sync);
}
function driveCountToggle(on){
  var cfg=gdCfg(), old=cfg.assetCountAuto; cfg.assetCountAuto=on;
  Promise.resolve(persistWS()).then(function(saved){if(saved===false){cfg.assetCountAuto=old;renderScreen(false);return;} renderScreen(false);toast(on?'Hitung otomatis aktif. Hubungkan ulang Google Drive untuk izin baca metadata.':'Hitung otomatis dinonaktifkan');},function(e){cfg.assetCountAuto=old;renderScreen(false);toast(e.message,'bad');});
}
function driveCountRecount(btn){
  if(DRIVE_COUNT_BUSY) return; DRIVE_COUNT_BUSY=true; btn.disabled=true; btn.textContent='Menghitung…';
  apiFetch('POST','/api/cloud/gdrive/asset-count/recount',{}).then(function(r){
    var el=document.getElementById('driveCountResult');
    if(el) el.innerHTML='<p>'+r.updated+' task diperbarui · '+r.skipped+' dilewati · '+r.errors.length+' gagal</p>'+r.errors.map(function(e){return '<p class="hint">'+esc(e.id+': '+e.error)+'</p>';}).join('');
    toast('Penghitungan ulang selesai');
  }).catch(function(e){toast(e.message,'bad');}).finally(function(){DRIVE_COUNT_BUSY=false;btn.disabled=false;btn.textContent='Hitung ulang semua task aktif';});
}
(function(){var base=setAutomation;setAutomation=function(){return base.apply(this,arguments)+driveCountSettings();};})();
</script>
