<script>
function namingTaskAIButton(s,id){if(!s.data.canSuggestAI)return '';return '<button type="button" class="iconbtn flat xs task-naming-ai" aria-label="Rekomendasi AI File Naming" title="'+(s.aiReview?'Tinjau rekomendasi AI':'Rekomendasi AI File Naming')+'"'+(s.aiBusy?' disabled aria-busy="true"':'')+' onclick="namingTaskSuggestAI('+jsq(id)+')">'+(s.aiBusy?'<span class="spinner"></span>':I.sparkle)+'</button>';}
function namingTaskSuggestAI(id,rerun){
  var s=FILE_TASKS[id];if(!s||s.aiBusy||!s.data.canSuggestAI)return;if(s.aiReview&&!rerun)return namingTaskReviewAI(id);
  var key=sopKey();s.aiBusy=true;s.aiError='';renderDrawer();
  apiFetch('POST','/api/tasks/'+id+'/naming/suggest',{}).then(function(data){
    if(key!==sopKey()||FILE_TASKS[id]!==s)return;s.aiReview=data;s.aiSnapshot=JSON.stringify(s.rows);
    if(S.drawerTask===id&&!document.querySelector('#modalWrap.open'))namingTaskReviewAI(id);else toast('Rekomendasi AI siap ditinjau pada File Naming.');
  }).catch(function(e){if(key!==sopKey()||FILE_TASKS[id]!==s)return;s.aiError=e.message;toast(e.message,'bad');}).finally(function(){if(key===sopKey()&&FILE_TASKS[id]===s){s.aiBusy=false;if(S.drawerTask===id)renderDrawer();}});
}
function namingTaskReviewAI(id){
  var s=FILE_TASKS[id],proposal=s?.aiReview;if(!proposal)return;
  openModal('Rekomendasi AI · File Naming','<div id="naming-ai-review"><p>'+esc(proposal.summary)+'</p>'+(proposal.assumptions.length?'<div class="naming-ai-assumptions"><b>Perlu dikonfirmasi</b><ul>'+proposal.assumptions.map(function(a){return '<li>'+esc(a)+'</li>';}).join('')+'</ul></div>':'')+'<p class="hint">Pilih output yang akan ditambahkan. Untuk mengganti nama lama, pilih barisnya secara eksplisit. Perubahan tetap berupa draf hingga Save to task.</p>'+proposal.recommendations.map(function(r,i){var t=s.data.templates.find(function(t){return t.ref===r.templateRef;});return '<article class="naming-ai-proposal"><label class="naming-ai-choice"><input type="checkbox" data-ai-choice="'+i+'" checked><b>'+esc(t?.name||r.templateName||'Kategori')+'</b>'+(r.customSize?'<span class="badge">Ukuran dari brief</span>':'')+'</label><output>'+esc(r.preview)+'</output><p class="hint">'+esc(r.reason)+'</p>'+sopSelect('ai-replace-'+i,'',[['','Tambahkan sebagai output baru']].concat(s.rows.filter(function(row){return !row.unavailable;}).map(function(row,j){return [row.id,'Ganti nama '+(j+1)];})),'aria-label="Tujuan rekomendasi AI '+(i+1)+'"')+'</article>';}).join('')+'<p id="naming-ai-error" class="sop-error" role="alert"></p></div>','<button class="btn" onclick="closeModal()">Tutup</button><button class="btn" onclick="closeModal();namingTaskSuggestAI('+jsq(id)+',true)">Rekomendasi ulang</button><span class="spacer"></span><button class="btn primary" id="naming-ai-apply" onclick="namingTaskApplyAI('+jsq(id)+')">Terapkan pilihan</button>',true);
}
function namingTaskApplyAI(id){
  var s=FILE_TASKS[id],p=s?.aiReview;if(!p)return;var selected=Array.from(document.querySelectorAll('#naming-ai-review [data-ai-choice]:checked')),error=document.getElementById('naming-ai-error');
  if(!selected.length){error.textContent='Pilih minimal satu output.';return;}
  var chosen=selected.map(function(el){var i=+el.dataset.aiChoice;return {row:p.recommendations[i],replace:document.querySelector('[name=ai-replace-'+i+']').value};}),replacements=chosen.map(function(x){return x.replace;}).filter(Boolean);
  if(new Set(replacements).size!==replacements.length){error.textContent='Satu nama lama hanya bisa diganti satu kali.';return;}
  var button=document.getElementById('naming-ai-apply'),key=sopKey();button.disabled=true;
  apiFetch('GET','/api/tasks/'+id+'/naming').then(function(current){
    if(key!==sopKey()||FILE_TASKS[id]!==s)throw Error('Akun atau task berubah. Buka rekomendasi kembali.');
    if(current.signature!==p.signature)throw Error('Brief berubah. Minta rekomendasi AI baru sebelum menerapkan.');
    if(JSON.stringify(s.rows)!==s.aiSnapshot)throw Error('Pilihan naming berubah sejak rekomendasi dibuat. Minta rekomendasi ulang.');
    if(current.revision!==s.data.revision)throw Error('Nama tersimpan berubah. Muat ulang File Naming terlebih dahulu.');
    var next=FileNaming.clone(s.rows);for(const choice of chosen){
      if(!current.templates.some(function(t){return t.ref===choice.row.templateRef;}))throw Error('Kategori atau akses berubah. Minta rekomendasi baru.');
      var row={...FileNaming.clone(choice.row),id:choice.replace||uid('name'),frozen:false};delete row.preview;delete row.customSize;
      if(choice.replace){var i=next.findIndex(function(r){return r.id===choice.replace;});if(i<0)throw Error('Nama pengganti tidak tersedia.');next[i]=row;}else next.push(row);
    }
    if(next.length>100)throw Error('Maksimal 100 nama per task.');
    s.rows=next;s.dirty=true;s.expanded=true;s.aiReview=null;s.data=current;closeModal();renderDrawer();toast('Saran AI diterapkan ke draf. Simpan ke task setelah ditinjau.');
  }).catch(function(e){if(error&&error.isConnected)error.textContent=e.message;else toast(e.message,'bad');}).finally(function(){if(button.isConnected)button.disabled=false;});
}
</script>
