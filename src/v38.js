<script>
/* ============================================================
   v38 — live-deployment fixes (see IMPLEMENTATION-NOTES-v38.md)
   Wrappers keep the original functions (var base=fn; fn=function(){…}) as described in
   docs/HANDOVER.md §5.2. No function declared here shares a name with another file.
   ============================================================ */
Object.assign(UI_ID,{
  "Zoom":"Zoom","Fit":"Pas","Up to 10 attachments per comment":"Maksimal 10 lampiran per komentar","Could not read":"Tidak bisa membaca",
  "This file is an approved version. It cannot be removed.":"File ini adalah versi yang sudah disetujui dan tidak bisa dihapus.",
  "Remove file and version?":"Hapus file dan versinya?","is also Version":"juga merupakan Versi","The version and its annotations will be removed too.":"Versi dan anotasinya ikut dihapus.",
  "Allow self-registration":"Izinkan pendaftaran mandiri","Shows a Register tab on the sign-in page and the page":"Menampilkan tab Daftar di halaman masuk dan halaman",
  "New accounts get the default role below.":"Akun baru mendapat peran bawaan di bawah.",
  "Registration is on without a join code: anyone who knows the address can create an account. Continue?":"Pendaftaran aktif tanpa kode bergabung: siapa pun yang tahu alamatnya bisa membuat akun. Lanjutkan?",
  "The server could not be reached (":"Server tidak dapat dihubungi (","). It may be restarting — try again in a minute.":"). Server mungkin sedang restart — coba lagi sebentar lagi.",
  "The request took too long (":"Permintaan terlalu lama (","). Try again; for AI, pick a faster model or a smaller size.":"). Coba lagi; untuk AI, pilih model yang lebih cepat atau ukuran lebih kecil.",
  "That upload is too large.":"Unggahan terlalu besar.","Unexpected server response (HTTP ":"Respons server tidak terduga (HTTP ",
  "Show password":"Tampilkan password","Hide password":"Sembunyikan password","That item is not available to you":"Item itu tidak tersedia untukmu",
  "Project not found — it may have been deleted or you no longer have access.":"Project tidak ditemukan — mungkin sudah dihapus atau kamu tidak punya akses lagi.",
  "Write":"Tulis","Preview":"Pratinjau","Done":"Selesai","Edit":"Edit","Bold":"Tebal","Italic":"Miring","Strikethrough":"Coret","Heading":"Judul","Bullet list":"Daftar poin","Numbered list":"Daftar bernomor","Quote":"Kutipan","Link":"Tautan","Code":"Kode",
  "Confirm":"Konfirmasi","This removes the task, its versions, files and comments. Workspace activity is kept.":"Task, versi, file, dan komentarnya akan dihapus. Aktivitas workspace tetap disimpan.","It is currently blocking":"Saat ini task ini memblokir","task":"task","tasks":"task","Their dependency links will be removed.":"Tautan dependensinya akan dihapus.","Add link":"Tambah tautan","Link text":"Teks tautan","Link URL":"URL tautan","Enter a valid https:// link":"Masukkan tautan https:// yang valid","Enter a valid web link":"Masukkan tautan web yang valid","Google Drive":"Google Drive","Google Drive Folder":"Folder Google Drive",
  "Formatting uses Markdown: **bold**, *italic*, # heading, - list. Pasted text keeps its styling.":"Format memakai Markdown: **tebal**, *miring*, # judul, - daftar. Teks yang ditempel tetap mempertahankan gayanya.",
  "Nothing to preview yet.":"Belum ada yang bisa dipratinjau.","No description.":"Tidak ada deskripsi.","Description":"Deskripsi","Link URL (https://…)":"URL tautan (https://…)",
  "Appearance is personal: only your account changes.":"Tampilan bersifat pribadi: hanya akunmu yang berubah.",
  "Verified":"Terverifikasi","Key saved — not tested":"Kunci tersimpan — belum dites","Test failed":"Tes gagal","Not set":"Belum diatur","Last check":"Pengecekan terakhir",
  "Save & test connection":"Simpan & tes koneksi","Testing connection…":"Mengetes koneksi…","Connection works":"Koneksi berhasil","Connection failed":"Koneksi gagal",
  "Image provider":"Provider gambar","Choose the provider that matches your API key.":"Pilih provider yang sesuai dengan API key-mu.",
  "Google Drive connection":"Koneksi Google Drive","Test Google Drive":"Tes Google Drive","Drive works":"Drive berfungsi","Drive check failed":"Pengecekan Drive gagal",
  "Checks sign-in and access to the team folder from this browser.":"Mengecek login dan akses ke folder tim dari browser ini.","Not verified":"Belum diverifikasi",
  "Remove demo data":"Hapus data demo","Demo accounts and sample content":"Akun demo dan konten contoh",
  "This workspace still contains accounts and content from the demo seed.":"Workspace ini masih berisi akun dan konten dari data demo.",
  "No demo accounts or demo content found.":"Tidak ada akun atau konten demo.","Demo accounts":"Akun demo","Sample tasks":"Task contoh","Sample projects":"Project contoh",
  "Demo accounts leave the workspace and cannot sign in. Their open tasks move to you. Sample content is deleted unless real work was added to it. Make a backup first.":"Akun demo keluar dari workspace dan tidak bisa login. Task mereka yang belum selesai dipindahkan ke kamu. Konten contoh dihapus kecuali sudah berisi pekerjaan nyata. Buat cadangan dulu.",
  "Remove accounts and sample content":"Hapus akun dan konten contoh","Accounts only":"Akun saja","Demo data removed":"Data demo dihapus",
  "Adding":"Menambahkan","versions":"versi","Uploading":"Mengunggah","files":"file","Choose files":"Pilih file",
  "Task created":"Task dibuat","Open":"Buka","Couldn't create the task. Your draft is kept.":"Task gagal dibuat. Draft tetap disimpan."
});

