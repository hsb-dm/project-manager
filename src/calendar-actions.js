<script>
function calDayActions(off,k,items){
  var count=items.filter(function(x){return x.type==='task';}).length;
  return '<div class="cal-day-actions" onclick="event.stopPropagation()"><button type="button" class="cal-view-tasks" aria-label="'+attr(tr('View all tasks')+' · '+k)+'" title="'+attr(tr('View all tasks'))+'" onclick="calCloseChoices();calAgenda('+jsq(k)+')">'+I.list+'<span>'+tr('All tasks')+' ('+count+')</span></button>'
    +(canI.createTask()?'<button type="button" class="cal-create-task" aria-label="'+attr(tr('Create task')+' · '+k)+'" title="'+attr(tr('Create task'))+'" onclick="calCloseChoices();newTaskModal({due:'+off+'})">'+I.plus+'<span>'+tr('Create task')+'</span></button>':'')+'</div>';
}
function calCloseChoices(){document.querySelectorAll('.cal-day.cal-choosing').forEach(function(el){el.classList.remove('cal-choosing');});if(document.activeElement&&document.activeElement.closest('.cal-day'))document.activeElement.blur();}
function calChooseDay(cell){
  if(window.innerWidth<=760)return;
  var open=!cell.classList.contains('cal-choosing');calCloseChoices();if(!open)return;cell.classList.add('cal-choosing');
}
function calChooseClick(e,cell){if(e.target===cell||e.target.closest('.dn'))calChooseDay(cell);}
function calChooseKey(e,cell){if(e.target!==cell)return;if(e.key==='Enter'||e.key===' '){e.preventDefault();calChooseDay(cell);}if(e.key==='Escape'){calCloseChoices();cell.blur();}}
document.addEventListener('click',function(e){if(!e.target.closest('.cal-day'))calCloseChoices();});
Object.assign(UI_ID,{'View all tasks':'Lihat semua task','All tasks':'Semua task','Create task':'Buat task'});
</script>
