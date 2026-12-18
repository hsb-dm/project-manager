<script>
/* v41 storage shim: inside sandboxed previews (e.g. a file opened in Claude, an iframe without
   allow-same-origin) touching localStorage/sessionStorage throws. Swap in an in-memory store so
   the app keeps working there; nothing changes where real storage is available. */
(function(){ function usable(n){ try{ var s=window[n],k="__zc_t"; s.setItem(k,"1"); s.removeItem(k); return true; }catch(e){ return false; } }
  function mem(){ var d={}; return { getItem:function(k){ return Object.prototype.hasOwnProperty.call(d,k)?d[k]:null; }, setItem:function(k,v){ d[k]=String(v); }, removeItem:function(k){ delete d[k]; }, clear:function(){ d={}; }, key:function(i){ return Object.keys(d)[i]||null; }, get length(){ return Object.keys(d).length; } }; }
  ["localStorage","sessionStorage"].forEach(function(n){ if(!usable(n)){ try{ Object.defineProperty(window,n,{value:mem(),configurable:true,writable:true}); }catch(e){} } }); })();
/* ============================================================
   CORE — state, data layer (API + offline demo), helpers, shell, theme, router
   ============================================================ */
var TODAY=new Date(); TODAY.setHours(0,0,0,0);
var ME="zein";
var WS={}, TEAMS=[], PEOPLE={}, PROJECTS=[], TASKS=[], REQUESTS=[], ASSET_FOLDERS=[], ASSETS=[], KNOWLEDGE=[], KNOWLEDGE_FOLDERS=[], NOTIFS=[], ACTIVITY=[], VIEWS=[], ROLES=[], AN=null;
var API={ on:false, base:"", features:{}, serving:false, demo:false }; var CAPS=[];
var DEMO_CAP_LIST=[["manage_workspace","Manage workspace settings, theme, workflow, brand"],["view_progress_notes","See tasks' progress notes"],["write_progress_notes","Write progress notes on any task they can see"],["manage_members","Add/remove members, change roles, reset passwords"],["approve_members","Approve or turn away people who sign up"],["manage_teams","Create teams, colors, icons, membership"],["manage_roles","Create and edit roles"],["create_project","Create projects"],["edit_any_project","Edit any project"],["delete_project","Delete projects"],["create_task","Create tasks for anyone"],["create_own_task","Create tasks assigned to themselves"],["edit_any_task","Edit any task"],["edit_team_tasks","Edit/assign/review tasks of teams they lead or belong to"],["edit_own_task","Edit tasks where they are assignee or reviewer"],["assign_task","Assign tasks to anyone"],["review_any","Approve / send back any task"],["delete_task","Delete tasks"],["upload_file","Upload files and versions"],["decide_request","Triage, accept, reject and convert creative requests"],["manage_assets","Add/edit assets and folders"],["manage_knowledge","Write knowledge pages"],["view_analytics","See analytics"],["view_all","See all projects and tasks"],["submit_request","Submit a request: an unassigned task in the first stage for the creative team to triage"],["use_ai_hub","Open AI Hub and generate visuals"],["view_ai_gallery","Browse the shared AI Gallery"],["publish_ai_gallery","Publish their own designs to the AI Gallery"],["duplicate_ai_gallery","Duplicate someone else's gallery design"],["manage_own_ai_gallery","Rename, archive and delete their own designs"],["manage_all_ai_gallery","Manage any member's gallery design"],["save_ai_templates","Save AI Hub canvases as templates for everyone"],["save_own_ai_templates","Save AI Hub canvases as templates for themselves"],["view_messages","Open Messages and read conversations they belong to"],["send_message","Send messages"],["create_group_chat","Create small group conversations"],["manage_group_chat","Rename any group and manage its members"],["create_team_channel","Create extra channels for their team"],["manage_team_channel","Edit or archive team channels"],["mention_everyone","Use @everyone in team channels"],["pin_message","Pin messages and resources in team channels"],["manage_any_message","Edit or delete any member's message"],["scoring_manage_workspace","Set up Smart Scoring: modules, weights, scales and policies"],["scoring_manage_project","Change a project's Smart Scoring settings, where the workspace allows it"],["scoring_approve_estimate","Approve and lock task estimates (never on a task they are assigned to)"],["scoring_edit_task","Change any task's scores, a locked estimate included"],["scoring_request_ai","Ask the AI to suggest a task's scores"],["scoring_approve_completion","Approve finished work and efficiency bonuses (never their own)"],["scoring_manage_outcomes","Set up KPIs and OKRs and correct their progress"],["scoring_view_analytics","See the whole team's scoring analytics"]];   /* Smart Scoring (Oct 2026): the demo admin only, as on the server */
var DEMO_CAPS={admin:DEMO_CAP_LIST.map(function(c){ return c[0]; }),creative_lead:["view_progress_notes","write_progress_notes","view_messages","send_message","create_group_chat","manage_group_chat","create_team_channel","manage_team_channel","mention_everyone","pin_message","manage_any_message","create_project","edit_any_project","delete_project","create_task","create_own_task","edit_any_task","assign_task","review_any","delete_task","upload_file","decide_request","manage_assets","manage_knowledge","view_analytics","view_all","use_ai_hub","view_ai_gallery","publish_ai_gallery","duplicate_ai_gallery","manage_own_ai_gallery"],team_lead:["view_progress_notes","write_progress_notes","view_messages","send_message","create_group_chat","create_team_channel","manage_team_channel","mention_everyone","pin_message","submit_request","create_task","create_own_task","edit_team_tasks","edit_own_task","upload_file","decide_request","manage_assets","manage_knowledge","view_analytics","view_all","use_ai_hub","view_ai_gallery","publish_ai_gallery","duplicate_ai_gallery","manage_own_ai_gallery"],member:["view_progress_notes","write_progress_notes","view_messages","send_message","create_group_chat","pin_message","submit_request","create_own_task","edit_own_task","upload_file","manage_assets","manage_knowledge","view_all","use_ai_hub","view_ai_gallery","publish_ai_gallery","duplicate_ai_gallery","manage_own_ai_gallery"],viewer:["view_progress_notes","view_messages","send_message","view_all","submit_request","view_ai_gallery"]};
var S={ screen:"home", sub:null, railFilter:null, taskView:"kanban", taskScope:"mine", sort:"manual", sortDir:1, group:"", filters:{status:"",kind:"",assignee:"",reviewer:"",proj:"",prio:"",team:"",tag:"",dependency:"",due:"",archived:"",hidden:""}, activeView:null, actScope:"mine", gridFields:["status","team","assignee","prio","start","due","effort","tags"],
  calMode:"month", calMonth:TODAY.getMonth(), calYear:TODAY.getFullYear(), calDay:0, calScope:"all", calLabelsOpen:false, drawerTask:null, drawerTab:"brief", drawerVer:null, commentVis:"internal", replyTo:null, revOpen:false, briefEdit:false,
  projectId:null, projectTab:"overview", teamId:null, memberId:null, assetTab:"library", assetFolder:"all", assetQuery:"", assetView:"grid", kbPage:null, kbEdit:false, kbQuery:"", requestId:null, settingsTab:"profile", settingsGroup:null, aiSettingsSection:"overview", backupSection:"overview", tagQuery:"", search:"", range:8 };
var ACCENTS=[{n:"Cobalt",v:"#2F5BFF"},{n:"Violet",v:"#6D3BF5"},{n:"Teal",v:"#0F8F84"},{n:"Coral",v:"#E8533F"},{n:"Amber",v:"#C9860A"},{n:"Rose",v:"#D6336C"},{n:"Forest",v:"#1F7A4D"},{n:"Ink",v:"#111214"}];
var TEAM_COLORS=["purple","blue","green","orange","red","pink","teal","yellow","gray"];
var PRIOS=[["low","Low"],["medium","Medium"],["high","High"],["urgent","Urgent"]]; var PRANK={urgent:0,high:1,medium:2,low:3};
var NTEXT={ completed:"{who} finished “{t}”", blocker:"“{t}” can start — {who} finished the task it was waiting on", signup:"{t} signed up and is waiting for your approval", assigned:"{who} assigned you “{t}”", reviewer:"{who} asked you to review “{t}”", review:"{who} sent “{t}” for your review", progress:"{who} updated the progress note on “{t}”", mention:"{who} mentioned you in “{t}”", revision:"{who} requested revision on “{t}”", deadline:"“{t}” is due today", approved:"{who} approved “{t}”", upload:"{who} uploaded a new version of “{t}”", comment:"{who} commented on “{t}”", missed:"“{t}” missed its deadline", request:"{who} submitted a request: “{t}”", request_status:"{who} updated your request “{t}”", declined:"{who} declined “{t}”", status:"{who} moved “{t}”", file:"{who} attached a file to “{t}”", chat_dm:"{who} sent you a message", chat_mention:"{who} mentioned you in {t}", chat_reply:"{who} replied to you in {t}", chat_group:"{who} sent a message in {t}", chat_team_general:"{who} posted in {t}", gallery_quota:"{t}" };
var NTEXT_ID={ completed:"{who} menyelesaikan “{t}”", blocker:"“{t}” bisa dimulai — {who} menyelesaikan task yang ditunggunya", signup:"{t} mendaftar dan menunggu persetujuanmu", assigned:"{who} menugaskan “{t}” kepadamu", reviewer:"{who} memintamu me-review “{t}”", review:"{who} mengirim “{t}” untuk kamu review", progress:"{who} memperbarui catatan progres “{t}”", mention:"{who} menyebutmu di “{t}”", revision:"{who} meminta revisi pada “{t}”", deadline:"Tenggat “{t}” hari ini", approved:"{who} menyetujui “{t}”", upload:"{who} mengunggah versi baru “{t}”", comment:"{who} berkomentar di “{t}”", missed:"“{t}” melewati tenggat", request:"{who} mengajukan permintaan: “{t}”", request_status:"{who} memperbarui permintaanmu “{t}”", declined:"{who} menolak “{t}”", status:"{who} memindahkan “{t}”", file:"{who} melampirkan file ke “{t}”", chat_dm:"{who} mengirimimu pesan", chat_mention:"{who} menyebutmu di {t}", chat_reply:"{who} membalasmu di {t}", chat_group:"{who} mengirim pesan di {t}", chat_team_general:"{who} memposting di {t}", gallery_quota:"{t}" };
/* a notification sentence in the reader's language */
function ntext(k){ return (UI_LANG==="id"&&NTEXT_ID[k])||NTEXT[k]||k; }
var ATEXT={ brief_removed:"<b>{who}</b> removed the creative brief", progress:"<b>{who}</b> wrote progress note V{v}", progress_edited:"<b>{who}</b> updated progress note V{v}", progress_removed:"<b>{who}</b> removed progress note V{v}", moved:"<b>{who}</b> moved task from {from} → {to}", upload:"<b>{who}</b> uploaded Version {v}", revision:"<b>{who}</b> requested revision", approved:"<b>{who}</b> approved Version {v}", deadline:"<b>{who}</b> changed the dates", comment:"<b>{who}</b> commented", assigned:"<b>{who}</b> assigned the task to {to}", created:"<b>{who}</b> created the task", brief:"<b>{who}</b> added a creative brief", file:"<b>{who}</b> attached {name}", edited:"<b>{who}</b> edited {what}", deleted:"<b>{who}</b> deleted {what}", team:"<b>{who}</b> changed the team to {to}", dependency_added:"<b>{who}</b> added dependency {what}", dependency_removed:"<b>{who}</b> removed dependency {what}", request:"<b>{who}</b> submitted a request", request_under_review:"<b>{who}</b> started reviewing a request", request_accepted:"<b>{who}</b> accepted a request", request_rejected:"<b>{who}</b> rejected a request", request_converted:"<b>{who}</b> converted a request into a task", team_created:"<b>{who}</b> created team {what}", declined:"<b>{who}</b> declined the request", hidden:"<b>{who}</b> hid the task", unhidden:"<b>{who}</b> unhid the task", project_archived:"<b>{who}</b> archived {what}", project_restored:"<b>{who}</b> restored {what}", team_color:"<b>{who}</b> changed the {what}", member_added:"<b>{who}</b> added {what}", member_team:"<b>{who}</b> updated a team membership", project_created:"<b>{who}</b> created project {what}", asset:"<b>{who}</b> added asset {what}", link:"<b>{who}</b> attached the link {name}" }
var ATEXT_ID={ brief_removed:"<b>{who}</b> menghapus creative brief", progress:"<b>{who}</b> menulis catatan progres V{v}", progress_edited:"<b>{who}</b> memperbarui catatan progres V{v}", progress_removed:"<b>{who}</b> menghapus catatan progres V{v}", moved:"<b>{who}</b> memindahkan task dari {from} → {to}", upload:"<b>{who}</b> mengunggah Versi {v}", revision:"<b>{who}</b> meminta revisi", approved:"<b>{who}</b> menyetujui Versi {v}", deadline:"<b>{who}</b> mengubah tanggal", comment:"<b>{who}</b> berkomentar", assigned:"<b>{who}</b> menugaskan task ke {to}", created:"<b>{who}</b> membuat task", brief:"<b>{who}</b> menambahkan brief kreatif", file:"<b>{who}</b> melampirkan {name}", link:"<b>{who}</b> melampirkan tautan {name}", edited:"<b>{who}</b> mengubah {what}", deleted:"<b>{who}</b> menghapus {what}", team:"<b>{who}</b> mengganti tim menjadi {to}", dependency_added:"<b>{who}</b> menambahkan dependensi {what}", dependency_removed:"<b>{who}</b> menghapus dependensi {what}", request:"<b>{who}</b> mengajukan permintaan", request_under_review:"<b>{who}</b> mulai meninjau permintaan", request_accepted:"<b>{who}</b> menerima permintaan", request_rejected:"<b>{who}</b> menolak permintaan", request_converted:"<b>{who}</b> mengubah permintaan menjadi task", team_created:"<b>{who}</b> membuat tim {what}", declined:"<b>{who}</b> menolak permintaan", hidden:"<b>{who}</b> menyembunyikan task", unhidden:"<b>{who}</b> menampilkan kembali task", project_archived:"<b>{who}</b> mengarsipkan {what}", project_restored:"<b>{who}</b> memulihkan {what}", team_color:"<b>{who}</b> mengubah {what}", member_added:"<b>{who}</b> menambahkan {what}", member_team:"<b>{who}</b> memperbarui keanggotaan tim", project_created:"<b>{who}</b> membuat project {what}", asset:"<b>{who}</b> menambahkan aset {what}" };
/* One line of a history, in the reader's language. Every value is escaped: file names, people's
   names and edited fields are typed by people, and the server now records them (see
   recordTaskChanges), so a file called <img onerror=…> must arrive as text, not as markup. */
function activityLine(k,args){
  var tpl=(UI_LANG==="id"&&ATEXT_ID[k])||ATEXT[k]||("<b>{who}</b> "+esc(k));
  var safe={}; Object.keys(args||{}).forEach(function(key){ var v=args[key]; if(v==null) return; if(key==="what"){ var auto=/^(.*) \(auto-archived\)$/.exec(String(v)); v=auto?auto[1]+" ("+tr("auto-archived")+")":tr(String(v)); } safe[key]=esc(String(v)); });
  return fmt(tpl,safe);
};
var I={
  more:'<svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="5" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="12" cy="19" r="1.6"/></svg>',
 gallery:'<svg class="i" viewBox="0 0 24 24"><rect x="6" y="3" width="15" height="15" rx="3"/><path d="M17 21H6a3 3 0 0 1-3-3V7M7 14l4-4 4 4 3-3 3 3"/><circle cx="16" cy="7" r="1"/></svg>',
  home:'<svg class="i" viewBox="0 0 24 24"><path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>', tasks:'<svg class="i" viewBox="0 0 24 24"><path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/></svg>',
  projects:'<svg class="i" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M9 20V9"/></svg>', calendar:'<svg class="i" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
  team:'<svg class="i" viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><circle cx="17" cy="9" r="2.5"/><path d="M15.5 14.5a5 5 0 0 1 6 5"/></svg>', assets:'<svg class="i" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/></svg>',
  knowledge:'<svg class="i" viewBox="0 0 24 24"><path d="M4 4h6a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4zM20 4h-6a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h7z"/></svg>', analytics:'<svg class="i" viewBox="0 0 24 24"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
  bell:'<svg class="i" viewBox="0 0 24 24"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10 21a2 2 0 0 0 4 0"/></svg>',copy:'<svg viewBox="0 0 24 24"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></svg>', inbox:'<svg class="i" viewBox="0 0 24 24"><path d="M3 13l2.5-8h13L21 13v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="M3 13h5l1.5 3h5L16 13h5"/></svg>',
  settings:'<svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  lock:'<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>', eye:'<svg viewBox="0 0 24 24"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z"/><circle cx="12" cy="12" r="3"/></svg>', eyeoff:'<svg viewBox="0 0 24 24"><path d="M10.6 6.2A9.9 9.9 0 0 1 12 6c6.5 0 10 6 10 6a17 17 0 0 1-3 3.6M6.3 6.4A17 17 0 0 0 2 12s3.5 6 10 6a9.8 9.8 0 0 0 4-.8"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/><path d="M3 3l18 18"/></svg>', check:'<svg viewBox="0 0 24 24"><path d="M5 12l5 5L20 7"/></svg>', back:'<svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg>',
  plus:'<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>', up:'<svg viewBox="0 0 24 24"><path d="M12 19V5M5 12l7-7 7 7"/></svg>', link:'<svg viewBox="0 0 24 24"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>',
  trash:'<svg viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>', edit:'<svg viewBox="0 0 24 24"><path d="M4 20h4l10-10-4-4L4 16z"/><path d="M13 7l4 4"/></svg>', ext:'<svg viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-9 9M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/></svg>',
  kanban:'<svg viewBox="0 0 24 24"><rect x="3" y="4" width="5" height="16" rx="1"/><rect x="10" y="4" width="5" height="10" rx="1"/><rect x="17" y="4" width="4" height="13" rx="1"/></svg>', list:'<svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16"/></svg>', tiles:'<svg class="i" viewBox="0 0 24 24" style="fill:currentColor;stroke:none"><rect x="3" y="3" width="8" height="8" rx="1.6"/><rect x="13" y="3" width="8" height="8" rx="1.6"/><rect x="3" y="13" width="8" height="8" rx="1.6"/><rect x="13" y="13" width="8" height="8" rx="1.6"/></svg>', grid:'<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/></svg>', timeline:'<svg viewBox="0 0 24 24"><path d="M3 7h8M9 12h10M5 17h7"/></svg>',
  chev:'<svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>', chevl:'<svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg>', chevd:'<svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>', chevu:'<svg viewBox="0 0 24 24"><path d="M6 15l6-6 6 6"/></svg>', cloud:'<svg viewBox="0 0 24 24"><path d="M7 18a4 4 0 0 1-.7-7.9A6 6 0 0 1 18 9a4.5 4.5 0 0 1-.5 9z"/></svg>',
  download:'<svg viewBox="0 0 24 24"><path d="M12 3v12M7 10l5 5 5-5M4 19h16"/></svg>', sync:'<svg viewBox="0 0 24 24"><path d="M20 11a8 8 0 0 0-14.5-4M4 13a8 8 0 0 0 14.5 4"/><path d="M20 4v7h-7M4 20v-7h7"/></svg>', x:'<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  star:'<svg viewBox="0 0 24 24"><path d="M12 3l2.8 5.8 6.2.9-4.5 4.4 1.1 6.3L12 17.5 6.4 20.4l1.1-6.3L3 9.7l6.2-.9z"/></svg>', pin:'<svg viewBox="0 0 24 24"><path d="M9 4h6l-1 6 3 3v2H7v-2l3-3zM12 15v6"/></svg>', drag:'<svg viewBox="0 0 24 24"><circle cx="9" cy="6" r="1.5"/><circle cx="15" cy="6" r="1.5"/><circle cx="9" cy="12" r="1.5"/><circle cx="15" cy="12" r="1.5"/><circle cx="9" cy="18" r="1.5"/><circle cx="15" cy="18" r="1.5"/></svg>',
  arrowup:'<svg viewBox="0 0 24 24"><path d="M12 19V5M5 12l7-7 7 7"/></svg>', arrowdn:'<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12l7 7 7-7"/></svg>', user:'<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>', filter:'<svg viewBox="0 0 24 24"><path d="M3 5h18l-7 8v6l-4 2v-8z"/></svg>',
  sparkle:'<svg class="i" viewBox="0 0 220.54 220.54" style="fill:currentColor;stroke:none"><path d="M0,110.27h0c60.9,0,110.27-49.37,110.27-110.27h0c0,60.9,49.37,110.27,110.27,110.27h0c-60.9,0-110.27,49.37-110.27,110.27h0c0-60.9-49.37-110.27-110.27-110.27Z"/></svg>',
  image:'<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/></svg>',
  expand:'<svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
  shrink:'<svg viewBox="0 0 24 24"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>'
};
var TICONS={ palette:'<svg viewBox="0 0 24 24"><path d="M12 3a9 9 0 0 0 0 18h1a2 2 0 0 0 1.5-3.3 2 2 0 0 1 1.5-3.2H18a3 3 0 0 0 3-3c0-4.7-4-8.5-9-8.5z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7" r="1"/></svg>', pen:'<svg viewBox="0 0 24 24"><path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M13 8l3 3"/></svg>', camera:'<svg viewBox="0 0 24 24"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>', video:'<svg viewBox="0 0 24 24"><rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3"/></svg>', type:'<svg viewBox="0 0 24 24"><path d="M5 5h14M12 5v15M8 20h8"/></svg>', megaphone:'<svg viewBox="0 0 24 24"><path d="M3 10v4h3l8 5V5L6 10z"/><path d="M17 9a4 4 0 0 1 0 6"/></svg>', code:'<svg viewBox="0 0 24 24"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/></svg>', image:'<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/></svg>' };

