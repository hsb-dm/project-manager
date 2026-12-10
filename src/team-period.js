<script>
/* A reporting window, shared while navigating Teams and member pages. No records are reset or deleted. */
function teamPeriod(){ return S.teamPeriod||(S.teamPeriod={mode:'month'}); }
function teamPeriodIso(d){ return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
function teamPeriodRange(clock){
  var p=teamPeriod(), d=clock||new Date(), y=d.getFullYear(), m=d.getMonth();
  if(p.mode==='all') return {from:null,to:null};
  if(p.mode==='custom') return {from:p.from||null,to:p.to||null};
  if(p.mode==='year') return {from:teamPeriodIso(new Date(y,0,1)),to:teamPeriodIso(new Date(y,11,31))};
  if(p.mode==='previous') m--;
  if(p.mode==='pick'&&/^\d{4}-\d{2}$/.test(p.month||'')){y=+p.month.slice(0,4);m=+p.month.slice(5)-1;}
  return {from:teamPeriodIso(new Date(y,m,1)),to:teamPeriodIso(new Date(y,m+1,0))};
}
function teamPeriodLabel(){var r=teamPeriodRange();return r.from||r.to?(r.from||'…')+' – '+(r.to||'…'):tr('All time');}
function teamPeriodDone(t){
  if(!isSuccessfulTask(t)) return false;
  var r=teamPeriodRange(); if(!r.from&&!r.to) return true;
  // Missing completion dates cannot be inferred from a deadline in a historical report.
  var d=t.completedAt?new Date(t.completedAt):null;
  if(!d||isNaN(d.getTime())) return false;
  var day=teamPeriodIso(d); return (!r.from||day>=r.from)&&(!r.to||day<=r.to);
}
function teamPeriodSet(key,value){
  var p=Object.assign({},teamPeriod());p[key]=value;
  if(key==='mode'&&value==='pick'&&!p.month) p.month=teamPeriodIso(new Date()).slice(0,7);
  if(key==='mode'&&value==='custom'&&!p.from&&!p.to){var r=teamPeriodRange();p.from=r.from;p.to=r.to;}
  if((key==='from'||key==='to')&&value&&!/^\d{4}-\d{2}-\d{2}$/.test(value)) return;
  if(p.from&&p.to&&p.from>p.to){toast(tr('Start date must be before end date'),'bad');renderScreen(false);return;}
  S.teamPeriod=p;if(typeof AN!=="undefined")AN=null;if(S.screen==='analytics'&&typeof AN_BG!=='undefined'){AN_BG.gen++;AN_SHOWN=null;}renderScreen(false);
}
function teamPeriodHtml(){
  var p=teamPeriod(), r=teamPeriodRange();
  return '<div class="team-period" style="display:flex;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:16px"><label class="pillsel"><span>'+tr('Reporting period')+'</span><select id="teamPeriodMode" aria-label="'+attr(tr('Reporting period'))+'" onchange="teamPeriodSet(\'mode\',this.value)">'
    +[['month','This month'],['previous','Last month'],['pick','Choose month'],['year','This year'],['custom','Custom range'],['all','All time']].map(function(o){return '<option value="'+o[0]+'"'+(p.mode===o[0]?' selected':'')+'>'+esc(tr(o[1]))+'</option>';}).join('')+'</select></label>'
    +(p.mode==='pick'?'<input type="month" aria-label="'+attr(tr('Month'))+'" value="'+attr(p.month||'')+'" onchange="teamPeriodSet(\'month\',this.value)">':'')
    +(p.mode==='custom'?'<label>'+tr('From')+' <input type="date" aria-label="'+attr(tr('Period start'))+'" value="'+attr(r.from||'')+'" onchange="teamPeriodSet(\'from\',this.value)"></label><label>'+tr('To')+' <input type="date" aria-label="'+attr(tr('Period end'))+'" value="'+attr(r.to||'')+'" onchange="teamPeriodSet(\'to\',this.value)"></label>':'')
    +'<span class="hint">'+esc(teamPeriodLabel())+' · '+tr('Completed tasks and their assets. Active workload is current; history is retained.')+'</span></div>';
}
Object.assign(UI_ID,{'Reporting period':'Periode laporan','This month':'Bulan ini','Last month':'Bulan lalu','Choose month':'Pilih bulan','This year':'Tahun ini','Custom range':'Rentang tanggal','All time':'Sepanjang waktu','Month':'Bulan','Period start':'Awal periode','Period end':'Akhir periode','Start date must be before end date':'Tanggal awal harus sebelum tanggal akhir','Completed tasks and their assets. Active workload is current; history is retained.':'Task selesai dan aset hasilnya. Workload aktif mengikuti kondisi saat ini; riwayat tetap tersimpan.'});
Object.assign(UI_ID,{'Revision decisions / all decisions':'Keputusan revisi / semua keputusan','Approved decisions / all decisions':'Keputusan disetujui / semua keputusan'});
// Re-evaluate relative windows when an open tab crosses into a new month/year.
if(typeof window!=='undefined') (function(){var month=teamPeriodIso(new Date()).slice(0,7);var timer=setInterval(function(){var next=teamPeriodIso(new Date()).slice(0,7);if(next!==month){month=next;if(typeof AN!=="undefined")AN=null;if(typeof AN_SHOWN!=="undefined")AN_SHOWN=null;if(S.screen==='teams'||S.screen==='team'||S.screen==='analytics')renderScreen(false);}},60000);if(timer&&typeof timer.unref==='function')timer.unref();})();
</script>
