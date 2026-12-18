<script>
var ASSET_DISTRIBUTION_DRAFT=null;
function assetDistributionPool(tk){
  var ids=assigneesOf(tk).slice(),teams=tk.team?[tk.team]:[];
  if(!teams.length)ids.forEach(function(id){teamsOf(id).forEach(function(t){if(teams.indexOf(t)<0)teams.push(t);});});
  teams.forEach(function(t){teamMembers(t).forEach(function(id){if(ids.indexOf(id)<0)ids.push(id);});});
  Object.keys(tk.meta&&tk.meta.assetSplit||{}).forEach(function(id){if(ids.indexOf(id)<0)ids.push(id);});
  return ids.filter(function(id){return PEOPLE[id]&&!PEOPLE[id].stakeholder&&PEOPLE[id].active!==false;});
}
function assetDistributionIds(tk){return Array.from(new Set(assigneesOf(tk).concat(Object.keys(tk.meta&&tk.meta.assetSplit||{})))).filter(function(id){return !!PEOPLE[id];});}
function assetDistributionHtml(tk,ed){
  var s=AssetDistribution.state(tk),ids=assetDistributionIds(tk),available=assetDistributionPool(tk).filter(function(id){return ids.indexOf(id)<0;}),val=assetSplitCanValidate(tk)?assetSplitOkState(tk):null;
  return '<div class="av-count av-distribution"><div class="av-distribution-head"><b>'+tr('Assets produced')+'</b>'+driveCountBadge(tk)+'<span class="spacer"></span><b>Total team '+s.total+'</b></div>'
    +'<div class="av-distribution-summary"><span>Terdistribusi <b>'+s.distributed+'</b></span><span>Belum dibagikan (team) <b>'+s.unassigned+'</b></span></div>'
    +(s.conflict?'<p class="av-distribution-warning" role="alert">Total output berubah. Distribusi '+s.assigned+' melebihi total '+s.total+'. Sesuaikan pembagian; sementara seluruh asset tetap pada team dan belum dikreditkan ke per orang.</p>':'')
    +'<div class="av-split-rows">'+ids.map(function(id){return '<div class="av-split-row">'+av(id)+'<span class="av-split-name">'+esc(person(id).name)+'</span>'+(ed?countInputHtml(s.entered[id]||0,'Distribusi untuk '+person(id).name,'split:'+id,'split'):'<b>'+(s.entered[id]||0)+'</b>')+'</div>';}).join('')+'</div>'
    +(ed&&available.length?'<div class="av-distribution-add"><span>Tambahkan anggota team</span><button type="button" class="btn sm av-distribution-picker" data-menu aria-haspopup="listbox" aria-label="Tambahkan penerima asset" onclick="assetDistributionPicker(this)">'+I.plus+'Pilih anggota'+I.chevd+'</button></div>':'')
    +'<p class="hint av-split-guess">Total mengikuti sumber final asset. Sisa tetap menjadi asset team sampai dibagikan. Pembagian tidak mengubah approval final asset.</p>'
    +'<div class="av-distribution-tools">'+(ed?'<button type="button" class="btn xs" onclick="assetDistributionSuggest()">Rekomendasi distribusi</button>':'')+(val?assetSplitBadge(val):'')+(val&&val.state!=='ok'&&!s.conflict?'<button type="button" class="btn xs primary" onclick="assetSplitApprove()">'+tr(val.state==='stale'?'Approve again':'Approve counts')+'</button>':'')+'</div>'
    +driveCountSplitControls(tk,ed)+'</div>';
}
function assetDistributionCommit(id,value){
  var tk=task(S.drawerTask);if(!tk||!canI.editTask(tk)||!AssetDistribution.isAuto(tk))return;
  var split=Object.assign({},tk.meta.assetSplit||{});split[id]=Math.max(0,Math.round(+value||0));
  if(Object.values(split).reduce(function(a,n){return a+(+n||0);},0)>assetCount(tk)){renderDrawer();return toast('Jumlah distribusi tidak boleh melebihi total asset otomatis.','bad');}
  return editTaskWith(tk,function(t){t.meta.assetSplit=split;log(t,'edited',{what:'asset distribution'});});
}
function assetDistributionPicker(anchor){var tk=task(S.drawerTask);if(!tk||!canI.editTask(tk))return;var current=assetDistributionIds(tk),tid=tk.id;entityPicker({kind:'person',anchor:anchor,title:'Tambahkan penerima asset',placeholder:tr('Search people...'),context:{includeMe:true},search:function(q){var t=task(tid);if(!t)return [];var current=assetDistributionIds(t);return assetDistributionPool(t).filter(function(id){return current.indexOf(id)<0&&(!q||person(id).name.toLowerCase().includes(q.toLowerCase()));});},onSelect:function(id){if(S.drawerTask===tid)assetDistributionAdd(id);}});}
function assetDistributionAdd(id){var tk=task(S.drawerTask);if(!id||!tk||!canI.editTask(tk)||assetDistributionPool(tk).indexOf(id)<0)return;return editTaskWith(tk,function(t){t.meta.assetSplit=Object.assign({},t.meta.assetSplit||{});t.meta.assetSplit[id]=t.meta.assetSplit[id]||0;});}
function assetDistributionSuggest(){
  var tk=task(S.drawerTask);if(!tk||!canI.editTask(tk))return;
  var ids=Array.from(new Set(assigneesOf(tk).concat(Object.keys(tk.meta.assetSplit||{})))).filter(function(id){return assetDistributionPool(tk).indexOf(id)>=0;});if(!ids.length)ids=assetDistributionPool(tk);
  var suggestion=AssetDistribution.suggest(tk,ids);
  ASSET_DISTRIBUTION_DRAFT={taskId:tk.id,total:assetCount(tk),base:JSON.stringify(tk.meta.assetSplit||{}),split:suggestion.split,reason:suggestion.reason,basis:suggestion.basis,busy:false};assetDistributionModal();
}
function assetDistributionModal(){
  var d=ASSET_DISTRIBUTION_DRAFT,tk=d&&task(d.taskId);if(!tk)return;
  var ids=Array.from(new Set(assetDistributionIds(tk).concat(Object.keys(d.split)))),sum=Object.values(d.split).reduce(function(a,n){return a+(+n||0);},0),ai=API.on&&has('use_ai_hub')&&typeof aiChatReady==='function'&&aiChatReady('intelligence');
  openModal('Rekomendasi distribusi','<p class="hint">'+esc(d.reason)+'</p><div class="av-split-rows">'+ids.map(function(id){return '<label class="av-split-row">'+av(id)+'<span class="av-split-name">'+esc(person(id).name)+'</span><input type="number" min="0" max="'+d.total+'" aria-label="Saran untuk '+attr(person(id).name)+'" value="'+(+d.split[id]||0)+'" onchange="assetDistributionDraftSet('+jsq(id)+',this.value)"></label>';}).join('')+'</div><p>Distribusi <b>'+sum+'</b> dari '+d.total+' asset · Sisa team <b>'+Math.max(0,d.total-sum)+'</b></p><p class="hint">Saran belum disimpan. Tinjau lalu terapkan; validasi team lead dilakukan terpisah.</p>',
    (ai?'<button type="button" class="btn"'+(d.busy?' disabled':'')+' onclick="assetDistributionAI()">'+(d.busy?'Meminta saran…':'Saran AI Intelligence')+'</button>':'')+'<span class="spacer"></span><button class="btn" onclick="closeModal()">Batal</button><button class="btn primary"'+(sum>d.total||d.busy?' disabled':'')+' onclick="assetDistributionApply()">Terapkan distribusi</button>');
}
function assetDistributionDraftSet(id,n){var d=ASSET_DISTRIBUTION_DRAFT;if(!d)return;d.split[id]=Math.max(0,Math.round(+n||0));assetDistributionModal();}
function assetDistributionAI(){
  var d=ASSET_DISTRIBUTION_DRAFT;if(!d||d.busy)return;d.busy=true;assetDistributionModal();
  apiFetch('POST','/api/tasks/'+encodeURIComponent(d.taskId)+'/asset-distribution/suggest',{}).then(function(r){if(d!==ASSET_DISTRIBUTION_DRAFT)return;d.split=r.split;d.reason=r.reason;d.basis=r.basis;}).catch(function(e){if(d===ASSET_DISTRIBUTION_DRAFT)d.reason='AI belum tersedia: '+e.message+'. Saran dasar tetap bisa ditinjau.';}).finally(function(){d.busy=false;if(d===ASSET_DISTRIBUTION_DRAFT&&document.querySelector('#modalWrap.open'))assetDistributionModal();});
}
function assetDistributionApply(){
  var d=ASSET_DISTRIBUTION_DRAFT,tk=d&&task(d.taskId);if(!tk||!canI.editTask(tk))return;
  if(assetCount(tk)!==d.total||JSON.stringify(tk.meta.assetSplit||{})!==d.base){closeModal();return toast('Total atau pembagian sudah berubah. Buka rekomendasi lagi.','bad');}
  if(Object.values(d.split).reduce(function(a,n){return a+(+n||0);},0)>assetCount(tk))return toast('Distribusi melebihi total.','bad');
  closeModal();ASSET_DISTRIBUTION_DRAFT=null;
  editTaskWith(tk,function(t){t.meta.assetSplit=Object.assign({},d.split);log(t,'edited',{what:'asset distribution'});}).then(function(saved){if(saved!==false)toast('Distribusi disimpan. Approval team lead tetap terpisah.');});
}
</script>