/* ---------- helpers ---------- */
function fmt(s,o){ return s.replace(/\{(\w+)\}/g,function(m,k){ return o[k]!==undefined?o[k]:m; }); }
function esc(s){ return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
function attr(s){ return esc(s).replace(/'/g,"&#39;"); }
/* A value for a JS string inside an inline handler: onclick="fn('+jsq(x)+')". attr() alone is not
   enough there — the HTML parser turns &#39; back into ' before the handler runs. */
function jsq(s){ return attr(JSON.stringify(String(s==null?"":s))); }
function byId(list,id){ for (var i=0;i<list.length;i++) if (list[i].id===id) return list[i]; return null; }
function task(id){ return byId(TASKS,id); } function project(id){ return byId(PROJECTS,id); } function asset(id){ return byId(ASSETS,id); } function page(id){ return byId(KNOWLEDGE,id); } function request(id){ return byId(REQUESTS,id); }
function team(id){ return byId(TEAMS,id)||null; } function teamName(id){ var t=team(id); return t?t.name:tr("No team"); } function teamVar(id){ var t=team(id); if (!t) return "var(--team-gray)"; return /^#/.test(t.color)?t.color:"var(--team-"+t.color+")"; }
function teamColorCss(c){ return /^#/.test(c||"")?c:"var(--team-"+(c||"gray")+")"; }
function teamBadge(id,cls){ var t=team(id); if (!t) return '<span class="tbadge'+(cls?" "+cls:"")+'" style="--tc:var(--team-gray)"><i></i>'+tr("No team")+'</span>'; return '<span class="tbadge'+(cls?" "+cls:"")+'" style="--tc:'+teamVar(id)+'"><i></i>'+esc(t.name)+'</span>'; }
function requestBadge(t){ return isRequestTask(t)?'<span class="badge req" title="Submitted as a creative request by '+attr(person(t.createdBy).name)+'">request</span>':""; }
function teamIcon(t,sm){ var ic=t.icon||"palette"; var inner=/^data:image\/svg\+xml/.test(ic)?'<img src="'+ic+'" alt="">':(TICONS[ic]||TICONS.palette); return '<span class="ticon'+(sm?" sm":"")+(t.iconRaw?" raw":"")+'" style="--tc:'+teamColorCss(t.color)+'">'+inner+'</span>'; }
function teamsOf(id){ var p=person(id); return (p.teams||[]).map(function(x){ return x[0]; }); } function primaryTeam(id){ var p=person(id); var t=(p.teams||[]).filter(function(x){ return x[1]; })[0]||(p.teams||[])[0]; return t?t[0]:null; }
function teamMembers(tid){ return Object.keys(PEOPLE).filter(function(id){ return teamsOf(id).indexOf(tid)>=0; }); }
/* A task concerns a team when it is the team's own, or when someone of the team works on it (is assigned
   it). A Social Media task with a Creative designer on it stays Social Media's — and is part of Creative's
   work too: filtering by a team, a team's page and its numbers include it, so a team's workload is real. */
function taskInvolvesTeam(t,tid){ if(!tid) return true; if((t.team||"")===tid) return true; return assigneesOf(t).some(function(id){ return PEOPLE[id]&&teamsOf(id).indexOf(tid)>=0; }); }
function activeTeams(){ return TEAMS.filter(function(t){ return !t.archived; }).sort(function(a,b){ return a.sort-b.sort; }); }
function stage(id){ var st=WS.workflow||[]; for (var i=0;i<st.length;i++) if (st[i].id===id) return st[i]; return {id:id,kind:"",name:id}; }
/* A stage or field name in the interface language. English lives in name, Indonesian in nameId,
   and whichever is empty follows the other. An English name with no Indonesian one still goes
   through the dictionary, so the built-in stages and fields read exactly as they did before. */
function locName(o){ if(!o) return ""; var en=String(o.name||""), idn=String(o.nameId||""); return UI_LANG==="id"?(idn||tr(en)):(en||idn); }
/* Display copies of the stages, named in the interface language. Only for reading: settings and
   rules still edit WS.workflow itself, so nothing localised can be saved back as English. */
function localStages(){ return (WS.workflow||[]).map(function(s){ return Object.assign({},s,{name:locName(s)}); }); }
function stageName(id){ return locName(stage(id)); } function stageKind(id){ return stage(id).kind; }
function isClosed(tk){ return stageKind(tk.status)==="closed"; } function isReview(tk){ return stageKind(tk.status)==="review"; }
function isSuccessfulTask(tk){ return !!tk&&stageKind(tk.status)==="closed"&&tk.status!=="declined"; }
function projectProgressInfo(p,taskRows){
  var rows=(taskRows||TASKS).filter(function(t){ return t&&inProject(t,p.id)&&!t._draft&&!t.tutorial&&t.status!=="declined"; });
  var taskEffort=rows.reduce(function(n,t){ return n+Math.max(0,+t.effort||0); },0);
  var doneEffort=rows.reduce(function(n,t){ return n+(isSuccessfulTask(t)?Math.max(0,+t.effort||0):0); },0);
  var taskDone=rows.filter(isSuccessfulTask).length;
  var taskPct=rows.length?(taskEffort>0?Math.round(doneEffort/taskEffort*100):Math.round(taskDone/rows.length*100)):null;
  var milestones=p.milestones||[], milestoneDone=milestones.filter(function(m){ return m.done; }).length;
  var milestonePct=milestones.length?Math.round(milestoneDone/milestones.length*100):null;
  var value=taskPct!=null&&milestonePct!=null?Math.round(taskPct*.6+milestonePct*.4):taskPct!=null?taskPct:milestonePct!=null?milestonePct:(p.status==="done"||p.status==="archived"?100:0);
  return {value:value,taskPct:taskPct,milestonePct:milestonePct,taskDone:taskDone,taskTotal:rows.length,doneEffort:doneEffort,totalEffort:taskEffort,milestoneDone:milestoneDone,milestoneTotal:milestones.length};
}
function projectProgress(p,taskRows){ return projectProgressInfo(p,taskRows).value; }
function person(id){ return PEOPLE[id]||{name:id||"Unassigned",ini:id?"?":"–",c:4,role:"",cap:40,teams:[]}; } function first(id){ return person(id).name.split(" ")[0]; }
function assigneesOf(t){ var a=(t.assignees||[]).slice(); if (t.assignee&&a.indexOf(t.assignee)<0) a.unshift(t.assignee); return a.filter(function(x){ return !!x; }); }
function reviewersOf(t){ var a=(t.reviewers||[]).slice(); if (t.reviewer&&a.indexOf(t.reviewer)<0) a.unshift(t.reviewer); return a.filter(function(x){ return !!x; }); }
function isAssignee(t,id){ return assigneesOf(t).indexOf(id)>=0; } function isReviewer(t,id){ return reviewersOf(t).indexOf(id)>=0; } function involved(t,id){ return isAssignee(t,id)||isReviewer(t,id)||t.createdBy===id; }
/* In review and mine: work I am named to review, my own work waiting for its review, and — when nobody is named to
   review it — the work of a team I lead. Being allowed to review anything (an admin) does not fill my list with
   reviews that belong to other people. */
function reviewMine(t){ return isReviewer(t,ME)||isAssignee(t,ME)||(!reviewersOf(t).length&&leadsTeam(t.team)); }
function avStack(ids,max){ ids=ids||[]; max=max||3; return '<span class="av-stack">'+ids.slice(0,max).map(function(id){ return av(id); }).join("")+(ids.length>max?'<span class="av" style="background:var(--color-border-strong);color:var(--color-text-primary)">+'+(ids.length-max)+'</span>':"")+'</span>'; }
function av(id,cls){ var p=person(id), u=""; if (p.avatar) u=avSrc(id,String(p.avatar)); else if (AV_LAST[id]) AV_LAST[id]=""; if (u) return '<span class="av img'+(cls?' '+cls:'')+'" style="background-image:url(&quot;'+attr(u)+'&quot;)" title="'+attr(p.name)+'"></span>'; return '<span class="av c'+p.c+(cls?' '+cls:'')+'" title="'+attr(p.name)+'">'+p.ini+'</span>'; }
/* Profile photos (Oct 2026): from the server a photo is a stored file, "/files/<sha>.<ext>"; a data URL
   still comes from the standalone demo, a photo just cropped, or a server that has not moved it yet. Both
   draw the same. A file that cannot load (signed out, missing) gives the initials instead, and while a
   person's new photo loads the one shown before stays, so nothing blinks. */
var AV_IMG={}, AV_LAST={};
function avSrc(id,u){
  if (/^data:/i.test(u)) { AV_LAST[id]=u; return u; }
  var st=AV_IMG[u];
  if (!st) { st=AV_IMG[u]={s:0}; var im=new Image(); im.onload=function(){ st.s=1; avLoaded(u,true); }; im.onerror=function(){ st.s=2; avLoaded(u,false); }; im.src=u; }
  if (st.s===2) return "";
  var prev=AV_LAST[id];
  if (st.s===0&&prev&&prev!==u&&(/^data:/i.test(prev)||(AV_IMG[prev]||{}).s===1)) return prev;
  AV_LAST[id]=u; return u;
}
/* a photo has loaded (or failed): what still shows the one before it, or the photo that failed, is put right in place */
function avLoaded(u,ok){
  Object.keys(PEOPLE||{}).forEach(function(id){ var p=PEOPLE[id]; if (!p||p.avatar!==u) return;
    var prev=AV_LAST[id], olds=(ok?[prev]:[u,prev]).filter(function(x){ return x&&(!ok||x!==u); });
    if (ok) AV_LAST[id]=u; else delete AV_LAST[id];
    if (!olds.length) return;
    Array.prototype.forEach.call(document.querySelectorAll(".av.img"),function(el){ var bg=el.style.backgroundImage||"";
      if (!olds.some(function(x){ return bg.indexOf(x)>=0; })) return;
      if (ok) { el.style.backgroundImage='url("'+u+'")'; return; }
      el.classList.remove("img"); el.classList.add("c"+p.c); el.style.backgroundImage=""; if (!el.getAttribute("style")) el.removeAttribute("style"); el.textContent=p.ini||""; }); });
}
/* When something happened, as a date and time that can be tracked — "Oct 2, 2026, 11:06 AM (today)"
   — with how long ago only in brackets. "2d ago" on its own did not say which day.
   iso is the real timestamp and is used whenever there is one. m (minutes ago, measured when the
   data was loaded) is only the fallback: in a page left open for hours it is stale, and "now minus
   m" would print the wrong clock time. */
function ago(m,iso){
  var t=iso?new Date(iso):null;
  if(!t||isNaN(t.getTime())) t=new Date(Date.now()-(+m||0)*60000);
  return whenStamp(t)+" ("+whenRelative(t)+")";
}
function whenStamp(t){
  var id=UI_LANG==="id";
  try{ return t.toLocaleString(id?"id-ID":"en-US",{month:"short",day:"numeric",year:"numeric",hour:"numeric",minute:"2-digit",hour12:!id}); }
  catch(e){ return t.toISOString().slice(0,16).replace("T"," "); }
}
/* By calendar day, so "yesterday" means yesterday rather than "24 hours ago" */
function whenRelative(t){
  var id=UI_LANG==="id", now=new Date(), mins=(now-t)/60000;
  if(mins<1) return id?"baru saja":"just now";
  if(mins<60){ var n=Math.round(mins); return id?n+" menit lalu":n+(n===1?" minute ago":" minutes ago"); }
  var day=function(d){ return new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime(); };
  var days=Math.round((day(now)-day(t))/86400000);
  if(days<=0) return id?"hari ini":"today";
  if(days===1) return id?"kemarin":"yesterday";
  if(days<7) return id?days+" hari lalu":days+" days ago";
  if(days<30){ var w=Math.floor(days/7); return id?w+" minggu lalu":w+(w===1?" week ago":" weeks ago"); }
  if(days<365){ var mo=Math.floor(days/30); return id?mo+" bulan lalu":mo+(mo===1?" month ago":" months ago"); }
  var y=Math.floor(days/365); return id?y+" tahun lalu":y+(y===1?" year ago":" years ago");
}
function dueTxt(d){ if(UI_LANG==="id"){ if(d<0)return (-d)+" hari terlambat"; if(d===0)return "hari ini"; if(d===1)return "besok"; return d+" hari lagi"; } if (d<0) return (-d)+"d overdue"; if (d===0) return "today"; if (d===1) return "tomorrow"; return "in "+d+"d"; }
function dueCls(d,tk){ if (tk&&isClosed(tk)) return ""; if (d<0) return "over"; if (d===0) return "today"; return ""; }
var MO=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"], MOL=["January","February","March","April","May","June","July","August","September","October","November","December"], DOW=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"], MO_ID=["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"], MOL_ID=["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"], DOW_ID=["Minggu","Senin","Selasa","Rabu","Kamis","Jumat","Sabtu"];
function uiMo(i){ return UI_LANG==="id"?MO_ID[i]:MO[i]; } function uiMol(i){ return UI_LANG==="id"?MOL_ID[i]:MOL[i]; } function uiDow(i){ return UI_LANG==="id"?DOW_ID[i]:DOW[i]; }
function dateOf(d){ var x=new Date(TODAY); x.setDate(x.getDate()+d); return x; }
function dueDate(d){ var x=dateOf(d); return uiMo(x.getMonth())+" "+x.getDate(); }
function iso(d){ var x=dateOf(d); return x.getFullYear()+"-"+String(x.getMonth()+1).padStart(2,"0")+"-"+String(x.getDate()).padStart(2,"0"); }
function offsetFromIso(s){ if (!s) return 0; var p=String(s).slice(0,10).split("-"); var x=new Date(+p[0],+p[1]-1,+p[2]); return Math.round((x-TODAY)/86400000); }
function minAgo(isoT){ if (!isoT) return 0; return Math.max(0,(Date.now()-new Date(isoT).getTime())/60000); } function isoAgo(m){ return new Date(Date.now()-(m||0)*60000).toISOString(); }
function prioL(p){ p=PRIOS.some(function(x){ return x[0]===p; })?p:"medium"; return tr(p.charAt(0).toUpperCase()+p.slice(1)); }
function badgeCls(status){ var k=stageKind(status); return k==="review"?"review":k==="closed"?"approved":k==="revision"?"revision":k==="work"?"prog":""; }
function statusBadge(status){ return '<span class="badge status '+badgeCls(status)+'">'+esc(tr(stageName(status)))+'</span>'; }
function boardTasks(){ return TASKS.filter(function(x){ return !projArchived(x.proj); }); }
function openTasks(){ return boardTasks().filter(function(x){ return !isClosed(x); }); }
/* ---------- task dependencies: Finish → Start, derived not manually set ---------- */
function dependenciesOf(tk){ return ((tk&&tk.dependencies)||[]).map(function(d){ return task(d.taskId); }).filter(Boolean); }
function blockingTasksOf(tk){ return TASKS.filter(function(x){ return ((x.dependencies)||[]).some(function(d){ return d.taskId===tk.id; }); }); }
function unresolvedDependencies(tk){ return dependenciesOf(tk).filter(function(x){ return !isClosed(x); }); }
function isTaskBlocked(tk){ return !isClosed(tk)&&unresolvedDependencies(tk).length>0; }
function dependencyState(tk){ return isClosed(tk)?"completed":(isTaskBlocked(tk)?"blocked":"ready"); }
function dependencyCount(tk){ return unresolvedDependencies(tk).length; }
function wouldCreateDependency(tk, depId){ var start=task(depId), seen={}; function reaches(cur){ if(!cur||seen[cur.id]) return false; if(cur.id===tk.id) return true; seen[cur.id]=true; return dependenciesOf(cur).some(reaches); } return !!start&&reaches(start); }
function dependencyBadge(tk,compact){ var n=dependencyCount(tk), all=(tk.dependencies||[]).length; if(isClosed(tk)) return compact?'':'<span class="badge approved" title="Completed">'+I.check+'Completed</span>'; if(n){ var names=unresolvedDependencies(tk).map(function(x){return x.title+" — "+stageName(x.status);}).join("\n"); return '<span class="badge revision" title="'+attr(tr("Blocked by")+" "+names)+'">⛓ '+(compact?n:tr("Blocked")+" · "+n)+'</span>'; } if(all) return '<span class="badge approved" title="'+attr(tr("All dependencies are complete"))+'">'+I.check+(compact?"":tr("Ready"))+'</span>'; return ""; }
function dependencyRisk(tk){ return unresolvedDependencies(tk).filter(function(dep){ return tk.due!=null&&dep.due!=null&&dep.due>tk.due; }); }
function sortTasks(a){ return a.slice().sort(function(x,y){ return (x.due-y.due)||(PRANK[x.prio]-PRANK[y.prio]); }); }
function projName(tk){ var p=project(tk.proj); return p?p.name:"—"; }
function isRequestTask(t){ var s=WS.workflow[0]; return !!t&&((t.tags||[]).indexOf("request")>=0||(!t.assignee&&s&&t.status===s.id)); }
function firstStage(){ return (WS.workflow[0]||{}).id; }
function projArchived(pid){ var p=project(pid); return !!(p&&p.status==="archived"); }
function liveProjects(){ return PROJECTS.filter(function(p){ return p.status!=="archived"; }); }
/* ---------- labels: a coloured, workspace-defined marker on a task ---------- */
var LABEL_COLORS=[["blue","#1F4FD8"],["navy","#0B2A5B"],["green","#16A34A"],["lime","#84CC16"],["amber","#D97706"],["red","#DC2626"],["pink","#DB2777"],["purple","#7C3AED"],["teal","#0F766E"],["slate","#475569"]];
var LABELS_DEFAULT=[
  {id:"lb_gd",  name:"Graphic Designer", color:"#1F4FD8"},
  {id:"lb_ve",  name:"Video Editor",     color:"#7C3AED"},
  {id:"lb_mo",  name:"Motion",           color:"#D97706"},
  {id:"lb_cw",  name:"Copywriter",       color:"#DB2777"},
  {id:"lb_ui",  name:"UI/UX",            color:"#0F766E"},
  {id:"lb_ph",  name:"Photographer",     color:"#16A34A"},
  {id:"lb_cm",  name:"Compliance",       color:"#DC2626"}
];
function allLabels(){ var l=(WS&&WS.labels); return (l&&l.length)?l:LABELS_DEFAULT; }
function label(id){ var l=allLabels(); for (var i=0;i<l.length;i++) if (l[i].id===id) return l[i]; return null; }
function labelsOf(t){ return ((t&&t.labels)||[]).map(label).filter(Boolean); }
function labelChip(l,click){ return '<span class="lbl" style="--lc:'+attr(l.color)+'"'+(click?' onclick="event.stopPropagation();filterByLabel(\''+l.id+'\')" title="Filter by '+attr(l.name)+'"':'')+'>'+esc(l.name)+'</span>'; }
/* A task row's labels on its right, stacked — two lines at most, the rest counted as +N (Oct 2026). Side by side they
   took the width the row's stage needs, and the stage, what matters most at a glance, was cut off ("Internal Rev…"). */
function labelStack(t,click){ var ls=labelsOf(t); if(!ls.length) return ""; var more=ls.slice(2);
  /* in a narrow row only the first shows, the rest counted (lbl-more-narrow); in a wide one two, stacked (lbl-more-wide) */
  var count=function(list,cls){ return list.length?'<span class="lbl-more '+cls+'" title="'+attr(list.map(function(l){ return l.name; }).join(", "))+'">+'+list.length+'</span>':''; };
  return '<span class="lbls lbls-stack">'+labelChip(ls[0],click)+count(ls.slice(1),"lbl-more-narrow")+(ls[1]?'<span class="lbls-line">'+labelChip(ls[1],click)+count(more,"lbl-more-wide")+'</span>':'')+'</span>'; }
function labelChips(t,click){ var ls=labelsOf(t); if (!ls.length) return ""; return '<span class="lbls">'+ls.map(function(l){ return labelChip(l,click); }).join("")+'</span>'; }
function labelPills(t){
  var ls=labelsOf(t); if (!ls.length) return "";
  return '<span class="lbl-pills" onclick="event.stopPropagation();toggleChipLabels()" title="'+attr(ls.map(function(l){ return l.name; }).join(", "))+' \u00b7 click to name every label">'
    + ls.slice(0,4).map(function(l){ return '<i style="background:'+attr(l.color)+'"></i>'; }).join("") + '</span>';
}
function labelFull(t){
  var ls=labelsOf(t); if (!ls.length) return "";
  /* names only \u2014 clicking collapses the row again rather than filtering */
  return '<span class="lbl-full" onclick="event.stopPropagation();toggleChipLabels()" title="Click to collapse">'
    + ls.map(function(l){ return labelChip(l,false); }).join("") + '</span>';
}
/* one switch for the whole calendar, not per card */
function toggleChipLabels(on){
  S.calLabelsOpen = on===undefined ? !S.calLabelsOpen : !!on;
  renderScreen(false);
}
function filterByLabel(id){ if(typeof useManualTaskFilters==="function")useManualTaskFilters(); S.filters.label=(S.filters.label===id?"":id); S.taskScope="all"; go("tasks", S.taskView||"kanban"); }
function openDashboardTaskFilter(kind,value){
  /* Home KPIs are a temporary lens. Preserve any filter the user set manually. */
  S._manualTaskFilters=clone(S.filters||{}); S._manualTaskScope=S.taskScope; S._manualActiveView=S.activeView;
  S.filters={status:"",kind:"",assignee:"",reviewer:"",proj:"",prio:"",team:"",tag:"",dependency:"",due:"",archived:"",hidden:"",label:"",dueFrom:"",dueTo:""};
  if(kind==="overdue") S.filters.due="overdue";
  if(kind==="delivered") S.filters.kind="closed";
  if(kind==="autohidden") S.filters.hidden="only";
  if(kind==="stage") S.filters.status=value||"";
  if(kind==="inbox") S.filters.status=firstStage();
  S._temporaryTaskFilter=true;
  S.taskScope="all"; S.activeView=null; go("tasks","list");
}
function emptyTaskFilters(){ return {status:"",kind:"",assignee:"",reviewer:"",proj:"",prio:"",team:"",tag:"",dependency:"",due:"",archived:"",hidden:"",label:"",dueFrom:"",dueTo:""}; }
function openHomeTasks(filters,scope){
  S._manualTaskFilters=clone(S._lastManualTaskFilters||S.filters||emptyTaskFilters());S._manualTaskScope=S._lastManualTaskScope||S.taskScope;S._manualActiveView=S._lastManualActiveView||S.activeView;
  S.filters=Object.assign(emptyTaskFilters(),filters||{});S.taskScope=scope||"all";S.activeView=null;S._temporaryTaskFilter=true;go("tasks","list");
}
function visibleBoardTasks(){return boardTasks().filter(function(t){return !t.hidden&&!autoHidden(t)&&!t._draft;});}
function homeKpiKind(previous){ var f=S.filters||{},p=previous||{}; if(f.due==="overdue"&&f.due!==p.due)return "overdue"; if(f.kind==="closed"&&f.kind!==p.kind)return "delivered"; if((f.hidden==="show"||f.hidden==="only")&&f.hidden!==p.hidden)return "autohidden"; if(f.status===firstStage()&&f.status!==p.status)return "inbox"; return ""; }

/* ---------- task fields: every field is configurable, not just the extra ones ---------- */
var TASK_FIELDS_DEFAULT=[
  /* Header-owned values default to hidden below the approved header. Admins
     can still expose them without changing the task model. */
  {id:"status",     name:"Status",       builtin:true, displayMode:"hidden"},
  {id:"prio",       name:"Priority",     builtin:true, displayMode:"primary"},
  {id:"team",       name:"Team",         builtin:true, displayMode:"primary"},
  {id:"assignees",  name:"Assignees",    builtin:true, displayMode:"primary"},
  {id:"reviewers",  name:"Reviewers",    builtin:true, displayMode:"primary"},
  {id:"due",        name:"Due",          builtin:true, displayMode:"primary"},
  {id:"proj",       name:"Project",      builtin:true, displayMode:"primary"},
  {id:"labels",     name:"Labels",       builtin:true, displayMode:"primary"},
  {id:"tags",       name:"Tags",         builtin:true, displayMode:"primary"},
  {id:"start",      name:"Start",        builtin:true, displayMode:"secondary"},
  {id:"effort",     name:"Estimate",     builtin:true, displayMode:"secondary"},
  /* This remains the existing manual expected-output value; the clearer label
     avoids confusing it with attached files/versions. */
  {id:"assetCount", name:"Deliverables", builtin:true, displayMode:"secondary"}
];
function taskFieldMode(f,d){ var m=f&&f.displayMode; if(["primary","secondary","hidden"].indexOf(m)>=0) return m; if(f&&f.show===false) return "hidden"; return (d&&d.displayMode)||"primary"; }
/* stored config is merged over the defaults so a new built-in never disappears */
function taskFields(){
  var saved=(WS&&WS.taskFields)||[];
  var byId={}; saved.forEach(function(f){ byId[f.id]=f; });
  var out=[], seen={};
  saved.forEach(function(f){ var d=null; TASK_FIELDS_DEFAULT.forEach(function(x){ if (x.id===f.id) d=x; }); if (!d) return; var mode=taskFieldMode(f,d); seen[f.id]=1; out.push({id:d.id,name:f.name||d.name,nameId:f.nameId||"",builtin:true,displayMode:mode,show:mode!=="hidden"}); });
  TASK_FIELDS_DEFAULT.forEach(function(d){ if (!seen[d.id]){ var f=byId[d.id]||{}, mode=taskFieldMode(f,d); out.push({id:d.id,name:f.name||d.name,nameId:f.nameId||"",builtin:true,displayMode:mode,show:mode!=="hidden"}); } });
  return out;
}
function fieldLabel(id){ var f=taskFields(); for (var i=0;i<f.length;i++) if (f[i].id===id) return locName(f[i]); return id; }

/* ---------- deliverable assets: count per task + the links attached to it ---------- */
function assetCount(t){ return Math.max(0,+((t&&t.assetCount)||0)); }
function assetsProduced(list){ var n=0; (list||[]).forEach(function(t){ n+=assetCount(t); }); return n; }
function isLink(u){ return !!u&&/^(https?:|s3:|gs:|ftp:)/i.test(String(u)); }
/* every external link that hangs off a task: approved/latest versions first, then files */
/* A file that arrived in a comment \u2014 a reviewer's screenshot of what to change, a reference, a link
   pasted while talking \u2014 is not a deliverable, and is not counted as one: not in the asset links,
   the dashboard's counters, the project's Assets tab or the export. It stays visible under Assets &
   versions in its own group, and anyone who can edit the task can promote it to a final file
   (meta.finalFiles), which is how a designer who hands work over in a comment gets it counted. */
function commentFileIds(t){ return ((t&&t.meta&&t.meta.finalFiles)||[]).slice(); }
function fileFromComment(t,f){
  if(!t||!f) return false;
  if(commentFileIds(t).indexOf(f.id)>=0) return false;
  return (t.comments||[]).some(function(c){
    /* an asset picked into a comment (a.from, src/comment-assets.js) points at a file kept somewhere already: it does not make that file one from the comments */
    if((c.attachments||[]).some(function(a){ return a&&!a.from&&((f.url&&a.url===f.url)||(f.preview&&a.preview===f.preview)||(f.driveId&&a.driveId===f.driveId)); })) return true;
    return !!(f.url&&/^https?:/i.test(f.url)&&String(c.text||"").indexOf(f.url)>=0);
  });
}
function taskAssetLinks(t){ var out=[], seen={}; if (!t) return out;
  (t.versions||[]).forEach(function(v){ var u=v.driveUrl||v.url; if (!isLink(u)) return; seen[u]=1; out.push({url:u,name:"Version "+v.n+(v.note?" \u2014 "+v.note:""),kind:"version",v:v.n,state:v.state,ago:v.ago,by:v.by,task:t}); });
  /* a version's link is filed under Final files too (verLinkFile): one link, counted as the version */
  (t.files||[]).forEach(function(f){ if (isLink(f.url)&&!seen[f.url]&&!fileFromComment(t,f)) out.push({url:f.url,name:f.name,kind:"file",src:f.source,size:f.size,ago:f.ago,task:t}); });
  out.sort(function(a,b){ return (a.ago||0)-(b.ago||0); }); return out; }
function assetLinks(list){ var out=[]; (list||[]).forEach(function(t){ out=out.concat(taskAssetLinks(t)); }); return out; }
/* the one link people actually want: the approved version, else the newest link on the task */
function finalAssetLink(t){ var ls=taskAssetLinks(t); if (!ls.length) return null; var ap=ls.filter(function(l){ return l.kind==="version"&&l.state==="approved"; }); if (ap.length) return ap.sort(function(a,b){ return b.v-a.v; })[0]; var vs=ls.filter(function(l){ return l.kind==="version"; }); if (vs.length) return vs.sort(function(a,b){ return b.v-a.v; })[0]; return ls[0]; }
function assetBadge(t){ if(!taskFeatureVisible(t,"assetCount"))return ""; var n=assetCount(t); return '<span class="acount'+(n?"":" zero")+'" title="Assets produced for this task">'+I.assets.replace('class="i"','style="width:11px;height:11px;stroke:currentColor;fill:none;stroke-width:2"')+n+(typeof driveCountBadge==="function"?driveCountBadge(t):"")+'</span>'; }

/* ---------- auto-hide / auto-archive (Settings → Automation) ---------- */
var AUTOHIDE_DEFAULT={tasks:"month",taskDays:30,projects:"month",projectDays:30};
function autoHideCfg(){ var a=(WS&&WS.autoHide)||{}; return {tasks:a.tasks||AUTOHIDE_DEFAULT.tasks,taskDays:+a.taskDays||AUTOHIDE_DEFAULT.taskDays,projects:a.projects||AUTOHIDE_DEFAULT.projects,projectDays:+a.projectDays||AUTOHIDE_DEFAULT.projectDays}; }
function autoCutoff(mode,days){ if (mode==="month"){ var m=new Date(); m.setDate(1); m.setHours(0,0,0,0); return m; } if (mode==="quarter"){ var q=new Date(); q.setMonth(Math.floor(q.getMonth()/3)*3,1); q.setHours(0,0,0,0); return q; } return new Date(Date.now()-Math.max(1,days)*86400000); }
function closedAt(t){ if(t.completedAt)return new Date(t.completedAt);var events=(t.activity||[]).filter(function(x){return x.k==="approved"||(x.k==="moved"&&x.a&&stageKind(x.a.to)==="closed");}).map(function(x){return new Date(x.createdAt||isoAgo(x.ago||0));}).sort(function(a,b){return b-a;});return events[0]||dateOf(t.due); }
function autoHidden(t){ var c=autoHideCfg(); if (c.tasks==="off"||!t||!isClosed(t)) return false; return closedAt(t)<autoCutoff(c.tasks,c.taskDays); }
function autoHiddenCount(){ return TASKS.filter(function(t){ return !t.hidden&&autoHidden(t); }).length; }
function autoHideLabel(){ var c=autoHideCfg(); return c.tasks==="off"?"off":c.tasks==="month"?"previous months":c.tasks==="quarter"?"previous quarters":"older than "+c.taskDays+" days"; }
function sweepArchiveLocal(){ var c=autoHideCfg(); if (c.projects==="off") return 0; var m=autoCutoff(c.projects,c.projectDays); var n=0; PROJECTS.forEach(function(p){ if (p.status==="done"&&p.completedAt&&new Date(p.completedAt)<m){ p.status="archived"; p.archivedAt=new Date().toISOString(); n++; } }); return n; }
function assigned(id){ var h=0; TASKS.forEach(function(x){ if (isClosed(x)||projArchived(x.proj)) return; var a=assigneesOf(x); if (a.indexOf(id)>=0) h+=x.effort/a.length; }); return Math.round(h); }
function nextId(prefix,list){ var m=100; list.forEach(function(x){ var n=parseInt(String(x.id).replace(/\D/g,""),10); if (n>m) m=n; }); return prefix+(m+1); }
function uid(p){ return (p||"id")+"_"+Date.now().toString(36)+Math.random().toString(36).slice(2,7); }
function A(who,k,agoMin,a){ return {id:uid("act"),who:who,k:k,ago:agoMin||0,a:a||{}}; }
function log(tk,k,a){ tk.activity.push(A(ME,k,0,a)); var o={task:tk.id}; if (a) for (var q in a) o[q]=a[q]; ACTIVITY.unshift(A(ME,k,0,o)); }
function download(name, blob){ var a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download=name; document.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); },500); }
/* A JSON round trip on purpose: for these records (plain JSON) Chromium's structuredClone measured slower (1,550 tasks:
   19 ms against 11 ms), and it would keep undefined, Dates and throw on functions where this drops or flattens them. */
function clone(o){ return JSON.parse(JSON.stringify(o)); }
function replaceInto(target,src){ for (var k in target) if (Object.prototype.hasOwnProperty.call(target,k)) delete target[k]; for (var j in src) target[j]=src[j]; return target; }

/* ---------- permissions (mirror of server/permissions.js — the server is authoritative) ---------- */
var RANK={viewer:0,member:1,team_lead:2,creative_lead:3,admin:4};
function role(){ return person(ME).perm||"member"; }
function has(cap){ var r=role(); if (r==="admin") return true; var ro=byId(ROLES,r); if (ro&&(ro.permissions||[]).indexOf(cap)>=0) return true; return typeof capGrantHas==="function"&&capGrantHas(cap); }   /* the role, then what an admin gave this person on top (cap-grants.js) */
function leadsTeam(tid){ var t=team(tid); return !!(t&&t.lead===ME); }
function teamScoped(t){ return has("edit_team_tasks")&&(leadsTeam(t.team)||teamsOf(ME).indexOf(t.team)>=0); }
/* a draft (a new task closed before it was created) is its maker's to finish or delete — server/permissions.js draftOwner */
function draftMine(t){ return !!(t&&!t._draft&&t.meta&&t.meta.draft&&t.createdBy===ME)&&(has("create_task")||has("create_own_task")); }
var canI={ submitRequest:function(){ return has("submit_request")||has("create_task"); }, manageWorkspace:function(){ return has("manage_workspace"); }, manageTeams:function(){ return has("manage_teams"); }, manageMembers:function(){ return has("manage_members"); }, approveMembers:function(){ return has("approve_members"); }, manageRoles:function(){ return has("manage_roles"); }, createProject:function(){ return has("create_project"); },
  createTask:function(){ return has("create_task")||has("create_own_task"); }, editTask:function(t){ return has("edit_any_task")||teamScoped(t)||(has("edit_own_task")&&(isAssignee(t,ME)||isReviewer(t,ME)))||draftMine(t); },
  assignTask:function(t){ return has("assign_task")||(has("edit_team_tasks")&&leadsTeam(t.team)); }, reviewTask:function(t){ return has("review_any")||(!isAssignee(t,ME)&&(isReviewer(t,ME)||(has("edit_team_tasks")&&leadsTeam(t.team)))); }, deleteTask:function(t){ return has("delete_task")||draftMine(t); },
  decideRequest:function(){ return has("decide_request"); }, manageAssets:function(){ return has("manage_assets"); }, manageKnowledge:function(){ return has("manage_knowledge"); }, viewAnalytics:function(){ return has("view_analytics"); } };

/* ---------- API + hydration (wire docs use ISO dates; the UI works in day offsets / minutes ago) ---------- */
var SESSION={user:null,ws:null,canRegister:true};
function httpStatusMessage(st){ return st===502||st===503?tr("The server could not be reached (")+st+tr("). It may be restarting — try again in a minute."):st===504||st===524?tr("The request took too long (")+st+tr("). Try again; for AI, pick a faster model or a smaller size."):st===413?tr("That upload is too large."):tr("Unexpected server response (HTTP ")+st+")."; }
/* This tab, one page load (Oct 2026). Every request the page sends says which tab sent it (X-ZC-Tab), and the server
   puts it on each live event that request causes, so only the tab that saved skips the echo of its own save
   (liveFromThisTab) while the same person's other tabs and devices take it. Made afresh on each load and kept
   nowhere: sessionStorage would follow a duplicated tab, which is another tab. */
var ZC_TAB=(function(){ var a="abcdefghijklmnopqrstuvwxyz0123456789", s="";
  try{ var b=new Uint8Array(20); crypto.getRandomValues(b); for(var i=0;i<b.length;i++) s+=a.charAt(b[i]%36); }catch(e){ s=""; }
  while(s.length<20) s+=a.charAt(Math.floor(Math.random()*36));
  return s; })();
if(typeof window!=="undefined") window.ZC_TAB=ZC_TAB;
/* a live event caused by a request of this very tab, by the person signed in here: one "by" someone else is never
   skipped, even carrying this tab's id (someone who learnt it could send it to have their changes skipped here) */
function liveFromThisTab(ev){ return !!(ev&&ev.tab&&typeof window!=="undefined"&&window.ZC_TAB&&ev.tab===window.ZC_TAB&&(!ev.by||(typeof ME!=="undefined"&&ev.by===ME))); }
/* the headers that say which tab a request to this server comes from (never sent anywhere else: Google Drive) */
function zcTabHeaders(h){ h=h||{}; if(typeof window!=="undefined"&&window.ZC_TAB) h["X-ZC-Tab"]=window.ZC_TAB; return h; }
function apiFetch(method,path,body){ var h=zcTabHeaders({"Content-Type":"application/json"}); if (SESSION.user&&ME!==SESSION.user.id) h["x-act-as"]=ME; return fetch(API.base+path,{method:method,credentials:"same-origin",headers:h,body:body!==undefined?JSON.stringify(body):undefined}).then(function(r){ if(typeof zcBuildSeen==="function") zcBuildSeen(r.headers.get("X-ZC-Build")); return r.text().then(function(t){ var j; try { j=t?JSON.parse(t):{}; } catch(e){ /* v38: a proxy/CDN error page (HTML) is never shown raw */ j={error:/^\s*</.test(t)?httpStatusMessage(r.status):String(t).slice(0,300)}; } if (r.status===401&&path.indexOf("/api/auth/")<0){ showLogin(j.error||"Please sign in"); } if (!r.ok) throw new Error(j.error||("HTTP "+r.status)); return j; }); }); }
function hTask(d){ var t=clone(d); t.due=offsetFromIso(d.dueDate); t.span=Math.max(1,t.due-offsetFromIso(d.startDate||d.dueDate)); t._dates=[d.startDate||null,t.due,t.span]; t.ago=minAgo(d.createdAt); t.prio=t.prio==="normal"?"medium":(t.prio||"medium"); t.tags=t.tags||[]; t.dependencies=Array.isArray(t.dependencies)?t.dependencies:[]; t.assignees=assigneesOf(t); t.reviewers=reviewersOf(t); t.hidden=!!t.hidden; t.assetCount=Math.max(0,+(d.assetCount||0)); t.labels=Array.isArray(t.labels)?t.labels:[]; t.alsoIn=Array.isArray(t.alsoIn)?t.alsoIn:[]; t.custom=t.custom||{}; t.description=t.description||"";
  /* one copy of what the server sent (t above) is all a task needs: its versions, files, comments and history are
     that copy's own, so each is completed in place — a second copy of every one used to be made here — and nothing
     in t is the server's object (src/v34.js keeps that one as the base of the next save) */
  t.versions=(t.versions||[]).map(function(x){ x.ago=minAgo(x.createdAt); x.decidedAgo=x.decidedAt?minAgo(x.decidedAt):null; return x; }); t.files=(t.files||[]).map(function(x){ x.ago=minAgo(x.createdAt); return x; }); t.comments=(t.comments||[]).map(function(x){ x.ago=minAgo(x.createdAt); x.attachments=x.attachments||[]; return x; }); t.activity=(t.activity||[]).map(function(x){ x.ago=minAgo(x.createdAt); return x; }); return t; }
function dTask(t){ var d=clone(t); d.dueDate=iso(t.due); d.startDate=t._dates&&t._dates[1]===t.due&&t._dates[2]===t.span?t._dates[0]:iso(t.due-(t.span||1)); delete d._dates; d.createdAt=t.createdAt||isoAgo(t.ago); delete d.due; delete d.span; delete d.ago;
  d.versions=t.versions.map(function(v){ var x=clone(v); x.id=x.id||uid("ver"); x.createdAt=v.createdAt||isoAgo(v.ago); x.decidedAt=v.decidedAt||(v.decidedAgo!=null?isoAgo(v.decidedAgo):null); delete x.ago; delete x.decidedAgo; return x; }); d.files=t.files.map(function(f){ var x=clone(f); x.id=x.id||uid("file"); x.createdAt=f.createdAt||isoAgo(f.ago); delete x.ago; return x; });
  d.comments=t.comments.map(function(c){ var x=clone(c); x.id=x.id||uid("cm"); x.createdAt=c.createdAt||isoAgo(c.ago); delete x.ago; return x; }); d.activity=t.activity.map(function(a){ var x=clone(a); x.id=x.id||uid("act"); x.createdAt=a.createdAt||isoAgo(a.ago); delete x.ago; return x; }); return d; }
function hProject(d){ var p=clone(d); p.start=offsetFromIso(d.startDate); p.due=offsetFromIso(d.dueDate); p.milestones=(d.milestones||[]).map(function(m){ return {id:m.id,name:m.name,due:offsetFromIso(m.dueDate),done:!!m.done}; }); p.teams=p.teams||[]; p.team=p.team||[]; p.tags=p.tags||[]; return p; }
function dProject(p){ var d=clone(p); d.startDate=iso(p.start); d.dueDate=iso(p.due); d.milestones=p.milestones.map(function(m){ return {id:m.id||uid("ms"),name:m.name,dueDate:iso(m.due),done:!!m.done}; }); delete d.start; delete d.due; return d; }
function hRequest(d){ var r=clone(d); r.deadline=offsetFromIso(d.deadline); r.ago=minAgo(d.createdAt); r.files=r.files||[]; return r; } function dRequest(r){ var d=clone(r); d.deadline=iso(r.deadline); d.createdAt=r.createdAt||isoAgo(r.ago); delete d.ago; return d; }
function hAsset(d){ var a=clone(d); a.ago=minAgo(d.createdAt); a.tags=a.tags||[]; return a; } function dAsset(a){ var d=clone(a); d.createdAt=a.createdAt||isoAgo(a.ago); delete d.ago; delete d.img; if (a.img&&a.img.length<400000) d.img=a.img; return d; }
function hPage(d){ var k=clone(d); k.ago=minAgo(d.updatedAt); return k; } function dPage(k){ var d=clone(k); delete d.ago; return d; }
function hNotif(d){ var n=clone(d); n.ago=minAgo(d.createdAt); return n; } function hAct(d){ var a=clone(d); a.ago=minAgo(d.createdAt); return a; }
function hCloud(c){ var x=clone(c); x.lastSync=c.lastSyncAt?minAgo(c.lastSyncAt):null; return x; } function dCloud(c){ var x=clone(c); x.lastSyncAt=c.lastSync==null?null:isoAgo(c.lastSync); delete x.lastSync; return x; }
function loadBootstrap(d){ AN=null; ME=d.me.id; API.features=d.features||{}; WS=clone(d.ws); WS.cloud=(WS.cloud||[]).map(hCloud); TEAMS=d.teams; PEOPLE=d.people; WS.people=PEOPLE; PROJECTS=d.projects.map(hProject); TASKS=d.tasks.map(hTask); REQUESTS=[]; ASSET_FOLDERS=d.folders; ASSETS=d.assets.map(hAsset); KNOWLEDGE=d.knowledge.map(hPage); KNOWLEDGE_FOLDERS=(d.knowledgeFolders||[]).slice(); VIEWS=d.savedViews||[]; NOTIFS=d.notifs.map(hNotif); ACTIVITY=d.activity.map(hAct); ROLES=d.roles||[]; CAPS=d.caps||DEMO_CAP_LIST; }
/* the demo workspace's settings and roles: what a served page starts from until the server answers (its records are the
   server's, and the served page carries no more of the demo than this, build.js), and the start of loadDemo */
function loadDemoSettings(D){ WS=clone(D.ws); WS.workflow=clone(D.workflow); WS.briefTemplates=clone(D.briefTemplates); WS.customFields=clone(D.customFields); WS.tags=D.tags.slice(); WS.cloud=clone(D.cloud); ROLES=D.roles.map(function(r){ return {id:r[0],name:r[1],description:r[2],permissions:DEMO_CAPS[r[0]]||[],system:true}; }); CAPS=DEMO_CAP_LIST; AN=null; }
function loadDemo(){ var D=CREATIVE_OS_DEMO; loadDemoSettings(D); TEAMS=clone(D.teams); PEOPLE=clone(D.people); WS.people=PEOPLE;
  PROJECTS=clone(D.projects).map(function(p){ p.milestones=p.milestones.map(function(m){ m.id=uid("ms"); return m; }); if (p.status==="done") p.completedAt=isoAgo(Math.max(1,-p.due)*1440); return p; }); sweepArchiveLocal(); TASKS=clone(D.tasks).map(function(t,ti){ t.sort=(ti+1)*1000; t.versions.forEach(function(v){ v.id=uid("ver"); if (v.state!=="pending"){ v.decidedBy=t.reviewer; v.decidedAgo=Math.max(30,v.ago-300); } }); t.files.forEach(function(f){ f.id=uid("file"); }); var cidx={}; t.comments.forEach(function(c,i){ c.id="cm_"+t.id+"_"+(i+1); cidx["c"+(i+1)]=c.id; }); t.comments.forEach(function(c){ if (c.parent) c.parent=cidx[c.parent]||null; }); t.activity.forEach(function(a){ a.id=uid("act"); }); t.createdAt=isoAgo((t.activity.find(function(a){ return a.k==="created"; })||{ago:t.span*1440}).ago); return t; });
  REQUESTS=[]; ASSET_FOLDERS=clone(D.folders); ASSETS=clone(D.assets); KNOWLEDGE=clone(D.knowledge); KNOWLEDGE_FOLDERS=[]; KNOWLEDGE.forEach(function(k){if(!KNOWLEDGE_FOLDERS.some(function(f){return f.name===k.folder;}))KNOWLEDGE_FOLDERS.push({id:uid("kf"),name:k.folder,nameId:"",sort:KNOWLEDGE_FOLDERS.length+1});}); VIEWS=clone(D.savedViews); NOTIFS=clone(D.notifs).map(function(n){ n.id=uid("nt"); return n; }); ACTIVITY=clone(D.activity).map(function(a){ a.id=uid("act"); return a; }); }
/* the whole demo workspace, for a served page that found no API (a static host): the page carries only its settings */
function demoDataLoad(){ if(CREATIVE_OS_DEMO.tasks||typeof CREATIVE_OS_DEMO_SRC!=="string") return Promise.resolve();
  return new Promise(function(done){ var s=document.createElement("script"); s.src=CREATIVE_OS_DEMO_SRC; s.onload=s.onerror=function(){ done(); }; document.head.appendChild(s); }); }
function setConn(){ var el=document.getElementById("conn"); el.className="conn"+(API.on?"":" off"); document.getElementById("connTxt").textContent=API.on?tr("Connected"):tr("Demo · changes are not saved"); }
/* v31 boot. Served over http(s) the app never falls back to the offline demo because of a
   slow or failing network: v30 switched to "Demo mode" (demo user picker, nothing saved)
   whenever /api/auth/session took longer than 4 s. Demo mode is now used only for the
   standalone file (file:) or a static host with no API (404 / non-JSON). While the
   session loads, demo identity and counters stay hidden (html.zc-booting). */
function boot(){ if(typeof zcI18nBoot==="function"&&zcI18nBoot(boot)) return; /* in Indonesian, once its words are here (src/i18n.js) */ var served=/^https?:$/.test(location.protocol); API.serving=served; API.demo=!served; if(served) document.documentElement.classList.add("zc-booting");
  var coverLabel=document.querySelector("#bootCover .boot-loader-label"); if(coverLabel) coverLabel.textContent=tr("Loading…");
  if(served){ loadDemoSettings(CREATIVE_OS_DEMO); dropDemoRecords(); } else loadDemo(); applyTheme(); applyShell(); renderScreen(true);
  /* the session (and the workspace) asked for while the page was loading, src/head.html: taken once */
  var early=window.ZC_EARLY||{}, asked=early.session, earlyBoot=early.bootstrap; early.session=early.bootstrap=null;
  var ctrl=new AbortController(); var timer=setTimeout(function(){ ctrl.abort(); if(asked&&early.ctrl) early.ctrl.abort(); },served?20000:4000);
  (asked||fetch("/api/auth/session",{credentials:"same-origin",signal:ctrl.signal})).then(function(r){ clearTimeout(timer); if (!r.ok){ var e=new Error("session "+r.status); e.demo=r.status===404; throw e; } return r.json().catch(function(){ var e=new Error("not an API"); e.demo=true; throw e; }); }).then(function(s){ API.on=true; API.serving=false; SESSION.user=s.user; SESSION.ws=s.workspace; SESSION.canRegister=s.canRegister; SESSION.approvalRequired=!!s.approvalRequired; SESSION.teams=Array.isArray(s.teams)?s.teams:[]; if (s.workspace){ WS.name=s.workspace.name; WS.logo=s.workspace.logo; WS.logoImg=s.workspace.logoImg; } if (!s.user){ bootSignedIn(null); document.documentElement.classList.remove("zc-booting"); return showLogin(); } ME=s.user.id; var act=null; try { act=localStorage.getItem("cos.actAs"); } catch(e){} if (act&&s.user.perm==="admin") ME=act; if (earlyBoot&&ME===s.user.id) BOOT_PENDING=earlyBoot.then(bootstrapReply,function(){ return apiFetch("GET","/api/bootstrap"); }); return afterLogin(); }).catch(function(e){ clearTimeout(timer); if (served&&!(e&&e.demo)&&!API.on) return bootUnreachable(e); API.on=false; API.serving=false; API.demo=true; SESSION.user=null;
    var demo=function(){ document.documentElement.classList.remove("zc-booting"); if(served){ if(CREATIVE_OS_DEMO.tasks) loadDemo(); applyTheme(); applyShell(); } setConn(); showLogin(); };
    if (served) return demoDataLoad().then(demo); demo(); }); }
/* this browser was signed in (cos.signedIn, the account's id): src/head.html then asks for the workspace at once */
function bootSignedIn(id){ try { if (id) localStorage.setItem("cos.signedIn",id); else { localStorage.removeItem("cos.signedIn"); localStorage.removeItem("cos.signedInLang"); } } catch(e){} }
/* The workspace on its way: asked for while the page loaded (boot), or by view-memory.js before it reads the tab's
   design (bootstrapSoon), so the two run side by side. afterLogin takes it, or asks. */
var BOOT_PENDING=null;
function bootstrapSoon(){ if (!BOOT_PENDING){ BOOT_PENDING=apiFetch("GET","/api/bootstrap"); BOOT_PENDING.catch(function(){}); } }
/* an answer to /api/bootstrap fetched without apiFetch, read the way apiFetch reads one */
function bootstrapReply(r){ if(typeof zcBuildSeen==="function") zcBuildSeen(r.headers.get("X-ZC-Build")); return r.text().then(function(t){ var j; try { j=t?JSON.parse(t):{}; } catch(e){ j={error:/^\s*</.test(t)?httpStatusMessage(r.status):String(t).slice(0,300)}; } if (r.status===401){ showLogin(j.error||"Please sign in"); } if (!r.ok) throw new Error(j.error||("HTTP "+r.status)); return j; }); }
/* the pictures the page shows later (the user menu's flag, the Google Drive logo), fetched once it is quiet, so they are there at once */
function bootWarmAssets(){ [FLAG_EN,typeof DRIVE_LOGO_DATA==="string"?DRIVE_LOGO_DATA:""].forEach(function(u){ if (/^\/assets\//.test(u)){ var im=new Image(); im.src=u; } }); }
var BOOT_RETRY={n:0,t:null};
function bootUnreachable(e){ document.documentElement.classList.add("zc-booting"); document.body.classList.add("auth"); var wait=Math.min(30,5*Math.pow(2,BOOT_RETRY.n));
  document.getElementById("content").innerHTML='<div class="authwrap"><div class="authcard" role="alert"><h2 class="auth-title">'+tr("Can't reach the ZenCrevia server")+'</h2><p class="hint" style="margin:0 0 14px">'+tr("Check your connection. Nothing has been lost; the app will try again automatically.")+'</p><p class="hint" id="bootRetryIn" style="margin:0 0 14px"></p><button class="btn primary" style="width:100%;justify-content:center;padding:11px" onclick="bootRetryNow()">'+tr("Try again now")+'</button></div></div>';
  var left=wait, el=document.getElementById("bootRetryIn"); clearInterval(BOOT_RETRY.t);
  bootCoverDone();
  BOOT_RETRY.t=setInterval(function(){ left--; if(el) el.textContent=tr("Retrying in")+" "+left+" s"; if(left<=0) bootRetryNow(); },1000); if(el) el.textContent=tr("Retrying in")+" "+left+" s"; }
function bootRetryNow(){ clearInterval(BOOT_RETRY.t); BOOT_RETRY.n++; document.body.classList.remove("auth"); boot(); }
/* Set by the router when the URL names a screen it is about to render itself. */
var BOOT_SKIP_RENDER=false;
function afterLogin(){ var asked=BOOT_PENDING; BOOT_PENDING=null; return (asked||apiFetch("GET","/api/bootstrap")).then(function(d){ loadBootstrap(d); if (SESSION.user) bootSignedIn(SESSION.user.id); setTimeout(bootWarmAssets,2000); restoreLanguagePreference();
    /* the person's own language may be Indonesian on a browser that showed English: drawn once its words are here (src/i18n.js) */
    var shown=function(){ document.body.classList.remove("auth"); setConn(); applyTheme(); applyShell(); document.documentElement.classList.remove("zc-booting"); S.screen="home";
    /* Refreshing on any other screen used to paint Home first and replace it a moment later — a
       whole dashboard's worth of flicker. The router knows from the URL where we are going before
       this runs, so it asks to skip this first paint and renders once. */
    if(!BOOT_SKIP_RENDER) renderScreen(false);
    BOOT_SKIP_RENDER=false; requestAnimationFrame(function(){ requestAnimationFrame(bootCoverDone); }); setTimeout(showOnboardingIfNeeded,180); };
    return typeof zcI18nFor==="function"?zcI18nFor(UI_LANG,shown):shown(); }).catch(function(e){ if (SESSION.user&&ME!==SESSION.user.id&&/act as|Unknown/i.test(e.message)) { ME=SESSION.user.id; try { localStorage.removeItem("cos.actAs"); } catch(x){} return afterLogin(); } document.documentElement.classList.remove("zc-booting"); bootCoverDone(); fail(e,"Couldn't load the workspace: "+e.message); throw e; }); }
function reloadAll(){ if (!API.on) return Promise.resolve(); return apiFetch("GET","/api/bootstrap").then(function(d){ loadBootstrap(d); applyTheme(); applyShell(); refresh(); }); }
function actAs(id){ if (API.on&&!(API.features&&API.features.impersonation)) return toast("User switching is disabled on this server","bad"); if (API.on&&!(SESSION.user&&SESSION.user.perm==="admin")) return toast("Only admins can act as another member","bad"); ME=id; try { localStorage.setItem("cos.actAs",id); } catch(e){} closePops(); if (API.on){ reloadAll().then(function(saved){ if(saved===false)return false; if(typeof wqSurfaces==="function")wqSurfaces(); toast(ME===SESSION.user.id?"Back to your own account":"Now acting as "+person(ME).name+" — permissions are checked by the server"); }); } else { applyShell(); refresh(); if(typeof wqSurfaces==="function")wqSurfaces(); toast("Now acting as "+person(ME).name); } }
function signOut(){ closePops(); if (!API.on){ SESSION.user=null; return showLogin(); } apiFetch("POST","/api/auth/logout",{pushEndpoint:(window.PWA&&PWA.endpoint)||undefined}).then(function(saved){ if(saved===false)return false; SESSION.user=null; try { localStorage.removeItem("cos.actAs"); } catch(e){} bootSignedIn(null); showLogin(); }).catch(function(e){ fail(e); }); }
function userMenuHtml(){ var me=person(ME); var r=byId(ROLES,me.perm); var isAdminSession=!API.on||((API.features&&API.features.impersonation)&&SESSION.user&&SESSION.user.perm==="admin"); var h='<div class="mh">Signed in as</div><div style="padding:6px 10px 8px;display:flex;gap:10px;align-items:center">'+av(ME,"lg")+'<div><div style="font-weight:700">'+esc(me.name)+'</div><div class="hint">'+esc(me.role)+' · '+esc(r?r.name:me.perm)+(API.on&&SESSION.user&&ME!==SESSION.user.id?' · acting as (you are '+esc(SESSION.user.name)+')':'')+'</div></div></div>';
  h+='<button onclick="closePops();go(\'team\',\''+ME+'\')">'+I.user+tr("My profile")+'</button>'+(API.on?'<button onclick="closePops();changePasswordModal()">'+I.lock+tr("Change password")+'</button>':'')+'<div class="mh">'+tr("Language")+'</div><div class="menu-language">'+languagePicker()+'</div>'+'<div class="mh">AI</div>'+'<button data-tour="ai-hub" onclick="closePops();go(\'aihub\')">'+I.sparkle+'AI Hub</button>'+'<button onclick="closePops();go(\'aigallery\')">'+I.gallery+'AI Gallery</button>'+'<button onclick="closePops();aiChatToggle(true)">'+I.sparkle+'AI Intelligence</button>'+'<div class="mh">Workspace</div>'+WorkspaceQuest.profileEntry()+'<button data-tour="nav-knowledge" onclick="closePops();go(\'knowledge\')">'+I.knowledge+tr("Knowledge")+'</button>'+'<button onclick="closePops();go(\'settings\',\'layout\')">'+I.grid+tr("Menu & home layout")+'</button>'+'<button onclick="closePops();go(\'settings\',\'profile\')">'+I.settings+tr("Settings")+'</button>';
  if (isAdminSession) h+='<div class="mh">Switch user</div>'+Object.keys(PEOPLE).map(function(id){ var p=PEOPLE[id]; var rr=byId(ROLES,p.perm); return '<button onclick="actAs(\''+id+'\')">'+av(id)+'<span style="flex:1">'+esc(p.name)+(id===ME?" ✓":"")+'</span><span class="hint">'+esc(rr?rr.name:p.perm)+'</span></button>'; }).join("")+(API.on&&canI.manageWorkspace()?'<button onclick="closePops();resetDemo()">'+I.sync+'Reset demo data</button>':'');
  return h+'<div class="mh"></div><button onclick="signOut()" style="color:var(--color-danger)">'+I.x+tr("Sign out")+'</button>'; }
function resetDemo(){ confirmModal("Reset the database?","Re-seeds the demo workspace. Everything you changed will be lost.",function(){ apiFetch("POST","/api/reset",{}).then(function(saved){ if(saved===false)return false; return reloadAll(); }).then(function(saved){ if(saved===false)return false; toast("Demo data restored"); }).catch(function(e){ toast(e.message,"bad"); }); },true); }

/* ---------- persistence (optimistic UI → server mutation → reconcile / rollback, §40–41) ---------- */
function fail(e,msg){ console.error(e); toast(msg||("Couldn't save: "+e.message),"bad"); }
/* ---------- one redraw for what happened, not one per step (Oct 2026) ----------
   A save drew everything at once and again when the server answered; a bulk edit did so for every task, and a live
   update for every task it fetched. With 1,500 tasks each of those is seconds. requestRefresh() asks for the redraw
   instead: whatever asks before the next frame is drawn once, then (refresh() still draws at once, and answers what
   was waiting). o.bg: a redraw from elsewhere, drawn through bgRedraw (src/live-redraw.js) so what is typed stays —
   one asked for by the person's own action wins. o.drawer: only the open task's panel has anything new. While the
   tab is hidden nothing is drawn; it is drawn once when the tab is shown again, as a redraw from elsewhere. */
var RR={raf:0,all:false,drawer:false,own:false,hidden:false};
function rrHidden(){ return typeof document!=="undefined"&&!!document.hidden; }
function requestRefresh(o){ o=o||{}; if(o.drawer) RR.drawer=true; else RR.all=true; if(!o.bg) RR.own=true;
  if(rrHidden()){ RR.hidden=true; return; }
  if(!RR.raf) RR.raf=(typeof requestAnimationFrame==="function"?requestAnimationFrame:function(f){ return setTimeout(f,16); })(refreshNow); }
function refreshNow(){ RR.raf=0; if(rrHidden()){ RR.hidden=true; return; } var all=RR.all, dr=RR.drawer, own=RR.own; RR.all=RR.drawer=RR.own=false;
  if(!all&&!dr) return; var draw=all?refresh:function(){ if(S.drawerTask) renderDrawer(); };
  if(!own&&typeof bgRedraw==="function") bgRedraw(draw); else draw(); }
/* refresh() draws everything: nothing asked for before it waits any more */
function refreshTaken(){ if(RR.raf){ (typeof cancelAnimationFrame==="function"&&typeof requestAnimationFrame==="function"?cancelAnimationFrame:clearTimeout)(RR.raf); RR.raf=0; } RR.all=RR.drawer=RR.own=RR.hidden=false; }
if(typeof document!=="undefined"&&document.addEventListener) document.addEventListener("visibilitychange",function(){ if(rrHidden()||!RR.hidden) return; RR.hidden=false; RR.own=false; if(RR.all||RR.drawer) requestRefresh({bg:true,drawer:!RR.all}); });
/* Several saves drawn as one (a bulk edit): each answer says what it needs, and it is drawn once all have answered */
function refreshBatch(){ var b={scope:"",open:true,
  need:function(s){ if(!s) return; if(!b.open) return requestRefresh(s==="drawer"?{drawer:true}:null); if(s==="all"||!b.scope) b.scope=s; },
  done:function(){ if(!b.open) return; b.open=false; if(b.scope) requestRefresh(b.scope==="drawer"?{drawer:true}:null); },
  wait:function(list){ Promise.all(list.map(function(p){ return Promise.resolve(p).catch(function(){}); })).then(b.done); return b; }}; return b; }
/* What the server's copy of a task changes on screen, against the copy drawn: "" nothing (it kept what was sent —
   when each thing was read or done, the moment of the save and the merge note aside), "drawer" only the history,
   which the server writes itself and only the task's open panel draws, "all" anything else. Its dates are compared
   as drawn (due, span): a task without a due date is drawn as due today, and its first save stores today. */
var TASK_SIG_SKIP={ago:1,decidedAgo:1,createdAt:1,decidedAt:1,updatedAt:1,_merged:1};
function taskSig(v){ if(v===null||typeof v!=="object") return v===undefined||typeof v==="function"?undefined:JSON.stringify(v);
  if(typeof v.toJSON==="function") return JSON.stringify(v);
  if(Array.isArray(v)) return "["+v.map(function(x){ var s=taskSig(x); return s===undefined?"null":s; }).join(",")+"]";
  var out=[]; Object.keys(v).sort().forEach(function(k){ if(TASK_SIG_SKIP[k]) return; var s=taskSig(v[k]); if(s!==undefined) out.push(JSON.stringify(k)+":"+s); }); return "{"+out.join(",")+"}"; }
function taskRedrawNeed(drawn,fresh){ if(!drawn||!fresh) return "all"; var x={activity:null,dueDate:null,startDate:null}, a=Object.assign({},drawn,x), b=Object.assign({},fresh,x);
  if(taskSig(a)!==taskSig(b)) return "all";
  return S.drawerTask===fresh.id&&taskSig(drawn.activity||[])!==taskSig(fresh.activity||[])?"drawer":""; }
function taskRedrawFor(need,o){ if(!need) return; if(o&&o.batch) return o.batch.need(need); requestRefresh(need==="drawer"?{drawer:true}:null); }
function persistTask(tk,snapshot,o){ if (!API.on||tk._draft) return Promise.resolve(tk); return apiFetch("PUT","/api/tasks/"+tk.id,dTask(tk)).then(function(d){ var fresh=hTask(d), need=taskRedrawNeed(tk,fresh); replaceInto(tk,fresh); AN=null; taskRedrawFor(need,o); return tk; }).catch(function(e){ if (snapshot) replaceInto(tk,snapshot); taskRedrawFor("all",o); fail(e,"Couldn't update task. "+e.message); throw e; }); }
function editTaskWith(tk,fn,o){ var snap=clone(tk); fn(tk); requestRefresh(); return persistTask(tk,snap,o).catch(function(){return false;}); }
function moveTask(tk,op,applyLocal){ var snap=clone(tk); applyLocal(tk); requestRefresh(); if (tk._draft) return Promise.resolve(tk); if (!API.on){ log(tk,op.type==="MOVE_TASK_STATUS"?"moved":"edited",op.type==="MOVE_TASK_STATUS"?{from:snap.status,to:tk.status}:{what:"position"}); return Promise.resolve(tk); }
  return apiFetch("POST","/api/tasks/"+tk.id+"/move",op).then(function(d){ var fresh=hTask(d), need=taskRedrawNeed(tk,fresh); replaceInto(tk,fresh); taskRedrawFor(need);
    /* a task moved to another stage — from the panel, the board, a list or in bulk: everyone it concerns
       hears of it, and so do its watchers */
    if(op.type==="MOVE_TASK_STATUS"&&snap.status!==tk.status) notifyMoved(tk);
    return tk; }).catch(function(e){ replaceInto(tk,snap); requestRefresh(); fail(e,"Couldn't update task. Please try again. ("+e.message+")"); return false; }); }
/* A new task joins the lists with the number the server gave it. The number a browser proposes is
   only a guess (a deleted task's number is never given out again), so showing the task before the
   answer showed a number that could change a moment later — and anything that read it got the wrong one. */
function createTask(tk){ if (!API.on){ TASKS.push(tk); refresh(); return Promise.resolve(tk); } tk._creating=true; return apiFetch("POST","/api/tasks",dTask(tk)).then(function(d){ delete tk._creating; replaceInto(tk,hTask(d)); for(var i=TASKS.length-1;i>=0;i--) if(TASKS[i]!==tk&&TASKS[i].id===tk.id) TASKS.splice(i,1); /* a live update that arrived first */ if(TASKS.indexOf(tk)<0) TASKS.push(tk); refresh(); return tk; }).catch(function(e){ delete tk._creating; refresh(); fail(e,"Couldn't create task. "+e.message); throw e; }); }
function deleteTaskById(id){ var i=TASKS.findIndex(function(t){ return t.id===id; }); if (i<0) return Promise.resolve(); var bk=TASKS[i], linked=TASKS.filter(function(t){return (t.dependencies||[]).some(function(d){return d.taskId===id;});}).map(function(t){return {id:t.id,deps:clone(t.dependencies||[])};}); TASKS.splice(i,1); TASKS.forEach(function(t){t.dependencies=(t.dependencies||[]).filter(function(d){return d.taskId!==id;});}); refresh(); if (!API.on) return Promise.resolve(); return apiFetch("DELETE","/api/tasks/"+id).catch(function(e){ TASKS.splice(i,0,bk); linked.forEach(function(x){var t=task(x.id);if(t)t.dependencies=x.deps;}); refresh(); fail(e,"Couldn't delete task. "+e.message); return false; }); }
function persistProject(p,isNew){ if (!API.on) return Promise.resolve(); return apiFetch(isNew?"POST":"PUT",isNew?"/api/projects":"/api/projects/"+p.id,dProject(p)).then(function(list){ PROJECTS=list.map(hProject); refresh(); }).catch(function(e){ fail(e); reloadAll().catch(function(){}); return false; }); }
function deleteProjectById(id){ PROJECTS=PROJECTS.filter(function(p){ return p.id!==id; }); TASKS=TASKS.filter(function(t){ if(t.proj===id){ var rest=(t.alsoIn||[]).filter(function(x){ return x!==id; }); if(!rest.length) return false; t.proj=rest[0]; t.alsoIn=rest.slice(1); } else if((t.alsoIn||[]).indexOf(id)>=0) t.alsoIn=t.alsoIn.filter(function(x){ return x!==id; }); return true; }); refresh(); if (API.on) apiFetch("DELETE","/api/projects/"+id).catch(function(e){ fail(e); reloadAll(); }); }
function persistTeam(t,isNew){ if (!API.on) return Promise.resolve(); return apiFetch(isNew?"POST":"PUT",isNew?"/api/teams":"/api/teams/"+t.id,t).then(function(list){ TEAMS=list; refresh(); }).catch(function(e){ fail(e); reloadAll().catch(function(){}); return false; }); }
function persistTeamOrder(){ if (!API.on) return; apiFetch("POST","/api/teams/reorder",{ids:activeTeams().map(function(t){ return t.id; })}).catch(function(e){ fail(e); reloadAll(); }); }
function persistPerson(id,isNew){ if (!API.on) return Promise.resolve(); var p=clone(PEOPLE[id]); return apiFetch(isNew?"POST":"PUT",isNew?"/api/members":"/api/members/"+id,Object.assign({id:id},p)).then(function(d){ PEOPLE=d.people||d; WS.people=PEOPLE; refresh(); }).catch(function(e){ fail(e); reloadAll().catch(function(){}); return false; }); }
function persistMemberTeam(id,teamId,isPrimary,fromTeamId){ if (!API.on) return Promise.resolve(); return apiFetch("POST","/api/members/"+id+"/team",{teamId:teamId,isPrimary:!!isPrimary,fromTeamId:fromTeamId||null}).then(function(d){ PEOPLE=d; WS.people=PEOPLE; refresh(); }).catch(function(e){ fail(e,"Couldn't update team membership. "+e.message); reloadAll(); }); }
function removeMemberTeam(id,teamId){ if (!API.on) return Promise.resolve(); return apiFetch("DELETE","/api/members/"+id+"/team/"+teamId).then(function(d){ PEOPLE=d; WS.people=PEOPLE; refresh(); }).catch(function(e){ fail(e); reloadAll(); }); }
function persistWS(){ applyTheme(); applyShell(); if (!API.on) return Promise.resolve(); var d=clone(WS); delete d.people; d.cloud=(WS.cloud||[]).map(dCloud); return apiFetch("PUT","/api/workspace",d).catch(function(e){ fail(e,"Couldn't save settings. "+e.message); reloadAll().catch(function(){}); return false; }); }
function persistRequest(r,isNew){ if (!API.on) return Promise.resolve(); return apiFetch(isNew?"POST":"PUT",isNew?"/api/requests":"/api/requests/"+r.id,dRequest(r)).then(function(list){ REQUESTS=list.map(hRequest); refresh(); }).catch(function(e){ fail(e); reloadAll(); }); }
function persistAsset(a,isNew){ if (!API.on) return Promise.resolve(); return apiFetch(isNew?"POST":"PUT",isNew?"/api/assets":"/api/assets/"+a.id,dAsset(a)).then(function(list){ var imgs={}; ASSETS.forEach(function(x){ if (x.img) imgs[x.id]=x.img; }); ASSETS=list.map(hAsset); ASSETS.forEach(function(x){ if (!x.img&&imgs[x.id]) x.img=imgs[x.id]; }); refresh(); }).catch(function(e){ fail(e); reloadAll().catch(function(){}); return false; }); }
function deleteAssetById(id){ ASSETS=ASSETS.filter(function(a){ return a.id!==id; }); refresh(); if (API.on) apiFetch("DELETE","/api/assets/"+id).catch(function(e){ fail(e); reloadAll(); }); }
function persistFolder(f){ if (!API.on) return Promise.resolve(); return apiFetch("POST","/api/folders",f).then(function(list){ ASSET_FOLDERS=list; refresh(); }).catch(function(e){ fail(e); return false; }); }
function persistFolderEdit(f){ if (!API.on) return Promise.resolve(); return apiFetch("PUT","/api/folders/"+encodeURIComponent(f.id),{name:f.name,type:f.type}).then(function(list){ ASSET_FOLDERS=list; refresh(); }).catch(function(e){ fail(e); reloadAll().catch(function(){}); return false; }); }
/* the folder goes; its assets stay in the library, without a folder */
function deleteFolderById(id){ ASSET_FOLDERS=ASSET_FOLDERS.filter(function(f){ return f.id!==id; }); ASSETS.forEach(function(a){ if(a.folder===id) a.folder=null; }); if(S.assetFolder===id) S.assetFolder="all"; refresh(); if (API.on) apiFetch("DELETE","/api/folders/"+encodeURIComponent(id)).then(function(list){ ASSET_FOLDERS=list; refresh(); }).catch(function(e){ fail(e); reloadAll().catch(function(){}); }); }
function persistPage(k,isNew){ if (!API.on) return Promise.resolve(); return apiFetch(isNew?"POST":"PUT",isNew?"/api/knowledge":"/api/knowledge/"+k.id,dPage(k)).then(function(list){ KNOWLEDGE=list.map(hPage); refresh(); }).catch(function(e){ fail(e); reloadAll().catch(function(){}); return false; }); }
function deletePageById(id){ KNOWLEDGE=KNOWLEDGE.filter(function(k){ return k.id!==id; }); refresh(); if (API.on) apiFetch("DELETE","/api/knowledge/"+id).catch(function(e){ fail(e); reloadAll(); }); }
function persistKnowledgeFolder(f){ if(!API.on)return Promise.resolve(f); return apiFetch("POST","/api/knowledge-folders",f).then(function(list){KNOWLEDGE_FOLDERS=list;refresh();return f;}).catch(function(e){fail(e);reloadAll();return false;}); }
function deleteKnowledgeFolderById(id){ var f=byId(KNOWLEDGE_FOLDERS,id); if(!f)return; KNOWLEDGE.forEach(function(k){if(k.folder===f.name){k.folder="General";if(k.translations&&k.translations.id&&k.translations.id.folder===f.nameId)k.translations.id.folder="Umum";}}); KNOWLEDGE_FOLDERS=KNOWLEDGE_FOLDERS.filter(function(x){return x.id!==id;}); refresh(); if(API.on)apiFetch("DELETE","/api/knowledge-folders/"+id).then(function(d){KNOWLEDGE_FOLDERS=d.folders||[];KNOWLEDGE=(d.knowledge||[]).map(hPage);refresh();}).catch(function(e){fail(e);reloadAll();}); }
function persistView(v,isNew){ if (!API.on) return Promise.resolve(); return apiFetch(isNew?"POST":"PUT",isNew?"/api/views":"/api/views/"+v.id,v).then(function(list){ VIEWS=list; refresh(); }).catch(function(e){ fail(e); return false; }); }
function deleteViewById(id){ VIEWS=VIEWS.filter(function(v){ return v.id!==id; }); if (S.activeView===id) S.activeView=null; refresh(); if (API.on) apiFetch("DELETE","/api/views/"+id).catch(function(e){ fail(e); }); }
function notify(k,recipients,t,entityType){ var rs=(Array.isArray(recipients)?recipients:[recipients]).filter(function(r){ return r&&r!==ME; }); if (!rs.length) return; if (API.on){ apiFetch("POST","/api/notifications",{k:k,recipients:rs,t:t,entityType:entityType||"task"}).catch(function(){}); } else { rs.forEach(function(r){ if (r===ME) NOTIFS.unshift({id:uid("nt"),k:k,who:ME,t:t,ago:0,read:false,createdAt:new Date().toISOString()}); }); syncNotifDot(); } }
/* Everyone a task concerns: who does it, who reviews it, and who owns it (the one who created it). Each
   event tells all of them — it used to reach only the assignee (or only the reviewer), so the owner and
   the reviewers never heard a task had moved, been approved or sent back. Never the one acting. */
function taskPeople(tk,roles){ var out=[]; if(!tk) return out; (roles||["assignees","reviewers","owner"]).forEach(function(r){ (r==="assignees"?assigneesOf(tk):r==="reviewers"?reviewersOf(tk):r==="owner"?[tk.createdBy]:[]).forEach(function(id){ if(id&&id!==ME&&PEOPLE[id]&&out.indexOf(id)<0) out.push(id); }); }); return out; }
function notifyTask(k,tk,roles){ if(!tk||tk._draft) return; notify(k,taskPeople(tk,roles),tk.id); }
/* A task moved to another stage. Into a review stage its reviewers are asked to review it (a kind that is
   emailed); everyone else it concerns, and its watchers, hear it moved. */
function notifyMoved(tk){ if(!tk||tk._draft) return; var rv=stageKind(tk.status)==="review"?taskPeople(tk,["reviewers"]):[], rest=taskPeople(tk).filter(function(id){ return rv.indexOf(id)<0; });
  if(rv.length) notify("review",rv,tk.id); if(rest.length) notify("status",rest,tk.id);
  var told=rv.concat(rest), ws=((tk.meta&&tk.meta.watchers)||[]).filter(function(u){ return u!==ME&&told.indexOf(u)<0; }); if(ws.length) notify("watch",ws,tk.id); }
/* v18: events that land on ME (impersonation in demo, or the server stream) also go through the delivery pipeline */
function notifyMe(k,who,t){ var n={id:uid("nt"),k:k,who:who,t:t,ago:0,read:false,createdAt:new Date().toISOString()}; NOTIFS.unshift(n); syncNotifDot(); renderNav(); if (typeof deliverLegacyNotif==="function"&&typeof notifToast==="function"){ var r=deliverLegacyNotif(n); if(r&&r.delivered!==false&&!r.push) notifToast(n); } }
function notifyInvolved(k,tk,extra){ notify(k,assigneesOf(tk).concat(reviewersOf(tk)).concat(extra||[]),tk.id); }
function logWorkspace(k,entityType,entityId,a){ ACTIVITY.unshift(A(ME,k,0,a)); if (API.on&&entityType!=="project") apiFetch("POST","/api/activity",{k:k,entityType:entityType,entityId:entityId,a:a}).catch(function(){}); }

/* ---------- toast / popover / menu / modal ---------- */
function toast(msg,kind){ var el=document.createElement("div"); el.className="toast "+(kind||"ok"); el.textContent=tr(msg); var box=document.getElementById("toasts"); while (box.children.length>3) box.firstChild.remove(); box.appendChild(el); setTimeout(function(){ el.style.opacity="0"; el.style.transition="opacity .25s"; setTimeout(function(){ el.remove(); },260); },kind==="bad"?4200:2400); }
/* v18.1: popovers flip above the anchor when there is no room below (composer, task picker, message menus near the bottom) and never leave the viewport */
function place(el,anchor){ var r=anchor.getBoundingClientRect(); var w=el.offsetWidth, h=el.offsetHeight, vw=window.innerWidth, vh=window.innerHeight, align=el.getAttribute("data-align")||"";
  /* vertical: below the anchor, or directly above it when the bottom of the viewport is in the way */
  var top=r.bottom+6; if(top+h>vh-8){ var above=r.top-6-h; top=above>=8?above:Math.max(8,vh-8-h); }
  /* horizontal: right-aligned to the anchor (top-bar menus), unless that would push the popover away from
     a left-side anchor — then left-aligned; data-align="left" forces left alignment (composer pickers) */
  var left=(align==="left"||align==="anchor")?r.left:r.right-w; if(align!=="left"&&align!=="anchor"&&left<8) left=r.left; var scope=anchor.closest&&anchor.closest("#drawer,.modal"); if(scope&&align==="anchor"){var sr=scope.getBoundingClientRect();left=Math.max(sr.left+10,Math.min(left,sr.right-w-10));} left=Math.max(8,Math.min(left,vw-w-12));
  el.style.top=top+"px"; el.style.left=left+"px"; if(h>vh-16){ el.style.maxHeight=(vh-16)+"px"; el.style.overflowY="auto"; } }
function openPop(id,anchor){ var pop=document.getElementById(id); var was=pop.classList.contains("open"); closePops(); if (was) return; pop.classList.add("open"); place(pop,anchor); if (id==="themePop") renderQuickTheme(); if (id==="notifPop") renderNotifs(); localizeVisibleText(pop); }
function openMenu(id,anchor,html,align){ var m=document.getElementById(id); var same=m.classList.contains("open")&&m._anchor===anchor; closePops(); if (same){m._anchor=null;return;} if (align) m.setAttribute("data-align",align); else m.removeAttribute("data-align"); if (html!==undefined) m.innerHTML=html; localizeVisibleText(m); if(id==="ctxMenu"){ m.className="menu"; m.onkeydown=null; } /* v19.6 variant classes (status-menu, emoji-menu, profile-pop…) never leak into the next menu; nor do the keys of one that set its own (the task settings menu's Esc gave its button the focus from any menu opened after it, the panel closed or not) */ m.classList.add("open");m._anchor=anchor;place(m,anchor); if(id==="userMenu")setTimeout(wqRepositionForProfileMenu,0); }
function ctxMenu(anchor,html,align){ openMenu("ctxMenu",anchor,html,align); }
function closePops(){ var ps=document.querySelectorAll(".pop.open,.menu.open"); for (var i=0;i<ps.length;i++){ps[i].classList.remove("open");if(!ps[i].contains(document.activeElement))ps[i]._anchor=null;} }
/* A control that repaints its own menu (the panel-position row) has already been
   detached from the document by the time this listener runs, and closest() on a
   detached node finds nothing — which used to read as "clicked outside" and shut
   the menu the instant a layout was chosen. Ignore clicks whose target is gone. */
document.addEventListener("click",function(e){ if (e.target&&e.target.isConnected===false) return; if (!e.target.closest(".pop") && !e.target.closest(".menu") && !e.target.closest(".iconbtn") && !e.target.closest("[data-menu]") && !e.target.closest("#meBtn")) closePops(); });
/* Escape closes only the innermost open thing (the owner's rule, Oct 2026). One press closes an open picker, popover,
   menu or dropdown (the @mention list and the emoji panel too) and nothing else, the focus back on what opened it; the
   next press closes a dialog if one is open (or the AI chat), the one after that the task panel. Inside the panel a
   press used to close the picker and the whole panel with it: this handler ran whatever the picker had done.
   A layer with an Escape of its own marks the press as used (preventDefault, or stops it); a used press is left alone
   here. The open layers are looked at before any handler runs (the capture below), because a picker that closes
   itself is gone by the time the press gets here: a press that found one open closes only that one. A layer element
   can carry its own close (_escClose: the picker, the tag picker, the kind dropdown, a toolbar dropdown, the command
   palette); the menus and popovers are closePops()'s, the focus back on their _anchor. An inline picker (in a
   dialog) is part of the dialog and goes with it. */
var ESC_LAYERS=".pop.open,.menu.open:not(.ep-inline),.pillsel-custom.open,#tagPickPop.open,#scrKdd:not([hidden]),#palette,.link-card.open";
function escLayerOpen(){ var l=document.querySelectorAll(ESC_LAYERS); for (var i=l.length-1;i>=0;i--) if (l[i].getClientRects().length) return l[i]; return null; }
/* the focus back on el (what opened a layer just closed) when it was in that layer or has fallen to the page */
function escFocusBack(el,layer){ var a=document.activeElement; if (!el||typeof el.focus!=="function"||!el.isConnected) return; if (a&&a!==document.body&&a.isConnected&&!(layer&&layer.contains(a))) return; try{ el.focus({preventScroll:true}); }catch(e){} }
function escCloseLayer(l){ if (!l) return; if (typeof l._escClose==="function") return l._escClose(); var back=l._anchor; closePops(); if (back&&back.getAttribute&&back.getAttribute("aria-expanded")==="true") back.setAttribute("aria-expanded","false"); escFocusBack(back,l); }
window.addEventListener("keydown",function(e){ if (e.key==="Escape") e._escLayer=escLayerOpen(); },true);
document.addEventListener("keydown",function(e){ if (e.key==="Escape"&&!e.defaultPrevented){ var l=escLayerOpen(); if (l||e._escLayer){ e.preventDefault(); escCloseLayer(l); } else if (document.getElementById("modalWrap").classList.contains("open")){ closePops(); closeModal(); } else if (typeof AI_CHAT!=="undefined"&&AI_CHAT.open){ closePops(); aiChatToggle(false); } else { closePops(); closeDrawer(); } } if ((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="k"){ e.preventDefault(); if(window.innerWidth<=980)toggleSearchBar(true); else document.getElementById("searchInput").focus(); } });
/* Put the cursor in a field once a dialog or panel has drawn — unless the person already went to
   another field in the meantime. A delayed focus used to pull the cursor back, and what was typed
   or pasted landed in the wrong field (a version's note ended up inside its link). el: an element
   or an id. */
function focusSoon(el,ms){ var before=document.activeElement; setTimeout(function(){ var t=typeof el==="string"?document.getElementById(el):el; if(!t||!t.isConnected) return; var a=document.activeElement;
  if(a&&a!==before&&a!==t&&(a.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))) return;
  t.focus(); },ms||40); }
/* menus and popovers float above dialogs (src/v38.css), so a dialog closes any left open */
function openModal(title,body,foot,lg){ closePops(); if(typeof tagPickerClose==="function") tagPickerClose(); var m=document.getElementById("modal"); m.className="modal"+(lg?" lg":""); m.innerHTML='<div class="modal-head"><h3>'+tr(title)+'</h3><span class="spacer"></span><button class="iconbtn" onclick="closeModal()" aria-label="'+attr(tr("Close"))+'">'+I.x+'</button></div><div class="modal-body">'+body+'</div>'+(foot?'<div class="modal-foot">'+foot+'</div>':''); localizeVisibleText(m); document.getElementById("modalWrap").classList.add("open"); var f=m.querySelector("input:not([data-nofocus]),textarea:not([data-nofocus]),select:not([data-nofocus])"); if (f) focusSoon(f,50); }
function closeModal(){ document.getElementById("modalWrap").classList.remove("open"); }
function confirmModal(title,text,onok,danger){ window._confirmCb=onok; openModal(title,'<p>'+text+'</p>','<button class="btn" onclick="closeModal()">'+tr("Cancel")+'</button><button class="btn '+(danger?"danger":"primary")+'" onclick="closeModal();window._confirmCb()">'+tr(danger?"Delete":"Confirm")+'</button>'); }
function val(id){ var el=document.getElementById(id); return el?el.value.trim():""; }
function require(ids){ var ok=true; ids.forEach(function(id){ var el=document.getElementById(id); if (!el) return; var f=el.closest(".field"); var bad=!el.value.trim(); if (f) f.classList.toggle("invalid",bad); if (bad) ok=false; }); return ok; }
function fieldHtml(id,label,inner,err){ return '<div class="field" id="f_'+id+'"><label for="'+id+'">'+tr(label)+'</label>'+inner+'<div class="err">'+tr(err||"Required")+'</div></div>'; }
function selectHtml(id,opts,cur,extra){ return '<select id="'+id+'" '+(extra||"")+'>'+opts.map(function(o){ var v=typeof o==="string"?o:o[0]; var l=typeof o==="string"?o:o[1]; return '<option value="'+attr(v)+'"'+(v===cur?" selected":"")+'>'+esc(l)+'</option>'; }).join("")+'</select>'; }
function peopleOpts(){ return Object.keys(PEOPLE).filter(function(k){ return !PEOPLE[k].stakeholder; }).map(function(k){ return [k,PEOPLE[k].name]; }); }
function teamOpts(withNone){ return (withNone?[["","No team"]]:[]).concat(activeTeams().map(function(t){ return [t.id,t.name]; })); }

/* ---------- per-person preferences (dashboard cards, nav menu) ---------- */
function myPrefs(){ var p=PEOPLE[ME]; if (!p) return {}; p.prefs=p.prefs||{}; if (!p.prefs._loaded){ try { var l=JSON.parse(localStorage.getItem("cos.prefs."+ME)||"null"); if (l) for (var k in l) if (p.prefs[k]===undefined) p.prefs[k]=l[k]; } catch(e){} p.prefs._loaded=true; } return p.prefs; }
function saveMyPrefs(){ var p=PEOPLE[ME]; if (!p) return; var c=clone(p.prefs||{}); delete c._loaded; try { localStorage.setItem("cos.prefs."+ME,JSON.stringify(c)); } catch(e){} if (API.on){ var body=clone(p); body.prefs=c; return apiFetch("PUT","/api/members/"+ME+"?prefsOnly=1",Object.assign({id:ME},body)).catch(function(){}); } return Promise.resolve(); }
function detectedShortcutStyle(){var platform="";try{platform=(navigator.userAgentData&&navigator.userAgentData.platform)||navigator.platform||navigator.userAgent||"";}catch(e){}return /Mac|iPhone|iPad|iPod/i.test(platform)?"mac":"ctrl";}
function shortcutStyle(){var pref=(myPrefs().shortcutStyle||"auto");return pref==="mac"?"mac":pref==="ctrl"?"ctrl":detectedShortcutStyle();}
function shortcutModifier(){return shortcutStyle()==="mac"?"⌘":"Ctrl";}
function shortcutCombo(key){return shortcutModifier()+(shortcutStyle()==="mac"?" ":" + ")+key;}
function shiftCombo(key){return shortcutStyle()==="mac"?"⇧ "+key:"Shift + "+key;}
function syncShortcutHints(){var el=document.getElementById("searchShortcut");if(el)el.textContent=shortcutModifier()+" K";}
function setShortcutStyle(value){var p=myPrefs();p.shortcutStyle=["auto","ctrl","mac"].indexOf(value)>=0?value:"auto";saveMyPrefs();syncShortcutHints();if(S.drawerTask)renderDrawer();if(S.screen==="settings")renderScreen(false);toast(tr("Shortcut display updated"));}

/* ---------- language: English by default, Indonesian per person ---------- */
var FLAG_EN="__FLAG_EN_DATA__", FLAG_ID="__FLAG_ID_DATA__", UI_LANG=(function(){try{return localStorage.getItem("cos.language")==="id"?"id":"en";}catch(e){return "en";}})();
/* The Indonesian dictionary, UI_ID (Oct 2026, performance stage 3). It is written here and in the UI_ID blocks of every
   file, as always, but the served page does not carry it: build.js (build-i18n.js) takes every block out of the code,
   adds them up as the page would into /assets/i18n-id.<hash>.json, and has the line after this one read
   ZC_I18N.lazy() instead of its {...}. The words are then here when Indonesian is needed, and only then: asked for by
   the head's early script when this browser shows Indonesian (src/head.html), else when someone chooses it or exports
   in it (src/i18n.js zcI18nLoad); boot(), afterLogin() and setLanguage() wait for them before drawing anything in
   Indonesian. ready: UI_ID holds them — from the start when this file is loaded as written (tests), in the standalone
   file (ZC_I18N_INLINE, build.js), or when the early request had answered before this line ran. */
var ZC_I18N={ready:true,src:"",loading:null,late:false,lazy:function(){ var w=typeof window!=="undefined"?window:{}, Z=w.ZC_EARLY||{}, d=w.ZC_I18N_INLINE||Z.i18nData||null; this.ready=!!d; this.src=/^\/assets\//.test(Z.i18nSrc||"")?Z.i18nSrc:""; return d||{}; }};
var UI_ID={"Brand Mode":"Mode Brand","Home":"Beranda","My Tasks":"Task saya","Projects":"Project","Calendar":"Kalender","Teams":"Tim","Assets":"Aset","Knowledge":"Knowledge","Analytics":"Analitik","Notifications":"Notifikasi","Settings":"Pengaturan","My profile":"Profil saya","Sign out":"Keluar","Signed in as":"Masuk sebagai","Language":"Bahasa","English":"Inggris","Indonesian":"Indonesia","AI Hub":"AI Hub","AI Intelligence":"Asisten AI","Menu & home layout":"Menu & tata letak","Change password":"Ubah password","Log in":"Masuk","Register":"Daftar","Sign in":"Masuk","Create account":"Buat akun","Email":"Email","Password":"Password","Full name":"Nama lengkap","Job title":"Jabatan","Team":"Tim","Workspace join code":"Kode bergabung workspace","Continue":"Lanjutkan","Recent setting":"Pengaturan terakhir","Generation history":"Riwayat generate","Preview":"Pratinjau","Use settings":"Gunakan pengaturan","Restore recent":"Kembalikan pengaturan terbaru","Current":"Saat ini","Creative setup":"Pengaturan kreatif","Properties":"Properti","Canvas":"Kanvas","Save preset":"Simpan preset","Generate visual":"Buat visual","Open AI keys":"Buka kunci AI","Tasks":"Task","Project":"Project","Filters":"Filter","Clear all":"Hapus semua","Search":"Cari","Add Google Font":"Tambah Google Font","Dashboard":"Dashboard","New task":"Task baru","New project":"Project baru","View all":"Lihat semua","Due today":"Tenggat hari ini","Overdue":"Terlambat","In review":"Dalam review","Save to assets":"Simpan ke aset","Download PNG":"Unduh PNG","Edit":"Edit","Preview mode":"Mode pratinjau"};
Object.assign(UI_ID,{"My tasks":"Task saya","waiting for you":"perlu kamu review","done tasks":"task selesai","previous months":"bulan-bulan sebelumnya","last":"dalam","weeks":"minggu","of":"dari","open":"belum selesai","Tasks completed":"Task selesai","Tasks created":"Task dibuat","Overdue now":"Terlambat saat ini","Avg completion":"Rata-rata penyelesaian","Revision rate":"Tingkat revisi","Approval rate":"Tingkat persetujuan","Approval time":"Waktu persetujuan","Team utilization":"Pemakaian kapasitas tim","Throughput — created vs completed":"Pergerakan task — dibuat vs selesai","Created":"Dibuat","Completed":"Selesai","Overdue tasks per week":"Task terlambat per minggu","Average completion time (days)":"Rata-rata waktu penyelesaian (hari)","Days":"Hari","Revision requests ÷ versions uploaded":"Permintaan revisi ÷ versi yang diunggah","customizable":"dapat disesuaikan","this week":"minggu ini","across teams":"di seluruh tim","all projects":"semua project","Active":"Aktif","Archived":"Diarsipkan","All":"Semua","At risk":"Berisiko","Done":"Selesai","Owner":"Pemilik","People":"Orang","Status":"Status","Deadline":"Tenggat","Progress":"Progres","Google Drive settings":"Pengaturan Google Drive","Asset library":"Pustaka aset","Brand library":"Pustaka brand","Link Google Drive":"Tautkan Google Drive","Upload asset":"Unggah aset","All assets":"Semua aset","Brand assets":"Aset brand","Cloud-linked":"Terhubung cloud","New folder":"Folder baru","Storage":"Penyimpanan data","Filter by name or tag…":"Filter berdasarkan nama atau tag…","shown":"ditampilkan","Grid":"Tabel","List":"Daftar","Finish":"Selesai","Creative report":"Laporan kreatif","Tasks CSV":"CSV task","PowerPoint report":"Laporan PowerPoint","Excel workbook":"Buku kerja Excel","Assets delivered":"Aset terkirim","Assets in production":"Aset dalam produksi"});
/* Interface copy only. User names, task names, campaign names and entered content are never matched here. */
Object.assign(UI_ID,{"Search everything…":"Cari di seluruh workspace…","Connecting…":"Menghubungkan…","Quick theme":"Tema cepat","All settings":"Semua pengaturan","Mark all read":"Tandai semua sudah dibaca","Export report":"Ekspor laporan","PowerPoint deck (.pptx)":"Deck PowerPoint (.pptx)","Excel workbook (.xlsx)":"Workbook Excel (.xlsx)","Tasks as CSV":"Task sebagai CSV","Workspace":"Workspace","Backup (.json)":"Cadangan (.json)","Print / PDF":"Cetak / PDF","Accent":"Warna aksen","Appearance":"Tampilan","Light":"Terang","Dark":"Gelap","System":"Sistem","Density":"Kerapatan","Comfortable":"Nyaman","Compact":"Ringkas","Theme":"Tema","Export":"Ekspor","Menu":"Menu","Members":"Anggota","Member":"Anggota","New team":"Tim baru","Edit team":"Edit tim","All teams":"Semua tim","Board":"Papan","Utilization":"Pemakaian kapasitas","Open tasks":"Task belum selesai","Tasks in this team":"Task di tim ini","Workload":"Beban kerja","Workload by person":"Beban kerja per orang","Stakeholders":"Pemangku kepentingan","No stakeholders":"Belum ada pemangku kepentingan","No members yet — drag someone here":"Belum ada anggota. Seret anggota ke sini.","No tasks for this team":"Tidak ada task untuk tim ini","Assign a team on any task.":"Pilih tim pada task untuk menambahkannya ke sini.","Add member":"Tambah anggota","Make primary":"Jadikan tim utama","Remove from team":"Hapus dari tim","Capacity":"Kapasitas","Edit member":"Edit anggota","Assigned tasks":"Task yang ditugaskan","Nothing assigned":"Belum ada task","Free capacity — assign something from the board.":"Masih ada kapasitas — tetapkan task dari papan.","Reviewing":"Sedang di-review","Nothing to review":"Tidak ada yang perlu di-review","No completed tasks yet":"Belum ada task selesai","Mine":"Milik saya","Sort":"Urutkan","Manual":"Manual","Due date":"Tenggat","Priority":"Prioritas","Assignee":"Penanggung jawab","Assignees":"Penanggung jawab","Reviewer":"Reviewer","Reviewers":"Reviewer","Group":"Grup","None":"Tidak ada","Fields":"Kolom","Views":"Tampilan","Timeline":"Linimasa","Kanban":"Kanban","Reverse sort":"Balik urutan","Remove":"Hapus","Apply":"Terapkan","Cancel":"Batal","Save":"Simpan","Create":"Buat","Delete":"Hapus","Rename":"Ganti nama","Duplicate":"Duplikat","Close":"Tutup","Back":"Kembali","Next":"Berikutnya","Previous":"Sebelumnya","From":"Dari","To":"Sampai","Today":"Hari ini","Tomorrow":"Besok","This week":"Minggu ini","Next week":"Minggu depan","Custom due range":"Rentang tenggat kustom","Filters combine with AND. Save the result as a view to reuse it.":"Filter digabungkan dengan aturan DAN. Simpan hasilnya sebagai tampilan untuk digunakan kembali.","Saved views":"Tampilan tersimpan","No saved views yet":"Belum ada tampilan tersimpan","This view":"Tampilan ini","Save as new view":"Simpan sebagai tampilan baru","Save current view":"Simpan tampilan saat ini","Update":"Perbarui","Exit view":"Keluar dari tampilan","Visible columns":"Kolom yang ditampilkan","Save view":"Simpan tampilan","Saves the current view type, filters, sort, grouping and visible fields.":"Menyimpan jenis tampilan, filter, urutan, pengelompokan, dan kolom yang sedang dipakai.","Name":"Nama","Title":"Judul","Description":"Deskripsi","Objective":"Tujuan","Background":"Latar belakang","Audience":"Audiens","Deliverables":"Deliverable","Key message":"Pesan utama","Copy":"Copy","Platform":"Platform","Dimensions":"Dimensi","Brand requirements":"Ketentuan brand","Mandatory elements":"Elemen wajib","References":"Referensi","Additional notes":"Catatan tambahan","Start":"Mulai","Due":"Tenggat","Estimate":"Estimasi","Assets produced":"Aset yang dihasilkan","Tags":"Tag","Labels":"Label","Label":"Label","Add":"Tambah","Add task":"Tambah task","Add project":"Tambah project","Add milestone":"Tambah milestone","Milestones":"Milestone","Save changes":"Simpan perubahan","Archive":"Arsipkan","Unarchive":"Keluarkan dari arsip","Hide task":"Sembunyikan task","Unhide task":"Tampilkan task","Duplicate task":"Duplikat task","Delete task":"Hapus task","Export task (.csv)":"Ekspor task (.csv)","Task details":"Detail task","No description.":"Tidak ada deskripsi.","Creative brief":"Brief kreatif","No creative brief yet":"Belum ada brief kreatif","Add a structured brief so the designer does not have to guess.":"Tambahkan brief terstruktur agar desainer memiliki arahan yang jelas.","Complete":"Lengkap","Not set":"Belum diatur","Save brief":"Simpan brief","Versions & approval":"Versi & persetujuan","Files & references":"File & referensi","No versions uploaded yet":"Belum ada versi yang diunggah","Upload the first version or link an existing file from Google Drive — the preview and approval flow work for both.":"Unggah versi pertama atau tautkan file dari Google Drive — keduanya dapat dipratinjau dan diproses untuk persetujuan.","Upload version":"Unggah versi","Upload new version":"Unggah versi baru","Link Google Drive version":"Tautkan versi Google Drive","Full view":"Tampilan penuh","Download":"Unduh","Approved":"Disetujui","Pending review":"Menunggu review","Revision requested":"Perlu revisi","Request revision":"Minta revisi","Approve":"Setujui","Submit for review":"Kirim untuk review","Version":"Versi","Final":"Final","Reason":"Alasan","Specific feedback":"Masukan spesifik","Revision priority":"Prioritas revisi","High":"Tinggi","Medium":"Sedang","Urgent":"Mendesak","Comment":"Komentar","Comments":"Komentar","Reply":"Balas","Post":"Kirim","Attach":"Lampirkan","Internal":"Internal","Stakeholder-visible":"Stakeholder","No comments yet":"Belum ada komentar","Activity":"Aktivitas","Open":"Buka","Open final asset":"Buka aset final","Attach from library":"Lampirkan dari pustaka","Upload images":"Unggah gambar","Upload file":"Unggah file","Upload reference images":"Unggah gambar referensi","Google Drive":"Google Drive","Connected":"Terhubung","Not connected":"Belum terhubung","Configure Google Drive":"Konfigurasi Google Drive","Open detailed guide":"Buka panduan lengkap","Quick setup":"Pengaturan cepat","Search pages…":"Cari halaman…","Pinned":"Disematkan","Favorites":"Favorit","New page":"Halaman baru","No pages yet":"Belum ada halaman","Create the first page of your creative wiki.":"Buat halaman pertama untuk wiki kreatifmu.","Folder":"Folder","Favorite":"Favorit","Pin":"Sematkan","Page saved":"Halaman disimpan","Delete page?":"Hapus halaman?","This cannot be undone.":"Tindakan ini tidak bisa dibatalkan.","Confirm":"Konfirmasi","Guidelines & icons":"Panduan & ikon","Recent uploads":"Unggahan terbaru","Google Drive setup":"Pengaturan Google Drive","Project overview":"Ringkasan project","Project health":"Kesehatan project","On track":"Sesuai rencana","Needs attention":"Perlu ditindaklanjuti","Calendar view":"Tampilan kalender","Month":"Bulan","Week":"Minggu","Day":"Hari","Previous month":"Bulan sebelumnya","Next month":"Bulan berikutnya","unread":"belum dibaca","Preferences":"Preferensi","AI image generation":"Generate gambar AI","Prompt":"Prompt","Reference image":"Gambar referensi","Template":"Template","Banner size":"Ukuran banner","Custom size":"Ukuran kustom","Headline":"Judul utama","Subheadline":"Subjudul","Button":"Tombol","Badge":"Badge","Logo":"Logo","Disclaimer":"Disclaimer","Layer":"Layer","Layers":"Layer","Add layer":"Tambah layer","Text":"Teks","Image":"Gambar","Solid color":"Warna tunggal","Gradient":"Gradasi","Opacity":"Opasitas","Font":"Font","Font size":"Ukuran font","Text color":"Warna teks","Text outline":"Garis tepi teks","Drop shadow":"Bayangan","Safe zone":"Area aman","Reset":"Atur ulang","Undo":"Urungkan","Redo":"Ulangi","Generate":"Buat","History":"Riwayat","No generation history yet":"Belum ada riwayat generate","Use this setting":"Gunakan pengaturan ini","Restore":"Pulihkan","Save as preset":"Simpan sebagai preset","No API key yet":"Belum ada API key","Go to AI settings":"Buka pengaturan AI","General":"Umum","Automation":"Otomatisasi","Integrations":"Integrasi","Theme & appearance":"Tema & tampilan","Typography":"Tipografi","Account":"Akun","Security":"Keamanan","Permissions":"Izin","Role":"Peran","Roles":"Peran","Invite":"Undang","Invite member":"Undang anggota","Save settings":"Simpan pengaturan","Changes saved":"Perubahan disimpan","Required":"Wajib","Optional":"Opsional","Loading…":"Memuat…","Error":"Terjadi kesalahan","Try again":"Coba lagi"});
Object.assign(UI_ID,{"Creative pipeline":"Alur kerja kreatif","KPI cards":"Kartu KPI","My priorities":"Prioritas saya","Needs your review":"Perlu di-review","Team workload":"Beban kerja tim","Active projects":"Project aktif","Upcoming deadlines":"Tenggat mendatang","Inbox — new requests":"Kotak masuk — permintaan baru","Recent activity":"Aktivitas terbaru","Customize layout":"Atur tampilan","Tick what you want to see, then press Apply. Nothing changes until you do. This is yours alone — it does not affect anyone else on the team.":"Pilih bagian yang ingin kamu lihat, lalu tekan Terapkan. Tidak ada yang berubah sebelum kamu menerapkannya. Pengaturan ini hanya untukmu dan tidak memengaruhi anggota tim lain.","Cards on my home":"Kartu di beranda saya","Top menu":"Menu atas","Select all":"Pilih semua","Presets":"Preset","Reset to default":"Kembalikan ke bawaan","Choose which cards and menu items you see":"Pilih kartu dan menu yang ingin ditampilkan","Customize":"Atur tampilan","New request":"Permintaan baru","Asset links":"Tautan aset","Auto-hidden":"Disembunyikan otomatis","No tasks assigned to you":"Belum ada task untukmu","Try another stage or clear the filter.":"Coba tahap lain atau hapus filter.","Check team workload — someone may need a hand.":"Periksa beban kerja tim — mungkin ada rekan yang membutuhkan bantuan.","Nothing waiting for your review":"Tidak ada task yang perlu di-review","Work submitted to a review stage shows up here.":"Pekerjaan yang dikirim ke tahap review akan muncul di sini.","Nothing due this week":"Tidak ada tenggat minggu ini","Inbox is empty":"Kotak masuk kosong","Requests are tasks in the first stage without an assignee. Anyone can submit one.":"Permintaan adalah task pada tahap awal yang belum memiliki penanggung jawab. Siapa pun dapat mengirimkannya.","Drag cards to rearrange; hover a card for width, minimize and hide. Your layout is saved to your account.":"Seret kartu untuk mengatur urutannya; arahkan kursor ke kartu untuk mengubah lebar, menciutkan, atau menyembunyikannya. Tata letak tersimpan di akunmu.","Analytics are for leads and admins":"Analitik tersedia untuk lead dan admin","Ask a creative lead for the report — or switch user in the top-right menu to see it.":"Minta laporannya ke Creative Lead — atau ganti pengguna lewat menu kanan atas untuk melihatnya.","Refresh":"Muat ulang","Time in status (days)":"Waktu di setiap status (hari)","Teams — utilization":"Tim — pemakaian kapasitas","Top blockers":"Hambatan utama","No current blockers":"Tidak ada hambatan saat ini","All active tasks are ready to move.":"Semua task aktif siap dilanjutkan.","Project progress & remaining work":"Progres project & pekerjaan tersisa","Deadline risk":"Risiko tenggat","Pipeline snapshot":"Ringkasan alur kerja","Open in Tasks":"Buka di Task","Clear":"Hapus","Half width":"Setengah lebar","Full width":"Lebar penuh","Expand":"Perluas","Minimize":"Ciutkan","Hide from my dashboard":"Sembunyikan dari dashboard saya","No active projects":"Tidak ada project aktif","no deadline":"tanpa tenggat","past deadline":"melewati tenggat","left":"tersisa","Demo series":"Data demo","Computed live from the database":"Dihitung langsung dari database","brief → approved":"brief → disetujui","tasks sent back":"task dikembalikan","latest version approved":"versi terbaru disetujui","review → decision":"review → keputusan"});
Object.assign(UI_ID,{"pages":"halaman","folders":"folder","updated":"diperbarui"});
Object.assign(UI_ID,{"assets":"aset","brand assets":"aset brand","linked from Google Drive":"ditautkan dari Google Drive","projects":"project","at risk":"berisiko","drag rows to reorder":"seret baris untuk mengubah urutan","Summary":"Ringkasan","Task assets":"Aset task","Weekly":"Mingguan","Pipeline":"Alur kerja","Yes":"Ya","No":"Tidak","Days to due":"Hari menuju tenggat","Effort (h)":"Usaha (jam)","Final asset link":"Tautan aset final","All asset links":"Semua tautan aset","Latest version state":"Status versi terbaru","Metric":"Metrik","Value":"Nilai","Note":"Catatan","Report date":"Tanggal laporan","Range":"Rentang","Open tasks now":"Task belum selesai saat ini","In review now":"Dalam review saat ini","Avg completion (days)":"Rata-rata penyelesaian (hari)","Revision rate (%)":"Tingkat revisi (%)","Approval rate (%)":"Tingkat persetujuan (%)","Avg approval time (h)":"Rata-rata waktu persetujuan (jam)","Team utilization (%)":"Pemakaian kapasitas tim (%)","Scope":"Cakupan","Assets produced (total)":"Total aset yang dihasilkan","Asset links attached":"Tautan aset terlampir","Assets per completed task":"Aset per task selesai","Stage":"Tahap","Kind":"Jenis","Color":"Warna","Capacity (h)":"Kapasitas (jam)","Assigned (h)":"Ditugaskan (jam)","Avg completion (d)":"Rata-rata penyelesaian (hari)","Approval time (h)":"Waktu persetujuan (jam)"});
/* Longer instructional copy and form labels. These are deliberately complete phrases so
   user-created titles, campaign names, and descriptions are never rewritten. */
Object.assign(UI_ID,{
  "Workspace, theme, workflow, automation, layout, people, roles, teams, integrations":"Workspace, tema, alur kerja, otomatisasi, tata letak, anggota, peran, tim, dan integrasi",
  "read-only for your role":"peranmu hanya dapat melihat pengaturan",
  "Workflow stages":"Tahap alur kerja","Brief templates":"Template brief","Custom fields":"Kolom kustom","AI & integrations keys":"Kunci API & integrasi","AI & integrations":"AI & integrasi","Automation & auto-hide":"Otomatisasi & sembunyikan otomatis","Roles & permissions":"Peran & izin","Notifications & email":"Notifikasi & email","Cloud storage":"Penyimpanan cloud","Backup & data":"Cadangan & data",
  "Square image, at least 256 × 256 px, JPG/PNG/WebP under 2 MB — it is downscaled to 256 px in the browser.":"Gunakan gambar persegi minimal 256 × 256 px dalam format JPG/PNG/WebP di bawah 2 MB — sistem akan mengecilkannya menjadi 256 px di browser.",
  "Change photo":"Ganti foto","Upload photo":"Unggah foto","Email (used to sign in)":"Email (untuk masuk)","Permission role":"Peran izin","Capacity (h / week)":"Kapasitas (jam / minggu)","No team yet":"Belum ada tim","Save profile":"Simpan profil","Enter a valid email":"Masukkan alamat email yang valid","Profile saved":"Profil disimpan","Only an admin can change someone else’s photo":"Hanya admin yang dapat mengubah foto orang lain","Keep the photo under 2 MB":"Ukuran foto maksimal 2 MB","Photo removed":"Foto dihapus",
  "API endpoint":"Alamat API","Default model":"Model bawaan","API key":"Kunci API","House style appended to every prompt":"Gaya brand untuk setiap prompt","Test connection":"Uji koneksi","Powers AI Hub. The key is stored on the server and never sent to the browser; in demo mode it stays in this browser only.":"Menjalankan AI Hub. Kunci disimpan di server dan tidak pernah dikirim ke browser; dalam mode demo, kunci hanya tersimpan di browser ini.","Leave blank to keep the existing key. Type clear to remove it.":"Biarkan kosong untuk mempertahankan kunci yang ada. Ketik clear untuk menghapusnya.","Powers the assistant behind the button in the bottom-right corner. Without a key it still answers from workspace data in local mode, but only for questions it recognises.":"Menjalankan asisten di tombol kanan bawah. Tanpa kunci, asisten tetap menjawab dari data workspace dalam mode lokal, tetapi hanya untuk pertanyaan yang dikenali.","Provider":"Penyedia","Extra system instructions":"Instruksi tambahan","Gemini uses the official GenerateContent endpoint. Availability and free-tier limits depend on the Google AI project.":"Gemini menggunakan API generateContent resmi. Ketersediaan model dan batas paket gratis mengikuti project Google AI.",
  "This logo appears on AI Hub previews and downloaded visuals. It uses the same workspace logo so your brand stays consistent.":"Logo ini muncul pada pratinjau AI Hub dan visual yang diunduh. Logo mengikuti logo workspace agar brand tetap konsisten.","Upload a PNG, JPG, WebP, or SVG logo. A short text logo is used until you upload one.":"Unggah logo PNG, JPG, WebP, atau SVG. Sebelum logo diunggah, aplikasi menampilkan inisial workspace.","Upload company logo":"Unggah logo perusahaan","AI Hub brand logo":"Logo brand di AI Hub",
  "What people pick from at the top of the brief in AI Hub. A template fills the whole form — brief, style, negative prompt, size, layout and the text fields — so nobody starts from a blank box.":"Pilihan yang tersedia di bagian atas brief AI Hub. Template mengisi seluruh formulir — brief, gaya, negative prompt, ukuran, tata letak, dan kolom teks — sehingga pengguna tidak perlu memulai dari kosong.","You are on the built-in set; editing one creates your own copy.":"Kamu sedang memakai template bawaan; mengedit salah satunya akan membuat salinan milikmu.","Brief (becomes the prompt)":"Brief (menjadi prompt)","Template name":"Nama template","Style keywords":"Kata kunci gaya","Avoid":"Hindari","Call to action":"Ajakan bertindak","Background fallback":"Latar cadangan","Accent / CTA":"Aksen / CTA","Logo position":"Posisi logo","Safe-zone margin (%)":"Margin area aman (%)","Custom width (px)":"Lebar kustom (px)","Custom height (px)":"Tinggi kustom (px)","Keep text and logo away from edges or social-media interface overlays. 8–10% is a good starting point.":"Beri jarak teks dan logo dari tepi gambar agar tidak tertutup tombol media sosial. Coba margin 8–10%.","New prompt template":"Template prompt baru","Edit prompt template":"Edit template prompt","Save template":"Simpan template","Delete template?":"Hapus template?","It disappears from the picker in AI Hub.":"Template akan hilang dari pilihan AI Hub.",
  "The one-tap prompts under the assistant, and in its ✨ menu. Good templates are the difference between people using the assistant and ignoring it.":"Prompt sekali klik di bawah asisten dan pada menu ✨. Template yang baik membuat asisten lebih mudah digunakan.","Button label":"Label tombol","Prompt sent to the assistant":"Prompt yang dikirim ke asisten","The workspace snapshot is attached automatically — just write the question.":"Data workspace disertakan otomatis. Cukup tulis pertanyaannya.","New chat template":"Template percakapan baru","Edit chat template":"Edit template percakapan","It disappears from the assistant's quick prompts.":"Template akan hilang dari prompt cepat asisten.",
  "from completed tasks":"dari task yang selesai","planned on open tasks":"direncanakan pada task yang belum selesai","attached to tasks":"terlampir pada task","assigned to you":"ditugaskan kepadamu","need to ship":"perlu dikirim","act now":"perlu ditangani","all clear":"aman","just now":"baru saja",
  "Good morning":"Selamat pagi","Good afternoon":"Selamat siang","Good evening":"Selamat malam","waiting for your review":"menunggu review-mu","due today":"tenggat hari ini","overdue":"terlambat","completed this week":"selesai minggu ini",
  "Cloud location":"Lokasi cloud","No file chosen":"Belum ada file dipilih","Link and preview":"Tautkan & pratinjau","Open Google Drive settings":"Buka pengaturan Google Drive","Connect your workspace to Google Drive":"Hubungkan workspace ke Google Drive","Keep every original file in Drive while ZenCrevia manages its link and preview.":"Simpan setiap file asli di Drive, sementara ZenCrevia mengelola tautan dan pratinjaunya.","One connection for all workspace uploads":"Satu koneksi untuk semua unggahan workspace","Upload new files to Drive":"Unggah file baru ke Drive","Allow link previews for collaborators":"Izinkan pratinjau tautan untuk kolaborator","Set up Google Drive step by step":"Atur Google Drive langkah demi langkah","Google Drive setup for beginners":"Panduan Google Drive untuk pemula","What happens after connection?":"Apa yang terjadi setelah terhubung?","Quick troubleshooting":"Pemecahan masalah cepat",
  "Objective / project brief":"Tujuan / brief project","Project settings":"Pengaturan project","Project needs attention.":"Project perlu perhatian.","Review overdue tasks":"Review task terlambat","Done projects are archived automatically the month after completion; archived ones stay fully accessible.":"Project selesai akan diarsipkan otomatis pada bulan berikutnya; project arsip tetap dapat diakses sepenuhnya.",
  "Drag rows to reorder (Manual sort) or drop them on a group header to change status, team, assignee, project or priority. Click a status or priority to change it.":"Seret baris untuk mengurutkan ulang (urut manual), atau lepaskan pada judul grup untuk mengubah status, tim, penanggung jawab, project, atau prioritas. Klik status atau prioritas untuk mengubahnya.","Every cell writes straight to the task record — the same one Kanban, Calendar and Timeline show.":"Setiap sel langsung memperbarui data task yang sama dengan yang tampil di Kanban, Kalender, dan Linimasa.","A view over task dates — drag a task to another day to reschedule it":"Tampilan berdasarkan tanggal task — seret task ke hari lain untuk menjadwalkan ulang","No tasks match the current filters.":"Tidak ada task yang sesuai dengan filter saat ini.","Drop a card here":"Letakkan kartu di sini",
  "deadline":"tenggat","Project / task":"Project / task","Drop a task here or create one.":"Letakkan task di sini atau buat task baru.",
  "Optional: write the exact prompt for this generation":"Opsional: tulis prompt yang ingin dipakai untuk gambar ini","Text colour is set inside each text layer so headline, button, badge, and disclaimer stay independent.":"Warna teks diatur di masing-masing layer teks agar judul, tombol, badge, dan disclaimer dapat diatur secara terpisah.","Show safe zones":"Tampilkan area aman","Hide safe zones":"Sembunyikan area aman","Preview only; never included in the export.":"Hanya untuk pratinjau, tidak disertakan pada ekspor.","Lock all sides":"Samakan semua sisi","Editing one edge updates all edges.":"Mengubah satu sisi akan memperbarui semua sisi.","Each edge can be set separately.":"Setiap sisi bisa diatur sendiri.","Edit sides separately":"Atur sisi satu per satu","Hide per-side controls":"Tutup pengaturan per sisi",
  "Canvas background":"Latar kanvas","Background type":"Jenis latar","Linear gradient":"Gradasi linear","Primary color":"Warna utama","Secondary color":"Warna kedua","Direction (°)":"Arah (°)","Gradient stop (%)":"Batas gradasi (%)","Background opacity (%)":"Opasitas latar (%)","All edges":"Semua sisi","Top":"Atas","Right":"Kanan","Bottom":"Bawah","Left":"Kiri",
  "Visual brief":"Brief visual","Specific generation prompt":"Prompt khusus untuk gambar ini","Visual style":"Gaya visual","Custom style":"Gaya kustom","Advanced generation":"Pengaturan lanjutan","Add reference image":"Tambahkan gambar referensi","AI image generation model":"Model generate gambar AI","Workspace default":"Bawaan workspace","Choose a model available from the API endpoint connected in Settings.":"Pilih model yang tersedia pada endpoint API yang terhubung di Pengaturan.","Use only a model supported by your endpoint":"Gunakan model yang didukung oleh endpoint-mu","Describe the visual you want…":"Jelaskan visual yang kamu inginkan…","Describe the visual style":"Jelaskan gaya visual","Watermarks, unreadable text…":"Watermark, teks sulit dibaca…","Canvas renders here":"Kanvas akan tampil di sini","Generating visual…":"Sedang membuat visual…","Generated visual stays behind every text, logo, and custom layer. Drag layers on the canvas; click text to edit it.":"Visual hasil generate selalu berada di belakang teks, logo, dan layer kustom. Seret layer di kanvas; klik teks untuk mengeditnya.","Blank":"Kosong","Canvas size":"Ukuran kanvas","Width":"Lebar","Height":"Tinggi",
  "Weekly capacity per person is set on each member; working days and hours drive the calendar weekends and the default 8h/day.":"Kapasitas mingguan tiap orang diatur pada profil anggota; hari dan jam kerja menentukan akhir pekan di kalender serta standar 8 jam per hari.","Time & working hours":"Waktu & jam kerja","Time zone":"Zona waktu","Working days":"Hari kerja","Work starts":"Jam mulai kerja","Work ends":"Jam selesai kerja","Working time saved":"Jam kerja disimpan",
  "Use one value by default, then unlock and edit each edge when a format needs custom protection.":"Gunakan satu nilai sebagai bawaan, lalu buka kunci dan atur setiap sisi saat suatu format memerlukan perlindungan khusus.","Locked":"Terkunci","Unlocked":"Tidak terkunci","Hide details":"Sembunyikan detail","Edit sides":"Atur sisi","Template styling & safe zones":"Gaya template & area aman","Layout template":"Template tata letak","Custom size…":"Ukuran kustom…","Width (px)":"Lebar (px)","Height (px)":"Tinggi (px)","Saves the current banner size, copy, canvas, safe zones, and styling as a reusable template.":"Menyimpan ukuran banner, naskah, kanvas, area aman, dan gaya saat ini sebagai template yang dapat digunakan kembali.","Leave blank to use the workspace default.":"Biarkan kosong untuk memakai bawaan workspace.","Add an image API key to generate visuals.":"Tambahkan kunci API gambar untuk membuat visual.","Preview renders here":"Pratinjau akan tampil di sini","Recent generations":"Hasil generate terbaru","Text & background style":"Gaya teks & latar","Style this layer independently.":"Atur gaya layer ini secara mandiri.","Background stroke":"Outline latar","Border around the background.":"Garis tepi di sekitar latar.","Stroke color":"Warna outline","Text stroke":"Outline teks","Outline around the letters.":"Garis tepi di sekitar huruf.","Text appearance":"Tampilan teks","Optional border around the letters.":"Garis tepi opsional di sekitar huruf.","Outline color":"Warna garis tepi","Text background":"Latar teks",
  "Recommended 1200 × 800 px (3:2), JPG/PNG/WebP, under 400 KB — larger images are downscaled in the browser.":"Disarankan 1200 × 800 px (3:2), JPG/PNG/WebP, di bawah 400 KB — gambar lebih besar akan diperkecil di browser.","Brand asset":"Aset brand","Uploaded by":"Diunggah oleh","Attach it from a task’s Files tab.":"Lampirkan dari tab File pada task.","Thumbnail: images are downscaled to max 1200 × 800 px (3:2 recommended). Fonts: upload the .zip / .ttf / .otf / .woff and set type “font”.":"Thumbnail: gambar diperkecil hingga maksimum 1200 × 800 px (disarankan 3:2). Font: unggah .zip / .ttf / .otf / .woff dan pilih tipe “font”.","Paste a Google Drive, Docs, Sheets, or Slides share link. The file stays in Drive; ZenCrevia stores the link and shows a preview whenever Drive allows embedding.":"Tempel tautan berbagi Google Drive, Docs, Sheets, atau Slides. File tetap berada di Drive; ZenCrevia menyimpan tautannya dan menampilkan pratinjau saat Drive mengizinkan embedding.",
  "No presets yet. Tick a combination above and save it — handy if you want a lean board for daily work and a fuller one for reviews.":"Belum ada preset. Pilih kombinasi di atas lalu simpan — berguna bila kamu ingin papan ringkas untuk pekerjaan harian dan tampilan lengkap untuk review.","Choose a family from Google Fonts—no font upload needed. It also appears in AI Hub.":"Pilih keluarga font dari Google Fonts—tidak perlu mengunggah font. Font tersebut juga akan muncul di AI Hub.","Drag a bar to move it, drag its edges to change duration. Changes persist to the task start/due dates.":"Seret batang untuk memindahkannya, atau seret tepinya untuk mengubah durasi. Perubahan tersimpan pada tanggal mulai dan tenggat task.","This task is blocked by:":"Task ini terblokir oleh:","You can still move it to":"Kamu tetap dapat memindahkannya ke","when work has started early.":"saat pekerjaan sudah dimulai lebih awal.","Move anyway":"Tetap pindahkan","Dependency":"Dependensi","Dependencies":"Dependensi","Search tasks":"Cari task","Same project":"Project yang sama","Change the rule":"Ubah aturan","Nothing is saved until you create it":"Belum ada yang tersimpan sampai kamu membuatnya",
  "Schedule risk":"Risiko jadwal","No prerequisites":"Tidak ada prasyarat","This task is ready unless another dependency is added.":"Task ini siap dikerjakan kecuali ditambahkan dependensi lain.","Finish → Start: this task becomes ready when every prerequisite is in a closed workflow stage.":"Selesai → Mulai: task ini siap saat semua prasyarat sudah berada pada tahap alur kerja yang selesai.","No eligible tasks":"Tidak ada task yang memenuhi syarat","Self, duplicates, and circular chains are excluded.":"Task sendiri, duplikat, dan rantai melingkar tidak disertakan.","Click anywhere on the preview to drop an annotation pin.":"Klik di mana saja pada pratinjau untuk menambahkan pin anotasi.","Image annotations":"Anotasi gambar","No asset link yet. Upload a version or attach a cloud link below — links show up here, on the project Assets tab and in the Excel export.":"Belum ada tautan aset. Unggah versi atau lampirkan tautan cloud di bawah — tautan akan tampil di sini, tab Aset project, dan ekspor Excel."
});
Object.assign(UI_ID,{"All tasks":"Semua task","tasks":"task","due":"tenggat","view":"tampilan","Assets & versions":"Aset & versi","produced":"dihasilkan","link":"tautan","links":"tautan","asset(s)":"aset","final":"final","Backlog":"Tertunda","To Do":"Perlu dikerjakan","In Progress":"Sedang dikerjakan","Internal Review":"Review internal","Compliance":"Kepatuhan","Revision":"Revisi","Delivered":"Terkirim","Declined":"Ditolak","Mon":"Sen","Tue":"Sel","Wed":"Rab","Thu":"Kam","Fri":"Jum","Sat":"Sab","Sun":"Min","Task (team color)":"Task (warna tim)","Milestone":"Milestone","Next 14 days":"14 hari ke depan"});
/* Coverage pass: UI chrome that previously stayed English in Indonesian mode.
   Toast text (via tr), modal titles, field labels, buttons and empty states render
   as whole text nodes, so localizeVisibleText picks these up without touching render code. */
Object.assign(UI_ID,{
  "AI settings saved":"Pengaturan AI disimpan","AI settings":"Pengaturan AI","Asset removed":"Aset dihapus","Asset uploaded":"Aset diunggah","Automation saved":"Otomatisasi disimpan","Backup downloaded":"Cadangan diunduh","Brief saved":"Brief disimpan","Comment posted":"Komentar terkirim","Couldn't post comment.":"Gagal mengirim komentar.","Couldn't update team membership.":"Gagal memperbarui keanggotaan tim.","Dependency added":"Dependensi ditambahkan","Dependency removed":"Dependensi dihapus","That dependency already exists":"Dependensi itu sudah ada","A task cannot depend on itself":"Task tidak boleh bergantung pada dirinya sendiri","Task still has unresolved dependencies":"Task masih memiliki dependensi yang belum selesai","Revision request sent":"Permintaan revisi terkirim","Submitted for review":"Dikirim untuk review","Task deleted":"Task dihapus","Task visible again":"Task ditampilkan kembali","File attached":"File dilampirkan","New annotation":"Anotasi baru",
  "Project created":"Project dibuat","Project deleted":"Project dihapus","Project saved":"Project disimpan","Project restored":"Project dipulihkan","Project description and objective saved":"Deskripsi dan tujuan project disimpan","Team created":"Tim dibuat","Team saved":"Tim disimpan","Team archived":"Tim diarsipkan","Teams updated":"Tim diperbarui","Everyone is already in this team":"Semua orang sudah ada di tim ini","Role saved":"Peran disimpan","Role saved (demo)":"Peran disimpan (demo)","Role deleted":"Peran dihapus","Label added":"Label ditambahkan","Label deleted":"Label dihapus","Label renamed":"Label diganti namanya","Google Font added":"Google Font ditambahkan","Google Font removed":"Google Font dihapus","Font added to the brand library":"Font ditambahkan ke pustaka brand","Favicon updated":"Favicon diperbarui","Logo updated":"Logo diperbarui","Thumbnail updated":"Thumbnail diperbarui","View updated":"Tampilan diperbarui","Page deleted":"Halaman dihapus","Member removed":"Anggota dihapus","Stage removed":"Tahap dihapus","Template saved":"Template disimpan","Template deleted":"Template dihapus","Workflow reset":"Alur kerja diatur ulang","Field renamed":"Kolom diganti namanya",
  "Dashboard layout saved":"Tata letak dashboard disimpan","Layout updated":"Tata letak diperbarui","Layout restored to default":"Tata letak dikembalikan ke bawaan","Home layout restored to default":"Tata letak beranda dikembalikan ke bawaan","Preset deleted":"Preset dihapus","Preset updated":"Preset diperbarui","Google Drive connected":"Google Drive terhubung","Google Drive file linked":"File Google Drive ditautkan","Google Drive settings saved":"Pengaturan Google Drive disimpan","Google Drive version linked":"Versi Google Drive ditautkan","Google sign-in cancelled":"Masuk Google dibatalkan","Drive upload failed":"Unggah ke Drive gagal","Drive upload failed — kept locally.":"Unggah ke Drive gagal — disimpan lokal.","Could not load Google sign-in (offline?)":"Tidak dapat memuat proses masuk Google (offline?)","Copied":"Tersalin","Saved":"Tersimpan","Image provider responded":"Penyedia gambar merespons","Font added to the brand library ":"Font ditambahkan ke pustaka brand",
  "Delete asset?":"Hapus aset?","Delete project?":"Hapus project?","Delete role?":"Hapus peran?","Delete label?":"Hapus label?","Delete stage":"Hapus tahap","Create task":"Buat task","Create team":"Buat tim","Edit role":"Edit peran","New role":"Peran baru","Edit milestone":"Edit milestone","Storage connections":"Koneksi penyimpanan","Connect Google Drive":"Hubungkan Google Drive","Rename view":"Ganti nama tampilan","Decline request":"Tolak permintaan","Submit request":"Kirim permintaan","Add stage":"Tambah tahap","Add custom field":"Tambah kolom kustom","Add color":"Tambah warna","Edit color":"Edit warna","Add thumbnail":"Tambah thumbnail","Change thumbnail":"Ganti thumbnail","Add dependency":"Tambah dependensi","New label":"Label baru",
  "Account label":"Label akun","Display name":"Nama tampilan","Folder name":"Nama folder","Folder ID (optional)":"ID folder (opsional)","Drive folder":"Folder Drive","Drive folder ID (optional)":"ID folder Drive (opsional)","Project name":"Nama project","Team lead (optional)":"Lead tim (opsional)","Role title":"Jabatan","Workspace name":"Nama workspace","Version note":"Catatan versi","Reason (visible to the requester)":"Alasan (terlihat oleh requester)","Current password":"Password saat ini","New password (min 8)":"Password baru (min 8)","Repeat new password":"Ulangi password baru","Capacity (h/wk)":"Kapasitas (jam/mgg)","Label color":"Warna label","Team color":"Warna tim","Logo initials":"Inisial logo","Headline font":"Font judul","Body font":"Font isi","Description & objective":"Deskripsi & tujuan","Primary team":"Tim utama","Default role for new accounts":"Peran bawaan untuk akun baru","Workspace join code (required to register)":"Kode bergabung workspace (wajib untuk mendaftar)",
  "Connect":"Hubungkan","Connect from ZenCrevia":"Hubungkan dari ZenCrevia","Choose later":"Pilih nanti","Show all":"Tampilkan semua","To review":"Perlu di-review","Later":"Nanti","Read-only":"Hanya baca","Attach from asset library":"Lampirkan dari pustaka aset","Link from Google Drive":"Tautkan dari Google Drive","Link version from Google Drive":"Tautkan versi dari Google Drive","Google Drive share link":"Tautan berbagi Google Drive","Open in Google Drive":"Buka di Google Drive","No preview available":"Pratinjau tidak tersedia","Use a Google Drive share link":"Gunakan tautan berbagi Google Drive","Uploads go straight to your Google Drive":"Unggahan langsung masuk ke Google Drive-mu","Choose the Drive folder":"Pilih folder Drive","Enable Google Drive API":"Aktifkan Google Drive API","Create a Google Cloud project":"Buat project Google Cloud",
  "No assets here":"Belum ada aset di sini","No files yet":"Belum ada file","No files attached":"Belum ada file terlampir","No milestones":"Belum ada milestone","No open tasks":"Tidak ada task yang belum selesai","No dependencies":"Tidak ada dependensi","No project":"Tanpa project","No tasks due":"Tidak ada task dengan tenggat","No tasks match these filters":"Tidak ada task yang cocok dengan filter ini","Nothing due in the next two weeks":"Tidak ada tenggat dalam dua minggu ke depan","No activity yet":"Belum ada aktivitas","No activity on your tasks yet":"Belum ada aktivitas pada task-mu","No reference images yet":"Belum ada gambar referensi","No custom fields":"Belum ada kolom kustom","No delivered assets yet":"Belum ada aset terkirim","No assets linked yet":"Belum ada aset tertaut","No tasks in this stage":"Tidak ada task di tahap ini","No lead":"Tanpa lead","Everything in this project is closed.":"Semua di project ini sudah selesai.","Not enough transitions yet":"Belum cukup perpindahan status","Nothing sent yet":"Belum ada yang dikirim",
  "Members & roles":"Anggota & peran","Data & backup":"Data & cadangan","Workspace identity":"Identitas workspace","Task fields":"Kolom task","Custom task fields":"Kolom task kustom","Home cards":"Kartu beranda","Layout":"Tata letak","Layout presets":"Preset tata letak","In-app & email notifications":"Notifikasi aplikasi & email","Email delivery":"Pengiriman email","Report exports":"Ekspor laporan","Task card colors":"Warna kartu task","Colors":"Warna","Archive done projects":"Arsipkan project selesai","Auto-hide completed tasks":"Sembunyikan otomatis task selesai","Hide done tasks":"Sembunyikan task selesai","Never hide":"Jangan sembunyikan","When the month changes":"Saat bulan berganti","When the quarter changes":"Saat kuartal berganti","After a number of days":"Setelah sejumlah hari","Insert after":"Sisipkan setelah","Stage kind":"Jenis tahap","Add a budget, channel or legal flag.":"Tambahkan anggaran, kanal, atau penanda legal.","Add the checkpoints that matter.":"Tambahkan checkpoint yang penting.",
  "Task assigned to me":"Task ditugaskan ke saya","Asked to review a task":"Diminta me-review task","Task sent to me for review":"Task dikirim ke saya untuk di-review","Progress note updated on my task":"Catatan progres diperbarui di task saya","Task moved to a new stage":"Task dipindah ke tahap baru","New comment on my tasks":"Komentar baru pada task saya","Revision requested on my work":"Revisi diminta pada pekerjaan saya","My work approved":"Pekerjaan saya disetujui","Deadline approaching (24h)":"Tenggat mendekat (24 jam)","Deadline missed":"Tenggat terlewat","New version uploaded to a task I review":"Versi baru diunggah pada task yang saya review","New creative request (leads)":"Permintaan kreatif baru (lead)","My request changed status":"Status permintaan saya berubah","Noisy — off by default":"Banyak notifikasi — nonaktif secara bawaan",
  "All labels":"Semua label","All dependency states":"Semua status dependensi","Any due date":"Semua tenggat","Archived projects":"Project diarsipkan","Blocked":"Terblokir","Blocking other tasks":"Memblokir task lain","Has dependencies":"Memiliki dependensi","Hidden":"Tersembunyi","Hidden only":"Hanya tersembunyi","Hidden tasks":"Task tersembunyi","Hidden manually":"Disembunyikan manual","Show":"Tampilkan","Show labels":"Tampilkan label","Hide labels":"Sembunyikan label","Unassigned":"Belum ditugaskan","Untitled task":"Task tanpa judul","Request":"Permintaan","Give the task a title first":"Beri judul task terlebih dahulu","Give the preset a name":"Beri nama preset","Only an admin can change connections.":"Hanya admin yang dapat mengubah koneksi.","Use Customize to bring hidden cards back.":"Gunakan Atur tampilan untuk memunculkan kembali kartu tersembunyi.","Clear a filter or switch to All tasks.":"Hapus filter atau beralih ke Semua task.",
  "You do not have permission to create projects":"Kamu tidak memiliki izin untuk membuat project","You don't have permission to create tasks":"Kamu tidak memiliki izin untuk membuat task","You don't have permission to assign this task":"Kamu tidak memiliki izin untuk menugaskan task ini","You don't have permission to edit this task":"Kamu tidak memiliki izin untuk mengedit task ini","Enter your email and password":"Masukkan email dan password-mu","Please sign in":"Silakan masuk","Password must be at least 8 characters":"Password minimal 8 karakter","Name, email and password are required":"Nama, email, dan password wajib diisi",
  "Files & versions":"File & versi","Final assets":"Aset final","Remaining effort":"Sisa estimasi kerja","Overview":"Ringkasan","Person":"Orang","Team tasks":"Task tim","Work":"Dikerjakan","Queue":"Antrean","Closed":"Selesai","Custom":"Kustom","Type":"Jenis","required field":"kolom wajib","create one":"buat satu"
});
/* v39 Indonesian UI uses the loanword "Task" (not "tugas") everywhere — normalised at every exit point */
function idTerms(s){ return typeof s==="string"?s.replace(/\b([Tt])ugas\b/g,function(_,c){ return c==="T"?"Task":"task"; }):s; }
function tr(s){ if(UI_LANG==="id"&&typeof ZC_I18N!=="undefined"&&!ZC_I18N.ready&&typeof zcI18nNow==="function") zcI18nNow(); /* the words, if nothing waited for them (src/i18n.js) */ return UI_LANG==="id" ? idTerms(UI_ID[s]||s) : s; }
function languageFlag(lang){ return '<img class="lang-flag" src="'+(lang==="id"?FLAG_ID:FLAG_EN)+'" alt="'+(lang==="id"?"Indonesia":"English")+'">'; }
function languagePicker(){ return '<div class="lang-picker" role="group" aria-label="Language"><button type="button" data-lang="en" class="lang-choice '+(UI_LANG==="en"?"on":"")+'" onclick="setLanguage(\'en\',this,event)">'+languageFlag("en")+'<span>EN</span></button><button type="button" data-lang="id" class="lang-choice '+(UI_LANG==="id"?"on":"")+'" onclick="setLanguage(\'id\',this,event)">'+languageFlag("id")+'<span>ID</span></button></div>'; }
/* LANG_WANTED: the language last chosen. Indonesian needs its words (src/i18n.js): on their way already — asked for
   as the pointer or the focus came to the choice — the switch waits for them (zcI18nSwitch), a choice made meanwhile
   winning; asked for by nothing yet (a call from code, which expects the switch done when it returns, as it always
   was), they are fetched at once (zcI18nNow). */
var LANG_WANTED="";
function setLanguage(lang,button,e){ if(e){e.preventDefault();e.stopPropagation();} LANG_WANTED=lang==="id"?"id":"en"; if(LANG_WANTED==="id"&&typeof ZC_I18N!=="undefined"&&!ZC_I18N.ready&&typeof zcI18nSwitch==="function"){ if(!ZC_I18N.loading) zcI18nNow(); if(!ZC_I18N.ready) return zcI18nSwitch(button); } UI_LANG=LANG_WANTED; var choices=document.querySelectorAll(".lang-choice"); choices.forEach(function(b){b.classList.toggle("on",b.getAttribute("data-lang")===UI_LANG);b.setAttribute("aria-pressed",b.getAttribute("data-lang")===UI_LANG?"true":"false");}); try{localStorage.setItem("cos.language",UI_LANG);}catch(e){} document.documentElement.lang=UI_LANG; if(document.body.classList.contains("auth")){window.AUTH_LANGUAGE_CHOSEN=true;showLogin();return;} if(typeof PEOPLE!=="undefined"&&PEOPLE&&PEOPLE[ME]){var p=myPrefs();p.language=UI_LANG;saveMyPrefs();try{localStorage.setItem("cos.signedInLang",UI_LANG);}catch(e){}} languageRedraw(); }
/* what is on screen, drawn again in UI_LANG (a language chosen, or its words arriving late: src/i18n.js zcI18nLate) */
function languageRedraw(){ applyShell(); if(typeof setConn==="function"&&document.getElementById("conn")) setConn(); var search=document.getElementById("searchInput"); if(search) search.placeholder=tr("Search everything…"); requestAnimationFrame(function(){document.querySelectorAll(".lang-choice").forEach(function(b){b.classList.toggle("on",b.getAttribute("data-lang")===UI_LANG);b.setAttribute("aria-pressed",b.getAttribute("data-lang")===UI_LANG?"true":"false");});}); /* Switching language used to closePops(), so the menu vanished the instant you
   clicked a flag — an abrupt jump right where the user is still reading. Keep
   the open menu where it is, translate it in place, and re-anchor it in case
   the re-render moved its trigger. */
 var openPop=document.querySelector(".pop.open,.menu.open");
 renderScreen(false); if(S.drawerTask)renderDrawer(); if(typeof wqSurfaces==="function")wqSurfaces(); document.querySelectorAll(".pop,.menu,#sheet,#conn").forEach(localizeVisibleText);
 if(openPop&&openPop.isConnected){
   localizeVisibleText(openPop);
   requestAnimationFrame(function(){
     var anchor=openPop._anchor;
     if(anchor&&anchor.isConnected&&typeof place==="function") place(openPop,anchor);
   });
 } }
function restoreLanguagePreference(){ var p=PEOPLE&&PEOPLE[ME]&&myPrefs(),chosen=!!window.AUTH_LANGUAGE_CHOSEN; if(chosen&&p){p.language=UI_LANG;saveMyPrefs();window.AUTH_LANGUAGE_CHOSEN=false;}else if(p&&p.language)UI_LANG=p.language==="id"?"id":"en"; document.documentElement.lang=UI_LANG;
  /* the signed-in person's language, for the head's early script: their words are asked for at once next time (src/head.html) */
  if(p) try{ localStorage.setItem("cos.signedInLang",UI_LANG); }catch(e){} }
function localizeVisibleText(root){ if(UI_LANG!=="id"||!root)return; var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),nodes=[],n; while(n=w.nextNode())nodes.push(n); nodes.forEach(function(x){ var raw=x.nodeValue,trim=raw.trim(),translated=UI_ID[trim]; if(translated) x.nodeValue=raw.replace(trim,translated); }); root.querySelectorAll("[placeholder],[title],[aria-label]").forEach(function(el){["placeholder","title","aria-label"].forEach(function(k){var raw=el.getAttribute(k),translated=UI_ID[raw];if(translated)el.setAttribute(k,translated);});}); }

/* ============================================================
   WORKSPACE QUEST — member onboarding (v2)
   Private, practical learning missions. Admins never receive it.
   ============================================================ */
var WQ_CHAPTERS=[
  ["welcome",5,"✦",["Welcome & orientation","Mulai dari sini"]], ["home",10,"⌂",["Home command center","Kenali Home"]],
  ["tasks",12,"✓",["Task navigator","Temukan pekerjaanmu"]], ["workflow",17,"↗",["Task workflow","Jalankan task"]],
  ["dependencies",10,"⛓",["Dependency detective","Pahami blocker"]], ["projects",8,"◇",["Project context","Lihat konteks project"]],
  ["calendar",7,"□",["Calendar & scheduling","Atur jadwal"]], ["resources",8,"▣",["Assets & knowledge","Temukan resource"]],
  ["messages",10,"✉",["Messages & coordination","Pesan & koordinasi"]], ["ai",8,"✦",["AI tools","Gunakan fitur AI"]], ["personal",5,"⚙",["Personal controls & finish","Atur workspace-mu"]]
];
var WQ_STEPS=[
  ["welcome.intro","welcome",5,"home","[data-tour='home-priorities']","next",["See what needs your attention first","Mulai dari hal yang perlu perhatianmu"],["Home puts priorities, reviews, workload, and project risk in one place.","Beranda merangkum prioritas, review, beban kerja, dan risiko project di satu tempat."],["Read the priority area on Home.","Lihat area prioritas di Beranda."]],
  ["home.priorities","home",3,"home","[data-tour='home-priorities']","next",["Home is your command center","Beranda adalah pusat kendali"],["Use this screen to decide what needs action before opening individual tasks.","Gunakan layar ini untuk menentukan hal yang perlu ditindaklanjuti sebelum membuka task."],["Notice My priorities and Needs your review.","Perhatikan Prioritas saya dan Perlu di-review."]],
  ["home.review","home",2,"home","[data-tour='home-review']","next",["Review work without losing context","Review pekerjaan tanpa kehilangan konteks"],["Needs your review collects work waiting for your decision. Open the task to see its version, annotations, and conversation together.","Perlu di-review mengumpulkan pekerjaan yang menunggu keputusanmu. Buka task untuk melihat versi, anotasi, dan percakapan dalam satu tempat."],["Notice the Needs your review card.","Perhatikan kartu Perlu di-review."]],
  ["home.myspace","home",3,"home","[data-tour='home-myspace'] .wb-head","next",["My space is your personal panel","Ruang saya adalah panel pribadimu"],["My space collects everything that is only about you, in four tabs. Focus: the count of tasks due or overdue, work waiting for your review, unread mentions, blocked tasks and upcoming reminders — click any chip to jump straight to that list. Saved: anything you starred (tasks, projects, conversations, people). Recent: the last items you opened. Reminders: every \u201cRemind me\u201d you set, with Open and cancel. Like every Home card, you can drag it to another position, collapse it, hide it with the \u00d7, and restore it later from Customize.","Ruang saya mengumpulkan semua hal yang hanya tentang kamu, dalam empat tab. Fokus: jumlah task yang sudah tenggat atau terlambat, pekerjaan yang menunggu review-mu, mention belum dibaca, task terblokir, dan pengingat mendatang \u2014 klik chip mana pun untuk langsung ke daftarnya. Disimpan: apa pun yang kamu beri bintang (task, project, percakapan, orang). Terbaru: item yang terakhir kamu buka. Pengingat: semua \u201cIngatkan saya\u201d yang kamu pasang, dengan tombol Buka dan batalkan. Seperti kartu Beranda lainnya, kamu bisa menyeretnya ke posisi lain, menutupnya, menyembunyikannya dengan \u00d7, dan memulihkannya dari Sesuaikan."],["Look at the My space card and its Focus · Saved · Recent · Reminders tabs.","Perhatikan kartu Ruang saya dan tab Fokus \u00b7 Disimpan \u00b7 Terbaru \u00b7 Pengingat."]],
  ["home.palette","home",2,"home","[data-tour='home-myspace'] .wb-cmdk","next",["Jump anywhere with the command palette","Lompat ke mana saja lewat palet perintah"],["The shortcut button on My space opens the command palette: type to find tasks, people, projects, conversations, assets and knowledge pages, or run actions such as Create task, New message or Toggle dark mode. Use \u2191\u2193 to move, Enter to open. The same shortcut works from any screen.","Tombol pintasan di Ruang saya membuka palet perintah: ketik untuk mencari task, orang, project, percakapan, aset, dan halaman knowledge, atau jalankan aksi seperti Buat task, Pesan baru, atau Ganti mode gelap. Pakai \u2191\u2193 untuk berpindah, Enter untuk membuka. Pintasan yang sama berfungsi dari layar mana pun."],["Notice the shortcut label on the right of My space \u2014 it shows the keys for your system.","Perhatikan label pintasan di kanan Ruang saya \u2014 label ini menampilkan tombol sesuai sistemmu."]],
  ["tasks.open","tasks",4,"home","[data-tour='nav-tasks']","target",["Open your tasks","Buka task-mu"],["Your work lives in My Tasks. The list, board, calendar, and timeline all use the same source of truth.","Pekerjaanmu ada di Task saya. Daftar, papan, kalender, dan linimasa memakai sumber data yang sama."],["Click My Tasks in the navigation.","Klik Task saya di navigasi."]],
  ["tasks.views","tasks",4,"tasks","[data-tour='task-views']","target",["Choose the right task view","Pilih tampilan task yang tepat"],["Switch views to inspect work as a board, list, grid, calendar, or timeline without duplicating data.","Ganti tampilan untuk melihat pekerjaan sebagai papan, daftar, tabel, kalender, atau linimasa tanpa menduplikasi data."],["Try one of the view buttons.","Coba salah satu tombol tampilan."]],
  ["tasks.blockedFilter","tasks",4,"tasks","[data-tour='task-filters']","filter",["Find what is blocked","Cari task yang terblokir"],["Dependency filters reveal work that is blocked, ready, or blocking another task. Use them before reprioritising work.","Filter dependensi menampilkan task yang terblokir, siap, atau memblokir task lain. Gunakan sebelum mengubah prioritas kerja."],["Apply the Blocked dependency filter.","Terapkan filter dependensi Terblokir."]],
  ["workflow.practice","workflow",2,"tasks","[data-tour='task-list']","practice",["Open a safe practice task","Buka task latihan yang aman"],["This temporary task is only for the quest. It is excluded from your real work context and is removed when the quest ends.","Task sementara ini hanya untuk misi. Task tidak memengaruhi pekerjaan asli dan dihapus saat misi berakhir."],["Open the practice task.","Buka task latihan."]],
  /* §20.1-20.9 the panel-position tutorial belongs where a task is already open,
     so it lives in the task workflow chapter rather than at the very end. A
     workflow.* id makes wqPrepare open the practice task for it automatically. */
  ["workflow.taskPanel","workflow",2,"tasks","[data-tour='task-settings']","task-panel-position",["Choose how tasks open for you","Atur cara task terbuka untukmu"],["Task layout is personal to you. Use this gear to choose where Task Detail and New Task open: Right, Center, or Left.","Tata letak task bersifat personal. Gunakan ikon gear ini untuk memilih di mana Detail task dan Task baru terbuka: Kanan, Tengah, atau Kiri."],["Open the gear in the task header, then pick Right, Center or Left.","Buka ikon gear di header task, lalu pilih Kanan, Tengah, atau Kiri."]],
  ["workflow.brief","workflow",3,"tasks","[data-tour='task-brief']","target",["Read the brief before creating","Baca brief sebelum membuat"],["The brief keeps the goal, audience, deliverable, and approval criteria with the task.","Brief menyimpan tujuan, audiens, deliverable, dan kriteria persetujuan bersama task."],["Open the Brief tab in the task drawer.","Buka tab Brief di drawer task."]],
  ["workflow.versions","workflow",3,"tasks","[data-tour='task-versions']","target",["Keep versions with the task","Simpan versi bersama task"],["Assets & versions is the single place for uploads, linked Google Drive files, previews, and feedback.","Aset & versi adalah satu tempat untuk unggahan, file Google Drive, pratinjau, dan feedback."],["Open Assets & versions.","Buka Aset & versi."]],
  ["workflow.comments","workflow",3,"tasks","[data-tour='task-comments']","target",["Use comments with the right visibility","Gunakan komentar dengan visibilitas yang tepat"],["Comments record decisions. Use the visibility setting for internal discussion or stakeholder-safe updates.","Komentar mencatat keputusan. Gunakan pengaturan visibilitas untuk diskusi internal atau update yang aman untuk stakeholder."],["Open Comments.","Buka Komentar."]],
  ["dependencies.blockedby","dependencies",5,"tasks","[data-tour='task-dependencies']","dependencyDown",["Understand BLOCKED BY","Pahami TERBLOKIR OLEH"],["A downstream task is blocked until the prerequisite is complete. This prevents work from moving ahead without its input.","Task lanjutan terblokir sampai task prasyarat selesai. Ini mencegah pekerjaan berjalan tanpa input yang dibutuhkan."],["See the BLOCKED BY relationship in the practice task.","Lihat relasi TERBLOKIR OLEH di task latihan."]],
  ["dependencies.blocking","dependencies",5,"tasks","[data-tour='task-dependencies']","dependencyUp",["Understand BLOCKING","Pahami MEMBLOKIR"],["The upstream task also shows what it is blocking. Both directions make the dependency chain clear.","Task hulu juga menunjukkan task yang diblokirnya. Kedua arah ini membuat rantai dependensi jelas."],["Open the upstream practice task.","Buka task latihan hulu."]],
  ["workflow.review","workflow",4,"tasks","[data-tour='task-review']","review",["Submit work for review","Kirim pekerjaan untuk review"],["When your version is ready, submit it to the review stage. A reviewer can approve it or request a revision.","Saat versi siap, kirim ke tahap review. Reviewer dapat menyetujui atau meminta revisi."],["See where Submit for review is located.","Lihat lokasi Kirim untuk review."]],
  ["projects.context","projects",8,"tasks","[data-tour='nav-projects']","target",["See the project context","Lihat konteks project"],["Projects connect every task, date, risk, file, and dependency into one delivery picture.","Project menghubungkan setiap task, tanggal, risiko, file, dan dependensi menjadi satu gambaran delivery."],["Open Projects from the navigation.","Buka Project dari navigasi."]],
  ["calendar.schedule","calendar",7,"projects","[data-tour='nav-calendar']","target",["Plan with the calendar","Rencanakan lewat kalender"],["Dates drive workload and deadlines. Dragging a task reschedules it without creating a separate copy.","Tanggal mengatur beban kerja dan tenggat. Menyeret task menjadwalkan ulang tanpa membuat salinan baru."],["Open Calendar from the navigation.","Buka Kalender dari navigasi."]],
  ["resources.assets","resources",4,"calendar","[data-tour='nav-assets']","target",["Find approved assets","Temukan aset yang disetujui"],["Browse assets and preview files before reusing them. Google Drive-linked files stay connected to their task context.","Telusuri aset dan pratinjau file sebelum digunakan lagi. File Google Drive tetap terhubung dengan konteks task-nya."],["Open Assets from the navigation.","Buka Aset dari navigasi."]],
  ["resources.knowledge","resources",4,"assets","#meBtn","knowledge-open",["Open Knowledge from your profile menu","Buka Knowledge dari menu profil"],["Knowledge holds SOPs, guidelines, and working agreements so the team does not need to rely on side conversations.","Knowledge menyimpan SOP, guideline, dan kesepakatan kerja sehingga tim tidak perlu mengandalkan obrolan samping."],["Open Knowledge from the navigation.","Buka Knowledge dari navigasi."]],
  ["messages.open","messages",2,"knowledge","[data-tour='nav-messages']","messages-open",["Open Messages","Buka Messages"],["Messages is the dedicated communication shortcut beside the main navigation. Chat is for quick coordination; task comments stay the work record.","Messages adalah pintasan komunikasi di samping navigasi utama. Chat untuk koordinasi cepat; komentar task tetap menjadi catatan kerja."],["Click Messages in the top bar.","Klik Messages di bar atas."]],
  ["messages.general","messages",2,"messages","[data-tour='messages-general']","target",["Every team has #general","Setiap tim punya #general"],["#general is created automatically for each team and follows team membership — nobody maintains a second roster.","#general dibuat otomatis untuk setiap tim dan mengikuti keanggotaan tim — tidak ada daftar anggota kedua."],["Open a #general channel.","Buka salah satu channel #general."]],
  ["messages.mention","messages",2,"messages","[data-tour='messages-mention']","messages-mention",["Mention a teammate","Sebut rekan tim"],["Type @ and pick a person. The mention goes into your draft only — nothing is sent during the quest.","Ketik @ lalu pilih orang. Mention hanya masuk ke draft — tidak ada yang terkirim selama misi."],["Type @ in the composer and select a person.","Ketik @ di kolom pesan lalu pilih seseorang."]],
  ["messages.attachTask","messages",2,"messages","[data-tour='messages-task-picker']","messages-task-attached",["Attach a task to a message","Lampirkan task ke pesan"],["Task attaches a reference to an existing task — never a copy. It is staged in the composer until you decide to send.","Task melampirkan referensi ke task yang sudah ada — bukan salinan. Ia menunggu di kolom pesan sampai kamu memutuskan untuk mengirim."],["Click Task and pick any task from the list.","Klik Task lalu pilih task mana pun dari daftar."]],
  ["messages.notifications","messages",2,"messages","[data-tour='messages-notifications']","messages-notifications",["Choose how a conversation notifies you","Atur notifikasi percakapan"],["Each conversation can be All messages, Mentions only or Mute. Browser notifications are optional and always need your explicit permission.","Setiap percakapan bisa Semua pesan, Hanya mention, atau Bisukan. Notifikasi browser opsional dan selalu butuh izin eksplisit darimu."],["Change the notification level in the Detail panel.","Ubah tingkat notifikasi di panel Detail."]],
  ["ai.hub","ai",3,"messages","#meBtn","aihub",["Open AI Hub from your profile menu","Buka AI Hub dari menu profil"],["AI Hub is for composing a visual: canvas, layers, safe zones, properties, generation history, and saving to Assets.","AI Hub digunakan untuk menyusun visual: kanvas, layer, safe zone, properti, riwayat generate, lalu simpan ke Aset."],["Open your profile menu, then choose AI Hub.","Buka menu profil, lalu pilih AI Hub."]],
  ["ai.intelligence","ai",3,"aihub","[data-tour='ai-intelligence']","target",["Ask AI Intelligence","Tanya Asisten AI"],["AI Intelligence helps answer questions and point you to workspace context. It responds in the language used in your question.","Asisten AI membantu menjawab pertanyaan dan menemukan konteks workspace. Respons mengikuti bahasa pertanyaanmu."],["Open the AI button.","Buka tombol AI."]],
  ["ai.close","ai",2,"aihub","[data-tour='ai-close']","target",["Close the AI panel","Tutup panel AI"],["Close the panel before using search so the next control remains fully visible.","Tutup panel sebelum memakai pencarian agar kontrol berikutnya terlihat sepenuhnya."],["Select the close button in AI Intelligence.","Pilih tombol tutup di Asisten AI."]],
  ["personal.search","personal",3,"aihub","#searchInput","target",["Search across the workspace","Cari di seluruh workspace"],["Search finds tasks, people, projects, assets, briefs, and knowledge pages from one place.","Pencarian menemukan task, orang, project, aset, brief, dan halaman knowledge dari satu tempat."],["Click inside the search bar beside Notifications.","Klik di dalam kolom pencarian di samping Notifikasi."]],
  ["personal.finish","personal",2,"aihub","#meBtn","target",["Make the workspace yours","Atur workspace sesuai kebutuhanmu"],["Use your profile menu to change language, theme, menu and Home layout. These preferences only affect your account.","Gunakan menu profil untuk mengubah bahasa, tema, menu, dan tata letak Beranda. Preferensi ini hanya memengaruhi akunmu."],["Open your profile menu to finish.","Buka menu profil untuk menyelesaikan misi."]]
];
function wqL(pair){return UI_LANG==="id"?idTerms(pair[1]):pair[0];}
function wqEligible(){var p=PEOPLE&&PEOPLE[ME];return !!p&&p.perm!=="admin";}
function wqPreview(){return !!(API.on&&SESSION.user&&SESSION.user.perm==="admin"&&SESSION.user.id!==ME);}
function wqDefault(){return {version:2,status:"not_started",path:"member",chapterId:"welcome",stepId:"welcome.intro",xp:0,completedSteps:[],skippedSteps:[],completedChapters:[],startedAt:null,lastSeenAt:null,lastPausedAt:null,lastResumeSource:null,completedAt:null,skippedAt:null,introSeen:false,trainingSessionId:null};}
function wqStoreKey(){return "cos.workspaceQuest.v2."+ME;}
function wqState(){var raw=null,p=myPrefs();try{raw=!API.on?JSON.parse(localStorage.getItem(wqStoreKey())||"null"):(p.workspaceQuest||null);}catch(e){}if(raw&&raw.version===2)return Object.assign(wqDefault(),raw);var s=wqDefault();if(API.on&&p.onboardingDone)s.status="completed",s.xp=100,s.completedSteps=["legacy-tour"];return s;}
function wqSave(s){s.lastSeenAt=new Date().toISOString();if(!API.on){try{localStorage.setItem(wqStoreKey(),JSON.stringify(s));}catch(e){}}else{myPrefs().workspaceQuest=s;saveMyPrefs();}return s;}
function wqStep(id){return WQ_STEPS.filter(function(x){return x[0]===id;})[0]||WQ_STEPS[0];}
function wqChapter(id){return WQ_CHAPTERS.filter(function(x){return x[0]===id;})[0]||WQ_CHAPTERS[0];}
function wqDone(s,id){return s.completedSteps.indexOf(id)>=0||s.skippedSteps.indexOf(id)>=0;}
function wqProgress(s){return Math.min(100,Math.round((s.xp||0)));}
function wqNext(s){return WQ_STEPS.filter(function(x){return !wqDone(s,x[0]);})[0]||null;}
function wqCurrent(s){return wqStep(s.stepId)||wqNext(s)||WQ_STEPS[0];}
function wqTraining(){var a=task("T-ONB-100"),b=task("T-ONB-101");if(a&&b)return {up:a,down:b};if(API.on)return {up:null,down:TASKS.filter(function(x){return isAssignee(x,ME);})[0]||null};var pj=(PROJECTS.filter(function(x){return x.id==="p3";})[0]||PROJECTS[0]||{}).id,work=(WS.workflow.filter(function(x){return x.kind==="work";})[0]||WS.workflow[0]||{}).id,queue=WS.workflow[0]||{};a={id:"T-ONB-100",tutorial:true,title:"Practice task — Campaign key visual",proj:pj,team:"design",status:work,prio:"medium",assignee:ME,reviewer:"laura",assignees:[ME],reviewers:["laura"],due:5,span:3,effort:1,sort:999991,tags:["training"],labels:[],dependencies:[],versions:[],files:[],comments:[],activity:[],ago:0,createdBy:ME,brief:{objective:"Practice the workflow safely",audience:"Creative team",deliverable:"Campaign key visual",approval:"Ready for review"},custom:{}};b={id:"T-ONB-101",tutorial:true,title:"Practice task — Social crop",proj:pj,team:"design",status:queue.id,prio:"medium",assignee:ME,reviewer:"laura",assignees:[ME],reviewers:["laura"],due:6,span:2,effort:1,sort:999992,tags:["training"],labels:[],dependencies:[{taskId:"T-ONB-100",type:"finish_to_start",createdBy:ME,createdAt:new Date().toISOString()}],versions:[],files:[],comments:[],activity:[],ago:0,createdBy:ME,brief:{objective:"Practice a dependent delivery",audience:"Social audience",deliverable:"Social crop",approval:"Wait for key visual"},custom:{}};TASKS.push(a,b);return {up:a,down:b};}
function wqRemoveTraining(){var changed=false;for(var i=TASKS.length-1;i>=0;i--)if(TASKS[i].tutorial){TASKS.splice(i,1);changed=true;}if(S.drawerTask&&String(S.drawerTask).indexOf("T-ONB-")===0)closeDrawer();if(changed)refresh();}
function wqTagCompactNav(){if(innerWidth>980)return;var tabs=document.getElementById("tabbar"),sheet=document.getElementById("sheet");if(!tabs||!sheet)return;var hid=navHidden(),ids=NAV_ALL.filter(function(it){return hid.indexOf(it[0])<0||S.screen===it[0];}).map(function(it){return it[0];}),tabButtons=tabs.querySelectorAll("button"),main=Math.min(4,ids.length);for(var i=0;i<main;i++)tabButtons[i].setAttribute("data-tour","nav-"+ids[i]);if(tabButtons[main])tabButtons[main].setAttribute("data-tour","nav-more");var sheetButtons=sheet.querySelectorAll("button"),rest=ids.slice(4);for(var j=0;j<rest.length&&j<sheetButtons.length;j++)sheetButtons[j].setAttribute("data-tour","nav-"+rest[j]);}
function wqVisibleAnchor(selector){if(!selector)return null;var all=document.querySelectorAll(selector);for(var i=0;i<all.length;i++){var r=all[i].getBoundingClientRect();if(r.width>0&&r.height>0&&getComputedStyle(all[i]).visibility!=="hidden")return all[i];}return null;}
function wqAnchor(step){if(!step||!step[4])return null;wqTagCompactNav();var target=wqVisibleAnchor(step[4]);if(target)return target;if(innerWidth<=980&&String(step[4]).indexOf("nav-")>=0)return wqVisibleAnchor("[data-tour='nav-more']");return document.querySelector(step[4]);}
function wqTargetName(step){var m=String((step&&step[4])||"").match(/data-tour=['"]([^'"]+)/);return m?m[1]:String((step&&step[4])||"").replace(/^#/,"");}
function wqScrollLock(on){document.documentElement.classList.toggle("wq-scroll-lock",!!on);document.body.classList.toggle("wq-scroll-lock",!!on);}
function wqPosition(root,target){var card=root.querySelector(".wq-card"),ring=root.querySelector(".wq-ring"),svg=root.querySelector(".wq-mask");if(!card||!ring||!svg)return;var w=innerWidth,h=innerHeight,margin=w<=640?14:24,gap=14,cw=Math.min(card.offsetWidth||470,w-margin*2),ch=Math.min(card.offsetHeight||330,h-margin*2),clamp=function(v,min,max){return Math.max(min,Math.min(max,v));};if(!target){ring.style.display="none";svg.innerHTML='<rect width="100%" height="100%" fill="rgba(11,16,32,.48)"/>';card.style.left=clamp((w-cw)/2,margin,w-cw-margin)+"px";card.style.top=clamp((h-ch)/2,margin,h-ch-margin)+"px";return;}var r=target.getBoundingClientRect(),pad=6,x=clamp(r.left-pad,margin,w-margin),y=clamp(r.top-pad,margin,h-margin),rw=Math.min(w-x-margin,r.width+pad*2),rh=Math.min(h-y-margin,r.height+pad*2);ring.style.display="block";ring.style.left=x+"px";ring.style.top=y+"px";ring.style.width=rw+"px";ring.style.height=rh+"px";svg.setAttribute("viewBox","0 0 "+w+" "+h);svg.innerHTML='<path fill="rgba(11,16,32,.54)" fill-rule="evenodd" d="M0 0H'+w+'V'+h+'H0Z M'+x+' '+y+'H'+(x+rw)+'V'+(y+rh)+'H'+x+'Z"/>';var right=x+rw+gap,left=x-cw-gap,top=clamp(y,margin,h-ch-margin);if(right+cw<=w-margin){card.style.left=right+"px";card.style.top=top+"px";}else if(left>=margin){card.style.left=left+"px";card.style.top=top+"px";}else{var below=y+rh+gap,above=y-ch-gap;card.style.left=clamp(x,margin,w-cw-margin)+"px";card.style.top=(below+ch<=h-margin?below:(above>=margin?above:top))+"px";}}
var wqPositionBase=wqPosition;
wqPosition=function(root,target){wqPositionBase(root,target);var card=root&&root.querySelector(".wq-card"),taskFlow=root&&root.classList.contains("wq-task-flow");if(!card)return;if(innerWidth>980){if(taskFlow){var desktopBounds=card.getBoundingClientRect();card.style.top=Math.max(24,desktopBounds.top-52)+"px";}return;}if(innerWidth<=640)return;var safeBottom=taskFlow?140:88,bounds=card.getBoundingClientRect();if(bounds.bottom>innerHeight-safeBottom)card.style.top=Math.max(16,innerHeight-safeBottom-bounds.height)+"px";if(taskFlow){bounds=card.getBoundingClientRect();card.style.top=Math.max(16,bounds.top-36)+"px";}};
function wqRepositionForProfileMenu(){var root=document.getElementById("workspaceQuestRoot"),s=wqState(),step=wqCurrent(s);if(!root||s.status!=="active"||!step||(step[0]!=="ai.hub"&&step[0]!=="resources.knowledge"))return;var card=root.querySelector(".wq-card");if(card)card.classList.add("wq-card-profile");wqPosition(root,document.querySelector("[data-tour='ai-hub']")||wqAnchor(step));}
function wqRenderCoach(){var root=document.getElementById("workspaceQuestRoot");if(!root)return;var s=wqState();if(!wqEligible()||s.status!=="active"){root.innerHTML="";return;}var step=wqCurrent(s),ch=wqChapter(step[1]),pos=WQ_STEPS.indexOf(step)+1,total=WQ_STEPS.length,wait=step[5]==="target";root.innerHTML='<svg class="wq-mask" aria-hidden="true"></svg><div class="wq-ring"></div><section class="wq-card" role="dialog" aria-label="'+attr(wqL(["Workspace Quest","Misi Workspace"]))+'"><div class="wq-card-head"><span>'+esc(wqL(ch[3]))+'</span><span class="spacer"></span><span>'+pos+' / '+total+'</span><button class="iconbtn flat" onclick="WorkspaceQuest.pause()" title="'+attr(wqL(["Pause for now","Lanjutkan nanti"]))+'">'+I.x+'</button></div><div class="wq-xp">+'+step[2]+' XP</div><h2>'+esc(wqL(step[6]))+'</h2><p>'+esc(wqL(step[7]))+'</p><div class="wq-do"><b>'+esc(wqL(["DO THIS","LAKUKAN INI"]))+'</b>'+esc(wqL(step[8]))+'</div><div class="wq-actions">'+(pos>1?'<button class="btn xs ghost" onclick="WorkspaceQuest.back()">'+esc(wqL(["Back","Kembali"]))+'</button>':'')+'<button class="btn xs ghost" onclick="WorkspaceQuest.skipStep()">'+esc(wqL(["Skip step","Lewati langkah"]))+'</button><span class="spacer"></span><details class="wq-more"><summary class="btn xs ghost">•••</summary><div class="wq-more-menu"><button onclick="WorkspaceQuest.pause()">'+esc(wqL(["Pause for now","Lanjutkan nanti"]))+'</button><button onclick="WorkspaceQuest.restartChapter()">'+esc(wqL(["Restart chapter","Ulangi bab ini"]))+'</button><button onclick="WorkspaceQuest.skipAll()">'+esc(wqL(["Skip onboarding","Lewati onboarding"]))+'</button></div></details><button class="btn xs primary" onclick="WorkspaceQuest.action()">'+esc(step[5]==="practice"?wqL(["Open practice task","Buka task latihan"]):step[5]==="filter"?wqL(["Apply Blocked filter","Terapkan filter Terblokir"]):step[5]==="dependencyDown"?wqL(["Show relation","Tampilkan relasi"]):step[5]==="dependencyUp"?wqL(["Open upstream task","Buka task hulu"]):step[5]==="review"?wqL(["Show review","Tampilkan review"]):wait?wqL(["Waiting…","Menunggu aksi…"]):wqL(["Continue","Lanjutkan"]))+'</button></div></section>';var target=wqAnchor(step);if(target){var r=target.getBoundingClientRect(),topSafe=88,bottomSafe=150;if(r.top<topSafe||r.bottom>innerHeight-bottomSafe)target.scrollIntoView({block:"center",inline:"nearest"});}setTimeout(function(){wqPosition(root,wqAnchor(step));},70);}
var wqRenderCoachBase=wqRenderCoach;
wqRenderCoach=function(){var root=document.getElementById("workspaceQuestRoot"),s=wqState(),step=wqCurrent(s),active=s.status==="active"&&step;if(root){root.classList.toggle("wq-over-ai",!!active&&step[0]==="ai.close");root.classList.toggle("wq-task-flow",!!active&&/^(workflow|dependencies)\./.test(step[0]));}wqRenderCoachBase();};
function wqHud(){var old=document.getElementById("workspaceQuestHud");if(old)old.remove();var s=wqState();if(!wqEligible()||s.status!=="paused")return;var st=wqCurrent(s),ch=wqChapter(st[1]),b=document.createElement("button");b.id="workspaceQuestHud";b.className="wq-hud";b.onclick=function(){WorkspaceQuest.openMissionCenter();};b.innerHTML='<span class="wq-hud-mark">✦</span><span><b>'+esc(wqL(["Resume Workspace Quest","Lanjutkan Misi Workspace"]))+'</b><small>'+esc(wqL(ch[3]))+' · '+wqProgress(s)+'%</small></span><span class="wq-hud-bar"><i style="width:'+wqProgress(s)+'%"></i></span>';document.body.appendChild(b);}
function wqSurfaces(){var s=wqState(),id=wqCurrent(s)[0],locked=s.status==="active"&&(["welcome.intro","home.priorities","home.review","tasks.open"].indexOf(id)>=0);wqScrollLock(locked);wqHud();wqRenderCoach();}
function wqPrepare(step){if(!step)return;var need=step[3];if(step[5]==="practice"||String(step[0]).indexOf("workflow.")===0||String(step[0]).indexOf("dependencies.")===0){var trn=wqTraining();if(trn.down&&step[0]!=="workflow.practice"){go("tasks");openTask(step[0]==="dependencies.blocking"&&trn.up?trn.up.id:trn.down.id);if(step[0]==="workflow.brief")setTab("brief");if(step[0]==="workflow.versions")setTab("versions");if(step[0]==="workflow.comments")setTab("comments");}}else if(need&&need.charAt(0)!=="#"&&need.indexOf("nav-")<0&&S.screen!==step[3])go(step[3]);}
function wqRestoreTutorialFilter(s){var x=s&&s.tutorialFilterSnapshot;if(!x)return;S.filters=clone(x.filters);S.taskScope=x.taskScope;S.taskView=x.taskView;S.activeView=x.activeView;delete s.tutorialFilterSnapshot;}
function wqComplete(skipped){var s=wqState(),step=wqCurrent(s),list=skipped?s.skippedSteps:s.completedSteps;if(list.indexOf(step[0])<0)list.push(step[0]);s.xp=Math.min(100,WQ_STEPS.filter(function(x){return wqDone(s,x[0]);}).reduce(function(n,x){return n+x[2];},0));var next=wqNext(s);if(!next){wqRestoreTutorialFilter(s);s.status="completed";s.xp=100;s.completedAt=new Date().toISOString();wqSave(s);wqRemoveTraining();wqSurfaces();renderScreen(false);setTimeout(function(){openModal(wqL(["Congratulations!","Selamat!"]),'<div class="onboard"><div class="onboard-score"><span class="onboard-icon">✓</span><div><b>100 / 100 XP</b><span>'+esc(wqL(["Workspace Quest complete","Misi Workspace selesai"]))+'</span></div></div><h2>'+esc(wqL(["Your dashboard is ready to use","Dashboard-mu siap digunakan"]))+'</h2><p>'+esc(wqL(["You now know where work moves, where blockers appear, and where to find the right resources. You can replay Workspace Quest anytime from your profile menu.","Sekarang kamu sudah tahu alur pekerjaan, lokasi blocker, dan cara menemukan resource yang tepat. Kamu dapat mengulangi Misi Workspace kapan saja dari menu profil."]))+'</p></div>','<span class="spacer"></span><button class="btn primary" onclick="closeModal()">'+esc(wqL(["Finish","Selesai"]))+'</button>');},0);return;}s.stepId=next[0];s.chapterId=next[1];wqSave(s);wqPrepare(next);setTimeout(wqSurfaces,70);}
function wqHomeCard(){var s=wqState();if(!wqEligible()||["completed","skipped"].indexOf(s.status)>=0)return "";var st=wqCurrent(s),ch=wqChapter(st[1]),started=s.status!=="not_started";return '<section class="wq-home" data-tour="workspace-quest-home"><div class="wq-home-icon">✦</div><div class="wq-home-main"><b>'+esc(started?wqL(["Continue Workspace Quest","Lanjutkan Misi Workspace"]):wqL(["Workspace Quest","Misi Workspace"]))+'</b><span>'+esc(started?wqL(ch[3])+" · "+wqL(["Next: ","Berikutnya: "])+wqL(st[6]):wqL(["Learn the workspace through short, practical missions.","Kenali cara kerja workspace lewat misi singkat."]))+'</span><div class="wq-home-bar" style="margin-top:8px"><i style="width:'+wqProgress(s)+'%"></i></div></div><div class="actions"><button class="btn sm primary" onclick="WorkspaceQuest.resume({source:\'home_card\'})">'+esc(started?wqL(["Continue","Lanjutkan"]):wqL(["Start quest","Mulai misi"]))+'</button>'+(started?'<button class="btn sm ghost" onclick="WorkspaceQuest.openMissionCenter()">'+esc(wqL(["All missions","Semua misi"]))+'</button>':'<button class="btn sm ghost" onclick="WorkspaceQuest.skipAll()">'+esc(wqL(["Skip","Lewati"]))+'</button>')+'</div></section>';}
var WorkspaceQuest={
  state:wqState,start:function(o){if(!wqEligible())return toast(wqL(["Workspace Quest is for non-admin users.","Misi Workspace tersedia untuk pengguna non-admin."]),"bad");var s=wqState();if(o&&o.replay){s=wqDefault();s.status="active";}else{s.status="active";s.startedAt=s.startedAt||new Date().toISOString();}wqSave(s);closeModal();wqPrepare(wqCurrent(s));setTimeout(wqSurfaces,70);},
  showWelcome:function(){if(!wqEligible()||wqPreview())return;var s=wqState();if(s.status!=="not_started")return;openModal(wqL(["Workspace Quest","Misi Workspace"]),'<div class="onboard"><div class="onboard-score"><span class="onboard-icon">✦</span><div><b>'+esc(wqL(["WORKSPACE QUEST","MISI WORKSPACE"]))+'</b><span>'+esc(wqL(["A practical path through your workspace.","Panduan praktis mengenal workspace-mu."]))+'</span></div></div><h2>'+esc(wqL(["Learn how your workspace works","Kenali cara kerja workspace-mu"]))+'</h2><p>'+esc(wqL(["Follow short missions directly in the dashboard to understand priorities, tasks, blockers, versions, resources, and the tools you use every day.","Ikuti misi singkat langsung di dashboard untuk memahami prioritas, task, blocker, versi, resource, dan fitur penting lainnya."]))+'</p><div class="onboard-tip">'+esc(wqL(["Progress saves automatically. You can pause anytime and continue from the same step.","Progres tersimpan otomatis. Kamu bisa berhenti kapan saja dan melanjutkan dari langkah terakhir."]))+'</div></div>','<button class="btn ghost" onclick="WorkspaceQuest.skipAll()">'+esc(wqL(["Skip onboarding","Lewati onboarding"]))+'</button><span class="spacer"></span><button class="btn" onclick="WorkspaceQuest.pause()">'+esc(wqL(["Later","Nanti saja"]))+'</button><button class="btn primary" onclick="WorkspaceQuest.start()">'+esc(wqL(["Start quest","Mulai misi"]))+'</button>');},
  resume:function(o){var s=wqState();if(s.status==="not_started")return this.showWelcome();if(["completed","skipped"].indexOf(s.status)>=0)return; s.status="active";s.lastResumeSource=(o&&o.source)||"hud";wqSave(s);wqPrepare(wqCurrent(s));setTimeout(wqSurfaces,70);},
  pause:function(){var s=wqState();if(s.status!=="active")return closeModal();s.status="paused";s.lastPausedAt=new Date().toISOString();wqSave(s);closeModal();wqSurfaces();toast(wqL(["Quest paused — you can continue anytime.","Misi dijeda — kamu bisa melanjutkan kapan saja."]));},
  action:function(){var s=wqState(),st=wqCurrent(s),trn;if(st[5]==="target"||st[5]==="aihub")return toast(wqL(["Use the highlighted control to continue.","Gunakan kontrol yang disorot untuk melanjutkan."]));if(st[5]==="filter"){if(!s.tutorialFilterSnapshot)s.tutorialFilterSnapshot={filters:clone(S.filters),taskScope:S.taskScope,taskView:S.taskView,activeView:S.activeView};wqSave(s);setFilter("dependency","blocked");return this.emit("filter");}if(st[5]==="practice"){trn=wqTraining();go("tasks");openTask(trn.down.id);return this.emit("practice");}if(st[5]==="dependencyDown"){trn=wqTraining();openTask(trn.down.id);setTab("brief");return this.emit("dependencyDown");}if(st[5]==="dependencyUp"){trn=wqTraining();if(trn.up){openTask(trn.up.id);setTab("brief");}return this.emit("dependencyUp");}if(st[5]==="review"){trn=wqTraining();if(trn.down){openTask(trn.down.id);setTab("versions");}return this.emit("review");}this.next();},
  emit:function(name){var s=wqState(),st=wqCurrent(s);if(s.status!=="active")return;var match=(st[5]==="target"&&name===wqTargetName(st))||(st[5]==="aihub"&&name==="aihub-open")||st[5]===name;if(match)wqComplete(false);},
  next:function(){wqComplete(false);},back:function(){var s=wqState(),idx=Math.max(0,WQ_STEPS.indexOf(wqCurrent(s))-1);s.stepId=WQ_STEPS[idx][0];s.chapterId=WQ_STEPS[idx][1];wqSave(s);wqPrepare(WQ_STEPS[idx]);setTimeout(wqSurfaces,60);},skipStep:function(){wqComplete(true);},skipAll:function(){var run=function(){var s=wqState();wqRestoreTutorialFilter(s);s.status="skipped";s.skippedAt=new Date().toISOString();wqSave(s);wqRemoveTraining();closeModal();wqSurfaces();renderScreen(false);toast(wqL(["Onboarding skipped. You can restart it from your profile.","Onboarding dilewati. Kamu bisa memulainya lagi dari profil."]));};/* v29: skipping is reversible from the profile menu, so no second confirmation */run();},restartChapter:function(){var s=wqState(),ch=wqCurrent(s)[1];WQ_STEPS.filter(function(x){return x[1]===ch;}).forEach(function(x){s.completedSteps=s.completedSteps.filter(function(id){return id!==x[0];});s.skippedSteps=s.skippedSteps.filter(function(id){return id!==x[0];});});var first=WQ_STEPS.filter(function(x){return x[1]===ch;})[0];s.stepId=first[0];s.chapterId=ch;s.status="active";s.xp=WQ_STEPS.filter(function(x){return wqDone(s,x[0]);}).reduce(function(n,x){return n+x[2];},0);wqSave(s);wqPrepare(first);setTimeout(wqSurfaces,60);},replay:function(){this.start({replay:true});},
  /* v19.4 instant completion: every step counts as done, XP 100, training tasks removed — for people who already know the workspace */
  completeAll:function(){var run=function(){var s=wqState();wqRestoreTutorialFilter(s);s.completedSteps=WQ_STEPS.map(function(x){return x[0];});s.skippedSteps=[];s.completedChapters=WQ_CHAPTERS.map(function(c){return c[0];});s.xp=100;s.status="completed";s.completedAt=new Date().toISOString();s.completedInstantly=true;wqSave(s);wqRemoveTraining();closeModal();wqSurfaces();renderScreen(false);toast(wqL(["Workspace Quest completed. You can replay it anytime from your profile menu.","Misi Workspace selesai. Kamu bisa mengulanginya kapan saja dari menu profil."]));};confirmModal(wqL(["Complete all missions instantly?","Selesaikan semua misi sekarang?"]),wqL(["Every mission will be marked as done and the tutorial closes. You can replay Workspace Quest later from your profile menu.","Semua misi akan ditandai selesai dan tutorial ditutup. Kamu bisa mengulangi Misi Workspace nanti dari menu profil."]),run);},
  openMissionCenter:function(){var s=wqState(),cur=wqCurrent(s),rows=WQ_CHAPTERS.map(function(ch){var steps=WQ_STEPS.filter(function(x){return x[1]===ch[0];}),earned=steps.filter(function(x){return wqDone(s,x[0]);}).reduce(function(n,x){return n+x[2];},0),done=earned===ch[1],active=cur[1]===ch[0];return '<div class="row" style="cursor:default"><span class="ficon" style="background:'+(done?'var(--color-success)':'var(--color-primary)')+'">'+(done?'✓':ch[2])+'</span><div style="flex:1"><div class="t">'+esc(wqL(ch[3]))+'</div><div class="m">'+earned+' / '+ch[1]+' XP'+(active?' · '+esc(wqL(["Current","Saat ini"])):'')+'</div></div></div>';}).join("");openModal(wqL(["Mission Center","Pusat Misi"]),'<div class="onboard"><div class="onboard-score"><span class="onboard-icon">✦</span><div><b>'+wqProgress(s)+' / 100 XP</b><span>'+esc(wqL(["Your progress is private and only helps you learn the workspace.","Progres ini bersifat pribadi dan hanya membantu kamu mengenal workspace."]))+'</span></div></div><div class="onboard-progress"><i style="width:'+wqProgress(s)+'%"></i></div></div><div class="agenda" style="margin-top:10px">'+rows+'</div>','<button class="btn ghost" onclick="WorkspaceQuest.replay()">'+esc(wqL(["Replay from start","Ulangi dari awal"]))+'</button>'+(s.status!=="completed"&&s.status!=="skipped"?'<button class="btn ghost" title="'+attr(wqL(["Mark every mission as done and close the tutorial","Tandai semua misi selesai dan tutup tutorial"]))+'" onclick="WorkspaceQuest.completeAll()">'+esc(wqL(["Complete all instantly","Selesaikan semua instan"]))+'</button>':'')+'<span class="spacer"></span><button class="btn" onclick="closeModal()">'+esc(wqL(["Close","Tutup"]))+'</button>'+(s.status!=="completed"&&s.status!=="skipped"?'<button class="btn primary" onclick="WorkspaceQuest.resume({source:\'mission_center\'})">'+esc(wqL(["Resume current mission","Lanjutkan misi saat ini"]))+'</button>':'') );},
  profileEntry:function(){var s=wqState();if(!wqEligible())return "";if(s.status==="completed"||s.status==="skipped")return '<button onclick="closePops();WorkspaceQuest.replay()">'+I.sync+esc(wqL(["Replay Workspace Quest","Ulangi Misi Workspace"]))+'</button>';return '<button onclick="closePops();WorkspaceQuest.resume({source:\'profile_workspace\'})">'+I.sparkle+'<span style="flex:1">'+esc(s.status==="not_started"?wqL(["Start Workspace Quest","Mulai Misi Workspace"]):wqL(["Resume Workspace Quest","Lanjutkan Misi Workspace"]))+'</span><span class="hint">'+wqProgress(s)+'%</span></button>';},
  reset:function(){var s=wqDefault();wqSave(s);wqRemoveTraining();wqSurfaces();refresh();},resetDemo:function(user){if(user&&user!==ME)return;try{localStorage.removeItem(wqStoreKey());}catch(e){}this.reset();}
};
function canShowOnboarding(){var s=wqState();return wqEligible()&&!wqPreview()&&((!API.on&&ME==="sarah")||API.on)&&s.status==="not_started";}
/* §399-402 one personalisation question before the quest starts. Skipping is
   free and leaves the default (Right) in place. */
function showTaskPanelOnboarding(next){
  var pf=myPrefs();
  if(pf.taskPanelPosition||pf.taskPanelAsked||innerWidth<=980) return next();
  window._panelOnboardDone=function(skip){
    var p=myPrefs(); p.taskPanelAsked=true;
    if(skip&&!p.taskPanelPosition) p.taskPanelPosition="right";
    saveMyPrefs(); applyTaskPanelPosition(); closeModal(); next();
  };
  openModal(tr("Choose your task panel"),
    '<p class="hint" style="margin-bottom:14px">'+tr("Choose the layout that feels most comfortable. You can change this anytime in Settings → Layout.")+'</p>'
    + taskPanelPicker(),
    '<button class="btn ghost" onclick="window._panelOnboardDone(true)">'+tr("Skip")+'</button>'
    + '<button class="btn primary" onclick="window._panelOnboardDone(false)">'+tr("Continue")+'</button>');
}
/* v29: one welcome modal on first run. The task-panel position keeps its default (Right)
   and stays changeable in Settings → Layout, instead of a second modal before the quest. */
function showOnboardingIfNeeded(){if(canShowOnboarding())WorkspaceQuest.showWelcome();else wqSurfaces();}
function startOnboarding(manual){if(manual)WorkspaceQuest.replay();else WorkspaceQuest.showWelcome();}
window.addEventListener("resize",function(){var r=document.getElementById("workspaceQuestRoot");if(r&&r.children.length){var s=wqState();wqPosition(r,wqAnchor(wqCurrent(s)));}});
document.addEventListener("click",function(e){var t=e.target&&e.target.closest&&e.target.closest("[data-tour],#searchInput,#meBtn");if(t)WorkspaceQuest.emit(t.getAttribute("data-tour")||t.id);},true);

/* ---------- theme ---------- */
function applyTheme(){ var th=WS.theme||{}, custom=(th.customFonts||[]).filter(Boolean), root=document.documentElement; var effTheme=th.appearance||"light"; if(effTheme==="system") effTheme=(window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches)?"dark":"light"; var accent=/^#[0-9a-f]{6}$/i.test(th.accent||"")?th.accent:"#2F5BFF", secondary=/^#[0-9a-f]{6}$/i.test(th.secondary||"")?th.secondary:"#C6F24E"; if(effTheme==="dark"&&hexLum(accent)<0.3) accent=mixHex(accent,"#ffffff",0.42); root.style.setProperty("--color-primary",accent); root.style.setProperty("--color-secondary",secondary); root.style.setProperty("--color-primary-ink",effTheme==="dark"?inkByContrast(accent):inkFor(accent)); root.style.setProperty("--color-secondary-ink",inkFor(secondary));
  var link=document.getElementById("workspaceGoogleFonts"); if(custom.length){if(!link){link=document.createElement("link");link.id="workspaceGoogleFonts";link.rel="stylesheet";document.head.appendChild(link);}var fontUrl="https://fonts.googleapis.com/css2?"+custom.map(function(f){return "family="+encodeURIComponent(f).replace(/%20/g,"+")+":wght@400;500;600;700";}).join("&")+"&display=swap";if(link.getAttribute("href")!==fontUrl)link.href=fontUrl;} else if(link) link.remove();
  var eff=th.appearance||"light"; if (eff==="system") eff=(window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches)?"dark":"light";
  root.setAttribute("data-theme",eff); root.setAttribute("data-density",th.density||"comfortable"); root.setAttribute("data-radius",th.radius||"round"); root.setAttribute("data-font",th.font||"system"); if(custom.indexOf(th.font)>=0) root.style.setProperty("--font-ui",'"'+th.font+'", -apple-system, "Segoe UI", sans-serif'); else root.style.removeProperty("--font-ui"); document.title="ZenCrevia · "+(WS.name||""); if (WS.favicon) document.getElementById("favicon").href=WS.favicon; if(typeof faviconSync==="function") faviconSync(); }
/* v39 WCAG helpers for the accent colour */
function hexLum(hex){ var c=[1,3,5].map(function(i){ var v=parseInt(hex.substr(i,2),16)/255; return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4); }); return .2126*c[0]+.7152*c[1]+.0722*c[2]; }
function mixHex(a,b,t){ return "#"+[1,3,5].map(function(i){ var x=parseInt(a.substr(i,2),16),y=parseInt(b.substr(i,2),16); return ("0"+Math.round(x+(y-x)*t).toString(16)).slice(-2); }).join(""); }
function inkByContrast(hex){ var L=hexLum(hex); return (L+.05)/.05 >= 1.05/(L+.05) ? "#000" : "#fff"; }
function inkFor(hex){ return inkByContrast(hex); }
var _themeT=null, THEME_LIVE=false; function setTheme(k,v){ WS.theme[k]=v; applyTheme(); if(THEME_LIVE) themeSwatchSync(); else { var quick=document.getElementById("themePop"),keepQuickOpen=quick&&quick.classList.contains("open"); if(keepQuickOpen)setTimeout(function(){quick.classList.add("open");renderQuickTheme();},0); if (S.screen==="settings") renderScreen(false); } clearTimeout(_themeT); _themeT=setTimeout(function(){ if (canI.manageWorkspace()) persistWS(); },500); }
function swatchHtml(cur,cb){ var h=""; ACCENTS.forEach(function(a){ h+='<button class="sw'+(cur===a.v?" on":"")+'" data-sw="'+cb+'" data-v="'+a.v+'" style="background:'+a.v+'" title="'+a.n+'" onclick="'+cb+'(\''+a.v+'\')"></button>'; }); return h+'<label class="sw custom" data-sw="'+cb+'" title="Custom"><input type="color" value="'+cur+'" oninput="THEME_LIVE=true;try{'+cb+'(this.value)}finally{THEME_LIVE=false}" onchange="'+cb+'(this.value)"></label>'
  /* the hex code, to type or paste */
  +'<input class="sw-hex" data-sw-hex="'+cb+'" value="'+attr(cur||"")+'" maxlength="7" spellcheck="false" autocomplete="off" placeholder="#RRGGBB" aria-label="'+attr(tr("Hex colour"))+'" oninput="themeHexInput(this,\''+cb+'\')" onchange="themeHexInput(this,\''+cb+'\',true)" onkeydown="if(event.key===\'Enter\'){event.preventDefault();this.blur();}">'; }
/* While a colour is being dragged in the picker only the swatches and the hex follow it: redrawing the panel
   replaced the picker's input, which closed the picker under the pointer. Letting go (change) redraws. */
function themeSwatchSync(){ var th=WS.theme||{}, cur={setAccent:th.accent,setSecondary:th.secondary}; Array.prototype.forEach.call(document.querySelectorAll("[data-sw]"),function(el){ var v=cur[el.getAttribute("data-sw")]; if(v==null) return; if(el.hasAttribute("data-v")) el.classList.toggle("on",el.getAttribute("data-v")===v); else { var box=el.closest(".swatches"), hex=box&&box.querySelector(".mono"), field=box&&box.querySelector(".sw-hex"); if(hex) hex.textContent=v; if(field&&document.activeElement!==field){ field.value=v; field.classList.remove("bad"); } } }); }
function setAccent(v){ setTheme("accent",v); } function setSecondary(v){ setTheme("secondary",v); } function setAppearance(v){ setTheme("appearance",v); } function setDensity(v){ setTheme("density",v); } function setRadius(v){ setTheme("radius",v); } function setFont(v){ setTheme("font",v); }
function segHtml(opts,cur,cb){ return '<div class="seg">'+opts.map(function(o){ return '<button class="'+(o[0]===cur?"on":"")+'" onclick="'+cb+'(\''+o[0]+'\')">'+o[1]+'</button>'; }).join("")+'</div>'; }
function renderQuickTheme(){ var th=WS.theme; document.getElementById("quickTheme").innerHTML='<div><div class="eyebrow" style="margin-bottom:8px">Accent</div><div class="swatches">'+swatchHtml(th.accent,"setAccent")+'</div></div><div><div class="eyebrow" style="margin-bottom:8px">Appearance</div>'+segHtml([["light","Light"],["dark","Dark"],["system","System"]],th.appearance,"setAppearance")+'</div><div><div class="eyebrow" style="margin-bottom:8px">Density</div>'+segHtml([["comfortable","Comfortable"],["compact","Compact"]],th.density,"setDensity")+'</div><div style="display:flex;justify-content:flex-end"><button class="btn sm primary" onclick="closePops()">'+tr("Finish")+'</button></div>'; localizeVisibleText(document.getElementById("quickTheme")); }
if (window.matchMedia) window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change",function(){ if (WS.theme&&WS.theme.appearance==="system") applyTheme(); });

/* ---------- shell / nav / router ---------- */
function applyShell(){ var lg=document.getElementById("wsLogo"); lg.innerHTML=WS.logoImg?'<img src="'+WS.logoImg+'" alt="">':esc(WS.logo||"C"); document.getElementById("wsName").textContent=WS.name||"ZenCrevia"; document.getElementById("wsMode").textContent=tr("Brand Mode")+" · "+(WS.tagline||"");
  var me=person(ME); document.getElementById("meBtn").innerHTML=av(ME,"lg")+'<span class="me-name" title="'+attr(me.name)+'">'+esc(first(ME))+'</span>'+I.chevd; renderNav(); syncNotifDot(); localizeVisibleText(document.querySelector(".topbar")); syncShortcutHints(); applyTaskPanelPosition(); if (typeof msgBootSync==="function") msgBootSync(); }
/* The bell carries the number of unread notifications, not just a dot. It pops once when the
   number goes up, so a new one is noticed; the first count after loading does not. */
/* The browser tab says when something is waiting: a red dot on its icon while there are unread
   notifications, drawn over whichever icon the workspace uses; it goes when they have been read. */
var FAV_SEQ=0;
function faviconSync(n){ var link=document.getElementById("favicon"); if(!link) return; if(n==null) n=(typeof NOTIFS!=="undefined"?NOTIFS:[]).filter(function(x){ return !x.read; }).length;
  var cur=link.getAttribute("href"); if(cur!==link._badgeHref) link._baseHref=cur; var base=link._baseHref, seq=++FAV_SEQ;
  if(!n){ if(link._badgeHref&&cur===link._badgeHref) link.setAttribute("href",base); return; }
  if(link._badgeHref&&link._badgeFor===base){ if(cur!==link._badgeHref) link.setAttribute("href",link._badgeHref); return; }
  var img=new Image(); img.onload=function(){ if(seq!==FAV_SEQ) return; try{ var c=document.createElement("canvas"); c.width=c.height=64; var x=c.getContext("2d"); x.drawImage(img,0,0,64,64); x.beginPath(); x.arc(48,16,14,0,Math.PI*2); x.fillStyle="#fff"; x.fill(); x.beginPath(); x.arc(48,16,10.5,0,Math.PI*2); x.fillStyle="#E5352B"; x.fill(); var u=c.toDataURL("image/png"); link._badgeHref=u; link._badgeFor=base; link.setAttribute("href",u); }catch(e){} };
  img.src=base; }
function syncNotifDot(){ var unread=NOTIFS.filter(function(n){ return !n.read; }).length, el=document.getElementById("notifDot"); faviconSync(unread); if(!el) return;
  var prev=el.hasAttribute("data-n")?+el.getAttribute("data-n"):null, label=unread>99?"99+":String(unread);
  if(el.textContent!==label) el.textContent=label; el.setAttribute("data-n",unread); el.style.display=unread?"":"none";
  var b=document.getElementById("notifBtn"); if(b) b.setAttribute("aria-label",tr("Notifications")+(unread?" ("+unread+" "+tr("unread")+")":""));
  if(prev!==null&&unread>prev){ el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump"); } }
var NAV_ALL=[["home","Home"],["tasks","My Tasks"],["projects","Projects"],["calendar","Calendar"],["teams","Teams"],["assets","Assets"],["analytics","Analytics"]]; /* v18.1: Knowledge moved to the profile menu (Workspace section) */
function navHidden(){ return myPrefs().navHidden||[]; }
function toggleNavItem(k){ if (k==="home") return toast("Home cannot be hidden","bad"); var pf=myPrefs(); var h=(pf.navHidden||[]).slice(); var i=h.indexOf(k); if (i>=0) h.splice(i,1); else h.push(k); pf.navHidden=h; saveMyPrefs(); applyShell(); renderScreen(false); }
function resetNav(){ var pf=myPrefs(); pf.navHidden=[]; saveMyPrefs(); applyShell(); renderScreen(false); toast("Menu restored to default"); }
function navMenu(){ customizeModal(); }
function renderNav(){ var mine=TASKS.filter(function(x){ return isAssignee(x,ME)&&!isClosed(x); }).length;
  var counts={tasks:mine}; var icons={home:I.home,tasks:I.tasks,projects:I.projects,calendar:I.calendar,teams:I.team,assets:I.assets,knowledge:I.knowledge,analytics:I.analytics};
  var hid=navHidden(); var questNav=typeof wqRequiredNav==="function"?wqRequiredNav():null; var items=NAV_ALL.filter(function(it){ return hid.indexOf(it[0])<0||S.screen===it[0]||questNav===it[0]; }).map(function(it){ return [it[0],tr(it[1]),icons[it[0]],counts[it[0]]||0]; });
  var allItems=NAV_ALL.map(function(it){ return [it[0],tr(it[1]),icons[it[0]],counts[it[0]]||0]; });
  document.getElementById("nav").innerHTML=items.map(function(it){ return '<button data-tour="nav-'+it[0]+'" class="nav-item'+(S.screen===it[0]?" active":"")+'" onclick="go(\''+it[0]+'\')">'+it[2]+'<span>'+it[1]+'</span>'+(it[3]?'<span class="cnt">'+it[3]+'</span>':'')+'</button>'; }).join("");
  var tb=document.getElementById("tabbar"); if (tb){ var main=items.slice(0,4); var rest=items.slice(4);
    var more=rest.concat([["notifications","Notifications",I.bell,NOTIFS.filter(function(n){ return !n.read; }).length],["settings","Settings",I.settings,0]]); var moreActive=more.some(function(it){ return it[0]===S.screen; });
    tb.innerHTML=main.map(function(it){ return '<button class="'+(S.screen===it[0]?"active":"")+'" onclick="go(\''+it[0]+'\')">'+it[2]+'<span>'+it[1]+'</span>'+(it[3]?'<span class="cnt">'+it[3]+'</span>':'')+'</button>'; }).join("")+'<button class="'+(moreActive?"active":"")+'" onclick="toggleSheet()"><svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg><span>More</span></button>';
    document.getElementById("sheet").innerHTML=more.map(function(it){ return '<button class="'+(S.screen===it[0]?"active":"")+'" onclick="toggleSheet(false);go(\''+it[0]+'\''+(it[0]==="settings"?',\'profile\'':'')+')">'+it[2]+'<span>'+it[1]+'</span></button>'; }).join("")
      +'<button onclick="toggleSheet(false);go(\'knowledge\')">'+I.knowledge+'<span>Knowledge</span></button>'+'<button data-tour="nav-messages-sheet" onclick="toggleSheet(false);go(\'messages\')"><svg viewBox="0 0 24 24"><path d="M4 5h16v11H8l-4 4z"/></svg><span>Messages</span></button>'+'<button onclick="toggleSheet(false);go(\'aihub\')">'+I.sparkle+'<span>AI Hub</span></button>'+'<button onclick="toggleSheet(false);go(\'aigallery\')">'+I.gallery+'<span>AI Gallery</span></button>'+'<button onclick="toggleSheet(false);aiChatToggle(true)">'+I.sparkle+'<span>AI Intelligence</span></button>'
      +'<button onclick="toggleSheet(false);go(\'settings\',\'theme\')"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" stroke="none"/></svg><span>Theme</span></button>'
      +(hid.length?'<button onclick="toggleSheet(false);go(\'settings\',\'layout\')">'+I.sync+'<span>Menu ('+hid.length+' hidden)</span></button>':'')
      +'<button onclick="toggleSheet(false);go(\'team\',ME)">'+I.user+'<span>My profile</span></button>'; localizeVisibleText(tb); localizeVisibleText(document.getElementById("sheet"));
    /* v35 sticky bars sit exactly on the tab bar: its real height (incl. iPhone safe area) is published as --tabbar-h */
    if(!tb._ro&&window.ResizeObserver){ tb._ro=new ResizeObserver(function(){ document.documentElement.style.setProperty("--tabbar-h",tb.offsetHeight+"px"); }); tb._ro.observe(tb,{box:"border-box"}); /* border-box: safe-area padding changes must count too */ } } }
function openMobileAccount(e){ if(e)e.stopPropagation(); toggleSheet(false); setTimeout(function(){ var a=document.getElementById("meBtn"); if(a)openMenu("userMenu",a,userMenuHtml()); },30); }
function toggleSearchBar(force){ var on=force===undefined?!document.body.classList.contains("searchopen"):force; document.body.classList.toggle("searchopen",on); var el=document.getElementById("searchInput"); if (on) setTimeout(function(){ el.focus(); },30); else { if (el.value){ el.value=""; onSearch(""); } } }
function toggleSheet(on){ var s=document.getElementById("sheet"); var ov=document.getElementById("overlay"); var open=on===undefined?!s.classList.contains("open"):on; s.classList.toggle("open",open); ov.classList.toggle("open",open); if (!open&&S.drawerTask) ov.classList.add("open"); if(typeof wqSurfaces==="function")setTimeout(wqSurfaces,0); }
var NAV_CONTEXT=[];
function navDetailId(screen,state){ state=state||S; if(screen==="projects") return state.projectId||null; if(screen==="teams") return state.teamId||null; if(screen==="team") return state.memberId||null; return null; }
function navDetailKey(screen,id){ return id&&(screen==="projects"||screen==="teams"||screen==="team")?screen+":"+id:""; }
function navSnapshot(){ var state=clone(S); state.drawerTask=null; state.drawerVer=null; state.replyTo=null; state.revOpen=false; state.briefEdit=false; return {state:state,scroll:appScrollTop(),searchOpen:document.body.classList.contains("searchopen")}; }
function navContextLabel(snap){ var state=snap&&snap.state||{}, labels={home:"Home",tasks:"My Tasks",calendar:"Calendar",projects:"Projects",teams:"Teams",team:"Teams",assets:"Assets",knowledge:"Knowledge",aihub:"AI Hub",aigallery:"AI Gallery",messages:"Messages",analytics:"Analytics",notifications:"Notifications",settings:"Settings"}; if(state.search) return tr("Search"); if(state.screen==="projects"&&state.projectId){ var p=project(state.projectId); if(p) return p.name; } if(state.screen==="teams"&&state.teamId){ var t=team(state.teamId); if(t) return t.name; } if(state.screen==="team"&&state.memberId&&PEOPLE[state.memberId]) return PEOPLE[state.memberId].name; return tr(labels[state.screen]||"Home"); }
function navBackLabel(fallback){ var snap=NAV_CONTEXT.length?NAV_CONTEXT[NAV_CONTEXT.length-1]:null; return snap?navContextLabel(snap):tr(fallback==="projects"?"Projects":"Teams"); }
function navBackButton(fallback){ return '<button class="btn ghost sm nav-context-back" onclick="navBack(\''+fallback+'\')">'+I.back+'<span>'+esc(navBackLabel(fallback))+'</span></button>'; }
function navRestore(snap){ if(!snap||!snap.state) return false; closePops(); closeModal(); var drawer=document.getElementById("drawer"), overlay=document.getElementById("overlay"), sheet=document.getElementById("sheet"); if(drawer){drawer.classList.remove("open");drawer.setAttribute("aria-hidden","true");} if(overlay)overlay.classList.remove("open"); if(sheet)sheet.classList.remove("open"); S=clone(snap.state); S.drawerTask=null; S.drawerVer=null; S.replyTo=null; S.revOpen=false; S.briefEdit=false; var input=document.getElementById("searchInput"); if(input)input.value=S.search||""; document.body.classList.toggle("searchopen",!!snap.searchOpen); var nav=document.getElementById("nav"); if(nav)nav.classList.remove("open"); renderNav(); renderScreen(false); appScrollTop(snap.scroll||0); if(typeof requestAnimationFrame==="function")requestAnimationFrame(function(){ appScrollTop(snap.scroll||0); }); if(typeof messagesBadgeSync==="function")messagesBadgeSync(); return true; }
function navBack(fallback){ var snap=NAV_CONTEXT.pop(); if(snap&&navRestore(snap)) return; go(fallback,null,{skipContext:true}); }
function go(screen,sub,navOpts){
  /* Clicking the logo or any nav item while signed out used to move the app underneath the login
     card. Nothing navigates until there is a session. */
  if(!signedIn()){ if(typeof showLogin==="function") showLogin(); return; }
  navOpts=navOpts||{};
  clearTimeout(_searchTimer); _searchTimer=null;
  var targetKey=navDetailKey(screen,sub), currentKey=navDetailKey(S.screen,navDetailId(S.screen,S));
  if(navOpts.direct) NAV_CONTEXT=[];
  else if(targetKey&&!navOpts.skipContext&&targetKey!==currentKey){ NAV_CONTEXT.push(navSnapshot()); if(NAV_CONTEXT.length>20)NAV_CONTEXT.shift(); }
  else if(!targetKey&&!navOpts.keepContext) NAV_CONTEXT=[];
  /* Leave a temporary Home KPI lens behind when navigating away; manual task filters stay intact. */
  if(S.screen==="tasks"&&screen!=="tasks"&&S._temporaryTaskFilter){ S.filters=clone(S._manualTaskFilters||emptyTaskFilters()); S.taskScope=S._manualTaskScope||"mine"; S.activeView=S._manualActiveView||null; S._lastManualTaskFilters=clone(S.filters); S._lastManualTaskScope=S.taskScope; S._lastManualActiveView=S.activeView; S._temporaryTaskFilter=false; S._manualTaskFilters=null; S._manualTaskScope=null; S._manualActiveView=null; }
  else if(S.screen==="tasks"&&screen!=="tasks"){ S._lastManualTaskFilters=clone(S.filters); S._lastManualTaskScope=S.taskScope; S._lastManualActiveView=S.activeView; }
  /* Older Home cards assign filters directly. Normalize those into the same temporary KPI behaviour. */
  if(S.screen==="home"&&screen==="tasks"&&sub==="list"&&!S._temporaryTaskFilter&&S.taskScope==="all"){ var previous=S._lastManualTaskFilters||emptyTaskFilters(),k=homeKpiKind(previous); if(k){ S._manualTaskFilters=clone(previous); S._manualTaskScope=S._lastManualTaskScope||"mine"; S._manualActiveView=S._lastManualActiveView||null; S.filters=emptyTaskFilters(); if(k==="overdue")S.filters.due="overdue"; else if(k==="delivered")S.filters.kind="closed"; else if(k==="autohidden")S.filters.hidden="only"; else if(k==="inbox")S.filters.status=firstStage(); S._temporaryTaskFilter=true; } }
  rememberScroll(); S.screen=screen; S.search=""; document.getElementById("searchInput").value=""; if (screen==="settings"&&sub) S.settingsTab=sub; if (screen==="projects") S.projectId=sub||null; if (screen==="teams") S.teamId=sub||null; if (screen==="team") { S.memberId=sub||null; } if (screen==="tasks"&&sub) S.taskView=sub; if (screen==="knowledge"&&sub) S.kbPage=sub; if (screen==="requests") S.requestId=sub||null; if (screen==="calendar"&&sub) S.calMode=sub; if (screen==="messages"&&sub) S.messageConversationId=sub; document.getElementById("nav").classList.remove("open"); document.body.classList.remove("searchopen"); closePops(); renderNav(); renderScreen(false); restoreScroll(screen); if(screen==="aihub"&&typeof WorkspaceQuest!=="undefined")WorkspaceQuest.emit("aihub-open"); if(screen==="knowledge"&&typeof WorkspaceQuest!=="undefined")WorkspaceQuest.emit("knowledge-open"); if(typeof messagesBadgeSync==="function")messagesBadgeSync(); }
/* Nobody is signed in until a session says so. In the standalone demo this becomes true the moment
   a demo user is chosen, so that mode is unaffected. */
function signedIn(){ return !!(typeof SESSION!=="undefined"&&SESSION&&SESSION.user); }
/* The cover over the whole page while the app starts (body.html). It goes once there is something
   real to show — the sign-in form, the workspace, or the "can't reach the server" card — so the
   header, the empty shell and the swap between them are never seen. */
function bootCoverDone(){ var c=document.getElementById("bootCover"); if(!c||c.classList.contains("gone")) return; c.classList.add("gone"); setTimeout(function(){ if(c.parentNode) c.parentNode.removeChild(c); },200); }
/* Loaded from a ZenCrevia server, the bundled demo is only the shape of a workspace (stages, theme,
   brief templates) to draw the first frame with. Its people, work and notifications are dropped
   before anything is drawn: they used to show until the real workspace arrived — demo accounts on
   the sign-in screen, a demo name on the account button, demo counts beside the bell. */
function dropDemoRecords(){
  TASKS=[]; PROJECTS=[]; REQUESTS=[]; ASSETS=[]; ASSET_FOLDERS=[]; KNOWLEDGE=[]; KNOWLEDGE_FOLDERS=[];
  VIEWS=[]; NOTIFS=[]; ACTIVITY=[]; TEAMS=[]; PEOPLE={}; WS.people=PEOPLE; ME="";
}
/* Empties the workspace held in this page. Called when the session ends, so a 401 does not leave a
   dashboard's worth of someone else's work sitting in memory for the next person at the keyboard.
   In standalone demo mode the bundled data is the product, so it stays. */
function clearWorkspaceData(){
  if(typeof API==="undefined"||!API.on) return;
  TASKS=[]; PROJECTS=[]; REQUESTS=[]; ASSETS=[]; ASSET_FOLDERS=[]; KNOWLEDGE=[]; KNOWLEDGE_FOLDERS=[];
  VIEWS=[]; NOTIFS=[]; ACTIVITY=[]; TEAMS=[]; PEOPLE={}; ROLES=[];
  try{ AN=null; }catch(e){}
  S.drawerTask=null; S.projectId=null; S.activeView=null;
  /* Closing the drawer only slides it away — its markup, and the task in it, stay in the document.
     Empty the panes and the toasts so nothing of the last session is left to read. */
  ["drHead","drBody","drFoot","toasts"].forEach(function(id){ var el=document.getElementById(id); if(el) el.innerHTML=""; });
}
/* true once renderScreen has drawn the screen and translated it: what is added to it afterwards (src/enhance.js)
   is translated on its own instead of the whole screen being walked a second time */
var RENDER_LOCALIZED=false;
function renderScreen(withLoading){ var c=document.getElementById("content"); RENDER_LOCALIZED=false;
  /* The single place every screen is drawn. Without this guard the login overlay was the only
     thing in the way, and anything that re-rendered — clicking the logo, go(), a live update —
     painted the workspace straight over it. */
  if(!signedIn()){ if(typeof showLogin==="function") showLogin(); return; } c.className="content"+(S.screen==="tasks"||S.screen==="calendar"||S.screen==="projects"||S.screen==="messages"?" wide":"");
  if (withLoading){ c.innerHTML=skeleton(); return; }
  if (S.search){ SEARCH_FROM_SCREEN=true; try { return renderSearch(); } finally { SEARCH_FROM_SCREEN=false; } }
  var map={sop:renderSop,naming:renderNamingPage,inventory:renderInventory,borrowing:renderBorrowing,home:renderDashboard,tasks:renderTasks,projects:renderProjects,calendar:renderCalendarScreen,teams:renderTeams,team:renderMember,assets:renderAssets,knowledge:renderKnowledge,aihub:renderAIHub,aigallery:renderAIGallery,messages:renderMessages,analytics:renderAnalytics,notifications:renderNotifScreen,settings:renderSettings};
  try { (map[S.screen]||renderDashboard)(); localizeVisibleText(c); RENDER_LOCALIZED=true; } catch(e){ RENDER_LOCALIZED=false; console.error(e); c.innerHTML='<div class="errbox">Something went wrong rendering this screen: '+esc(e.message)+' <button class="btn sm" onclick="go(\'home\')">Go home</button></div>'; } }
function refresh(){ refreshTaken(); AN=null; renderNav(); renderScreen(false); if (S.drawerTask) renderDrawer(); }
function skeleton(){ var p='<div class="panel loading"><div class="panel-head"><div class="skel" style="width:140px"></div></div><div class="panel-body"><div class="skel"></div><div class="skel" style="width:70%"></div><div class="skel" style="width:85%"></div></div></div>'; return '<div class="pagehead"><div><div class="skel" style="width:120px;margin-bottom:8px"></div><div class="skel" style="width:260px;height:22px"></div></div></div><div class="grid g-2-1">'+p+p+'</div>'; }
function panel(title,count,body,link,extra,icon,cls){ return '<section class="panel'+(cls?" "+cls:"")+'"><div class="panel-head">'+(icon?'<span class="sq">'+icon+'</span>':'')+'<h2>'+title+'</h2>'+(count!==null&&count!==undefined?'<span class="cnt">'+count+'</span>':'')+'<span class="spacer"></span>'+(extra||'')+(link?'<span class="link" onclick="'+link+'">View all</span>':'')+'</div><div class="panel-body">'+body+'</div></section>'; }
function emptyBox(h,p,ico,cta){ return '<div class="empty"><div class="ico">'+(ico||I.check)+'</div><div class="h">'+h+'</div>'+(p?'<p>'+p+'</p>':'')+(cta||'')+'</div>'; }

/* ---------- notifications ---------- */
function notifRows(){ var l=NOTIFS.slice().sort(function(a,b){ return a.ago-b.ago; }); if (!l.length) return emptyBox(tr("No notifications"),tr("Assignments, mentions, approvals, requests and deadlines land here."));
  return l.map(function(n){ var tk=task(n.t); var rq=null; var title=tk?tk.title:n.t; var click=tk?'markRead(\''+n.t+'\');openTask(\''+tk.id+'\')':''; if (n.entityType==="message"){ var cv=typeof conv==="function"?conv(n.t):null; title=cv?convTitle(cv):n.t; click='closePops();markRead('+jsq(n.t)+');openConversation('+jsq(n.t)+','+(n.msg?''+jsq(n.msg)+'':'null')+')'; } else if(n.entityType==='inventory'){click='closePops();markRead('+jsq(n.t)+');INV.tab=\'subscription\';INV.data=null;go(\'inventory\')';} else if (n.entityType==="gallery"){ click='closePops();markRead('+jsq(n.t)+');go(\'aigallery\')'; } return '<div class="notif'+(n.read?"":" unread")+'" onclick="'+click+'">'+(n.who?av(n.who):'<span class="av" style="background:var(--color-primary)">!</span>')+'<div><div>'+(n.entityType==="inventory"?esc(n.message||"Pengingat pembayaran subscription"):fmt(ntext(n.k),{who:n.who?esc(first(n.who)):"",t:esc(title)}))+(n.entityType==="message"&&n.text?'<div class="notif-preview" data-no-translate>'+esc(String(n.text).slice(0,90))+'</div>':'')+'</div><div class="when">'+ago(n.ago,n.createdAt)+'</div></div></div>'; }).join(""); }
function renderNotifs(){ document.getElementById("notifList").innerHTML=notifRows(); }
function markRead(t){ var any=false; NOTIFS.forEach(function(n){ if (n.t===t&&!n.read){ n.read=true; any=true; } }); syncNotifDot(); if (!any) return; /* every task opened comes here: the menu is drawn again only when something was unread */ renderNav(); if (API.on) apiFetch("POST","/api/notifications/read",{entityId:t}).catch(function(){}); }
function markAllRead(){ NOTIFS.forEach(function(n){ n.read=true; }); syncNotifDot(); renderNav(); renderNotifs(); if (S.screen==="notifications") renderScreen(false); if (API.on) apiFetch("POST","/api/notifications/read",{all:true}).catch(function(){}); toast("All marked as read"); }
function renderNotifScreen(){ document.getElementById("content").innerHTML='<div class="pagehead"><div><h1>Notifications</h1><div class="muted" style="margin-top:4px">'+NOTIFS.filter(function(n){return !n.read;}).length+' unread</div></div><div class="actions"><button class="btn" onclick="markAllRead()">Mark all read</button><button class="btn" onclick="go(\'settings\',\'notifications\')">Preferences</button></div></div>'+panel("All notifications",NOTIFS.length,notifRows()); }

/* ---------- search (tasks, projects, teams, people, files, briefs, knowledge) ---------- */
var _searchTimer=null;
function scheduleSearch(q){ clearTimeout(_searchTimer); if(!q.trim())return onSearch(q); _searchTimer=setTimeout(function(){_searchTimer=null;var input=document.getElementById("searchInput");if(input&&input.value===q)onSearch(q);},140); }
/* Reached from the topbar input rather than renderScreen, so it carries its own guard. */
function onSearch(q){ if(!signedIn()) return; clearTimeout(_searchTimer); _searchTimer=null; S.search=q.trim(); if (!S.search){ renderScreen(false); return; } renderSearch(); }
function renderSearch(){ var q=S.search.toLowerCase(); var m=function(s){ return String(s||"").toLowerCase().indexOf(q)>=0; };
  if(SEARCH_OPEN.q!==S.search) SEARCH_OPEN={q:S.search,keys:{}}; SEARCH_OPEN.localized=SEARCH_FROM_SCREEN; SEARCH_SECTIONS={};
  var ts=TASKS.filter(function(x){ return m(x.title)||m(x.id)||m(x.tags.join(" "))||searchDescText(x).indexOf(q)>=0; }); var bs=TASKS.filter(function(x){ return x.brief&&Object.keys(x.brief).some(function(k){ return k!=="tpl"&&m(x.brief[k]); }); });
  var ps=PROJECTS.filter(function(x){ return m(x.name)||m(x.description); }); var tm=activeTeams().filter(function(t){ return m(t.name)||m(t.description); }); var us=Object.keys(PEOPLE).filter(function(id){ return m(PEOPLE[id].name)||m(PEOPLE[id].role)||m(PEOPLE[id].email); });
  var fs=[]; TASKS.forEach(function(t){ t.files.forEach(function(f){ if (m(f.name)) fs.push({t:t,f:f}); }); }); var as=ASSETS.filter(function(x){ return m(x.name)||m(x.tags.join(" ")); }); var ks=KNOWLEDGE.filter(function(x){ return m(x.title)||m(x.body); });
  var h='<div class="pagehead"><div><h1>Search</h1><div class="muted mono" style="margin-top:4px">“'+esc(S.search)+'”</div></div></div>'; var any=ts.length||ps.length||tm.length||us.length||fs.length||as.length||ks.length||bs.length;
  if (!any) h+='<div class="panel">'+emptyBox("Nothing matches “"+esc(S.search)+"”","Try a task id, a tag, a person, a team, a file name or a page title.")+'</div>';
  if (ts.length) h+=searchSection("tasks","Tasks",ts,function(x){ return taskRow(x); });
  if (bs.length) h+=searchSection("briefs","Briefs",bs,function(x){ return taskRow(x); });
  if (ps.length) h+=searchSection("projects","Projects",ps,function(p){ return projRows([p]); });
  if (tm.length) h+=searchSection("teams","Teams",tm,function(t){ return '<div class="row" onclick="go(\'teams\',\''+t.id+'\')">'+teamIcon(t,true)+'<div style="min-width:0"><div class="t">'+esc(t.name)+'</div><div class="m">'+esc(t.description)+'</div></div><span class="due">'+teamMembers(t.id).length+' members</span></div>'; });
  if (us.length) h+=searchSection("people","People",us,function(id){ var p=PEOPLE[id]; return '<div class="row" onclick="go(\'team\',\''+id+'\')">'+av(id)+'<div style="min-width:0"><div class="t">'+esc(p.name)+'</div><div class="m">'+esc(p.role)+' · '+teamBadge(primaryTeam(id))+'</div></div><span></span></div>'; });
  if (fs.length) h+=searchSection("files","Files",fs,function(x){ return '<div class="row" onclick="openTask(\''+x.t.id+'\');setTab(\'files\')"><span class="ficon" style="background:#475569">'+esc((x.f.name.match(/\.(\w+)$/)||["","file"])[1].slice(0,4))+'</span><div style="min-width:0"><div class="t">'+esc(x.f.name)+'</div><div class="m">'+esc(x.t.id)+' · '+esc(x.t.title)+'</div></div><span class="due">'+ago(x.f.ago,x.f.createdAt)+'</span></div>'; });
  if (as.length) h+=searchSection("assets","Assets",as,function(a){ return '<div class="row" onclick="openAsset(\''+a.id+'\')"><span class="ficon" style="background:'+attr(a.color)+'">'+assetChip(a)+'</span><div style="min-width:0"><div class="t">'+esc(a.name)+'</div><div class="m">'+srcBadge(a.source)+' <span>'+esc(a.size)+'</span></div></div><span class="due">'+ago(a.ago,a.createdAt)+'</span></div>'; });
  if (ks.length) h+=searchSection("knowledge","Knowledge",ks,function(k){ return '<div class="row" onclick="go(\'knowledge\',\''+k.id+'\')"><span class="ficon" style="background:var(--color-ink)">doc</span><div style="min-width:0"><div class="t">'+esc(k.title)+'</div><div class="m">'+esc(k.folder)+'</div></div><span class="due">'+ago(k.ago,k.updatedAt)+'</span></div>'; });
  document.getElementById("content").innerHTML=h; }
/* At most SEARCH_LIMIT results are drawn per section, with "Show all (N)" drawing the rest of that section where
   the button was, without drawing the page again: a single letter matched every task, and all of them were drawn
   twice (Tasks and Briefs) at each keystroke. A section opened stays open while the same words are searched.
   A task's description is made plain text once per change of the task, not for every task at every keystroke. */
var SEARCH_LIMIT=50, SEARCH_SECTIONS={}, SEARCH_OPEN={q:null,keys:{},localized:false}, SEARCH_DESC={}, SEARCH_FROM_SCREEN=false;
function searchDescText(x){ var c=SEARCH_DESC[x.id]; if(c&&c.u===x.updatedAt&&c.d===x.description) return c.v;
  var v=String((typeof descPlainText==="function"?descPlainText(x.description):x.description)||"").toLowerCase(); SEARCH_DESC[x.id]={u:x.updatedAt,d:x.description,v:v}; return v; }
function searchSection(key,title,list,row){ SEARCH_SECTIONS[key]={list:list,row:row}; var all=SEARCH_OPEN.keys[key]||list.length<=SEARCH_LIMIT;
  return panel(title,list.length,(all?list:list.slice(0,SEARCH_LIMIT)).map(row).join("")+(all?"":'<button type="button" class="btn sm ghost search-more" style="margin:8px 4px 2px" onclick="searchShowAll('+jsq(key)+',this)">'+tr("Show all")+' ('+list.length+')</button>')); }
function searchShowAll(key,btn){ var sec=SEARCH_SECTIONS[key]; if(!sec||!btn||!btn.parentNode) return; SEARCH_OPEN.keys[key]=true;
  var stop=btn.previousSibling, nodes=[]; btn.insertAdjacentHTML("beforebegin",sec.list.slice(SEARCH_LIMIT).map(sec.row).join(""));
  for(var n=btn.previousSibling;n&&n!==stop;n=n.previousSibling) nodes.push(n);
  btn.remove(); if(SEARCH_OPEN.localized) nodes.forEach(function(x){ if(x.nodeType===1) localizeVisibleText(x); }); }

/* ---------- shared row renderers ---------- */
/* §399 A personal "I have looked at this" tick.
   It is deliberately NOT task state: nothing moves in the workflow, nothing
   shows up in exports, reports, activity or on anybody else's board, which is
   what makes it safe to click your way down a board full of other people's
   work — the whole point of the request was a marker that costs nothing.
   Since Oct 2026 it is kept on the server for this account alone
   (server/task-checks.js), so it follows the person to their other tabs and
   devices; src/task-checks.js sends it, brings it back live and moves up the
   ticks a browser kept before. With no server (the standalone demo, API.on
   false) it lives in this browser, as it always did (cos.taskChecked.<id>).
   TASK_CHECKED is one array for the account, changed in place. */
function taskCheckKey(){ return "cos.taskChecked."+(typeof ME!=="undefined"&&ME?ME:"anon"); }
var TASK_CHECKED=null, TASK_CHECKED_FOR=null;
function taskCheckList(key){ var v=null; try{ v=JSON.parse(localStorage.getItem(key)||"null"); }catch(e){} return Array.isArray(v)?v.filter(function(x){ return typeof x==="string"&&x; }):null; }
function taskCheckSet(){
  var key=taskCheckKey(), mode=(API.on?"server ":"local ")+key;
  if(TASK_CHECKED&&TASK_CHECKED_FOR===mode) return TASK_CHECKED;
  TASK_CHECKED_FOR=mode;
  TASK_CHECKED=API.on&&typeof taskChecksStart==="function"?taskChecksStart(key):(taskCheckList(key)||[]);
  return TASK_CHECKED;
}
/* the set as it is now goes where it is kept: the server (src/task-checks.js), or this browser with none */
function taskCheckSave(){ var set=taskCheckSet(); if(API.on&&typeof taskChecksSend==="function") return taskChecksSend(); try{ localStorage.setItem(taskCheckKey(),JSON.stringify(set)); }catch(e){} }
function taskChecked(id){ return taskCheckSet().indexOf(id)>=0; }
/* a tick whose task is gone (deleted here, or by a colleague) is not counted */
function taskCheckCount(){ var set=taskCheckSet(); if(!set.length) return 0; var have=Object.create(null); for(var i=0;i<TASKS.length;i++) have[TASKS[i].id]=1; return set.filter(function(id){ return have[id]===1; }).length; }
function taskCheckBtn(id,extra){
  var on=taskChecked(id);
  return '<button type="button" class="tcheck'+(extra?" "+extra:"")+(on?" on":"")+'" data-check="'+attr(id)+'" role="checkbox"'
    + ' aria-checked="'+(on?"true":"false")+'"'
    + ' title="'+attr(tr(on?"Checked — click to clear":"Mark as checked"))+'"'
    + ' aria-label="'+attr(tr("Mark as checked"))+'"'
    + ' onclick="toggleTaskChecked(this.getAttribute(\'data-check\'),event)">'
    + '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3.4"'
    + ' stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 12.6l4.9 4.9L19.5 7"/></svg>'
    + '</button>';
}
function toggleTaskChecked(id,ev){
  /* the tick sits on top of a card whose whole surface opens the task */
  if(ev){ ev.stopPropagation(); ev.preventDefault(); }
  var set=taskCheckSet(), i=set.indexOf(id);
  if(i>=0) set.splice(i,1); else set.push(id);
  taskCheckSave();
  paintTaskCheck(id);
  syncTaskCheckBar();
}
/* Repaint just the ticks that are on screen. Re-rendering the board would cost
   the scroll position, any open menu and any in-flight drag — for a marker. */
function paintTaskCheck(id){
  var on=taskChecked(id);
  var all=Array.prototype.filter.call(document.querySelectorAll('.tcheck'),function(x){ return x.getAttribute('data-check')===id; });
  for(var i=0;i<all.length;i++){
    var b=all[i];
    b.classList.toggle("on",on);
    b.setAttribute("aria-checked",on?"true":"false");
    b.setAttribute("title",tr(on?"Checked — click to clear":"Mark as checked"));
    var card=b.closest(".kcard,tr,.chip,.row");
    if(card) card.classList.toggle("checked",on);
  }
}
/* A marker you cannot clear in bulk turns into clutter, so the count doubles as
   the reset. It is only in the toolbar when there is something to reset. */
function taskCheckChip(){
  var n=taskCheckCount();
  if(!n) return '<span id="taskCheckChip" class="tcheck-chip"></span>';
  return '<span id="taskCheckChip" class="tcheck-chip on">'
    + '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3.4"'
    + ' stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 12.6l4.9 4.9L19.5 7"/></svg>'
    + '<span><span class="tcheck-n">'+n+'</span><span class="tcheck-word"> '+tr("checked")+'</span></span>'
    + '<button type="button" title="'+attr(tr("Clear checks"))+'" aria-label="'+attr(tr("Clear checks"))+'" onclick="clearTaskChecks()">'+I.x+'</button></span>';
}
/* a count that only changes is written in place, so a focused × keeps its focus; the chip is drawn again only when it
   comes or goes */
function syncTaskCheckBar(){
  var n=taskCheckCount();
  Array.prototype.forEach.call(document.querySelectorAll(".tcheck-chip"),function(el){
    var num=el.querySelector(".tcheck-n");
    if(n&&num&&el.classList.contains("on")){ if(num.textContent!==String(n)) num.textContent=String(n); return; }
    if(!n&&!el.classList.contains("on")) return;
    el.outerHTML=taskCheckChip();
  });
}
function clearTaskChecks(){
  var set=taskCheckSet(), ids=set.slice();
  set.length=0;
  if(API.on&&typeof taskChecksSend==="function") taskChecksSend(true); else taskCheckSave();
  ids.forEach(paintTaskCheck);
  syncTaskCheckBar();
}
/* the personal tick in Indonesian: centang / dicentang (docs/GLOSSARY-ID.md) */
Object.assign(UI_ID,{"checked":"dicentang","Clear checks":"Hapus centang","Mark as checked":"Tandai dicentang","Checked — click to clear":"Dicentang — klik untuk menghapus centang",
  "Blocked by":"Terblokir oleh","All dependencies are complete":"Semua dependensi sudah selesai",
  "No notifications":"Belum ada notifikasi","Assignments, mentions, approvals, requests and deadlines land here.":"Penugasan, mention, persetujuan, permintaan, dan tenggat akan muncul di sini.",
  "Search everything":"Cari di seluruh workspace","Welcome back, {name}":"Selamat datang kembali, {name}",
  "Choose your task panel":"Pilih panel task-mu","Choose the layout that feels most comfortable. You can change this anytime in Settings → Layout.":"Pilih tata letak yang paling nyaman. Kamu bisa mengubahnya kapan saja di Pengaturan → Tata letak.",
  "Skip":"Lewati","Task panel position updated":"Posisi panel task diperbarui","Choose where task details and new task forms open on your screen.":"Pilih di mana detail task dan form task baru terbuka di layarmu.",
  "Narrow screens always use the full-width panel.":"Layar sempit selalu memakai panel selebar layar.",
  "Account menu":"Menu akun","auto-archived":"diarsipkan otomatis"});
function taskRow(tk,opts){
  opts=opts||{};
  var openAction=opts.openAction||"openTask(taskIdFrom(this))";
  /* a closed task already says so with its stage (Approved, Delivered…); "Completed" beside it said it twice */
  var depBadge=isClosed(tk)&&opts.showStatus!==false?'':dependencyBadge(tk,false);
  /* .task-row-cells: the row's right side is the slots below, not the meta grid (the phone layout keys on it) */
  /* opts.rowCls, opts.rowAttrs and opts.lead (a first cell): what a list adds to its rows (the calendar's day dialog: dragging) */
  var head='<div class="row task-row'+(opts.fixedMeta?'':' task-row-cells')+(opts.rowCls?' '+opts.rowCls:'')+(opts.check&&taskChecked(tk.id)?" checked":"")+'" data-id="'+attr(tk.id)+'"'+(opts.rowAttrs||'')+' onclick="'+openAction+'">'+(opts.lead||'')+'<div class="prio '+attr(tk.prio)+'" title="'+prioL(tk.prio)+'"></div>'+(opts.check?taskCheckBtn(tk.id):'')+'<div style="min-width:0"><div class="t">'+esc(tk.title)+'</div><div class="m"><span class="mono">'+esc(tk.id)+'</span><span class="sep">·</span>'+teamBadge(tk.team)+'<span class="sep">·</span><span class="m-proj" title="'+attr(projName(tk))+'">'+esc(projName(tk))+'</span>'+(opts.showStatus!==false?'<span class="sep">·</span>'+statusBadge(tk.status):'')+'</div></div>';
  /* In a wrapping flex row the right-hand metadata lands in a different place
     on every line, because each task carries a different mix of chips. Where
     rows are read as a list (the calendar "see more" sheet), each piece gets a
     fixed slot instead, and an empty slot still holds its column — so labels,
     asset counts, due dates and avatars line up down the whole list. */
  if(opts.fixedMeta){
    /* Labels move onto the meta line beside team and project, where they read
       as what they are and can wrap freely. That leaves the right-hand strip
       three narrow, always-present slots, which is what makes the list align. */
    var cell=function(name,content){ return '<span class="mcell mcell-'+name+'">'+(content||'')+'</span>'; };
    var labels=depBadge+labelChips(tk,true);
    var withLabels=head.replace('<div style="min-width:0">','<div class="mcell-main" style="min-width:0">').replace('</div></div>',(labels?'<span class="row-labels">'+labels+'</span>':'')+'</div></div>');
    return withLabels+'<div class="r meta-grid">'
      + cell("assets",(assetCount(tk)||(tk.meta&&tk.meta.assetCountAuto&&tk.meta.assetCountAuto.at))?assetBadge(tk):'')
      + cell("due",'<span class="due '+dueCls(tk.due,tk)+'">'+dueTxt(tk.due)+'</span>')
      + cell("who",opts.showAssignee!==false?avStack(assigneesOf(tk)):'')
      + '</div></div>';
  }
  /* the right-hand side in slots of a fixed width — labels, files, due date, people — so each lines up down a list
     whatever every task carries; a slot that no task in the list fills folds away (v38.css) */
  var slot=function(name,content){ return '<span class="rcell rcell-'+name+'">'+(content||'')+'</span>'; };
  return head+'<div class="r r-cells">'+slot("labels",depBadge+labelStack(tk,true))+slot("assets",(assetCount(tk)||(tk.meta&&tk.meta.assetCountAuto&&tk.meta.assetCountAuto.at))?assetBadge(tk):'')+slot("due",'<span class="due '+dueCls(tk.due,tk)+'">'+dueTxt(tk.due)+'</span>')+slot("who",opts.showAssignee!==false?avStack(assigneesOf(tk)):'')+'</div></div>';
}
function projRows(list){ return list.map(function(p){ var cls=p.status==="risk"?"bad":(p.status==="done"?"good":""),progress=projectProgress(p); return '<div class="proj" onclick="go(\'projects\',\''+p.id+'\')"><div style="min-width:0"><div class="t">'+esc(p.name)+'</div><div class="m">'+projOpen(p).length+' '+tr("open")+' · '+tr("due")+' '+dueDate(p.due)+' · '+esc(first(p.owner))+'</div></div><div class="pbar '+cls+'"><i style="width:'+progress+'%"></i></div><div class="pct">'+progress+'%</div></div>'; }).join(""); }
/* A task's projects: its own first, then the others it is also in (one task can serve two campaigns).
   A task belongs to each of them — in its pages, progress, reports and filters. */
function taskProjectIds(t){ var out=[]; if(t&&t.proj) out.push(t.proj); ((t&&t.alsoIn)||[]).forEach(function(p){ if(p&&out.indexOf(p)<0) out.push(p); }); return out; }
function inProject(t,pid){ return !!t&&!!pid&&(t.proj===pid||((t.alsoIn||[]).indexOf(pid)>=0)); }
function shareProject(a,b){ var bs=taskProjectIds(b); return taskProjectIds(a).some(function(p){ return bs.indexOf(p)>=0; }); }
function projOpen(p){ return TASKS.filter(function(t){ return inProject(t,p.id)&&!isClosed(t); }); }
function workloadRows(click,ids){ return (ids||Object.keys(PEOPLE).filter(function(id){ return !PEOPLE[id].stakeholder; })).map(function(id){ var p=person(id); var a=assigned(id); var pct=p.cap?Math.round(a/p.cap*100):0; var cls=pct>100?"hot":pct>=90?"warm":""; var pt=primaryTeam(id);
  return '<div class="wl'+(click?" click":"")+'" '+(click?'onclick="go(\'team\',\''+id+'\')"':'')+' style="--tc:'+teamVar(pt)+'">'+av(id)+'<div style="min-width:0"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><span class="n">'+esc(p.name)+(id===ME?' <span class="tiny muted">(you)</span>':'')+' '+teamBadge(pt)+'</span><span class="h">'+(typeof memberAssetsChip==="function"?memberAssetsChip(id):'')+'<b>'+a+'h</b> / '+p.cap+'h · '+pct+'%</span></div><div class="track '+cls+'"><i style="width:'+Math.min(100,pct)+'%"></i></div></div></div>'; }).join(""); }
function teamWorkload(tid){ var ids=teamMembers(tid).filter(function(id){ return !PEOPLE[id].stakeholder; }); var cap=0,a=0; ids.forEach(function(id){ cap+=person(id).cap; a+=assigned(id); }); return {ids:ids,cap:cap,assigned:a,pct:cap?Math.round(a/cap*100):0,open:TASKS.filter(function(t){ return taskInvolvesTeam(t,tid)&&!isClosed(t)&&!projArchived(t.proj); }).length}; }
function workloadTeams(){ return activeTeams().filter(function(t){ return teamMembers(t.id).some(function(id){ return !PEOPLE[id].stakeholder; }); }); }
function teamWorkloadRows(list){ return (list||workloadTeams()).map(function(t){ var w=teamWorkload(t.id); var cls=w.pct>100?"hot":w.pct>=90?"warm":""; return '<div class="wl click" style="--tc:'+teamColorCss(t.color)+'" onclick="go(\'teams\',\''+t.id+'\')">'+teamIcon(t,true)+'<div style="min-width:0"><div style="display:flex;justify-content:space-between;gap:8px"><span class="n">'+esc(t.name)+' <span class="tiny muted">'+uiCount(w.ids.length,"member","members")+' · '+w.open+' '+tr("active tasks")+'</span></span><span class="h"><b>'+w.assigned+'h</b> / '+w.cap+'h · '+w.pct+'%</span></div><div class="track '+cls+'"><i style="width:'+Math.min(100,w.pct)+'%"></i></div></div></div>'; }).join(""); }
function activityRows(list,n){ return list.slice().sort(function(a,b){ return a.ago-b.ago; }).slice(0,n||8).map(function(a){ var tk=a.a.task?task(a.a.task):null; var rq=a.a.request?task("T-"+String(a.a.request).replace(/^R-/,"R")):null; var args={who:first(a.who),from:a.a.from?stageName(a.a.from):"",to:a.a.to?(a.k==="team"?teamName(a.a.to):a.k==="assigned"?(PEOPLE[a.a.to]?first(a.a.to):a.a.to):stageName(a.a.to)):"",v:a.a.v,name:a.a.name,what:a.a.what};
  var pj=a.a.project?project(a.a.project):null; var click=tk?'openTask(\''+tk.id+'\')':rq?'openTask(\''+rq.id+'\')':pj?'go(\'projects\',\''+pj.id+'\')':''; args.who=a.who?first(a.who):"ZenCrevia"; return '<div class="act" '+(click?'onclick="'+click+'" style="cursor:pointer"':'')+'>'+(a.who?av(a.who):'<span class="av" style="background:var(--color-ink);color:var(--color-ink-text)">OS</span>')+'<div><div class="txt">'+activityLine(a.k,args)+'</div><div class="ctx">'+(a.a.task?'<span class="mono">'+a.a.task+'</span> · ':'')+esc(tk?tk.title:rq?rq.title:pj?pj.name:"")+'</div></div><div class="when">'+ago(a.ago,a.createdAt)+'</div>'+(pj&&!tk?restoreButtonHtml("project",pj.id,a):'')+'</div>'; }).join(""); }
var SRC={local:{l:"Local",c:"#6A717D"},gdrive:{l:"Google Drive",c:"#1FA463"},link:{l:"External link",c:"#2563EB"}};
function srcOf(a){ return a&&SRC[a.source]?a.source:(a&&a.source==="local"?"local":"gdrive"); }
function srcBadge(src){ var s=SRC[src]||SRC.local, mark=src==="gdrive"&&typeof driveIcon==="function"?driveIcon():""; return '<span class="badge src" style="color:'+s.c+';background:color-mix(in srgb,'+s.c+' 12%,var(--color-surface))">'+mark+s.l+'</span>'; }
function typeExt(a){ var m={logo:"svg",image:"img",video:"mp4",font:"ttf",icon:"svg",template:"tpl",document:"doc",guideline:"pdf",color:"ase",other:"zip",psd:"psd",ai:"ai",pdf:"pdf",figma:"fig"}; if (a.name&&/\.(\w+)$/.test(a.name)) return a.name.match(/\.(\w+)$/)[1].slice(0,4); return m[a.type]||"file"; }
/* ============================================================
   SHELL SCROLLING (§629-651) · TASK PANEL POSITION (§383-413)
   DRAG-AND-DROP REORDERING (§431-469)
   ============================================================ */

/* §649-650 one reference for "the dashboard scroller". Anything that used
   to read or set window scroll goes through these two helpers so the
   header stays outside the scroll area. */
function appScrollEl(){ return document.getElementById("appScroll")||document.scrollingElement||document.documentElement; }
function appScrollTop(y){ var el=appScrollEl(); if (y===undefined) return el?el.scrollTop:0; if (el) el.scrollTop=y; }
/* §647 remember where each screen was left, restore it when coming back */
var SCROLL_MEMORY={};
/* go() reads where the page is before drawing the next screen and sets it afterwards only when that differs:
   setting it, even to the same place, made the browser lay the new screen out there and then. */
/* A project, a team or a person opened from anywhere else opens at the top (Oct 2026): the next project opened at the
   place the last one was left, and the list of projects at the place of the project left. Going back (navBack) puts
   the page where it was; the screens keep their own place as before. */
var SCROLL_BEFORE=null, SCROLL_FROM=null;
function scrollPlace(){ return navDetailKey(S.screen,navDetailId(S.screen,S))||S.screen; }
function rememberScroll(){ SCROLL_BEFORE=SCROLL_FROM=null; if (!S||!S.screen) return; var k=scrollPlace(); SCROLL_BEFORE=appScrollTop(); if (k===S.screen) SCROLL_MEMORY[k]=SCROLL_BEFORE; if (!S.search) SCROLL_FROM=k; }
function restoreScroll(screen){ var k=scrollPlace(), y=k!==S.screen?(k===SCROLL_FROM?SCROLL_BEFORE:0):(SCROLL_MEMORY[screen]||0), was=SCROLL_BEFORE; SCROLL_BEFORE=SCROLL_FROM=null; if (was===y) return; appScrollTop(y); }

/* §386 default is Right, which is the behaviour every existing user has. */
var TASK_PANEL_POSITIONS=["right","center","left"];
function taskPanelPosition(){ var v=(myPrefs()||{}).taskPanelPosition; return TASK_PANEL_POSITIONS.indexOf(v)>=0?v:"right"; }
function applyTaskPanelPosition(){ document.documentElement.setAttribute("data-task-panel",taskPanelPosition()); }
/* §398 The three positions are three different CSS boxes — right:10px, left:10px,
   and a centred sheet — and no pair of them can be tweened by CSS: `right:10px`
   cannot animate to `right:auto`. Two separate problems came out of that.

   CLOSED: the panel is parked off-screen, but each position parks it somewhere
   different, so CSS happily transitioned between the parking spots and wiped a
   big empty panel straight across the page every time the setting was changed
   from the Settings screen. Nothing is visible there, so nothing should move:
   the transition is killed for one frame and the panel simply reappears parked
   in its new spot.

   OPEN: tweening the box by hand reflowed the panel's contents on every frame,
   which is what made the movement look worse rather than better. A cross-fade
   is both simpler and cleaner — dip out where it is, move while it cannot be
   seen, come back where it now belongs. */
var PANEL_FADE_OUT=120, PANEL_FADE_IN=170;
function movePanelWithAnimation(apply){
  var d=document.getElementById("drawer");
  if(!d){ apply(); trackPanelFollowers(); return; }
  if(d._panelMove){ var prev=d._panelMove; d._panelMove=null; try{prev.cancel();}catch(e){} }
  d.style.opacity="";
  var open=d.classList.contains("open");
  if(!open){
    d.classList.add("panel-move");
    apply();
    void d.offsetWidth;                       /* commit the new parking spot */
    requestAnimationFrame(function(){ d.classList.remove("panel-move"); });
    trackPanelFollowers(); return;
  }
  var reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches;
  /* never on phones, where all three positions render as the same sheet */
  if(reduce||innerWidth<=980||typeof d.animate!=="function"){ apply(); trackPanelFollowers(); return; }
  /* a menu anchored inside the panel travels with it, so it fades with it too */
  var menu=(function(){ var m=document.getElementById("ctxMenu");
    return (m&&m.classList.contains("open")&&m._anchor&&m._anchor.closest&&m._anchor.closest("#drawer"))?m:null; })();
  var fade=function(from,to,ms,ease){
    var list=[d.animate([{opacity:from},{opacity:to}],{duration:ms,easing:ease})];
    if(menu) menu.animate([{opacity:from},{opacity:to}],{duration:ms,easing:ease});
    return list[0];
  };
  var settle=function(){
    d._panelMove=null; d.style.opacity=""; if(menu) menu.style.opacity="";
    d.classList.remove("panel-move"); trackPanelFollowers();
  };
  d.classList.add("panel-move");
  /* rest at 0 once the dip finishes, so there is no flash before the swap */
  d.style.opacity="0"; if(menu) menu.style.opacity="0";
  var out=fade(1,0,PANEL_FADE_OUT,"ease-in");
  d._panelMove=out;
  out.onfinish=function(){
    if(d._panelMove!==out) return;
    apply();
    trackPanelFollowers();
    /* the panel may have been dismissed while it was dipped out */
    if(!d.classList.contains("open")){ settle(); return; }
    d.style.opacity=""; if(menu) menu.style.opacity="";
    var back=fade(0,1,PANEL_FADE_IN,"ease-out");
    d._panelMove=back;
    back.onfinish=back.oncancel=function(){ if(d._panelMove===back) settle(); };
  };
  out.oncancel=function(){ if(d._panelMove===out) settle(); };
}
/* Keep a menu anchored inside the task panel glued to its button while the
   panel travels, instead of leaving it stranded where the panel used to be. */
function trackPanelFollowers(){
  var m=document.getElementById("ctxMenu");
  if(!m||!m.classList.contains("open")) return;
  var anchor=m._anchor;
  if(!anchor||!anchor.isConnected||!anchor.closest||!anchor.closest("#drawer")) return;
  place(m,anchor);
}
function setTaskPanelPosition(pos){
  if (TASK_PANEL_POSITIONS.indexOf(pos)<0) return;
  var pf=myPrefs(); pf.taskPanelPosition=pos; saveMyPrefs(); movePanelWithAnimation(applyTaskPanelPosition);
  /* §398 live preview: repaint whichever picker is on screen, in place.
     This used to be followed by a full renderScreen() on the Settings screen,
     which threw the freshly-painted picker away and rebuilt the entire page a
     second time — that double paint is the flicker, and it also dropped focus
     onto <body>, so a keyboard user lost their place on every change. Repaint
     just the control, and leave focus on the option that was chosen. */
  var host=document.querySelector(".panel-pos-field")||document.querySelector(".panel-pos-picker");
  if(host){
    var hadFocus=host.contains(document.activeElement);
    /* swap only the option states — replacing the markup on every click is what
       made the control flicker under the cursor */
    var opts=host.querySelectorAll(".panel-pos-option");
    if(opts.length){
      opts.forEach(function(b){
        var on=b.getAttribute("data-pos")===pos;
        b.classList.toggle("on",on);
        b.setAttribute("aria-checked",on?"true":"false");
      });
      if(hadFocus){
        var next=host.querySelector('.panel-pos-option[data-pos="'+pos+'"]');
        if(next) next.focus({preventScroll:true});
      }
    } else host.outerHTML=taskPanelPicker();
  }
  /* §18.5 the Task gear is the other entry point to this same preference —
     keep it in step so the two can never show different answers. */
  var gearOpen=(typeof refreshTaskGearMenu==="function") && refreshTaskGearMenu();
  /* Only announce the change when nothing on screen already shows it. */
  if(!host&&!gearOpen&&!document.getElementById("modalWrap").classList.contains("open"))
    toast(tr("Task panel position updated"));
}
function taskPanelPicker(){
  var cur=taskPanelPosition(), narrow=innerWidth<=980;
  var labels={left:"Left",center:"Center",right:"Right"};
  /* The picker and its helper text are wrapped in ONE element. They used to be
     two siblings while setTaskPanelPosition() replaced only the first, so every
     click appended another copy of the hint and the panel grew taller each time
     — the "glitch" of the whole page shifting down on each change. */
  return '<div class="panel-pos-field">'
    + '<div class="panel-pos-picker" role="radiogroup" aria-label="'+attr(tr("Task panel position"))+'">'
    + ["left","center","right"].map(function(p){
        return '<button type="button" role="radio" data-pos="'+p+'" class="panel-pos-option'+(cur===p?" on":"")+'"'
          + ' aria-checked="'+(cur===p?"true":"false")+'" onclick="setTaskPanelPosition(\''+p+'\')">'
          + '<span class="panel-pos-thumb"><i></i></span>'+tr(labels[p])+'</button>'; }).join("")
    + '</div><p class="hint" style="margin-top:8px">'+tr("Choose where task details and new task forms open on your screen.")
    + (narrow?' '+tr("Narrow screens always use the full-width panel."):'')+'</p></div>';
}

/* §434-450 shared drag-and-drop reordering. Rows opt in with
   reorderRow(listKey,index) and the list supplies a commit(from,to). */
var REORDER={list:null,from:-1,kb:-1};
var REORDER_LISTS={};
function registerReorderList(key,commit){ REORDER_LISTS[key]=commit; }
function reorderHandle(key,i,label){
  return '<span class="drag-handle" role="button" tabindex="0" draggable="true"'
    + ' aria-label="'+attr(tr("Reorder")+(label?" — "+label:""))+'" title="'+attr(tr("Drag to reorder, or press Space and use the arrow keys"))+'"'
    + ' ondragstart="reorderStart(event,\''+key+'\','+i+')" ondragend="reorderEnd(event)"'
    + ' onkeydown="reorderKey(event,\''+key+'\','+i+')">'+I.drag+'</span>';
}
function reorderRowAttrs(key,i){
  return ' class="reorder-row" data-reorder="'+key+'" data-index="'+i+'"'
    + ' ondragover="reorderOver(event,\''+key+'\','+i+')" ondragleave="reorderLeave(event)" ondrop="reorderDrop(event,\''+key+'\','+i+')"';
}
function reorderNode(el){ while (el&&!(el.getAttribute&&el.getAttribute("data-reorder"))) el=el.parentNode; return el; }
function reorderClear(){ document.querySelectorAll(".reorder-row").forEach(function(r){ r.classList.remove("drop-before","drop-after","dragging"); }); }
function reorderStart(e,key,i){
  var row=reorderNode(e.target); if (!row) return;
  REORDER={list:key,from:i,kb:-1};
  row.classList.add("dragging");
  try { e.dataTransfer.effectAllowed="move"; e.dataTransfer.setData("text/plain",key+":"+i); e.dataTransfer.setDragImage(row,20,18); } catch(err){}
}
function reorderEnd(){ REORDER={list:null,from:-1,kb:-1}; reorderClear(); }
function reorderOver(e,key,i){
  if (REORDER.list!==key||REORDER.from===i) return;
  e.preventDefault(); e.dataTransfer.dropEffect="move";
  var row=reorderNode(e.target); if (!row) return;
  var r=row.getBoundingClientRect(), after=e.clientY>r.top+r.height/2;
  row.classList.toggle("drop-after",after); row.classList.toggle("drop-before",!after);
}
function reorderLeave(e){ var row=reorderNode(e.target); if (row) row.classList.remove("drop-before","drop-after"); }
function reorderDrop(e,key,i){
  if (REORDER.list!==key) return; e.preventDefault();
  var row=reorderNode(e.target), after=row&&row.classList.contains("drop-after");
  var from=REORDER.from, to=i+(after?1:0); if (from<to) to--;
  reorderEnd();
  reorderCommit(key,from,to);
}
/* §439-440 keyboard fallback: Space grabs the row, arrows move it, Escape cancels. */
function reorderKey(e,key,i){
  var k=e.key;
  if (k===" "||k==="Enter"){ e.preventDefault(); REORDER={list:key,from:-1,kb:(REORDER.kb===i&&REORDER.list===key)?-1:i}; reorderSyncKb(key); return; }
  if (REORDER.list!==key||REORDER.kb!==i) return;
  if (k==="Escape"){ e.preventDefault(); REORDER={list:null,from:-1,kb:-1}; reorderSyncKb(key); return; }
  if (k!=="ArrowUp"&&k!=="ArrowDown") return;
  e.preventDefault();
  reorderCommit(key,i,i+(k==="ArrowUp"?-1:1),i+(k==="ArrowUp"?-1:1));
}
function reorderSyncKb(key){
  document.querySelectorAll('[data-reorder="'+key+'"]').forEach(function(r){
    r.classList.toggle("kb-grabbed",REORDER.kb>=0&&String(REORDER.kb)===r.getAttribute("data-index"));
  });
}
function reorderCommit(key,from,to,keepFocus){
  var commit=REORDER_LISTS[key]; if (!commit||from===to||from<0) return;
  if (commit(from,to)===false) return;
  if (keepFocus!==undefined){
    REORDER={list:key,from:-1,kb:keepFocus};
    setTimeout(function(){
      var row=document.querySelector('[data-reorder="'+key+'"][data-index="'+keepFocus+'"]');
      var h=row&&row.querySelector(".drag-handle"); if (h) h.focus();
      reorderSyncKb(key);
    },30);
  }
}
function moveInArray(arr,from,to){ if (from<0||to<0||from>=arr.length||to>=arr.length) return false; arr.splice(to,0,arr.splice(from,1)[0]); return true; }

</script>