/* ---------- shared: links in plain text (chat rules) ---------- */
/* Turns URLs into safe links. Task/project links of this workspace become in-app chips. */
function richLinkText(text,o){ o=o||{}; text=String(text||""); var urls=typeof messageUrls==="function"?messageUrls(text,{all:true}):[], pos=0, out="";
  urls.forEach(function(x){ out+=esc(text.slice(pos,x.start)); var ie=internalEntityFromUrl(x.url), tk=ie&&ie.type==="TASK"?task(ie.id):null, pj=ie&&ie.type==="PROJECT"?project(ie.id):null;
    if(tk||pj) out+='<a href="'+attr(x.url)+'" class="msg-entity-link" onclick="event.stopPropagation();event.preventDefault();'+(tk?"openTask(\\'"+attr(tk.id)+"\\')":"go(\\'projects\\',\\'"+attr(pj.id)+"\\')")+'">'+(tk?I.tasks:I.projects)+'<span>'+esc(tk?tk.id+" · "+tk.title:pj.name)+'</span></a>';
    else if(/^https?:/i.test(x.url)) out+='<a href="'+attr(x.url)+'" target="_blank" rel="noopener nofollow" class="rich-link" onclick="event.stopPropagation();event.preventDefault();openExternal(this.href)">'+esc(x.raw)+'</a>';
    else out+=esc(x.raw);
    pos=x.end; });
  out+=esc(text.slice(pos));
  if(o.mentions) out=out.replace(/(^|[\s(>])@(\w+)/g,'$1<b style="color:var(--color-primary)">@$2</b>');
  return out.replace(/\n/g,"<br>"); }
function commentAttachmentsHtml(c){ var list=(c.attachments||[]).filter(Boolean); if(!list.length) return "";
  var imgs=list.filter(function(a){ return a.preview; }), rest=list.filter(function(a){ return !a.preview; });
  return (imgs.length?'<div class="cmt-images">'+imgs.map(function(a){ return '<button type="button" class="cmt-img" title="'+attr(a.name||"")+'" onclick="previewModal({name:'+jsq(a.name||"")+',title:'+jsq(a.name||tr("Preview"))+',img:'+jsq(a.preview)+'})"><img src="'+attr(a.preview)+'" alt="'+attr(a.name||"")+'" loading="lazy"></button>'; }).join("")+'</div>':"")
    +rest.map(function(a){ var nm=typeof a==="string"?a:(a.name||a.url||""); return a.url?'<a class="att" href="'+attr(a.url)+'" onclick="event.preventDefault();openExternal('+jsq(a.url)+')">'+I.link+esc(nm)+'</a>':'<span class="att att-missing" title="'+attr(tr("Attached before v38 without the file itself"))+'">'+I.link+esc(nm)+'</span>'; }).join(""); }

/* ---------- #4/#5 default reviewer: the lead of the assignee's team, never demo ids ---------- */
function defaultReviewerFor(assignee,teamId){ var t=teamId?team(teamId):null; if(t&&t.lead&&t.lead!==assignee&&PEOPLE[t.lead]) return t.lead; return null; }

/* ---------- #1/#18 router (v38.1: clean URLs) ----------
   Served by the ZenCrevia server: /<screen>[/<sub>][?task=<id>], e.g. /tasks/kanban?task=T-101,
   /projects/p1, /register. The server answers every such path with the app shell (server.js).
   Opened as a file (standalone demo) there is no server to do that, so the same routes live in
   the hash: #/tasks/kanban?task=T-101. Old links (#/…, #task=…, #conv=…) keep working. */
var ROUTER={applying:false,ready:false,mode:/^https?:$/.test(location.protocol)?"path":"hash",screens:["home","tasks","calendar","projects","teams","team","assets","knowledge","aihub","aigallery","messages","analytics","notifications","settings"]};
function routeSub(){ switch(S.screen){ case "projects": return S.projectId; case "teams": return S.teamId; case "team": return S.memberId; case "settings": return S.settingsTab; case "tasks": return S.taskView; case "calendar": return S.calMode; case "knowledge": return S.kbPage; case "messages": return S.messageConversationId; default: return null; } }
/* Links read like what they point at: /projects/p1-ramadan-campaign, ?task=T-101-banner-ramadan. The id
   leads, so a link made before a rename still opens the task, and so does a link with the id alone. */
function routeSlug(s){ s=String(s||""); try{ s=s.normalize("NFD"); }catch(e){} return s.replace(/[̀-ͯ]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,60).replace(/-+$/,""); }
function routeKey(kind,id){ var it=kind==="task"?task(id):project(id), s=it?routeSlug(kind==="task"?it.title:it.name):""; return s?id+"-"+s:id; }
/* the id a link names: itself when it is one, else the longest id it starts with (followed by "-") */
function routeIdFrom(kind,key){ if(!key) return key; key=String(key); var list=(kind==="task"?TASKS:PROJECTS)||[], best=null; for(var i=0;i<list.length;i++){ var id=list[i]&&list[i].id; if(!id) continue; if(id===key) return key; if(key.indexOf(id+"-")===0&&(!best||id.length>best.length)) best=id; } return best||key; }
function routeBuild(screen,sub,taskId){ if(screen==="projects"&&sub){ var pid=routeIdFrom("project",sub); if(project(pid)) sub=routeKey("project",pid); } if(taskId){ var tid=routeIdFrom("task",taskId); if(task(tid)) taskId=routeKey("task",tid); } var p=(screen&&screen!=="home"?"/"+screen+(sub?"/"+encodeURIComponent(sub):""):"/")+(taskId?"?task="+encodeURIComponent(taskId):""); return ROUTER.mode==="path"?p:"#"+(p==="/"?"/home":p); }
function routeCurrent(){ var t=S.drawerTask&&S.drawerTask!=="T-new"?S.drawerTask:null; return routeBuild(S.screen||"home",routeSub(),t); }
function routeHere(){ return ROUTER.mode==="path"?location.pathname+location.search:location.hash; }
/* accepts "/tasks/kanban?task=T-1", "#/tasks/kanban?task=T-1" or a full URL */
function routeParse(h){ if(h==null) h=routeHere(); h=String(h); if(/^https?:/i.test(h)){ try{ var u=new URL(h); h=/^#\//.test(u.hash)?u.hash:u.pathname+u.search; }catch(e){ return null; } }
  h=h.replace(/^#/,""); var m=h.match(/^\/([a-z]*)(?:\/([^?#]*))?(?:\?([^#]*))?$/i); if(!m) return null; var q={}; (m[3]||"").split("&").forEach(function(kv){ if(!kv) return; var p=kv.split("="); try{ q[decodeURIComponent(p[0])]=decodeURIComponent(p[1]||""); }catch(e){} });
  var sub=null; try{ sub=m[2]?decodeURIComponent(m[2].replace(/\/+$/,"")):null; }catch(e){}
  return {screen:(m[1]||"home").toLowerCase(),sub:sub||null,task:q.task||null,query:q}; }
function routeWrite(url,push){ var full=ROUTER.mode==="path"?url+location.hash.replace(/^#\/.*$/,""):location.pathname+location.search+url; try{ history[push?"pushState":"replaceState"](null,"",full); }catch(e){} }
function routeSync(){ if(ROUTER.applying||!ROUTER.ready||document.body.classList.contains("auth")) return; var h=routeCurrent(); if(h===routeHere()) return; var cur=routeParse(routeHere()), nx=routeParse(h);
  /* the same task or project under a new name is the same page: the address is replaced, not stacked */
  var same=function(a,b,kind){ return routeIdFrom(kind,a)===routeIdFrom(kind,b); };
  var push=!cur||cur.screen!==nx.screen||(nx.screen==="projects"?!same(cur.sub,nx.sub,"project"):cur.sub!==nx.sub)||(!!nx.task&&!same(cur.task,nx.task,"task"));
  routeWrite(h,push); }
function routeApply(r){ if(!r) return false; if(r.task) r.task=routeIdFrom("task",r.task); if(r.screen==="projects"&&r.sub) r.sub=routeIdFrom("project",r.sub);if(ROUTER.screens.indexOf(r.screen)<0) r={screen:"home",sub:null,task:r.task};
  ROUTER.applying=true;
  try{
    if(r.screen==="settings"&&r.sub) S.settingsTab=r.sub;
    if(r.screen==="projects"&&r.sub&&!project(r.sub)) toast(tr("Project not found — it may have been deleted or you no longer have access."),"bad");
    if(S.drawerTask&&(!r.task||r.task!==S.drawerTask)) closeDrawer();
    if(r.screen==="messages"&&r.sub){ S.messageConversationId=r.sub; go("messages",null,{direct:true}); if(typeof msgLoad==="function") msgLoad().then(function(){ if(conv(r.sub)&&convMember(conv(r.sub))) openConversation(r.sub,(r.query||{}).msg||null); }); }
    else go(r.screen,r.screen==="projects"&&r.sub&&!project(r.sub)?null:r.sub,{direct:true});
    if(r.task&&r.task!==S.drawerTask){ if(task(r.task)) openTask(r.task); else toast(tr("That item is not available to you"),"bad"); }
  } finally { ROUTER.applying=false; }
  routeSync(); return true; }
/* where the visitor wanted to go, before sign-in or the bootstrap changed anything */
function routeWanted(){ var h=location.hash||"";
  if(/^#\/[a-z]/i.test(h)) return routeParse(h);                         /* v38 hash link, also in path mode */
  if(ROUTER.mode==="path"&&location.pathname!=="/"&&location.pathname!=="/index.html") return routeParse(location.pathname+location.search);
  var t=location.search.match(/[?&]task=([^&]+)/); if(t) return {screen:"tasks",sub:null,task:decodeURIComponent(t[1])};
  return null; }
(function(){
  var baseRender=renderScreen; renderScreen=function(withLoading){ var r=baseRender.apply(this,arguments); if(!withLoading) routeSync(); return r; };
  var baseOpen=openTask; openTask=function(id){ var r=baseOpen.apply(this,arguments); routeSync(); return r; };
  var baseClose=closeDrawer; closeDrawer=function(){ var r=baseClose.apply(this,arguments); routeSync(); return r; };
  /* a v38 hash link (#/tasks?task=…) pasted into an open tab: move it to the clean path */
  window.addEventListener("hashchange",function(){ if(!ROUTER.ready||document.body.classList.contains("auth")||!/^#\/[a-z]/i.test(location.hash)) return; var r=routeParse(location.hash); if(ROUTER.mode==="path"){ try{ history.replaceState(null,"",routeBuild(r.screen,r.sub,r.task)); }catch(e){} } routeApply(r); });
  window.addEventListener("popstate",function(){ if(document.body.classList.contains("auth")) return authRouteApply(); var r=routeParse(routeHere()); routeApply(r||{screen:"home"}); });
  var baseAfter=afterLogin; afterLogin=function(){ var wanted=routeWanted(), legacy=/^#(task|project|asset|knowledge|conv)=/.test(location.hash)?location.hash:null;
    window.ZC_READY=false;
    var routed=!!(wanted&&wanted.screen!=="register"&&wanted.screen!=="login"&&wanted.screen!=="reset");
    BOOT_SKIP_RENDER=routed;   /* this wrapper renders the real screen a moment later */
    return baseAfter.apply(this,arguments).then(function(v){ ROUTER.ready=true; window.ZC_READY=true; /* browser tests wait for this */
      if(wanted&&wanted.screen!=="register"&&wanted.screen!=="login"&&wanted.screen!=="reset"){ if(ROUTER.mode==="path"&&/^#\//.test(location.hash)) routeWrite(routeBuild(wanted.screen,wanted.sub,wanted.task),false); routeApply(wanted); }
      else if(legacy){ go(/^#project=/.test(legacy)?"projects":/^#conv=/.test(legacy)?"messages":"tasks",null,{direct:true}); if(location.hash!==legacy) try{ history.replaceState(null,"",location.pathname+location.search+legacy); }catch(e){} }
      else { if(ROUTER.mode==="path"&&/^\/(register|login)$/.test(location.pathname)) routeWrite("/",false); routeSync(); }
      if(routed){ var c=document.getElementById("content"); if(c&&!c.innerHTML.trim()) renderScreen(false); }
      return v; }); };
  var baseDemo=typeof demoLogin==="function"?demoLogin:null; if(baseDemo) demoLogin=function(){ var wanted=routeWanted(); var r=baseDemo.apply(this,arguments); ROUTER.ready=true; if(wanted&&wanted.screen!=="register") routeApply(wanted); else routeSync(); return r; };
})();
/* someone who opens a shared task link for the first time gets that task, not the welcome tour on
   top of it; the tour waits until they are on Home */
(function(){ if(typeof showOnboardingIfNeeded!=="function") return; var base=showOnboardingIfNeeded; showOnboardingIfNeeded=function(){ if(S.drawerTask||S.screen!=="home"){ ROUTER.tourWaiting=true; return; } return base.apply(this,arguments); };
  var baseGo=go; go=function(screen){ var r=baseGo.apply(this,arguments); if(ROUTER.tourWaiting&&screen==="home"&&!S.drawerTask){ ROUTER.tourWaiting=false; setTimeout(base,300); } return r; }; })();
/* the chat/link parser understands router links (both forms) as well as the old ones */
(function(){ var base=internalEntityFromUrl; internalEntityFromUrl=function(url){ var hit=base(url); if(hit) return hit; var u; try{ u=new URL(url,location.href); }catch(e){ return null; }
  var r=/^#\//.test(u.hash)?routeParse(u.hash):(u.origin===location.origin?routeParse(u.pathname+u.search):null); if(!r) return null;
  var type=r.task?"TASK":(r.screen==="projects"&&r.sub?"PROJECT":null); if(!type) return null; var id=r.task?routeIdFrom("task",r.task):routeIdFrom("project",r.sub);
  var exists=type==="TASK"?!!task(id):!!project(id); if(u.origin!==location.origin&&!exists) return null; return {type:type,id:id,url:u.href}; }; })();
/* copied links: /tasks?task=T-101 and /projects/p1; other link types keep their one-shot hash */
(function(){ var base=deepLinkBase; deepLinkBase=function(){ return ROUTER.mode==="path"?location.origin+"/":base.apply(this,arguments); };
  var baseLink=deepLink; deepLink=function(type,id,sub){ if(type==="task") return (ROUTER.mode==="path"?location.origin:deepLinkBase())+routeBuild("tasks",null,id); if(type==="project") return (ROUTER.mode==="path"?location.origin:deepLinkBase())+routeBuild("projects",id,null); return baseLink.apply(this,arguments); }; })();

/* ---------- #3 register page, show/hide password ---------- */
function authRouteApply(){ var r=routeParse(routeHere()); if(r&&r.screen==="register"&&SESSION.canRegister){ AUTH.tab="register"; showLogin(); } else if(r&&(r.screen==="login"||r.screen==="register")){ AUTH.tab="login"; showLogin(); } }
(function(){ var base=showLogin; showLogin=function(msg){ var r=routeWanted()||routeParse(routeHere()); if(r&&r.screen==="register"&&SESSION.canRegister&&AUTH.tab==="login"&&!showLogin._seen){ AUTH.tab="register"; } showLogin._seen=true;
    /* registration lists the server's teams, never the bundled demo teams */
    var keep=TEAMS; if(API.on) TEAMS=(SESSION.teams||[]).map(function(t,i){ return {id:t.id,name:t.name,sort:i,archived:false}; });
    try{ base.apply(this,arguments); } finally { TEAMS=keep; }
    /* the address bar follows the Log in / Register tabs; any other deep link is kept for after sign-in */
    if(API.on&&(AUTH.tab==="register"||AUTH.tab==="login")){ var here=routeParse(routeHere()), onAuth=!here||here.screen==="home"||here.screen==="register"||here.screen==="login";
      if(onAuth){ var want=AUTH.tab==="register"?routeBuild("register"):(ROUTER.mode==="path"?"/":""); if(routeHere()!==want&&!/[?&]reset=/.test(location.search)) routeWrite(want,false); } } }; })();
(function(){ var base=window.fetch; window.fetch=function(u){ var p=base.apply(this,arguments); if(typeof u==="string"&&u.indexOf("/api/auth/session")>=0) p.then(function(r){ return r.clone().json().then(function(s){ SESSION.teams=s.teams||[]; }).catch(function(){}); }).catch(function(){}); return p; }; })();
function pwToggleAttach(inp){ if(inp._pwt||!inp.parentNode) return; inp._pwt=true; var wrap=document.createElement("span"); wrap.className="pw-wrap"; inp.parentNode.insertBefore(wrap,inp); wrap.appendChild(inp);
  var b=document.createElement("button"); b.type="button"; b.className="pw-eye"; b.tabIndex=0; b.setAttribute("aria-label",tr("Show password")); b.title=tr("Show password"); b.innerHTML=I.eye;
  b.onclick=function(e){ e.preventDefault(); var show=inp.type==="password"; inp.type=show?"text":"password"; b.classList.toggle("on",show); b.innerHTML=show?I.eyeoff:I.eye; b.setAttribute("aria-label",tr(show?"Hide password":"Show password")); b.title=tr(show?"Hide password":"Show password"); inp.focus(); };
  wrap.appendChild(b); }
/* only what was just added is looked at (the first time, the whole page): the whole page was searched at every change */
var PW_EYE_SEEN_ALL=false;
new MutationObserver(function(recs){ var sel='input[type="password"]:not([data-no-eye])', add=function(i){ pwToggleAttach(i); };
  if(!PW_EYE_SEEN_ALL){ PW_EYE_SEEN_ALL=true; document.querySelectorAll(sel).forEach(add); return; }
  for(var i=0;i<recs.length;i++){ var a=recs[i].addedNodes; for(var j=0;j<a.length;j++){ var n=a[j]; if(n.nodeType!==1||!n.isConnected) continue; if(n.tagName==="INPUT"){ if(n.matches(sel)) add(n); } else if(n.firstElementChild) n.querySelectorAll(sel).forEach(add); } }
}).observe(document.documentElement,{childList:true,subtree:true});

/* ---------- #5 creating a task: the panel closes, failures keep the draft ---------- */
(function(){
  var baseCreate=createDraft; createDraft=function(){ var d=task("T-new"); window._v38Draft=d?clone(d):null; window._v38Creating=true; setTimeout(function(){ window._v38Creating=false; },15000); return baseCreate.apply(this,arguments); };
  var baseOpen=openTask; openTask=function(id){ if(window._v38Creating&&id!=="T-new"){ window._v38Creating=false; var t=task(id); if(t){ toastAction(tr("Task created")+" · "+t.id,tr("Open"),function(){ openTask(t.id); }); } return; } return baseOpen.apply(this,arguments); };
  var baseTask=createTask; createTask=function(tk){ return baseTask.apply(this,arguments).catch(function(e){ window._v38Creating=false; var d=window._v38Draft; if(d&&!task("T-new")){ d._draft=true; d.id="T-new"; TASKS.push(d); openTask("T-new"); toast(tr("Couldn't create the task. Your draft is kept.")+" "+e.message,"bad"); } throw e; }); };
})();
function toastAction(msg,label,fn){ var box=document.getElementById("toasts"); if(!box) return toast(msg); var el=document.createElement("div"); el.className="toast ok undo-toast"; el.innerHTML='<span>'+esc(msg)+'</span><button class="btn xs">'+esc(label)+'</button>'; el.querySelector("button").onclick=function(){ el.remove(); fn(); }; box.appendChild(el); setTimeout(function(){ el.style.transition="opacity .25s"; el.style.opacity="0"; setTimeout(function(){ el.remove(); },260); },6000); }

/* ---------- #6 task/project links in chat become the task/project, not a URL ---------- */
(function(){ var base=msgBuildFromDraft; msgBuildFromDraft=function(c){ var m=base.apply(this,arguments); if(!m||!m.body) return m;
    var urls=messageUrls(m.body).filter(function(x){ return internalEntityFromUrl(x.url); }); if(!urls.length) return m;
    urls.forEach(function(x){ var ie=internalEntityFromUrl(x.url); if(!(m.refs||[]).some(function(r){ return (r.type===ie.type)&&r.entityId===ie.id; })){ var ent=ie.type==="TASK"?task(ie.id):project(ie.id); if(ent) (m.refs=m.refs||[]).push({type:ie.type,entityId:ie.id,fallbackTitle:ent.title||ent.name,source:"ATTACH"}); } });
    var body=m.body; urls.slice().reverse().forEach(function(x){ body=body.slice(0,x.start)+body.slice(x.end); });
    (m.refs||[]).forEach(function(r){ if(r.type==="TASK"||r.type==="PROJECT"){ delete r.url; delete r.normalizedUrl; r.source="ATTACH"; /* the server re-derives BODY refs from the text, which no longer holds the URL */ } });
    m.body=body.replace(/[ \t]{2,}/g," ").replace(/\n{3,}/g,"\n\n").trim(); return m; }; })();

/* ---------- #7 the newest message is visible after a refresh ---------- */
function msgScrollBottom(id){ var go2=function(){ var box=document.getElementById("msgTimeline"); if(box&&S.screen==="messages"&&S.messageConversationId===id) box.scrollTop=box.scrollHeight; }; go2(); requestAnimationFrame(go2); setTimeout(go2,150); setTimeout(go2,600);
  var box=document.getElementById("msgTimeline"); if(box) box.querySelectorAll("img").forEach(function(im){ if(!im.complete) im.addEventListener("load",go2,{once:true}); }); }
(function(){ var base=msgFetchPage; msgFetchPage=function(id,before){ var p=base.apply(this,arguments); if(!before&&p&&p.then) p.then(function(){ msgScrollBottom(id); }); return p; };
  var baseOpen=openConversation; openConversation=function(id){ var r=baseOpen.apply(this,arguments); msgEnsureHistory(id); if(MESSAGES[id]&&MESSAGES[id].length) msgScrollBottom(id); routeSync(); return r; };
  /* v37 only fetched history when MESSAGES[id] was empty. After a reload the conversation list
     already carries the latest message, so the page was never fetched and the timeline stayed
     blank until the conversation was clicked again. */
  var baseRender=renderMessages; renderMessages=function(){ var r=baseRender.apply(this,arguments); if(CHAT_RUNTIME.loaded&&S.messageConversationId) msgEnsureHistory(S.messageConversationId); routeSync(); return r; }; })();
(function(){ var base=msgBootSync; msgBootSync=function(){ if(CHAT_RUNTIME.forUser!==ME) CHAT_RUNTIME.v38Fetched={}; return base.apply(this,arguments); }; })();
function msgEnsureHistory(id){ if(!API.on||!id) return; CHAT_RUNTIME.v38Fetched=CHAT_RUNTIME.v38Fetched||{}; if(CHAT_RUNTIME.v38Fetched[id]) return; CHAT_RUNTIME.v38Fetched[id]=true; if(CHAT_RUNTIME.activeSubscription!==id) msgSubscribe(id); msgFetchPage(id); }

/* ---------- #9 light/dark is personal ---------- */
function myAppearance(){ var p=PEOPLE[ME]&&SESSION&&(API.on?SESSION.user:true)?(myPrefs().appearance||null):null; if(p) return p; try{ return localStorage.getItem("cos.appearance."+(ME||""))||localStorage.getItem("cos.appearance.last")||"light"; }catch(e){ return "light"; } }
function withMyAppearance(fn,self,args){ var th=WS.theme=WS.theme||{}, keep=th.appearance; th.appearance=myAppearance(); try{ return fn.apply(self,args); } finally { th.appearance=keep; } }
(function(){
  var baseApply=applyTheme; applyTheme=function(){ return withMyAppearance(baseApply,this,arguments); };
  var baseQuick=renderQuickTheme; renderQuickTheme=function(){ var r=withMyAppearance(baseQuick,this,arguments); var q=document.getElementById("quickTheme"); if(q&&!q.querySelector(".appearance-note")){ var n=document.createElement("div"); n.className="hint appearance-note"; n.textContent=tr("Appearance is personal: only your account changes."); q.appendChild(n); } return r; };
  if(typeof setThemeTab==="function"){ var baseTab=setThemeTab; setThemeTab=function(){ var h=withMyAppearance(baseTab,this,arguments); return typeof h==="string"?h.replace('<label>Mode</label>','<label>Mode</label><div class="hint" style="margin:-2px 0 8px">'+esc(tr("Appearance is personal: only your account changes."))+'</div>'):h; }; }
  setAppearance=function(v){ if(PEOPLE[ME]){ myPrefs().appearance=v; saveMyPrefs(); } try{ localStorage.setItem("cos.appearance."+ME,v); localStorage.setItem("cos.appearance.last",v); }catch(e){} applyTheme(); var quick=document.getElementById("themePop"); if(quick&&quick.classList.contains("open")) renderQuickTheme(); if(S.screen==="settings") renderScreen(false); };
})();

/* ---------- #13 several files → several versions in one go ---------- */
(function(){
  pickVersionFile=function(){ var inp=document.getElementById("fileInput"); inp.accept="image/*,.pdf,.psd,.ai,.mp4,.mov"; inp.multiple=true; inp.onchange=function(){ var files=Array.prototype.slice.call(inp.files||[]); inp.value=""; inp.multiple=false; if(!files.length) return; window._verUps=null; if(files.length===1) return versionFileChosen(files[0]); versionFilesChosen(files.slice(0,10)); }; inp.click(); };
  var basePush=pushVersion; pushVersion=function(tk,img,note,silent,name){ var ups=window._verUps; if(silent||!ups||ups.length<2) return basePush.apply(this,arguments);
    if(window._verPending) return toast(tr("Wait for the upload to finish"),"bad"); window._verUps=null; closeModal(); var cols=["#7C3AED","#0F766E","#B45309","#1D4ED8","#BE185D"]; var start=tk.versions.reduce(function(m,x){ return Math.max(m,+x.n||0); },0)+1; S.drawerTab="versions"; S.drawerVer=start+ups.length-1;
    return editTaskWith(tk,function(t){ ups.forEach(function(up,i){ var n=start+i; var v=V(n,ME,0,"pending",cols[n%cols.length],note||up.name||""); if(up.preview) v.img=up.preview; if(up.driveId){ v.driveUrl=up.url; v.driveId=up.driveId; } t.versions.push(v); t.files.push(F(up.name,up.type,up.source,up.size,0,up.url||"",{preview:up.preview,driveId:up.driveId})); log(t,"upload",{v:n}); }); }).then(function(saved){ if(saved===false) return false; notifyTask("upload",tk); toast(ups.length+" "+tr("versions")+" · V"+start+"–V"+(start+ups.length-1)); }); };
})();
function versionFilesChosen(files){ if(!document.getElementById("uv_file")) return; var session=window._verSession; window._verPending=true; window._verUp=null; window._verUps=[]; var el=document.getElementById("uv_file"), pv=document.getElementById("uv_preview"); el.textContent=tr("Uploading")+" "+files.length+" "+tr("files")+"…"; pv.innerHTML="";
  Promise.all(verUpTrack(files.map(function(f){ return uploadAny(f); })).map(function(p,i){ var f=files[i]; return p.then(function(u){ u.name=f.name; return u; }); })).then(function(ups){ if(session!==window._verSession) return; window._verUps=ups; window._verUp=ups[0]; el.textContent=tr("Adding")+" "+ups.length+" "+tr("versions");
    pv.innerHTML='<div class="uv-multi">'+ups.map(function(u){ return '<figure>'+(u.preview?'<img src="'+attr(u.preview)+'" alt="">':'<span>'+I.link+'</span>')+'<figcaption>'+esc(u.name)+'</figcaption></figure>'; }).join("")+'</div>'; })
  .catch(function(e){ if(session===window._verSession){ window._verUps=null; el.textContent=tr("Upload failed"); if(!(e&&e.cancelled)) toast(e.message,"bad"); } }).finally(function(){ if(session===window._verSession) window._verPending=false; }); }
(function(){ var base=uploadVersion; uploadVersion=function(silent){ window._verUps=null; var r=base.apply(this,arguments); if(!silent){ var b=document.querySelector('#modal button[onclick="pickVersionFile()"]'); if(b) b.innerHTML=I.up+tr("Choose files"); } return r; }; })();

/* ---------- #17 description: formatting toolbar, Markdown source, preview ---------- */
function descDriveLabel(u){ try{ var p=typeof detectProvider==="function"?detectProvider(u):null; if(p&&/^GOOGLE_/.test(p.provider)) return p.resourceType==="folder"?tr("Google Drive Folder"):tr("Google Drive"); }catch(e){} return /^https?:\/\/(?:drive|docs)\.google\.com\//i.test(u)?tr("Google Drive"):""; }
function descNormalizeUrl(value){ var u=String(value||"").trim(); if(!u) return ""; if(/^(?:www\.)/i.test(u)||/^[a-z0-9.-]+\.[a-z]{2,}(?:[/:?#]|$)/i.test(u)) u="https://"+u; try{ var x=new URL(u); return /^(https?|ftp):$/i.test(x.protocol)?x.href:""; }catch(e){ return ""; } }
/* A Google link reads as the file's own name, the way comments draw it (driveChipHtml in
   src/comment-attach.js): the Drive mark and the name, looked up when it is not known yet. A name
   written with the link is kept. The URL itself, or a stand-in such as "Google Drive" — which every
   save used to write into the text, as [Google Drive](url), so the real name never showed — is
   replaced by the real name, and marked data-auto so the next save writes the bare link back. */
var DESC_STAND_INS=["Google Drive","Google Drive Folder","Google Drive File","Google Docs","Google Sheets","Google Slides"];
function descStandIn(t){ return DESC_STAND_INS.some(function(x){ return t===x||t===tr(x); }); }
function descLinkHtml(u,t){ /* u and t are escaped */
  if(t&&typeof descFileExt==="function"&&descFileExt(typeof pasteUnesc==="function"?pasteUnesc(t):t)) return descFileChipHtml(u,t);
  var raw=typeof pasteUnesc==="function"?pasteUnesc(u):u;
  if(typeof isGoogleLink==="function"&&typeof driveChipHtml==="function"&&isGoogleLink(raw)){
    var auto=!t||t===u||/^(?:https?|ftp):/i.test(t)||descStandIn(t);
    return driveChipHtml(raw,auto?"":(typeof pasteUnesc==="function"?pasteUnesc(t):t)).replace("<a ",'<a data-auto="'+(auto?1:0)+'" contenteditable="false" ');
  }
  return '<a href="'+u+'" target="_blank" rel="noopener nofollow" onclick="event.preventDefault();openExternal(this.href)">'+(t||descDriveLabel(u)||u)+'</a>';
}
function descMdInline(s){ /* s is already escaped */
  /* An image placed in the writing: ![name](zc-att:ID). The marker carries the attachment id, never
     the picture, so the task record stays free of data URLs (server/uploads.js) and a Drive-hosted
     image resolves the same way an attachment does. It runs before the link rule, which would
     otherwise swallow the [name](…) half.
     A width the reader chose is written after it as "=50%", the usual Markdown extension for image
     size. The space before the "=" is what keeps it apart from a link whose query string has one. */
  s=s.replace(/!\[([^\]\n]*)\]\((zc-att:[A-Za-z0-9_.:-]{1,80}|https?:\/\/[^\s)]+)(?:\s+=\s*(\d{1,3})%)?\)/g,function(_,alt,ref,w){ return typeof descImgHtml==="function"?descImgHtml(ref,alt,"",w):alt; });
  s=s.replace(/`([^`\n]+)`/g,'<code>$1</code>');
  s=s.replace(/\[([^\]\n]+)\]\(((?:https?|ftp):\/\/[^\s)]+|\/files\/d\/[a-f0-9]{64}\.[a-z0-9]{1,6})\)/g,function(_,t,u){ return descLinkHtml(u,t); });
  s=s.replace(/\*\*([^*\n]+)\*\*/g,'<strong>$1</strong>').replace(/__([^_\n]+)__/g,'<strong>$1</strong>');
  s=s.replace(/(^|[^*])\*([^*\n]+)\*/g,'$1<em>$2</em>').replace(/(^|[\s(])_([^_\n]+)_/g,'$1<em>$2</em>');
  s=s.replace(/~~([^~\n]+)~~/g,'<del>$1</del>');
  s=s.replace(/(^|[\s(>])((?:https?|ftp):\/\/[^\s<]+[^\s<.,;:!?)])/g,function(_,p,u){ return p+descLinkHtml(u,""); });
  s=s.replace(/(^|[\s(>])((?:www\.)[^ -\s<]+[^\s<.,;:!?)])/gi,function(_,p,u){ var url=descNormalizeUrl(u); return url?p+'<a href="'+url+'" target="_blank" rel="noopener nofollow" onclick="event.preventDefault();openExternal(this.href)">'+(descDriveLabel(url)||u)+'</a>':p+u; });
  return s; }
/* The description is kept as lines, the way it was written: one Enter or Shift+Enter is one line
   break, an empty line stays an empty line, and spaces stay. It used to be read as Markdown
   paragraphs — a line break inside a paragraph became a space and empty lines vanished, so the
   writing closed up. Headings, lists, quotes, code and images keep their Markdown forms. */
function descMdHtml(src){ var lines=esc(String(src||"")).split(/\r?\n/), out=[], list=null, code=null;
  var close=function(){ if(list){ out.push("</"+list+">"); list=null; } };
  lines.forEach(function(l){
    if(code!==null){ if(/^```/.test(l)){ out.push('<pre><code>'+code.join("\n")+'</code></pre>'); code=null; } else code.push(l); return; }
    if(/^```/.test(l)){ close(); code=[]; return; }
    var m;
    if((m=l.match(/^(#{1,3})\s+(.*)$/))){ close(); out.push('<h'+(m[1].length+2)+'>'+descMdInline(m[2])+'</h'+(m[1].length+2)+'>'); return; }
    if((m=l.match(/^\s*[-*•]\s+(.*)$/))){ if(list!=="ul"){ close(); out.push("<ul>"); list="ul"; } out.push("<li>"+descMdInline(m[1])+"</li>"); return; }
    if((m=l.match(/^\s*\d+[.)]\s+(.*)$/))){ if(list!=="ol"){ close(); out.push("<ol>"); list="ol"; } out.push("<li>"+descMdInline(m[1])+"</li>"); return; }
    close();
    if((m=l.match(/^&gt;\s?(.*)$/))){ out.push("<blockquote>"+descMdInline(m[1])+"</blockquote>"); return; }
    if(/^(-{3,}|\*{3,})$/.test(l.trim())){ out.push("<hr>"); return; }
    /* a line as the editor makes one: a block per line, an empty line holding a <br> */
    out.push(l.trim()?"<div>"+descMdInline(l)+"</div>":"<div><br></div>");
  });
  if(code!==null) out.push('<pre><code>'+code.join("\n")+'</code></pre>'); close();
  return out.join(""); }
/* The editor's writing back to text, line for line (see descMdHtml): every block starts a line, a
   <br> or a typed line break (the editor keeps white space as written) is a line break, spaces stay.
   Rich text pasted from elsewhere (Docs, Word, web pages — opts.paste) keeps bold, italic, headings
   and lists, and its source line breaks are only spacing there. */
function descHtmlToMd(html,opts){ var paste=!!(opts&&opts.paste), d=document.createElement("div"); d.innerHTML=html; d.querySelectorAll("script,style,meta,title").forEach(function(n){ n.remove(); });
  var OPEN="\u0002", CLOSE="\u0003", block=function(s){ return OPEN+s+CLOSE; };
  var flat=function(s){ return !/[\n\u0002\u0003]/.test(s); }, oneLine=function(s){ return s.replace(/[\u0002\u0003\n]+/g," ").replace(/\s+/g," ").trim(); };
  var walk=function(n,ctx){ if(n.nodeType===3) return paste?n.nodeValue.replace(/\s+/g," "):n.nodeValue.replace(/ /g," ").replace(/\r/g,""); if(n.nodeType!==1) return ""; var t=n.tagName.toLowerCase(), inner=Array.prototype.map.call(n.childNodes,function(c){ return walk(c,t==="ol"||t==="ul"?t:ctx); }).join(""), st=(n.getAttribute("style")||"").toLowerCase();
    var bold=/font-weight:\s*(bold|[6-9]00)/.test(st), ital=/font-style:\s*italic/.test(st), notBold=/font-weight:\s*(normal|[1-5]00)/.test(st);
    /* Docs wraps a whole paste in <b style="font-weight:normal">: that is not bold */
    if(((t==="b"||t==="strong")&&!notBold||bold&&t==="span")&&flat(inner)) inner=inner.trim()?"**"+inner.trim()+"**":inner;
    if((t==="i"||t==="em"||ital&&t==="span")&&flat(inner)) inner=inner.trim()?"*"+inner.trim()+"*":inner;
    if(t==="s"||t==="del"||t==="strike") return flat(inner)?"~~"+inner+"~~":inner;
    if(t==="code") return flat(inner)?"`"+inner+"`":inner;
    if(n.getAttribute("data-up")) return "";
    if(t==="a"){ var h=n.getAttribute("href")||"", ok=/^(?:https?|ftp):/i.test(h)||/^\/files\/d\/[a-f0-9]{64}\.[a-z0-9]{1,6}$/.test(h); if(ok&&n.classList.contains("file-chip")) return "["+String(n.getAttribute("data-name")||oneLine(inner)).replace(/[\[\]]/g,"")+"]("+h+")"; if(n.getAttribute("data-auto")==="1"&&/^(?:https?|ftp):/i.test(h)) return h; return ok?"["+oneLine(inner)+"]("+h+")":inner; }
    /* An image in the writing serialises back to its marker, on a line of its own, so moving it in
       the editor moves it in the text. An image pasted from elsewhere as a data URL is dropped rather
       than inlined — that is the rule server/uploads.js enforces; clipboard.js uploads real pastes instead. */
    if(t==="img"){ var aid=n.getAttribute("data-zc-att")||"", alt=(n.getAttribute("alt")||"").replace(/[\[\]]/g,""), srcAttr=n.getAttribute("src")||"";
      /* A width the reader set by dragging the corner. Full width is the default, so it is written
         only when it is something else — the Markdown of an untouched picture stays plain. */
      var w=parseInt(n.getAttribute("data-zc-w")||(/%$/.test((n.style&&n.style.width)||"")?n.style.width:""),10);
      var size=(w>0&&w<100)?" ="+w+"%":"";
      if(aid) return block("!["+alt+"](zc-att:"+aid+size+")");
      return /^(?:https?):/i.test(srcAttr)?block("!["+alt+"]("+srcAttr+size+")"):""; }
    /* headings go back to the level they came from: the view draws #, ##, ### as h3, h4, h5 (the
       toolbar's H is h3), so h3 is # again — it used to be ###, and a heading shrank on every edit.
       Pasted pages use h1, h2, h3 for the same three levels. */
    if(/^h[1-6]$/.test(t)){ var lv=+t[1], md=paste?Math.min(lv,3):Math.max(1,Math.min(lv-2,3)); return block("#".repeat(md)+" "+oneLine(inner)); }
    if(t==="li") return block((ctx==="ol"?"1. ":"- ")+oneLine(inner));
    if(t==="blockquote") return block("> "+oneLine(inner));
    if(t==="br") return "\n";
    if(/^(p|div|tr|ul|ol|pre|table|section|article|header|footer|figure)$/.test(t)) return block(inner);
    return inner; };
  /* a block begins and ends a line: a line break goes in unless the line already ended */
  var raw=walk(d,""), out="";
  for(var i=0;i<raw.length;i++){ var ch=raw[i]; if(ch===OPEN||ch===CLOSE){ if(out&&out.charAt(out.length-1)!=="\n") out+="\n"; } else out+=ch; }
  out=out.replace(/\*\*\s*\*\*/g,"").replace(/^\n+|\s+$/g,"");
  return paste?out.replace(/\n{3,}/g,"\n\n"):out; }
function descEditorHtml(tk){ var ed=tk._draft||canI.editTask(tk), txt=tk.description||"", mode=S.descMode||(tk._draft?"editor":"viewer");
  if(!ed) return '<div style="margin-bottom:16px"><div class="eyebrow" style="margin-bottom:6px">'+tr("Description")+'</div><div class="md-view">'+(txt?descMdHtml(txt):'<span class="hint">'+tr("No description.")+'</span>')+'</div></div>';
  if(mode==="viewer") return '<div class="md-editor" style="margin-bottom:16px"><div class="md-head"><span class="eyebrow">'+tr("Description")+'</span><span class="spacer"></span><button class="btn xs" onclick="S.descMode=\'editor\';renderDrawer()">'+I.edit+tr("Edit")+'</button></div><div class="md-view md-preview" ondblclick="descStartEdit(event)" title="'+attr(tr("Double-click to edit"))+'">'+(txt?descMdHtml(txt):'<span class="hint md-empty-edit" role="button" tabindex="0" onclick="descStartEdit(event)" onkeydown="if(event.key===\'Enter\')descStartEdit(event)">'+tr("No description yet.")+' '+tr("Click to write one.")+'</span>')+'</div></div>';
  var b=function(act,label,html){ return '<button type="button" class="md-btn" title="'+attr(tr(label))+'" aria-label="'+attr(tr(label))+'" onmousedown="event.preventDefault()" onclick="descFormat(\''+act+'\')">'+html+'</button>'; };
  return '<div class="md-editor" style="margin-bottom:16px"><div class="md-head"><span class="eyebrow">'+tr("Description")+'</span><span class="spacer"></span><button class="btn xs primary" onmousedown="event.preventDefault()" onclick="descSaveNow();S.descMode=\'viewer\';renderDrawer()">'+I.check+tr("Done")+'</button></div>'
    +'<div class="md-toolbar">'+b("bold","Bold","<b>B</b>")+b("italic","Italic","<i>I</i>")+b("strike","Strikethrough","<s>S</s>")+'<span class="md-sep"></span>'+b("h","Heading","H")+b("ul","Bullet list","•&thinsp;≡")+b("ol","Numbered list","1.&thinsp;≡")+b("quote","Quote","❝")+'<span class="md-sep"></span>'+b("link","Link",I.link)+b("code","Code","&lt;/&gt;")
    /* Pasting works too, but a button is the only way in from a phone, where there is no clipboard
       shortcut and the picture is in the camera roll. */
    +'<button type="button" class="md-btn" title="'+attr(tr("Insert image"))+'" aria-label="'+attr(tr("Insert image"))+'" onmousedown="descKeepCaret()" onclick="descPickImage()">'+I.image+'</button>'+'<button type="button" class="md-btn md-attach" title="'+attr(tr("Attach file"))+'" aria-label="'+attr(tr("Attach file"))+'" onmousedown="descKeepCaret()" onclick="descPickFile()">'+DESC_CLIP+'</button>'+(typeof refToolbarHtml==="function"?refToolbarHtml():"")+'</div>'
    +'<div class="md-src md-wysiwyg" id="descSrc" data-for="'+attr(drawerKey(tk))+'" contenteditable="true" role="textbox" aria-multiline="true" data-placeholder="'+attr(tr("Add context not covered by the brief…"))+'" oninput="descWysiwygInput()" onblur="descBlurSave()">'+(txt?descMdHtml(txt):"")+'</div><div class="hint" style="margin-top:5px">'+tr("Type to see the formatting. Formatted text you paste keeps its formatting.")+'</div></div>'; }
var _descT=null;
function descWysiwygInput(){ clearTimeout(_descT); _descT=setTimeout(descWysiwygSave,1200); }
function descResolveDriveNames(){ var el=document.getElementById("descSrc"); if(!el||typeof resolveSmartLink!=="function") return; Array.prototype.forEach.call(el.querySelectorAll("a[href]:not(.drive-chip)"),function(a){ var p=typeof detectProvider==="function"?detectProvider(a.href):null; if(!p||!/^GOOGLE_/.test(p.provider)) return; resolveSmartLink(a.href).then(function(ref){ var live=document.getElementById("descSrc"), liveLink=live&&Array.prototype.slice.call(live.querySelectorAll("a[href]")).filter(function(x){ return x.href===a.href; })[0]; if(ref&&ref.title&&liveLink&&liveLink.textContent!==ref.title){ liveLink.textContent=ref.title; descWysiwygSave(); } }); }); }
/* The editor's text belongs to the task it was drawn for (data-for), not to whichever task is open
   by the time it is read: opening another task used to copy one task's description into the next. */
/* by the key the editor was drawn for: a task's id, or a new task's own draft key — every new task is
   "T-new", and the editor of the one just created stays in the page (the next one took its text) */
function taskByDrawerKey(key){ if(!key) return null; for(var i=0;i<TASKS.length;i++) if(drawerKey(TASKS[i])===key) return TASKS[i]; return null; }
function descEditorTask(el){ return el&&typeof drawerKey==="function"?taskByDrawerKey(el.getAttribute("data-for")||""):null; }
function descSaveMd(tk,md){ if(tk._draft){ tk.description=md; return; } if((tk._descDraft||tk.description||"")!==md){ tk._descDraft=md; editTaskWith(tk,function(t){ t.description=md; delete t._descDraft; log(t,"edited",{what:"the description"}); }); } }
function descWysiwygSave(){ clearTimeout(_descT); var el=document.getElementById("descSrc"), tk=descEditorTask(el); if(!el||!tk) return; descSaveMd(tk,descHtmlToMd(el.innerHTML)); descResolveDriveNames(); }
function descSaveSoon(){ descWysiwygInput(); }
function descBlurSave(){ clearTimeout(_descT); _descT=setTimeout(descWysiwygSave,350); }
function descSaveNow(){ descWysiwygSave(); }
/* Writing is only saved a beat after the typing stops, and the drawer is redrawn by anything that
   touches the task — a comment arriving, a status change, an upload finishing. Redrawing rebuilds
   the editor from the saved text, so a sentence typed a moment earlier used to disappear. What is
   in the editor is the newest version there is, so it is carried into the task before the redraw
   and saved on the usual delay. */
(function(){
  if(typeof renderDrawer!=="function") return;
  var base=renderDrawer;
  renderDrawer=function(){
    var el=document.getElementById("descSrc"), tk=descEditorTask(el);
    if(el&&tk){
      var live=descHtmlToMd(el.innerHTML);
      if(live!==(tk._descDraft||tk.description||"")){
        if(tk===task(S.drawerTask)){ tk.description=live; descSaveSoon(); }
        else { clearTimeout(_descT); descSaveMd(tk,live); }   /* the task just left keeps what was typed in it */
      }
    }
    /* Brief fields being edited keep what was typed through a redraw — a colleague's update or a posted
       comment redraws the panel, and used to empty them. Only for the same task, still in edit. */
    var bt=S.briefEdit&&S.drawerTask&&typeof briefInputs==="function"?task(S.drawerTask):null, keep=null;
    if(bt){ var ins=briefInputs(bt); if(ins.length){ keep={}; for(var i=0;i<ins.length;i++) keep[ins[i].getAttribute("data-bf")]=ins[i].value; } }
    /* Whoever is typing keeps typing through a redraw — the description's own save a beat after a pause,
       an upload finishing, a colleague's update. The description being written in is put back as the
       very same element (caret, selection and undo intact); a field focused elsewhere in the panel gets
       its focus and caret back. Before, the next keystrokes after a pause went nowhere. */
    var ae=document.activeElement, dr=document.getElementById("drawer"), hold=null, range=null, focusId=null, selA=0, selB=0;
    /* the caret is kept as node + offset: a Range would follow the editor out of the page and end up nowhere */
    if(el&&tk&&ae&&el.contains(ae)){ hold=el; var sl=window.getSelection(), r0=sl&&sl.rangeCount?sl.getRangeAt(0):null; range=r0&&el.contains(r0.startContainer)&&el.contains(r0.endContainer)?{sc:r0.startContainer,so:r0.startOffset,ec:r0.endContainer,eo:r0.endOffset}:null; }
    else if(ae&&ae.id&&dr&&dr.contains(ae)&&/^(TEXTAREA|INPUT)$/.test(ae.tagName)&&!/^(file|checkbox|radio|button|submit)$/.test(ae.type)){ focusId=ae.id; try{ selA=ae.selectionStart; selB=ae.selectionEnd; }catch(x){} }
    var out=base.apply(this,arguments);
    if(keep&&S.briefEdit&&bt.id===S.drawerTask){ var now=briefInputs(bt); for(var j=0;j<now.length;j++){ var k=now[j].getAttribute("data-bf"); if(keep[k]!==undefined) now[j].value=keep[k]; } }
    if(hold){ var fresh=document.getElementById("descSrc"); if(fresh&&fresh!==hold&&fresh.getAttribute("data-for")===hold.getAttribute("data-for")){ fresh.replaceWith(hold); try{ hold.focus({preventScroll:true}); }catch(x){ hold.focus(); } if(range&&hold.contains(range.sc)&&hold.contains(range.ec)){ try{ var r2=document.createRange(); r2.setStart(range.sc,range.so); r2.setEnd(range.ec,range.eo); var s2=window.getSelection(); s2.removeAllRanges(); s2.addRange(r2); }catch(x){} } } }
    else if(focusId){ var refocus=function(){ var f=document.getElementById(focusId); if(f&&f!==document.activeElement&&dr.contains(f)){ try{ f.focus({preventScroll:true}); }catch(x){ f.focus(); } try{ if(selA!=null) f.setSelectionRange(selA,selB); }catch(x){} } };
      /* again once every later wrapper is done — the comment box is moved into its mention layer after this */
      refocus(); Promise.resolve().then(refocus); }
    return out;
  };
})();
function descPaste(e){ var cd=e.clipboardData; if(!cd) return; var html=cd.getData("text/html"), md=html?descHtmlToMd(html,{paste:true}):cd.getData("text/plain"); if(!md) return; e.preventDefault(); document.execCommand("insertHTML",false,descMdHtml(md)); descWysiwygInput(); }
function descLinkModal(){ var sel=window.getSelection(), range=sel&&sel.rangeCount?sel.getRangeAt(0).cloneRange():null, selected=sel&&!sel.isCollapsed?sel.toString():""; window._descLinkRange=range; openModal(tr("Add link"),fieldHtml("desc_link_text",tr("Link text"),'<input id="desc_link_text" value="'+attr(selected)+'" placeholder="'+attr(tr("Link text"))+'">')+fieldHtml("desc_link_url",tr("Link URL"),'<input id="desc_link_url" placeholder="www.example.com or any web link">'),'<button class="btn" onclick="closeModal()">'+tr("Cancel")+'</button><button class="btn primary" onclick="descInsertLink()">'+tr("Add link")+'</button>'); }
function descInsertLink(){ var raw=val("desc_link_url").trim(), url=descNormalizeUrl(raw), text=val("desc_link_text").trim()||descDriveLabel(url)||raw; if(!url) return toast(tr("Enter a valid web link"),"bad"); var el=document.getElementById("descSrc"), range=window._descLinkRange; if(!el||!range) return closeModal(); el.focus(); var sel=window.getSelection(); sel.removeAllRanges(); sel.addRange(range); if(sel.isCollapsed) document.execCommand("insertHTML",false,(typeof isGoogleLink==="function"&&isGoogleLink(url)&&!val("desc_link_text").trim())?descLinkHtml(esc(url),"")+" ":'<a href="'+attr(url)+'" target="_blank" rel="noopener nofollow" onclick="event.preventDefault();openExternal(this.href)">'+esc(text)+'</a>'); else document.execCommand("createLink",false,url); closeModal(); window._descLinkRange=null; descWysiwygInput(); }
function descFormat(act){ var el=document.getElementById("descSrc"); if(!el) return; if(act==="link") return descLinkModal(); el.focus(); var command={bold:"bold",italic:"italic",strike:"strikeThrough",h:"formatBlock",ul:"insertUnorderedList",ol:"insertOrderedList",quote:"formatBlock",code:"formatBlock"}[act]; if(!command) return; if(act==="h"||act==="quote"||act==="code") document.execCommand(command,false,act==="h"?"<h3>":act==="quote"?"<blockquote>":"<pre>"); else document.execCommand(command,false,null); descWysiwygInput(); }

/* ---------- #18 live updates for everything that is not a task ---------- */
/* Oct 2026: only the tab that made a change skips its echo (liveFromThisTab, src/core.js); a change "by" the person
   signed in here, made in another tab of theirs or on another device, is taken like a colleague's. Their own
   preferences (kind "prefs", told to them alone: light/dark, look, language, reminders, layout, notifications) are
   then the server's, unless this tab saved its own meanwhile (LIVE_PREFS), and what they change is put back at once:
   the look, the language, the bell. A batch that changed nothing on show draws nothing; one that did is drawn on the
   next frame as a redraw from elsewhere, keeping the reader's place (src/live-redraw.js). */
var LIVE_PREFS={n:0,busy:0};
(function(){
  var pending={}, timer=null, mine=false;
  function fromHere(ev){ return typeof liveFromThisTab==="function"&&liveFromThisTab(ev); }
  function busy(){ var a=document.activeElement; return (a&&(/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)||a.isContentEditable)&&!a.closest("#msgComposer,.msg-composer"))||document.getElementById("modalWrap")&&document.getElementById("modalWrap").classList.contains("open"); }
  /* this tab saving its own preferences: counted, so a fetch begun before it does not undo it */
  if(typeof saveMyPrefs==="function"){ var baseSave=saveMyPrefs; saveMyPrefs=function(){ LIVE_PREFS.n++; var r=baseSave.apply(this,arguments);
    if(r&&typeof r.then==="function"){ LIVE_PREFS.busy++; var done=function(){ LIVE_PREFS.busy--; }; r.then(done,done); } return r; }; }
  var json=function(x){ return JSON.stringify(x===undefined?null:x); };
  function shown(fn){ if(typeof document==="undefined"||!document.hidden) return fn(); var h=function(){ if(document.hidden) return; document.removeEventListener("visibilitychange",h); fn(); }; document.addEventListener("visibilitychange",h); }
  /* the language chosen elsewhere: put on here without saving it again (setLanguage would) */
  function langTake(l){ l=l==="id"?"id":"en"; if(l===UI_LANG) return;
    if(l==="id"&&typeof ZC_I18N!=="undefined"&&!ZC_I18N.ready&&typeof zcI18nLoad==="function"){ zcI18nLoad().then(function(ok){ if(ok&&PEOPLE[ME]&&myPrefs().language==="id") langTake("id"); }); return; }
    UI_LANG=l; if(typeof LANG_WANTED!=="undefined") LANG_WANTED=l; try{ localStorage.setItem("cos.language",l); localStorage.setItem("cos.signedInLang",l); }catch(e){} document.documentElement.lang=l;
    if(typeof languageRedraw==="function") shown(function(){ if(typeof bgRedraw==="function") bgRedraw(languageRedraw); else languageRedraw(); }); }
  /* PEOPLE[ME].prefs is the server's now (was: this tab's): kept, and what changed is put back on */
  function prefsTake(was){ var p=PEOPLE[ME]; if(!p) return; var now=p.prefs=p.prefs||{}; now._loaded=true; was=was||{};
    var same=function(k){ return json(was[k])===json(now[k]); };
    try{ var c=clone(now); delete c._loaded; localStorage.setItem("cos.prefs."+ME,JSON.stringify(c)); if(now.appearance){ localStorage.setItem("cos.appearance."+ME,now.appearance); localStorage.setItem("cos.appearance.last",now.appearance); } }catch(e){}
    if(!same("appearance")||!same("theme")){ applyTheme(); var q=document.getElementById("themePop"); if(q&&q.classList.contains("open")&&typeof renderQuickTheme==="function") renderQuickTheme(); }
    if(!same("shortcutStyle")&&typeof syncShortcutHints==="function") syncShortcutHints();
    if(!same("notif")&&API.on) apiFetch("GET","/api/live/notifs").then(function(d){ if(!d||!d.notifs) return; NOTIFS=d.notifs.map(hNotif); syncNotifDot(); renderNav(); var np=document.getElementById("notifPop"); if(np&&np.classList.contains("open")) renderNotifs(); }).catch(function(){});
    if(now.language&&now.language!==UI_LANG) langTake(now.language); }
  /* everyone, from the server; this person's own preferences kept as this tab has them, or (take) taken */
  function peopleFrom(next,take){ var cur=PEOPLE[ME]&&PEOPLE[ME].prefs, before=json(PEOPLE); PEOPLE=next; WS.people=PEOPLE;
    if(PEOPLE[ME]){ if(take) prefsTake(cur); else if(cur) PEOPLE[ME].prefs=cur; }
    return json(PEOPLE)!==before; }
  /* true when what is on show may have changed */
  function apply(kind,d,take){
    if(kind==="projects") PROJECTS=d.projects.map(hProject);
    else if(kind==="teams"){ var tb=json(TEAMS)!==json(d.teams); TEAMS=d.teams; var pc=peopleFrom(d.people,take); if(typeof msgRefreshConversations==="function") msgRefreshConversations(); return tb||pc; }
    else if(kind==="people") return peopleFrom(d.people,take);
    else if(kind==="assets"){ ASSETS=d.assets.map(hAsset); ASSET_FOLDERS=d.folders; }
    else if(kind==="knowledge"){ KNOWLEDGE=d.knowledge.map(hPage); KNOWLEDGE_FOLDERS=(d.knowledgeFolders||[]).slice(); }
    else if(kind==="workspace"){ var ws=clone(d.ws); ws.cloud=(ws.cloud||[]).map(hCloud); ws.people=PEOPLE; if(typeof taskFeaturesSync==="function")taskFeaturesSync(WS.taskFeatures,ws.taskFeatures); WS=ws; applyTheme(); applyShell(); }
    else if(kind==="roles") ROLES=d.roles;
    /* KPIs and OKRs (src/scoring-outcomes.js): patched in place where they are shown */
    else if(kind==="outcomes"){ if(typeof SCO==="undefined"||!d||!Array.isArray(d.metrics)) return false; SCO.data={on:d.on,objectives:d.objectives,metrics:d.metrics,can:d.can}; SCO.loadedAt=Date.now(); SCO.err=false; SCO.taskAt={};
      if(typeof scoPaint==="function") scoPaint(); if(typeof scoTaskRefreshAll==="function") scoTaskRefreshAll(); return false; }
    return true;
  }
  function flush(){ timer=null; if(busy()){ timer=setTimeout(flush,2000); return; } var kinds=Object.keys(pending), take=mine, seq=LIVE_PREFS.n, changed=false; pending={}; mine=false;
    Promise.all(kinds.map(function(k){ return apiFetch("GET","/api/live/"+k).then(function(d){ if(apply(k,d,take&&seq===LIVE_PREFS.n&&!LIVE_PREFS.busy)) changed=true; }).catch(function(){}); })).then(function(){ if(!changed) return; AN=null; requestRefresh({bg:true}); }); }   /* drawn on the next frame with anything else that asked; in a hidden tab, once it is shown (src/core.js) */
  /* emoji: custom-emoji.js, at once; grants: cap-grants.js */
  function onEvent(e){ var ev; try{ ev=JSON.parse(e.data); }catch(x){ return; } if(!ev||ev.type!=="ws_changed"||!API.on||ev.kind==="emoji"||ev.kind==="grants"||fromHere(ev)) return;
    var k=ev.kind==="prefs"?"people":ev.kind; if(k==="people"&&ev.by===ME) mine=true;
    pending[k]=1; if(!timer) timer=setTimeout(flush,400); }
  var ES=window.EventSource; if(typeof ES!=="function") return;
  window.EventSource=function(u,o){ var es=new ES(u,o); es.addEventListener("message",onEvent); return es; };
  window.EventSource.prototype=ES.prototype; ["CONNECTING","OPEN","CLOSED"].forEach(function(k){ window.EventSource[k]=ES[k]; });
})();

/* ---------- #19 AI settings: permissions survive, "Connected" means a passing test ---------- */
function aiCheckState(which){ var c=aiCfg()[which]||{}, lc=c.lastCheck; if(!(c.keySet||aiKey(which))) return "none"; if(!API.on) return "saved"; if(!lc) return "saved"; return lc.ok?"ok":"fail"; }
function aiStatusBadge(which){ var st=aiCheckState(which), lc=(aiCfg()[which]||{}).lastCheck;
  var when=lc?' <span class="hint">'+tr("Last check")+' '+esc(new Date(lc.at).toLocaleString())+'</span>':'';
  if(st==="ok") return '<span class="badge approved">'+tr("Verified")+'</span>'+when;
  if(st==="fail") return '<span class="badge bad">'+tr("Test failed")+'</span>'+when+'<div class="ai-check-err">'+esc(lc.error||"")+'</div>';
  if(st==="saved") return '<span class="badge warn">'+tr("Key saved — not tested")+'</span>';
  return '<span class="badge">'+tr("Not set")+'</span>'; }
(function(){
  var baseProv=setAIProviders; setAIProviders=function(){ var h=baseProv.apply(this,arguments); if(typeof h!=="string") return h; var n=0;
    h=h.replace(/<span class="badge approved">connected<\/span>|<span class="badge">not set<\/span>/g,function(){ n++; return '<span class="ai-status" data-ai-status="'+(n===1?"image":"chat")+'">'+aiStatusBadge(n===1?"image":"chat")+'</span>'; });
    var prov=(aiCfg().image.provider&&aiCfg().image.provider!=="magnific")?aiCfg().image.provider:(function(){ var m=(typeof aiDefaultModel==="function"&&aiDefaultModel())||null; return m&&m.provider||aiCfg().image.provider||"magnific"; })();
    var at=h.indexOf('id="ai_i_ep"'), rowAt=at>0?h.lastIndexOf('<div class="field-row">',at):-1;
    if(rowAt>=0) h=h.slice(0,rowAt)+'<div class="field-row">'+fieldHtml("ai_i_prov","Image provider",selectHtml("ai_i_prov",[["openai","OpenAI (gpt-image-1, dall-e-3)"],["gemini","Google Gemini / Imagen"],["magnific","Magnific / Freepik"],["custom","Custom endpoint"]],prov,(canI.manageWorkspace()?"":" disabled")+' onchange="aiImageProviderPreset(this.value)"'))+'</div><div class="hint" style="margin:-6px 0 10px">'+tr("Choose the provider that matches your API key.")+'</div>'+h.slice(rowAt);
    h=h.replace(/onclick="aiTest\('image'\)">([\s\S]*?)Test connection<\/button>/,'onclick="aiTest(\'image\')">$1'+tr("Save & test connection")+'</button>').replace(/onclick="aiTest\('chat'\)">([\s\S]*?)Test connection<\/button>/,'onclick="aiTest(\'chat\')">$1'+tr("Save & test connection")+'</button>');
    return h; };
  if(typeof setAIOverview==="function"){ var baseOv=setAIOverview; setAIOverview=function(){ var keep=aiConfigured; aiConfigured=function(w){ return aiCheckState(w)==="ok"; }; try{ return baseOv.apply(this,arguments); } finally { aiConfigured=keep; } }; }
})();
function aiImageProviderPreset(p){ var ep=document.getElementById("ai_i_ep"); if(!ep) return; ep.value={openai:"https://api.openai.com/v1/images/generations",gemini:"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",magnific:"https://api.magnific.com/v1/ai/mystic"}[p]||ep.value; }
saveAI=function(opts){ opts=opts||{}; var c=aiCfg(), el=function(id){ return document.getElementById(id); };
  var ik=el("ai_i_key")?val("ai_i_key"):"", ck=el("ai_c_key")?val("ai_c_key"):"";
  /* v37 read the permission switches even when they were not on screen (they live on another
     sub-tab), so saving a provider silently switched external AI off. Missing = unchanged. */
  var sw=function(id,cur){ var e=el(id); return e?e.classList.contains("on"):!!cur; };
  var external=sw("ai_external",c.processing.externalEnabled), context=external&&sw("ai_context",c.processing.workspaceContextEnabled), reporting=external&&sw("ai_reporting",c.processing.allowReporting);
  var keep=clone(WS.ai||{}); delete keep.image; delete keep.chat; delete keep.processing;
  WS.ai=Object.assign(keep,{
    processing:{externalEnabled:!!external,workspaceContextEnabled:!!context,allowReporting:!!reporting,acceptedAt:c.processing.acceptedAt||null,acceptedBy:c.processing.acceptedBy||null},
    image:Object.assign({},c.image,{ provider:el("ai_i_prov")?val("ai_i_prov"):(c.image.provider||"magnific"), endpoint:el("ai_i_ep")?(val("ai_i_ep")||c.image.endpoint):c.image.endpoint, model:el("ai_i_model")?aiModelStringFromField(c.image.model):c.image.model, defaultStyle:el("ai_i_style")?val("ai_i_style"):c.image.defaultStyle,
            key: ik==="clear"?null:(ik||undefined), keySet: ik==="clear"?false:(!!ik||c.image.keySet) }),
    chat:Object.assign({},c.chat,{ provider:el("ai_c_prov")?val("ai_c_prov"):c.chat.provider, endpoint:el("ai_c_ep")?(val("ai_c_ep")||c.chat.endpoint):c.chat.endpoint, model:el("ai_c_model")?val("ai_c_model"):c.chat.model, systemExtra:el("ai_c_sys")?val("ai_c_sys"):c.chat.systemExtra,
           key: ck==="clear"?null:(ck||undefined), keySet: ck==="clear"?false:(!!ck||c.chat.keySet) })
  });
  ["image","chat"].forEach(function(k){ var o=c[k], n=WS.ai[k]; if(n.key!==undefined||n.provider!==o.provider||n.endpoint!==o.endpoint||n.model!==o.model) delete n.lastCheck; });
  if(!API.on){ window.ZENCREVIA_DEMO_AI_KEYS=window.ZENCREVIA_DEMO_AI_KEYS||{}; if(ik==="clear") delete window.ZENCREVIA_DEMO_AI_KEYS.image; else if(ik) window.ZENCREVIA_DEMO_AI_KEYS.image=ik; if(ck==="clear") delete window.ZENCREVIA_DEMO_AI_KEYS.chat; else if(ck) window.ZENCREVIA_DEMO_AI_KEYS.chat=ck; if(external&&!WS.ai.processing.acceptedAt){ WS.ai.processing.acceptedAt=new Date().toISOString(); WS.ai.processing.acceptedBy=ME; } WS.ai.image.key=""; WS.ai.chat.key=""; }
  var p=persistWS().then(function(saved){ if(saved===false) return false; ["image","chat"].forEach(function(k){ if(WS.ai[k].key){ WS.ai[k].key=""; WS.ai[k].keySet=true; } else if(WS.ai[k].key===null){ WS.ai[k].key=""; } }); if(!opts.quiet) toast(tr("AI settings saved")); if(!opts.quiet&&S.screen==="settings") renderScreen(false); return true; });
  return p; };
aiTest=function(which){ if(!API.on){ toast(tr("Testing connection…")); var probe=which==="chat"?aiDirectChat("ready?"):aiDirectImage({prompt:"a plain neutral grey gradient, no subject",width:512,height:512}); return probe.then(function(){ toast(tr("Connection works")); },function(e){ toast(tr("Connection failed")+": "+e.message,"bad"); }); }
  toast(tr("Testing connection…"));
  return saveAI({quiet:true}).then(function(ok){ if(ok===false) return; var chosen=(typeof aiDefaultModel==="function"&&aiDefaultModel())||null;
    return apiFetch("POST","/api/ai/test",{kind:which,modelRegistryId:chosen?chosen.id:null}).then(function(r){ WS.ai[which]=WS.ai[which]||{}; WS.ai[which].lastCheck={ok:r.ok,at:r.at,by:r.by,error:r.error||null,ms:r.ms};
      if(r.ok) toast(tr("Connection works")+(r.sample&&r.sample!=="image"?": "+r.sample:"")+" · "+Math.round(r.ms/100)/10+" s"); else toast(tr("Connection failed")+": "+r.error,"bad");
      if(S.screen==="settings") renderScreen(false); }); }).catch(function(e){ toast(tr("Connection failed")+": "+e.message,"bad"); }); };

/* ---------- #19 Google Drive: "Connected" only after a real check ---------- */
function gdCheck(){ var c=cloudOf("gdrive"); if(!c||!gdReady()) return toast(tr("Add the Client ID first"),"bad"); toast(tr("Testing connection…"));
  var cfg=gdCfg();
  return gdToken().then(function(token){ var h={Authorization:"Bearer "+token};
      return fetch("https://www.googleapis.com/drive/v3/about?fields=user(emailAddress,displayName)",{headers:h}).then(function(r){ return r.json().then(function(j){ if(!r.ok) throw new Error((j.error&&j.error.message)||("Drive "+r.status)); return j.user||{}; }); })
      .then(function(user){ if(!cfg.folderId) return {user:user,folder:null}; return fetch("https://www.googleapis.com/drive/v3/files/"+encodeURIComponent(cfg.folderId)+"?supportsAllDrives=true&fields=id,name,capabilities(canAddChildren)",{headers:h}).then(function(r){ return r.json().then(function(j){ if(!r.ok) throw new Error(tr("Team folder")+": "+((j.error&&j.error.message)||r.status)+(r.status===404?" — "+tr("choose the folder with \\\"Choose folder in Google Drive\\\" (Google only lets the app see folders picked there).") : "")); if(j.capabilities&&j.capabilities.canAddChildren===false) throw new Error(tr("This account can open the team folder but cannot upload to it.")); return {user:user,folder:j}; }); }); }); })
    .then(function(r){ c.connected=true; c.account=r.user.emailAddress||c.account; if(r.folder) c.folder=r.folder.name; /* inside config: the server persists that column wholesale, while a field on the connection
   itself is dropped by the INSERT and the check would be forgotten on every reload. */ c.config=c.config||{}; c.config.lastCheck=c.lastCheck={ok:true,at:new Date().toISOString(),by:ME,account:r.user.emailAddress||""}; if(canI.manageWorkspace()) persistWS(); toast(tr("Drive works")+" · "+(r.user.emailAddress||"")+(r.folder?" · "+r.folder.name:"")); if(S.screen==="settings") renderScreen(false); })
    .catch(function(e){ c.config=c.config||{}; c.config.lastCheck=c.lastCheck={ok:false,at:new Date().toISOString(),by:ME,error:e.message}; if(canI.manageWorkspace()) persistWS(); toast(tr("Drive check failed")+": "+e.message,"bad"); if(S.screen==="settings") renderScreen(false); }); }
(function(){ if(typeof setIntegrations!=="function") return; var base=setIntegrations; setIntegrations=function(){ var h=base.apply(this,arguments); if(typeof h!=="string") return h; var c=cloudOf("gdrive")||{}, lc=(c.config||{}).lastCheck||c.lastCheck, verified=c.connected&&lc&&lc.ok;
    if(c.connected&&!verified) h=h.replace('<span class="drive-status">'+esc(tr("Connected"))+'</span>','<span class="badge warn">'+esc(tr(lc&&!lc.ok?"Test failed":"Not verified"))+'</span>');
    var panel=sp("Google Drive connection",'<p class="hint" style="margin-bottom:10px">'+tr("Checks sign-in and access to the team folder from this browser.")+'</p>'+(lc?'<div class="pref"><div class="pl"><b>'+(lc.ok?'<span class="badge approved">'+tr("Verified")+'</span>':'<span class="badge bad">'+tr("Test failed")+'</span>')+'</b><span>'+tr("Last check")+' '+esc(new Date(lc.at).toLocaleString())+(lc.account?' · '+esc(lc.account):'')+(lc.error?' · '+esc(lc.error):'')+'</span></div></div>':''),gdReady()?'<button class="btn primary" onclick="gdCheck()">'+I.sync+tr("Test Google Drive")+'</button>':'',I.cloud);
    return (gdShared()?"":panel+gdDiagPanel())+h; }; })();
/* Google sign-in opens a popup. When a CDN or proxy in front of the app rewrites
   Cross-Origin-Opener-Policy, that popup can never hand its token back and the connection
   silently never completes — which reads as Drive resetting on every refresh. The app cannot
   fix a header it does not get the last word on, so it reports what the browser actually
   received, along with the origin Google must have on its allow-list. */
function gdDiagPanel(){ setTimeout(gdDiagnose,0); return sp("Google sign-in environment",'<div class="pref"><div class="pl"><b>'+tr("This dashboard address")+'</b><span class="mono" id="gdDiagOrigin">'+esc(location.origin)+'</span></div></div>'+'<p class="hint">'+tr("Paste this exact value into Authorized JavaScript origins on your Google OAuth client. A different protocol, port or trailing path will block sign-in.")+'</p>'+'<div id="gdDiagCoop"></div>',null,I.lock); }
function gdDiagnose(){ var el=document.getElementById("gdDiagCoop"); if(!el) return;
  el.innerHTML='<p class="hint">'+tr("Checking the sign-in popup policy…")+'</p>';
  fetch("/api/health",{cache:"no-store"}).then(function(r){ return r.headers.get("cross-origin-opener-policy")||""; }).then(function(coop){
    var el2=document.getElementById("gdDiagCoop"); if(!el2) return;
    var ok=coop==="same-origin-allow-popups";
    el2.innerHTML=ok
      ? '<div class="pref"><div class="pl"><b><span class="badge approved">'+tr("Popups allowed")+'</span></b><span>'+tr("Cross-Origin-Opener-Policy reaches the browser as")+' '+esc(coop)+'.</span></div></div>'
      : '<div class="banner warn">'+I.lock+'<div><b>'+tr("Google sign-in will not finish here.")+'</b><br><span class="tiny">'+tr("The browser receives Cross-Origin-Opener-Policy")+' '+esc(coop||tr("(none)"))+' '+tr("instead of same-origin-allow-popups. Something in front of the app — usually a CDN or reverse proxy — is rewriting it. Restore that header to same-origin-allow-popups.")+'</span></div></div>';
  }).catch(function(){ var el3=document.getElementById("gdDiagCoop"); if(el3) el3.innerHTML='<p class="hint">'+tr("Could not read the sign-in popup policy from this browser.")+'</p>'; });
}


/* ---------- #4 Settings → Backup & data → Remove demo data ---------- */
var DEMO_PURGE={data:null,loading:false};
function demoPurgeLoad(){ if(!API.on||DEMO_PURGE.loading||!canI.manageWorkspace()||!canI.manageMembers()) return; DEMO_PURGE.loading=true; apiFetch("GET","/api/admin/demo-data").then(function(d){ DEMO_PURGE.data=d; if(S.screen==="settings"&&S.settingsTab==="backup") renderScreen(false); }).catch(function(){ DEMO_PURGE.data={error:true}; }).finally(function(){ DEMO_PURGE.loading=false; }); }
function demoPurgePanel(){ if(!API.on||!canI.manageWorkspace()||!canI.manageMembers()) return ""; var d=DEMO_PURGE.data; if(!d){ demoPurgeLoad(); return ""; } if(d.error) return "";
  var any=d.people.length||d.tasks||d.projects||d.assets||d.knowledge;
  if(!any) return sp("Demo accounts and sample content",'<p class="hint">'+tr("No demo accounts or demo content found.")+'</p>',null,I.user);
  return sp("Demo accounts and sample content",'<p class="hint" style="margin-bottom:10px">'+tr("This workspace still contains accounts and content from the demo seed.")+'</p>'
    +'<div class="pref"><div class="pl"><b>'+tr("Demo accounts")+' · '+d.people.length+'</b><span>'+esc(d.people.map(function(p){ return p.name; }).join(", ")||"—")+'</span></div></div>'
    +'<div class="pref"><div class="pl"><b>'+tr("Sample tasks")+' · '+d.tasks+' · '+tr("Sample projects")+' · '+d.projects+'</b><span>'+d.assets+' assets · '+d.knowledge+' knowledge pages</span></div></div>'
    +'<p class="hint">'+tr("Demo accounts leave the workspace and cannot sign in. Their open tasks move to you. Sample content is deleted unless real work was added to it. Make a backup first.")+'</p>',
    '<button class="btn" onclick="demoPurgeRun(false)">'+tr("Accounts only")+'</button><span class="spacer"></span><button class="btn danger" onclick="demoPurgeRun(true)">'+I.trash+tr("Remove accounts and sample content")+'</button>',I.user); }
function demoPurgeRun(content){ confirmModal(tr("Remove demo data"),tr("Demo accounts leave the workspace and cannot sign in. Their open tasks move to you. Sample content is deleted unless real work was added to it. Make a backup first."),function(){ apiFetch("POST","/api/admin/demo-data/remove",{people:true,content:!!content}).then(function(r){ toast(tr("Demo data removed")+" · "+r.people+" / "+r.tasks); DEMO_PURGE.data=null; return reloadAll(); }).catch(function(e){ toast(e.message,"bad"); }); },true); }
(function(){ if(typeof setBackup!=="function") return; var base=setBackup; setBackup=function(){ var h=base.apply(this,arguments); return typeof h==="string"?h+demoPurgePanel():h; }; })();
</script>
<script>
/* v39 images are served from /files/<sha>.<ext> (server/uploads.js) instead of living inside the
   task as data URLs. Downloads and "copy image" fetch them from there. */
(function(){ var base=saveFile; saveFile=function(o){ o=o||{}; var src=o.img||o.preview||o.url||"";
  if(/^\/files\/[a-f0-9]{64}\./.test(src)&&!o.driveId){ toast(tr("Downloading…")); return fetch(src,{credentials:"same-origin"}).then(function(r){ if(!r.ok) throw new Error(r.status); return r.blob(); }).then(function(b){ triggerDownload(b,saveFileName(o.name||"image",b.type)); }).catch(function(){ toast(tr("Nothing to save"),"bad"); }); }
  return base.apply(this,arguments); }; })();
</script>

<script>
/* ---------- edit in place, like Trello ----------
   Double-click the description (or a brief field) to edit it right there; click anywhere outside it
   and it is saved and closed. Edit, Done, Save and Cancel still work. A click inside a dialog, a menu
   or a picker opened from the editor is not "outside", nor is a text selection that ends outside. */
/* the click that opens an editor is not a click outside it */
var EDIT_OPENING=false;
function editOpening(){ EDIT_OPENING=true; setTimeout(function(){ EDIT_OPENING=false; },0); }
function descStartEdit(e){ var tk=S.drawerTask?task(S.drawerTask):null; if(!tk||!(tk._draft||canI.editTask(tk))) return; if(e&&e.target&&e.target.closest&&e.target.closest("a,button:not(.md-empty-edit),.desc-img-x")) return;
  editOpening(); S.descMode="editor"; renderDrawer(); var el=document.getElementById("descSrc"); if(!el) return; el.focus();
  try{ var r=document.createRange(); r.selectNodeContents(el); r.collapse(false); var sel=window.getSelection(); sel.removeAllRanges(); sel.addRange(r); }catch(x){} }
function briefStartEdit(e){ var tk=S.drawerTask?task(S.drawerTask):null; if(!tk||!tk.brief||S.briefEdit||!(tk._draft||canI.editTask(tk))) return; if(e&&e.target&&e.target.closest&&e.target.closest("a,button,img")) return;
  var cell=e&&e.target&&e.target.closest?e.target.closest("[data-k]"):null, k=cell?cell.getAttribute("data-k"):null;
  editOpening(); S.briefEdit=true; renderDrawer(); var ins=briefInputs(tk), ta=null; for(var i=0;i<ins.length;i++) if(!k||ins[i].getAttribute("data-bf")===k){ ta=ins[i]; break; }
  if(ta){ ta.focus(); try{ ta.setSelectionRange(ta.value.length,ta.value.length); }catch(x){} } }
(function(){
  /* the picture handles (resize, remove) float over the editor but live outside it */
  var NOT_OUTSIDE="#modalWrap,.pop,.menu,#entityPicker,.ref-bar,.tag-picker,#toasts,.link-card,.emoji-pop,input[type=file],#descImgSize,#descImgX,.desc-img-size,.desc-img-x";
  var downDesc=false, downBrief=false;
  var descBox=function(){ var el=document.getElementById("descSrc"); return el&&el.closest?el.closest(".md-editor"):null; };
  var briefBox=function(){ var tk=S.drawerTask?task(S.drawerTask):null; if(!tk) return null; return Array.prototype.filter.call(document.querySelectorAll(".brief[data-for]"),function(b){ return b.getAttribute("data-for")===drawerKey(tk); })[0]||null; };
  document.addEventListener("mousedown",function(e){ var d=descBox(), b=briefBox(), onHandle=!!(e.target&&e.target.closest&&e.target.closest(NOT_OUTSIDE)); downDesc=!!(d&&(d.contains(e.target)||onHandle)); downBrief=!!(b&&b.contains(e.target)); },true);
  /* after the click has done its own work (bubbling, so its handler ran first) */
  document.addEventListener("click",function(e){
    var t=e.target; if(EDIT_OPENING||!t||!t.closest||t.closest(NOT_OUTSIDE)) return;
    /* a click whose own handler redrew the panel (an Edit button, a template, a tab) is not a click outside */
    if(!document.documentElement.contains(t)) return;
    var d=descBox(), el=document.getElementById("descSrc"), tk=el?descEditorTask(el):null;
    if(d&&S.descMode==="editor"&&!downDesc&&!d.contains(t)&&tk&&!tk._draft&&tk===task(S.drawerTask)){ descSaveNow(); S.descMode="viewer"; renderDrawer(); }
    var b=briefBox(), bt=S.drawerTask?task(S.drawerTask):null;
    if(b&&S.briefEdit&&!downBrief&&!b.contains(t)&&bt&&!bt._draft){ briefFlush(bt); S.briefEdit=false; renderDrawer(); }
    downDesc=downBrief=false;
  });
})();
(function(d){ Object.keys(d).forEach(function(k){ if(!(k in UI_ID)) UI_ID[k]=d[k]; }); })({"Double-click to edit":"Klik dua kali untuk mengedit","Click to write one.":"Klik untuk menulis.","Double-click a field to edit it":"Klik dua kali kolom untuk mengedit"});
</script>

<script>
/* ---------- files attached in the description ----------
   A file — a deck, a document, a PDF, a web page — attached from the description's toolbar goes to the
   workspace's storage (its Google Drive, or this server) and sits in the writing as a chip with its type
   and name, like a Google link. In the text it is an ordinary link, [name.pptx](link). While it uploads a
   chip shows where it will go; if the editor has closed by the time the upload answers, the link goes at
   the end of the description of the task it was attached to. */
var DESC_CLIP='<svg class="i" viewBox="0 0 24 24"><path d="M21 11.5l-8.6 8.6a5.2 5.2 0 0 1-7.4-7.4l8.6-8.6a3.5 3.5 0 0 1 5 5l-8.6 8.6a1.8 1.8 0 0 1-2.6-2.6l7.9-7.9"/></svg>';
var DESC_FILE_EXT={pdf:["PDF","#D63B3B"],doc:["DOC","#2B579A"],docx:["DOC","#2B579A"],ppt:["PPT","#C43E1C"],pptx:["PPT","#C43E1C"],key:["KEY","#C43E1C"],xls:["XLS","#217346"],xlsx:["XLS","#217346"],csv:["CSV","#217346"],html:["HTML","#E34C26"],htm:["HTML","#E34C26"],txt:["TXT","#546E7A"],zip:["ZIP","#546E7A"],rar:["RAR","#546E7A"],psd:["PSD","#1E5BB8"],ai:["AI","#E65100"],fig:["FIG","#A259FF"],sketch:["SKT","#C98A00"],mp4:["MP4","#0F766E"],mov:["MOV","#0F766E"]};
var DESC_FILE_ACCEPT=Object.keys(DESC_FILE_EXT).map(function(e){ return "."+e; }).join(",");
function descFileExt(name){ var m=String(name||"").match(/\.([a-z0-9]{1,6})$/i); return m&&DESC_FILE_EXT[m[1].toLowerCase()]?m[1].toLowerCase():""; }
function descFileChipHtml(u,t){ /* both escaped */
  var name=typeof pasteUnesc==="function"?pasteUnesc(t):t, e=DESC_FILE_EXT[descFileExt(name)]||["FILE","#546E7A"];
  return '<a href="'+u+'" class="drive-chip file-chip" data-auto="0" data-name="'+attr(name)+'" contenteditable="false" target="_blank" rel="noopener nofollow" title="'+attr(name)+'" onclick="event.stopPropagation();event.preventDefault();openExternal(this.getAttribute(\'href\'),this.getAttribute(\'data-name\'))"><span class="file-chip-ico" style="background:'+e[1]+'">'+e[0]+'</span><span>'+esc(name)+'</span></a>'; }
function descPickFile(){ var inp=document.createElement("input"); inp.type="file"; inp.accept=DESC_FILE_ACCEPT; inp.style.display="none"; inp.onchange=function(){ var f=inp.files&&inp.files[0]; inp.remove(); if(f) descAttachFile(f); }; document.body.appendChild(inp); inp.click(); }
/* inline, where the caret was (kept across the file dialog by descKeepCaret) */
/* Placed by hand: insertHTML put a chip at the end of a line after that line's block, on a line of its own. */
function descInsertInline(html){ var el=document.getElementById("descSrc"); if(!el) return false; el.focus(); var sel=window.getSelection(), r;
  if(typeof PASTE_RANGE!=="undefined"&&PASTE_RANGE&&el.contains(PASTE_RANGE.startContainer)) r=PASTE_RANGE.cloneRange();
  else { r=document.createRange(); var last=el.lastElementChild; if(last&&/^(DIV|P)$/.test(last.tagName)&&!(last.childNodes.length===1&&last.firstChild.nodeName==="BR")) r.selectNodeContents(last); else r.selectNodeContents(el); r.collapse(false); }
  r.deleteContents();
  var box=document.createElement("span"), frag=document.createDocumentFragment(), gap=document.createTextNode(" "); box.innerHTML=html;
  /* a space before the chip unless the writing already has one there */
  var sc=r.startContainer, before=sc.nodeType===3?sc.nodeValue.slice(0,r.startOffset):""; if(before&&!/\s$/.test(before)) frag.appendChild(document.createTextNode(" "));
  while(box.firstChild) frag.appendChild(box.firstChild); frag.appendChild(gap); r.insertNode(frag);
  var after=document.createRange(); after.setStartAfter(gap); after.collapse(true); sel.removeAllRanges(); sel.addRange(after);
  if(typeof PASTE_RANGE!=="undefined") PASTE_RANGE=null; return true; }
function descAttachFile(file){
  var tk=S.drawerTask?task(S.drawerTask):null; if(!tk||!file) return;
  var name=String(file.name||"file").replace(/[\[\]\n]/g," ").trim()||"file", upId=uid("up"), e=DESC_FILE_EXT[descFileExt(name)]||["FILE","#546E7A"];
  var mine=function(){ var el=document.getElementById("descSrc"); return el&&el.getAttribute("data-for")===drawerKey(tk)?el:null; };
  var job=uploadAny(file,{forceDrive:true,name:name}), rec=job.upload;
  if(mine()) descInsertInline('<span class="drive-chip file-chip uploading" data-up="'+upId+'" contenteditable="false"><span class="file-chip-ico" style="background:'+e[1]+'">'+e[0]+'</span><span>'+esc(name)+'</span>'+(rec?uploadBarHtml(rec):'')+'</span>');
  if(!rec) toast(tr("Uploading")+" "+name+"…");
  job.then(function(up){
    var url=up&&up.url||""; if(!/^https:\/\//i.test(url)&&!/^\/files\/d\//.test(url)) throw new Error(tr("The upload did not return a link"));
    var md="["+name+"]("+url+")", el=mine(), slot=el&&el.querySelector('[data-up="'+upId+'"]');
    if(slot){ var box=document.createElement("span"); box.innerHTML=descMdInline(esc(md)); if(box.firstChild) slot.replaceWith(box.firstChild); descWysiwygSave(); }
    else if(tk._draft) tk.description=(tk.description?tk.description+"\n":"")+md;
    else editTaskWith(tk,function(t){ t.description=(t.description?t.description+"\n":"")+md; log(t,"edited",{what:"the description"}); });
    toast(tr("File attached"));
  },function(err){ var el=mine(), slot=el&&el.querySelector('[data-up="'+upId+'"]'); if(slot) slot.remove(); if(!(err&&err.cancelled)) toast(tr("Could not attach that file")+": "+(err&&err.message||""),"bad"); });
}
/* dropped on the description: files are attached, pictures placed in the writing */
document.addEventListener("dragover",function(e){ var t=e.target; if(t&&t.closest&&t.closest("#descSrc")&&e.dataTransfer&&Array.prototype.indexOf.call(e.dataTransfer.types||[],"Files")>=0) e.preventDefault(); });
document.addEventListener("drop",function(e){ var t=e.target, el=t&&t.closest?t.closest("#descSrc"):null; if(!el||!e.dataTransfer||!e.dataTransfer.files||!e.dataTransfer.files.length) return; e.preventDefault(); var files=Array.prototype.slice.call(e.dataTransfer.files); try{ var r=document.caretRangeFromPoint?document.caretRangeFromPoint(e.clientX,e.clientY):null; if(r&&el.contains(r.startContainer)){ var sel=window.getSelection(); sel.removeAllRanges(); sel.addRange(r); if(typeof descKeepCaret==="function") descKeepCaret(); } }catch(x){} files.forEach(function(f){ if(/^image\//.test(f.type||"")){ if(typeof briefPasteImage==="function") briefPasteImage(f,{key:typeof PASTE_DESC_KEY!=="undefined"?PASTE_DESC_KEY:undefined}); } else descAttachFile(f); }); });
(function(d){ Object.keys(d).forEach(function(k){ if(!(k in UI_ID)) UI_ID[k]=d[k]; }); })({"Attach file":"Lampirkan file","File attached":"File dilampirkan","Could not attach that file":"Gagal melampirkan file","The upload did not return a link":"Unggahan tidak menghasilkan tautan"});
</script>
