
(function(){const q=new URLSearchParams(location.search),hq=new URLSearchParams(location.hash.replace(/^#/,"")),e=q.get("error_description")||hq.get("error_description");if(e){window.__authErr=e.replace(/\+/g," ");history.replaceState(null,"",location.pathname+"#profile")}})();
const OAUTH_RETURN=/access_token=|error_description=/.test(location.hash);
const $=id=>document.getElementById(id);
const CFG=window.VL_CONFIG||{};
let TOK={bal:null,img:0,vps:20,ad:5,price:15,dev:false,ads:false,buy:false,uid:"",packs:[{id:"tokens_50",tokens:50},{id:"tokens_100",tokens:100},{id:"tokens_250",tokens:250},{id:"tokens_500",tokens:500}]};
const LS={get:(k,d="")=>localStorage.getItem("vl_"+k)??d,set:(k,v)=>localStorage.setItem("vl_"+k,v)};
const base=()=>(LS.get("api")||CFG.API_URL||"").trim().replace(/\/$/,"");
const hdr=()=>{const h={},t=LS.get("tok")||CFG.APP_TOKEN||"";if(t)h["x-app-token"]=t;if(window.__vl_at)h["Authorization"]="Bearer "+window.__vl_at;return h};

const ICONS={
 cutmid:'<path d="M3 12h5M16 12h5"/><rect x="9" y="6" width="6" height="12" rx="1" stroke-dasharray="2.5 2"/>',
 rev:'<path d="M20 12H6"/><path d="M11 6l-6 6 6 6"/>',
 loop:'<path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 013-3h15"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 01-3 3H3"/>',
 thermo:'<path d="M14 14.8V5a2 2 0 10-4 0v9.8a4 4 0 104 0z"/>',
 canvas:'<rect x="3" y="3" width="18" height="18" rx="2"/><rect x="8" y="6" width="8" height="12" rx="1"/>',
 zoom:'<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3M11 8v6M8 11h6"/>',
 wand:'<path d="M4 20L16 8"/><path d="M14 6l4 4"/><path d="M19 3v3M17.5 4.5h3"/>',
 vig:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/>',
 grain:'<circle cx="6" cy="7" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="18" cy="8" r="1"/><circle cx="8" cy="13" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="5" cy="18" r="1"/><circle cx="12" cy="18" r="1"/><circle cx="19" cy="17" r="1"/>',
 sticker:'<path d="M4 4h10l6 6v10H4z"/><path d="M14 4v6h6"/>',
 coin:'<circle cx="12" cy="12" r="9"/><path d="M8.5 9h7M12 9v7"/>',
 logout:'<path d="M9 4H5v16h4"/><path d="M16 8l4 4-4 4"/><path d="M20 12H9"/>',
 camera:'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
 spark:'<path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
 image:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/>',
 video:'<rect x="2" y="5" width="14" height="14" rx="3"/><path d="M22 8l-6 4 6 4z"/>',
 layers:'<path d="M12 2l9 5-9 5-9-5z"/><path d="M3 12l9 5 9-5"/><path d="M3 17l9 5 9-5"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
 menu:'<path d="M4 7h16M4 12h16M4 17h10"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
 moon:'<path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z"/>',
 plug:'<path d="M9 2v6M15 2v6M6 8h12v4a6 6 0 01-12 0zM12 18v4"/>',
 crop:'<path d="M6 2v14a2 2 0 002 2h14"/><path d="M2 6h14a2 2 0 012 2v14"/>',
 rotate:'<path d="M21 12a9 9 0 11-3-6.7"/><path d="M21 3v6h-6"/>',
 flip:'<path d="M12 3v18"/><path d="M8 7L3 12l5 5z"/><path d="M16 7l5 5-5 5z"/>',
 resize:'<path d="M15 3h6v6"/><path d="M9 21H3v-6"/><path d="M21 3l-7 7"/><path d="M3 21l7-7"/>',
 contrast:'<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 010 18z" fill="currentColor"/>',
 drop:'<path d="M12 3s6 6.5 6 11a6 6 0 01-12 0c0-4.5 6-11 6-11z"/>',
 sharp:'<path d="M12 3l9 17H3z"/>',
 blur:'<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="8" stroke-dasharray="2 3"/>',
 filters:'<circle cx="9" cy="9" r="5"/><circle cx="15" cy="15" r="5"/>',
 text:'<path d="M5 6V4h14v2"/><path d="M12 4v16"/><path d="M9 20h6"/>',
 eraser:'<path d="M3 16l9-9 8 8-5 5H8z"/><path d="M8 11l8 8"/>',
 reset:'<path d="M3 12a9 9 0 109-9"/><path d="M3 4v5h5"/>',
 scissors:'<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4L8.1 15.9M14.5 14.5L20 20M8.1 8.1L12 12"/>',
 gauge:'<path d="M4 18a8 8 0 1116 0"/><path d="M12 18l4-6"/>',
 volume:'<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 010 6"/>',
 music:'<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
 frame:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/>',
 film:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4"/>',
 merge:'<path d="M6 3v6a6 6 0 006 6 6 6 0 006-6V3"/><path d="M12 15v6"/>',
 check:'<path d="M5 12l5 5L20 7"/>',
 close:'<path d="M6 6l12 12M18 6L6 18"/>',
 download:'<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',
 folder:'<path d="M3 6a2 2 0 012-2h4l2 2h8a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>',
 save:'<path d="M5 3h12l4 4v14H5z"/><path d="M8 3v6h8V3M8 21v-7h8v7"/>',
 fade:'<path d="M3 5h18v14H3z"/><path d="M3 19L21 5"/>',
 caption:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M7 11h4M13 11h4M7 15h8"/>',
 headphone:'<path d="M4 15v-3a8 8 0 0116 0v3"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>',
 size:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M8 16V8h5a2.5 2.5 0 010 5H8"/>',
 sliders:'<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
 record:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4" fill="currentColor"/>',
 font:'<path d="M4 20L10 4l6 16"/><path d="M6.5 14h7"/><path d="M18 20v-8M18 12h3"/>',
 shape:'<rect x="3" y="11" width="10" height="10" rx="1"/><circle cx="16" cy="8" r="5"/>',
 smile:'<circle cx="12" cy="12" r="9"/><path d="M8 14a4.5 4.5 0 008 0"/><path d="M9 9h.01M15 9h.01"/>',
 pen:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z"/>',
 layout:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/>',
 palette:'<path d="M12 3a9 9 0 100 18c1.5 0 2-1 2-2s-1-1.5-1-2.5S14 15 15 15h2a4 4 0 004-4c0-4.4-4-8-9-8z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/>',
 stroke:'<rect x="4" y="4" width="16" height="16" rx="3" stroke-width="3.2"/>',
 shadow:'<rect x="4" y="4" width="12" height="12" rx="2"/><path d="M8 20h12V8"/>',
 opacity:'<path d="M12 3s6 6.5 6 11a6 6 0 01-12 0c0-4.5 6-11 6-11z"/><path d="M12 3v17" /><path d="M12 8a6 6 0 016 6" />',
 corner:'<path d="M4 20V10a6 6 0 016-6h10"/>',
 align:'<path d="M4 4v16M20 4v16"/><rect x="8" y="7" width="8" height="4" rx="1"/><rect x="6" y="13" width="12" height="4" rx="1"/>',
 copy:'<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 012-2h10"/>',
 trash:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
 undo:'<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 010 12h-3"/>',
 redo:'<path d="M15 14l5-5-5-5"/><path d="M20 9H10a6 6 0 000 12h3"/>',
 grid:'<path d="M3 3h18v18H3zM3 9h18M3 15h18M9 3v18M15 3v18"/>'};
const paintIcons=()=>document.querySelectorAll("i[data-icon]").forEach(i=>{i.innerHTML='<svg viewBox="0 0 24 24">'+(ICONS[i.dataset.icon]||"")+'</svg>'});

let tt;const toast=(m,err=false,ms=3200)=>{const t=$("toast");t.textContent=m;t.className="on"+(err?" err":"");clearTimeout(tt);if(ms)tt=setTimeout(()=>t.className="",ms)};
const F=o=>{const f=new FormData();for(const k in o){const v=o[k];if(v===undefined||v===null)continue;
 if(Array.isArray(v))v.forEach(x=>f.append(k,x,x.name));else if(v instanceof Blob)f.append(k,v,v.name||"file.bin");else f.append(k,v)}return f};
const SRV_MSG="Network problem. Check your internet and try again.";
const friendlyMsg=m=>/failed to fetch|networkerror|load failed|network request failed|err_internet|timed? ?out|econn/i.test(m||"")?SRV_MSG:m;
async function post(path,fd){
 let r;try{r=await fetch(base()+path,{method:"POST",body:fd,headers:hdr()})}catch(e){throw new Error(SRV_MSG)}
 const raw=await r.text();let pj=null;try{pj=JSON.parse(raw)}catch{}
 if(!r.ok){let m=raw;if(pj&&pj.detail)m=typeof pj.detail==="string"?pj.detail:JSON.stringify(pj.detail);if(/^\s*</.test(m))m=SRV_MSG;
  if(r.status===401){m="Please sign in to continue.";if(!user)setTimeout(openGate,300)}if(r.status===402)setTimeout(()=>openTok(m),250);if(path.startsWith("/api/generate"))loadTokens();throw new Error(m.slice(0,400))}
 if(pj===null)throw new Error(SRV_MSG);const j=pj;if(j&&typeof j.balance==="number"){TOK.bal=j.balance;paintTokens()}return j}
async function run(btn,msg,fn){if(btn.classList.contains("busy"))return;btn.classList.add("busy");btn.disabled=true;toast(msg,false,0);
 try{await fn();toast("Done ✓")}catch(e){toast(friendlyMsg(e.message||String(e)),true,7000)}finally{btn.classList.remove("busy");btn.disabled=false}}
const bump=k=>{LS.set("n_"+k,(+LS.get("n_"+k,0))+1);stats()};
const stats=()=>{$("s_img").textContent=LS.get("n_img",0);$("s_vid").textContent=LS.get("n_vid",0);$("s_edit").textContent=LS.get("n_edit",0)};
async function getBlob(u){const r=await fetch(base()+u);if(!r.ok)throw new Error("Could not load file");return r.blob()}
async function save(u,name){const b=await getBlob(u);const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
function card(u,type,box){
 const d=document.createElement("div");d.className="res glass";const full=base()+u;
 d.innerHTML=type==="video"?`<video src="${full}" controls playsinline></video>`:type==="audio"?`<audio src="${full}" controls></audio>`:`<img src="${full}" alt="result">`;
 const row=document.createElement("div");row.className="row";const ext=u.split(".").pop();
 const add=(t,fn)=>{const b=document.createElement("button");b.className="glass-btn";b.textContent=t;b.onclick=()=>fn().catch?.(e=>toast(e.message,true));row.appendChild(b)};
 add("Save",async()=>save(u,"visuality-"+Date.now()+"."+ext));
 if(type==="image"){add("Edit",async()=>{const b=await getBlob(u);b.name="image."+ext;startImage(b)});
  add("Design",async()=>{const b=await getBlob(u);designFromImage(b)})}
 if(type==="video")add("Edit",async()=>{const b=await getBlob(u);b.name="video.mp4";startVideo(b)});
 d.appendChild(row);box.prepend(d)}

const TITLES={create:"Create",image:"Image Editor",video:"Video Editor",design:"Design Studio",record:"Screen Recorder",profile:"Profile & Settings"};
let editing=null,imgSrc=null,vidSrc=null,dActive=false;
function show(p){const ed=p.endsWith("-edit");let pg=p.replace("-edit","");
 if(pg==="edit")pg=LS.get("last_edit","image");if(!TITLES[pg])pg="create";if(pg==="image"||pg==="video")LS.set("last_edit",pg);
 const e=ed&&((pg==="image"&&imgSrc)||(pg==="video"&&vidSrc)||(pg==="design"&&dActive));editing=e?pg:null;if(!e)lastTab=pg;
 document.body.classList.toggle("ed",!!e);
 document.querySelectorAll(".page").forEach(x=>x.classList.toggle("on",x.id===pg));
 const nv=pg==="image"||pg==="video"?"edit":pg;
 document.querySelectorAll("#bottom button").forEach(x=>x.classList.toggle("on",x.dataset.go===nv));
 document.querySelectorAll(".editseg button").forEach(x=>x.classList.toggle("on",x.dataset.go===pg));
 ["image","video","design"].forEach(k=>{$(k+"Pick").hidden=!!e&&pg===k;$(k+"Editor").hidden=!(e&&pg===k)});
 $("closeEd").hidden=!e;$("doneBtn").hidden=!e;
 $("pageTitle").textContent=e?({image:"Editing image",video:"Editing video",design:"Designing"})[pg]:TITLES[pg];
 $("iresume").hidden=!imgSrc;$("vresume").hidden=!vidSrc;$("dresume").hidden=!dActive;
 closeDrawer();scrollTo({top:0});if(e)requestAnimationFrame(refit);if(["profile","image","video","design"].includes(pg))renderProjects()}
function go(p){if(location.hash!=="#"+p)location.hash=p;else show(p)}
addEventListener("hashchange",()=>show(location.hash.slice(1)));
document.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>go(b.dataset.go));
$("closeEd").onclick=()=>go(editing||"create");
$("iresume").onclick=()=>go("image-edit");$("vresume").onclick=()=>go("video-edit");$("dresume").onclick=()=>go("design-edit");
const openDrawer=()=>{$("drawer").classList.add("on");$("scrim").classList.add("on")};
const closeDrawer=()=>{$("drawer").classList.remove("on");$("scrim").classList.remove("on")};
$("menuBtn").onclick=openDrawer;$("scrim").onclick=closeDrawer;

function applyTheme(){const m=LS.get("theme","dark");const t=m==="auto"?(matchMedia("(prefers-color-scheme: light)").matches?"light":"dark"):m;
 document.documentElement.dataset.theme=t;document.querySelector('meta[name=theme-color]').content=t==="light"?"#dbe6ff":"#0a1170";
 $("themeBtn").innerHTML='<i data-icon="'+(t==="light"?"moon":"sun")+'"></i>';paintIcons();
 document.querySelectorAll("#themeSeg button").forEach(b=>b.classList.toggle("on",b.dataset.th===m))}
const flipTheme=()=>{LS.set("theme",document.documentElement.dataset.theme==="light"?"dark":"light");applyTheme()};
$("themeBtn").onclick=flipTheme;$("drTheme").onclick=()=>{flipTheme();closeDrawer()};
document.querySelectorAll("#themeSeg button").forEach(b=>b.onclick=()=>{LS.set("theme",b.dataset.th);applyTheme()});

let gmode="image",gstyle="";
const STYLES=["Photorealistic","Cinematic","Anime","3D render","Watercolor","Neon cyberpunk","Minimal logo","Oil painting"];
const ASP={image:["1:1","16:9","9:16","4:3","3:4"],video:["16:9","9:16","1:1"]};
function chips(box,list,onSel){box.innerHTML="";list.forEach(n=>{const b=document.createElement("button");b.className="chip";b.textContent=n;b.onclick=()=>onSel(n);box.appendChild(b)})}
const mark=(sel,n)=>document.querySelectorAll(sel+" .chip").forEach(c=>c.classList.toggle("on",c.textContent===n));
chips($("styleChips"),STYLES,n=>{gstyle=gstyle===n?"":n;mark("#styleChips",gstyle)});
function setMode(m){gmode=m;document.querySelectorAll("#genSeg button").forEach(b=>b.classList.toggle("on",b.dataset.m===m));
 $("ga").innerHTML=ASP[m].map(a=>`<option>${a}</option>`).join("");if(m==="image")$("ga").value=LS.get("d_aspect","1:1");
 $("gcWrap").style.display=m==="image"?"":"none";$("gvid").hidden=m==="image";updGen();
 $("gHint").textContent=m==="image"?"Images usually take a few seconds.":"Video takes a few minutes. Keep this screen open."}
document.querySelectorAll("#genSeg button").forEach(b=>b.onclick=()=>setMode(b.dataset.m));
let gPic=null;
const vidSecs=()=>{const x=+$("gsec").value||5;return x<=5?5:x<=10?10:15};
const vidCost=()=>Math.ceil(vidSecs()*TOK.vps);
$("gsec").oninput=()=>{updGen()};
$("gimg").onchange=e=>{gPic=e.target.files[0]||null;$("gimgPrev").hidden=!gPic;$("gimgX").hidden=!gPic;if(gPic)$("gimgPrev").src=URL.createObjectURL(gPic);$("gimgLbl").textContent=gPic?"Change picture":"+ Add a picture (optional)"};
$("gimgX").onclick=()=>{gPic=null;$("gimg").value="";$("gimgPrev").hidden=true;$("gimgX").hidden=true;$("gimgLbl").textContent="+ Add a picture (optional)"};
function askCost(title,msg,yes){return new Promise(res=>{$("costTitle").textContent=title;$("costMsg").textContent=msg;$("costYes").textContent=yes||"Generate";$("costSheet").hidden=false;
 const done=v=>{$("costSheet").hidden=true;res(v)};$("costYes").onclick=()=>done(true);$("costNo").onclick=()=>done(false);$("costSheet").onclick=e=>{if(e.target.id==="costSheet")done(false)}})}
$("ggo").onclick=async e=>{const btn=e.currentTarget;const p=$("gp").value.trim();if(!p)return toast("Write a prompt first",true);
 const full=p+(gstyle?", "+gstyle+" style":"");
 if(gmode==="image"){run(btn,"Generating image…",async()=>{const r=await post("/api/generate/image",F({prompt:full,aspect:$("ga").value,count:$("gc").value}));r.files.forEach(u=>card(u,"image",$("gout")));bump("img")});return}
 const secs=vidSecs(),cost=vidCost();
 if(user&&TOK.bal!=null&&TOK.bal<cost){openTok("A "+secs+"-second video costs "+cost+" tokens. You have "+TOK.bal+".");return}
 const ok=await askCost("This will cost "+cost+" tokens",secs+"-second video"+(gPic?" from your picture":"")+(TOK.bal!=null?". You have "+TOK.bal+" tokens.":".")+" If it fails, you pay nothing.");
 if(!ok)return;
 run(btn,"Generating video… this can take a few minutes",async()=>{const r=await post("/api/generate/video",F({prompt:full,aspect:$("ga").value,seconds:secs,image:gPic}));
  card(r.file,"video",$("gout"));bump("vid")})};


/* ================= EDITOR SHELL ================= */
const curTool={image:null,video:null,design:null},curProj={image:null,video:null,design:null};
const PANELS={};const ACTIONS={};
function mkSlider(p,o){const l=document.createElement("label");l.className="big";const out=document.createElement("output");const i=document.createElement("input");
 i.type="range";i.min=o.min;i.max=o.max;i.step=o.step;i.value=o.get();const f=o.fmt||(v=>v);out.textContent=f(+i.value);
 l.append(o.label+" ",out,i);i.oninput=()=>{o.set(+i.value);out.textContent=f(+i.value);o.after&&o.after()};
 i.ondblclick=()=>{if(o.def!==undefined){i.value=o.def;i.oninput()}};p.appendChild(l);return i}
function mkChips(p,list,cur,set){const d=document.createElement("div");d.className="chips wrap";
 list.forEach(n=>{const b=document.createElement("button");b.className="chip"+(String(cur())===String(n)?" on":"");b.textContent=n;
  b.onclick=()=>{set(n);d.querySelectorAll(".chip").forEach(c=>c.classList.toggle("on",c.textContent===String(n)))};d.appendChild(b)});p.appendChild(d)}
function mkBtns(p,items){const r=document.createElement("div");r.className="row";items.forEach(([t,fn])=>{const b=document.createElement("button");b.className="glass-btn";b.textContent=t;b.onclick=fn;r.appendChild(b)});p.appendChild(r)}
function mkField(p,o){const i=document.createElement("input");i.type=o.type||"text";if(o.ph)i.placeholder=o.ph;if(o.mode)i.inputMode=o.mode;i.value=o.get();i.oninput=()=>o.set(i.value);p.appendChild(i);return i}
function hint(p,t){const s=document.createElement("small");s.textContent=t;p.appendChild(s);return s}
function buildToolbar(box,tools,pick){box.innerHTML="";tools.forEach(t=>{const b=document.createElement("button");b.className="tool"+(t.action?" act":"");b.dataset.id=t.id;
 b.innerHTML=`<i data-icon="${t.icon}"></i><span>${t.label}</span>`;b.onclick=()=>pick(t,b);box.appendChild(b)});paintIcons()}
function pickTool(kind,t,btn){const k=kind[0],bar=$(k+"toolbar"),panel=$(k+"panel");
 if(t.action)return ACTIONS[kind](t,btn);
 if(curTool[kind]===t.id){curTool[kind]=null;panel.hidden=true;bar.querySelectorAll(".tool").forEach(x=>x.classList.remove("on"));refit();return}
 curTool[kind]=t.id;bar.querySelectorAll(".tool").forEach(x=>x.classList.toggle("on",x===btn));
 panel.innerHTML="";panel.hidden=false;PANELS[kind](t.id,panel);btn.scrollIntoView({inline:"center",block:"nearest",behavior:"smooth"});refit()}
function repanel(kind){const p=$(kind[0]+"panel");p.innerHTML="";PANELS[kind](curTool[kind],p)}
let lastTab="create",retTab="create";
function leaveEditor(){closeSheet();const t=retTab&&retTab!==editing+"-edit"?retTab:editing;go(t||"create")}
function goEdit(kind){retTab=lastTab;const h=kind+"-edit";if(location.hash==="#"+h)show(h);else location.hash=h}
function refit(){if(editing==="image")liveI();else if(editing==="video")liveV();else if(editing==="design")fitCanvas()}
new ResizeObserver(()=>refit()).observe($("istage"));new ResizeObserver(()=>refit()).observe($("vstage"));new ResizeObserver(()=>refit()).observe($("dstage"));
addEventListener("resize",refit);
const pct=v=>Math.round(v*100)+"%";

/* ================= IMAGE EDITOR ================= */
const IS0=()=>({auto:false,hue:0,warm:0,tint:0,vig:0,grain:0,pix:0,faces:false,bw:0,bcol:"#ffffff",rad:0,st:{on:false,x:.05,y:.05,w:.3,op:1},br:1,co:1,sa:1,sh:1,bl:0,filter:"none",rot:0,fH:false,fV:false,w:"",h:"",crop:{l:0,t:0,r:0,b:0},text:"",tsize:8,tx:6,ty:6,tcol:"#ffffff",fmt:LS.get("d_fmt","png")});
let IS=IS0(),imgOrig=null,nat={w:0,h:0};
const CSSF={grayscale:"grayscale(1)",sepia:"sepia(1)",invert:"invert(1)"};
const ITOOLS=[{id:"crop",label:"Crop",icon:"crop"},{id:"rotate",label:"Rotate",icon:"rotate"},{id:"flip",label:"Flip",icon:"flip"},{id:"resize",label:"Resize",icon:"resize"},
 {id:"br",label:"Brightness",icon:"sun"},{id:"co",label:"Contrast",icon:"contrast"},{id:"sa",label:"Color",icon:"drop"},{id:"sh",label:"Sharpen",icon:"sharp"},{id:"bl",label:"Blur",icon:"blur"},{id:"auto",label:"Auto fix",icon:"wand"},{id:"tone",label:"Warmth",icon:"thermo"},{id:"vig",label:"Vignette",icon:"vig"},{id:"grain",label:"Grain",icon:"grain"},{id:"pix",label:"Pixelate",icon:"grid"},{id:"face",label:"Hide faces",icon:"smile"},{id:"bord",label:"Border",icon:"frame"},{id:"stk",label:"Sticker",icon:"sticker"},
 {id:"filter",label:"Filters",icon:"filters"},{id:"text",label:"Text",icon:"text"},{id:"fmt",label:"Format",icon:"save"},
 {id:"bgrm",label:"Cut-out",icon:"eraser",action:true},{id:"reset",label:"Reset",icon:"reset",action:true}];
const ISL={br:{label:"Brightness",min:.2,max:2,step:.05,def:1},co:{label:"Contrast",min:.2,max:2,step:.05,def:1},sa:{label:"Color saturation",min:0,max:2,step:.05,def:1},sh:{label:"Sharpness",min:0,max:3,step:.1,def:1},bl:{label:"Blur",min:0,max:20,step:1,def:0}};
function ratioCrop(txt){if(txt==="Free"){IS.crop={l:0,t:0,r:0,b:0};return}
 const[a,b]=txt.split(":").map(Number),ar=a/b;let fw=1,fh=1;if(nat.w/nat.h>ar)fw=(ar*nat.h)/nat.w;else fh=(nat.w/ar)/nat.h;
 IS.crop={l:(1-fw)/2,r:(1-fw)/2,t:(1-fh)/2,b:(1-fh)/2}}
function iPanel(id,p){
 if(ISL[id]){mkSlider(p,{...ISL[id],get:()=>IS[id],set:v=>IS[id]=v,after:liveI});hint(p,"Double-tap the slider to reset it.");return}
 if(id==="crop"){mkChips(p,["Free","1:1","4:3","3:4","16:9","9:16"],()=>"",n=>{ratioCrop(n);repanel("image");liveI()});
  [["l","Left"],["t","Top"],["r","Right"],["b","Bottom"]].forEach(([k,n])=>mkSlider(p,{label:n,min:0,max:.7,step:.01,def:0,fmt:pct,get:()=>IS.crop[k],set:v=>IS.crop[k]=v,after:liveI}));return}
 if(id==="rotate"){const h=hint(p,"Angle: "+IS.rot+"°");mkBtns(p,[["⟲ Left 90°",()=>{IS.rot=(IS.rot+270)%360;h.textContent="Angle: "+IS.rot+"°";liveI()}],["⟳ Right 90°",()=>{IS.rot=(IS.rot+90)%360;h.textContent="Angle: "+IS.rot+"°";liveI()}]]);return}
 if(id==="flip"){mkBtns(p,[["↔ Horizontal"+(IS.fH?" ✓":""),()=>{IS.fH=!IS.fH;repanel("image");liveI()}],["↕ Vertical"+(IS.fV?" ✓":""),()=>{IS.fV=!IS.fV;repanel("image");liveI()}]]);return}
 if(id==="resize"){mkChips(p,["Original","1080","720","512"],()=>IS.w===""?"Original":IS.w,n=>{IS.w=n==="Original"?"":n;IS.h="";repanel("image")});
  const r=document.createElement("div");r.className="row";p.appendChild(r);
  mkField(r,{type:"number",ph:"Width px",mode:"numeric",get:()=>IS.w,set:v=>IS.w=v});mkField(r,{type:"number",ph:"Height px",mode:"numeric",get:()=>IS.h,set:v=>IS.h=v});
  hint(p,"Leave one box empty to keep the proportions.");return}
 if(id==="filter"){mkChips(p,["none","grayscale","sepia","invert","edges","cartoon","denoise","emboss"],()=>IS.filter,n=>{IS.filter=n;liveI()});
  hint(p,"Edges, cartoon, denoise and emboss show up when you press Done.");return}
 if(id==="text"){mkField(p,{ph:"Type your text",get:()=>IS.text,set:v=>{IS.text=v;liveI()}});
  mkSlider(p,{label:"Size",min:2,max:30,step:1,def:8,fmt:v=>v+"%",get:()=>IS.tsize,set:v=>IS.tsize=v,after:liveI});
  mkSlider(p,{label:"Horizontal",min:0,max:95,step:1,fmt:v=>v+"%",get:()=>IS.tx,set:v=>IS.tx=v,after:liveI});
  mkSlider(p,{label:"Vertical",min:0,max:95,step:1,fmt:v=>v+"%",get:()=>IS.ty,set:v=>IS.ty=v,after:liveI});
  const c=mkField(p,{type:"color",get:()=>IS.tcol,set:v=>{IS.tcol=v;liveI()}});return}
 if(id==="fmt"){mkChips(p,["png","jpg","webp"],()=>IS.fmt,n=>IS.fmt=n);hint(p,"PNG keeps transparency. JPG and WEBP give smaller files.")}}
function iAction(t,btn){
 if(t.id==="reset"){IS=IS0();stFile=null;imgSrc=imgOrig;curTool.image=null;$("ipanel").hidden=true;$("itoolbar").querySelectorAll(".tool").forEach(x=>x.classList.remove("on"));loadImgPreview();toast("Reset");return}
 if(t.id==="bgrm")run(btn,"Cutting out the background…",async()=>{const r=await post("/api/image/remove-bg-simple",F({file:imgSrc}));const b=await getBlob(r.file);b.name="cutout.png";imgSrc=b;IS.fmt="png";loadImgPreview()})}
function loadImgPreview(){const im=$("ipreview");im.onload=()=>{nat={w:im.naturalWidth,h:im.naturalHeight};liveI()};im.src=URL.createObjectURL(imgSrc)}
function startImage(file,state,projId){imgOrig=file;imgSrc=file;curProj.image=projId||null;
 IS=state?{...IS0(),...state,crop:{...IS0().crop,...(state.crop||{})},st:{...IS0().st,...(state.st||{}),on:false}}:IS0();stFile=null;curTool.image=null;$("ipanel").hidden=true;
 buildToolbar($("itoolbar"),ITOOLS,(t,b)=>pickTool("image",t,b));loadImgPreview();goEdit("image")}
function liveI(){if(!nat.w)return;const st=$("istage"),aw=st.clientWidth-10,ah=st.clientHeight-10;if(aw<=0||ah<=0)return;
 const tool=curTool.image,c=tool==="crop"?{l:0,t:0,r:0,b:0}:IS.crop;
 const cw=nat.w*(1-c.l-c.r),ch=nat.h*(1-c.t-c.b),rd=IS.rot%180!==0,rw=rd?ch:cw,rh=rd?cw:ch,s=Math.min(aw/rw,ah/rh);
 const wrap=$("iwrap"),inner=$("iinner"),im=$("ipreview");
 wrap.style.width=rw*s+"px";wrap.style.height=rh*s+"px";inner.style.width=cw*s+"px";inner.style.height=ch*s+"px";
 inner.style.transform=`translate(-50%,-50%) scale(${IS.fH?-1:1},${IS.fV?-1:1}) rotate(${IS.rot}deg)`;
 im.style.width=nat.w*s+"px";im.style.height=nat.h*s+"px";im.style.left=-c.l*nat.w*s+"px";im.style.top=-c.t*nat.h*s+"px";
 im.style.filter=`brightness(${IS.br}) contrast(${IS.co}) saturate(${IS.sa}) blur(${IS.bl*s}px) hue-rotate(${IS.hue}deg) ${CSSF[IS.filter]||""}`;
 const cb=$("icrop"),k=IS.crop;cb.hidden=tool!=="crop";cb.style.top=k.t*100+"%";cb.style.bottom=k.b*100+"%";cb.style.left=k.l*100+"%";cb.style.right=k.r*100+"%";
 const tx=$("itxt");tx.hidden=!IS.text;if(IS.text){tx.textContent=IS.text;tx.style.left=IS.tx+"%";tx.style.top=IS.ty+"%";tx.style.fontSize=IS.tsize/100*rh*s+"px";tx.style.color=IS.tcol}}
function finalDims(){const c=IS.crop,cw=Math.round(nat.w*(1-c.l-c.r)),ch=Math.round(nat.h*(1-c.t-c.b)),rd=IS.rot%180!==0;let w=rd?ch:cw,h=rd?cw:ch;
 const W=+IS.w||0,H=+IS.h||0;if(W||H){const nw=W||Math.round(H*w/h),nh=H||Math.round(W*h/w);w=nw;h=nh}return{w,h}}
async function renderImage(btn){if(IS.rad>0&&IS.fmt==="jpg"){IS.fmt="png";toast("Rounded corners need PNG, switched format")}await run(btn,"Rendering your image…",async()=>{const c=IS.crop,has=c.l||c.t||c.r||c.b,fd=finalDims();
 const crop=has?[Math.round(c.l*nat.w),Math.round(c.t*nat.h),Math.round(nat.w*(1-c.l-c.r)),Math.round(nat.h*(1-c.t-c.b))].join(","):"";
 const r=await post("/api/image/edit",F({file:imgSrc,brightness:IS.br,contrast:IS.co,saturation:IS.sa,sharpness:IS.sh,blur:IS.bl,filter:IS.filter,rotate:IS.rot,flip_h:IS.fH,flip_v:IS.fV,
  width:IS.w||0,height:IS.h||0,crop,text:IS.text,text_size:Math.max(8,Math.round(IS.tsize/100*fd.h)),text_color:IS.tcol,text_x:Math.round(IS.tx/100*fd.w),text_y:Math.round(IS.ty/100*fd.h),fmt:IS.fmt,
  auto:IS.auto,hue:IS.hue,warmth:IS.warm,tint:IS.tint,vignette:IS.vig,grain:IS.grain,pixel:IS.pix,faces:IS.faces,border:IS.bw,border_color:IS.bcol,radius:IS.rad,
  sticker:IS.st.on&&stFile?stFile:null,st_x:IS.st.x,st_y:IS.st.y,st_w:IS.st.w,st_op:IS.st.op}));
 bump("edit");openSheet({type:"image",kind:"image",url:r.file,source:imgOrig,state:JSON.parse(JSON.stringify(IS)),projId:curProj.image})})}
$("ifile").onchange=e=>{if(e.target.files[0])startImage(e.target.files[0])};

/* ================= VIDEO EDITOR ================= */
const OV0=()=>({on:false,x:.55,y:.05,w:.4,crop:{l:0,t:0,r:0,b:0},vol:1,mute:false,start:0,loop:false,border:false});
const VS0=()=>({segs:[],rev:false,loop:1,sharp:0,dn:0,warm:0,tint:0,canvas:"",zoom:"",norm:false,anr:false,bass:0,tsize:7,tcol:"#ffffff",tpos:"bottom",tbox:false,ov:OV0(),start:0,end:0,speed:1,br:0,co:1,sa:1,filter:"none",rot:0,fH:false,fV:false,h:0,crop:{l:0,t:0,r:0,b:0},text:"",mute:false,vol:1,fade:false});
const CUT={key:"#00ff00",sim:.2,blend:.1,bg:"#0a1170",img:null};
let VS=VS0(),vdur=0,vnat={w:0,h:0},vidOrig=null,musicFile=null;
const VTOOLS=[{id:"trim",label:"Trim",icon:"scissors"},{id:"parts",label:"Cut parts",icon:"cutmid"},{id:"ovl",label:"Overlay",icon:"layers"},{id:"speed",label:"Speed",icon:"gauge"},{id:"rev",label:"Reverse",icon:"rev"},{id:"loop",label:"Repeat",icon:"loop"},{id:"canvas",label:"Canvas",icon:"canvas"},{id:"zoom",label:"Zoom",icon:"zoom"},{id:"tone",label:"Warmth",icon:"thermo"},{id:"det",label:"Detail",icon:"sharp"},{id:"fx",label:"Sound FX",icon:"volume"},{id:"crop",label:"Crop",icon:"crop"},{id:"rotate",label:"Rotate",icon:"rotate"},{id:"flip",label:"Flip",icon:"flip"},
 {id:"br",label:"Brightness",icon:"sun"},{id:"co",label:"Contrast",icon:"contrast"},{id:"sa",label:"Color",icon:"drop"},{id:"filter",label:"Filters",icon:"filters"},{id:"cap",label:"Caption",icon:"caption"},
 {id:"vol",label:"Volume",icon:"volume"},{id:"fade",label:"Fade",icon:"fade"},{id:"size",label:"Size",icon:"size"},{id:"cut",label:"Cut-out",icon:"eraser"},{id:"music",label:"Music",icon:"music"},{id:"merge",label:"Merge",icon:"merge"},
 {id:"aud",label:"Get audio",icon:"headphone",action:true},{id:"gif",label:"GIF",icon:"film",action:true},{id:"frame",label:"Frame",icon:"frame",action:true},{id:"reset",label:"Reset",icon:"reset",action:true}];
const VSL={br:{label:"Brightness",min:-.5,max:.5,step:.05,def:0},co:{label:"Contrast",min:.5,max:2,step:.05,def:1},sa:{label:"Color saturation",min:0,max:2,step:.05,def:1}};
const fmtS=v=>(+v).toFixed(1)+"s";
const vid=$("vpre");
function vPanel(id,p){
 if(VSL[id]){mkSlider(p,{...VSL[id],get:()=>VS[id],set:v=>VS[id]=v,after:liveV});hint(p,"Double-tap the slider to reset it.");return}
 if(id==="trim"){hint(p,"Drag the yellow handles on the filmstrip below the video. Fine-tune here:");
  const info=hint(p,"");const upd=()=>{const e=VS.end||vdur;info.textContent=`Start ${VS.start.toFixed(2)}s  ·  End ${e.toFixed(2)}s  ·  Length ${(e-VS.start).toFixed(2)}s`};upd();
  const nd=document.createElement("div");nd.className="nudge";p.appendChild(nd);
  const b=(t,fn)=>{const x=document.createElement("button");x.className="glass-btn";x.textContent=t;x.onclick=()=>{fn();tlUpdate();upd()};nd.appendChild(x)};
  b("Start −0.1",()=>setStart(VS.start-.1));b("Start +0.1",()=>setStart(VS.start+.1));b("End −0.1",()=>setEnd((VS.end||vdur)-.1));b("End +0.1",()=>setEnd((VS.end||vdur)+.1));
  mkBtns(p,[["Start = now",()=>{setStart(vid.currentTime);tlUpdate();upd()}],["End = now",()=>{setEnd(vid.currentTime);tlUpdate();upd()}],["Reset trim",()=>{VS.start=0;VS.end=0;tlUpdate();upd()}]]);return}
 if(id==="speed"){mkSlider(p,{label:"Speed",min:.25,max:4,step:.25,def:1,fmt:v=>v+"×",get:()=>VS.speed,set:v=>VS.speed=v,after:liveV});return}
 if(id==="crop"){mkChips(p,["Free","1:1","4:3","3:4","16:9","9:16"],()=>"",n=>{vRatio(n);repanel("video");liveV()});
  [["l","Left"],["t","Top"],["r","Right"],["b","Bottom"]].forEach(([k,n])=>mkSlider(p,{label:n,min:0,max:.7,step:.01,def:0,fmt:pct,get:()=>VS.crop[k],set:v=>VS.crop[k]=v,after:liveV}));return}
 if(id==="rotate"){const h=hint(p,"Angle: "+VS.rot+"°");mkBtns(p,[["⟲ Left 90°",()=>{VS.rot=(VS.rot+270)%360;h.textContent="Angle: "+VS.rot+"°";liveV()}],["⟳ Right 90°",()=>{VS.rot=(VS.rot+90)%360;h.textContent="Angle: "+VS.rot+"°";liveV()}]]);return}
 if(id==="flip"){mkBtns(p,[["↔ Horizontal"+(VS.fH?" ✓":""),()=>{VS.fH=!VS.fH;repanel("video");liveV()}],["↕ Vertical"+(VS.fV?" ✓":""),()=>{VS.fV=!VS.fV;repanel("video");liveV()}]]);return}
 if(id==="filter"){mkChips(p,["none","grayscale","sepia","vivid","cool","warm","vintage","blur","vignette","negate"],()=>VS.filter,n=>{VS.filter=n;liveV()});return}
 if(id==="cap"){mkField(p,{ph:"Caption shown at the bottom",get:()=>VS.text,set:v=>{VS.text=v;liveV()}});return}
 if(id==="vol"){mkChips(p,["On","Muted"],()=>VS.mute?"Muted":"On",n=>{VS.mute=n==="Muted";liveV()});
  mkSlider(p,{label:"Volume",min:0,max:2,step:.1,def:1,fmt:v=>Math.round(v*100)+"%",get:()=>VS.vol,set:v=>VS.vol=v,after:liveV});return}
 if(id==="fade"){mkChips(p,["Off","On"],()=>VS.fade?"On":"Off",n=>VS.fade=n==="On");hint(p,"Fades in at the start and out at the end.");return}
 if(id==="size"){mkChips(p,["Original","480p","720p","1080p"],()=>VS.h?VS.h+"p":"Original",n=>VS.h=n==="Original"?0:parseInt(n));return}
 if(id==="cut"){hint(p,"Removes a solid green or blue screen. Tap the video to pick the colour to remove.");
  const r=document.createElement("div");r.className="row";p.appendChild(r);
  mkChips(p,["Green","Blue"],()=>"",n=>{CUT.key=n==="Green"?"#00ff00":"#0000ff";repanel("video")});
  mkField(r,{type:"color",get:()=>CUT.key,set:v=>CUT.key=v});mkField(r,{type:"color",get:()=>CUT.bg,set:v=>CUT.bg=v});
  hint(p,"Left colour: remove  ·  Right colour: new background");
  mkSlider(p,{label:"Colour range",min:.05,max:.5,step:.01,def:.2,get:()=>CUT.sim,set:v=>CUT.sim=v});
  mkSlider(p,{label:"Edge softness",min:0,max:.3,step:.01,def:.1,get:()=>CUT.blend,set:v=>CUT.blend=v});
  const f=document.createElement("input");f.type="file";f.accept="image/*";f.onchange=()=>CUT.img=f.files[0]||null;p.appendChild(f);hint(p,"Optional: choose a background picture instead of a colour.");
  const b=document.createElement("button");b.className="primary";b.innerHTML='<span class="spin"></span><span class="t">Remove background</span>';
  b.onclick=()=>run(b,"Removing background… this can take a minute",async()=>{const r=await post("/api/video/remove-bg",F({file:vidSrc,key:CUT.key,similarity:CUT.sim,blend:CUT.blend,bg_color:CUT.bg,bg_image:CUT.img}));
   const blob=await getBlob(r.file);blob.name="cutout.mp4";vidSrc=blob;loadVid()});p.appendChild(b);return}
 if(id==="music"){const f=document.createElement("input");f.type="file";f.accept="audio/*";f.onchange=()=>{musicFile=f.files[0]||null;h.textContent=musicFile?"Added: "+musicFile.name:"No music"};p.appendChild(f);
  const h=hint(p,musicFile?"Added: "+musicFile.name:"Pick a song or sound. It replaces the original audio when you press Done.");
  mkBtns(p,[["Remove music",()=>{musicFile=null;repanel("video")}]]);return}
 if(id==="merge"){const f=document.createElement("input");f.type="file";f.accept="video/*";f.multiple=true;p.appendChild(f);hint(p,"Choose more clips. They play after this one, then you can keep editing.");
  mkBtns(p,[["Merge clips",async()=>{const fs=[...f.files];if(!fs.length)return toast("Choose clips to add",true);
   const btn=$("vtoolbar").querySelector('[data-id=merge]');await run(btn,"Merging clips…",async()=>{const r=await post("/api/video/merge",F({files:[vidSrc,...fs]}));const b=await getBlob(r.file);b.name="merged.mp4";startVideo(b)})}]])}}
function vRatio(txt){if(txt==="Free"){VS.crop={l:0,t:0,r:0,b:0};return}
 const[a,b]=txt.split(":").map(Number),ar=a/b;let fw=1,fh=1;if(vnat.w/vnat.h>ar)fw=(ar*vnat.h)/vnat.w;else fh=(vnat.w/ar)/vnat.h;
 VS.crop={l:(1-fw)/2,r:(1-fw)/2,t:(1-fh)/2,b:(1-fh)/2}}
function vAction(t,btn){
 if(t.id==="reset"){VS=VS0();musicFile=null;clearOv();vidSrc=vidOrig;curTool.video=null;$("vpanel").hidden=true;$("vtoolbar").querySelectorAll(".tool").forEach(x=>x.classList.remove("on"));loadVid();toast("Reset");return}
 const end=VS.end||vdur;
 if(t.id==="aud")run(btn,"Extracting audio…",async()=>{const r=await post("/api/video/extract-audio",F({file:vidSrc}));openSheet({type:"audio",kind:"video",url:r.file})});
 if(t.id==="gif")run(btn,"Making GIF…",async()=>{const r=await post("/api/video/gif",F({file:vidSrc,start:VS.start,duration:Math.min(5,Math.max(1,end-VS.start))}));openSheet({type:"image",kind:"video",url:r.file})});
 if(t.id==="frame")run(btn,"Grabbing frame…",async()=>{const r=await post("/api/video/frame",F({file:vidSrc,at:vid.currentTime||0}));openSheet({type:"image",kind:"video",url:r.file})})}
function loadVid(){vid.src=URL.createObjectURL(vidSrc);vid.load()}
new ResizeObserver(()=>{if(editing==="video"&&vdur){const w=tlW();if(Math.abs(w-(window.__stripW||0))>4){window.__stripW=w;buildStrip()}}}).observe($("vtl"));
function startVideo(file,state,projId){vidOrig=file;vidSrc=file;curProj.video=projId||null;musicFile=null;
 VS=state?{...VS0(),...state,crop:{...VS0().crop,...(state.crop||{})},ov:{...OV0(),...(state.ov||{}),crop:{...OV0().crop,...((state.ov||{}).crop||{})}}}:VS0();clearOv();curTool.video=null;$("vpanel").hidden=true;
 buildToolbar($("vtoolbar"),VTOOLS,(t,b)=>pickTool("video",t,b));loadVid();goEdit("video")}
vid.onloadedmetadata=()=>{vdur=vid.duration||0;vnat={w:vid.videoWidth,h:vid.videoHeight};buildStrip();vid.currentTime=VS.start||0;liveV()};
vid.ontimeupdate=()=>{const e=VS.end||vdur;if(vid.currentTime>=e-.03&&!vid.paused){vid.currentTime=VS.start;}else if(vid.currentTime<VS.start-.05)vid.currentTime=VS.start;
 $("vtime").textContent=fmtS(vid.currentTime)+" / "+fmtS(vdur);tlUpdate();pPlay();ovSync()};
vid.onplay=()=>{$("vplay").textContent="⏸";phLoop();ovSync(true)};vid.onpause=()=>{$("vplay").textContent="▶";$("vov").pause()};vid.onseeked=()=>{tlUpdate();ovSync(true)};
$("vwrap").addEventListener("click",e=>{if(curTool.video!=="cut")return;if(VS.rot||VS.fH||VS.fV)return toast("Reset rotate/flip to pick a colour",true);
 const r=vid.getBoundingClientRect(),x=Math.floor((e.clientX-r.left)/r.width*vnat.w),y=Math.floor((e.clientY-r.top)/r.height*vnat.h);
 try{const c=document.createElement("canvas");c.width=vnat.w;c.height=vnat.h;const x2=c.getContext("2d");x2.drawImage(vid,0,0);const d=x2.getImageData(Math.max(0,x),Math.max(0,y),1,1).data;
  CUT.key="#"+[d[0],d[1],d[2]].map(n=>n.toString(16).padStart(2,"0")).join("");repanel("video");toast("Colour picked")}catch(err){toast("Could not pick colour",true)}});
$("vplay").onclick=()=>{if(vid.paused){if(vid.currentTime<VS.start||vid.currentTime>=(VS.end||vdur)-.05)vid.currentTime=VS.start;vid.play()}else vid.pause()};


/* ---- filmstrip timeline ---- */
let stripTok=0;
const tlW=()=>$("vtl").clientWidth;
function setStart(t){t=Math.max(0,Math.min(t,(VS.end||vdur)-.2));VS.start=+t.toFixed(2);if(vid.currentTime<VS.start)vid.currentTime=VS.start}
function setEnd(t){t=Math.min(vdur,Math.max(t,VS.start+.2));VS.end=t>=vdur-.05?0:+t.toFixed(2)}
function tlUpdate(){const w=tlW();if(!vdur||!w)return;const s=VS.start/vdur*w,e=(VS.end||vdur)/vdur*w,ph=Math.min(1,vid.currentTime/vdur)*w;
 const sel=$("vsel");sel.style.left=s+"px";sel.style.width=Math.max(2,e-s)+"px";$("dimL").style.width=s+"px";$("dimR").style.width=Math.max(0,w-e)+"px";$("vph").style.left=ph+"px";
 $("vlen").textContent="Clip "+((VS.end||vdur)-VS.start).toFixed(1)+"s"}
function phLoop(){tlUpdate();if(!vid.paused)requestAnimationFrame(phLoop)}
async function buildStrip(){const tok=++stripTok,cvs=$("vstrip"),w=tlW();if(!vdur||!w||!isFinite(vdur)){tlUpdate();return}
 const dpr=Math.min(2,devicePixelRatio||1),H=62;cvs.width=Math.round(w*dpr);cvs.height=Math.round(H*dpr);const c=cvs.getContext("2d");c.fillStyle="#26307f";c.fillRect(0,0,cvs.width,cvs.height);
 const ar=(vnat.w||16)/(vnat.h||9),fw=Math.max(30,Math.round(H*ar)),n=Math.max(4,Math.ceil(w/fw)),sw=cvs.width/n;
 const sv=document.createElement("video");sv.muted=true;sv.preload="auto";sv.playsInline=true;sv.src=vid.currentSrc||vid.src;
 await new Promise(r=>{sv.onloadeddata=r;sv.onerror=r;setTimeout(r,4000)});
 for(let i=0;i<n;i++){if(tok!==stripTok)return;const t=Math.min(vdur-.05,(i+.5)/n*vdur);
  await new Promise(r=>{let done=false;const fin=()=>{if(!done){done=true;r()}};sv.onseeked=fin;sv.onerror=fin;setTimeout(fin,1500);try{sv.currentTime=t}catch{fin()}});
  try{const sc=Math.max(sw/sv.videoWidth,cvs.height/sv.videoHeight),dw=sv.videoWidth*sc,dh=sv.videoHeight*sc;c.save();c.beginPath();c.rect(i*sw,0,sw,cvs.height);c.clip();c.drawImage(sv,i*sw+(sw-dw)/2,(cvs.height-dh)/2,dw,dh);c.restore()}catch{}}
 tlUpdate()}
(function(){const tl=$("vtl");let drag=null;
 const tAt=e=>{const r=tl.getBoundingClientRect();return Math.max(0,Math.min(1,(e.clientX-r.left)/r.width))*vdur};
 const down=(k)=>e=>{if(!vdur)return;e.stopPropagation();e.preventDefault();drag=k;vid.pause();e.target.setPointerCapture(e.pointerId)};
 $("hndL").addEventListener("pointerdown",down("s"));$("hndR").addEventListener("pointerdown",down("e"));
 tl.addEventListener("pointerdown",e=>{if(e.target.closest(".hnd")||!vdur)return;drag="p";vid.pause();tl.setPointerCapture(e.pointerId);vid.currentTime=Math.max(VS.start,Math.min(VS.end||vdur,tAt(e)));tlUpdate()});
 const move=e=>{if(!drag)return;const t=tAt(e);if(drag==="s"){setStart(t);vid.currentTime=VS.start}else if(drag==="e"){setEnd(t);vid.currentTime=Math.max(VS.start,(VS.end||vdur)-.05)}else vid.currentTime=Math.max(VS.start,Math.min(VS.end||vdur,t));tlUpdate();if(curTool.video==="trim")repanelSoft()};
 const end=()=>{drag=null};
 addEventListener("pointermove",move);addEventListener("pointerup",end);addEventListener("pointercancel",end)})();
function repanelSoft(){const i=$("vpanel").querySelector("small:nth-of-type(2)");if(i){const e=VS.end||vdur;i.textContent=`Start ${VS.start.toFixed(2)}s  ·  End ${e.toFixed(2)}s  ·  Length ${(e-VS.start).toFixed(2)}s`}}
addEventListener("resize",()=>{if(editing==="video")buildStrip()});
const VCSS={grayscale:"grayscale(1)",sepia:"sepia(1)",negate:"invert(1)",blur:"blur(3px)",vivid:"saturate(1.5) contrast(1.1)",cool:"sepia(.2) hue-rotate(170deg)",warm:"sepia(.35) saturate(1.25)",vintage:"sepia(.5) contrast(.9) brightness(1.05)"};
function liveV(){if(!vnat.w)return;const st=$("vstage"),aw=st.clientWidth-10,ah=st.clientHeight-10;if(aw<=0||ah<=0)return;
 const tool=curTool.video,c=tool==="crop"?{l:0,t:0,r:0,b:0}:VS.crop;
 const cw=vnat.w*(1-c.l-c.r),ch=vnat.h*(1-c.t-c.b),rd=VS.rot%180!==0,rw=rd?ch:cw,rh=rd?cw:ch;let Cw=rw,Ch=rh;const cvr=tool==="crop"?"":VS.canvas;if(cvr){const[ca,cb2]=cvr.split(":").map(Number),ar=ca/cb2;if(rw/rh>ar)Ch=rw/ar;else Cw=rh*ar}const s=Math.min(aw/Cw,ah/Ch);
 const wrap=$("vwrap"),inner=$("vinner");
 wrap.style.width=Cw*s+"px";wrap.style.height=Ch*s+"px";wrap.style.background=cvr?"linear-gradient(135deg,#1b2370,#3a1f6e)":"";inner.style.width=cw*s+"px";inner.style.height=ch*s+"px";
 inner.style.transform=`translate(-50%,-50%) scale(${VS.fH?-1:1},${VS.fV?-1:1}) rotate(${VS.rot}deg)`;
 vid.style.width=vnat.w*s+"px";vid.style.height=vnat.h*s+"px";vid.style.left=-c.l*vnat.w*s+"px";vid.style.top=-c.t*vnat.h*s+"px";
 vid.style.filter=`brightness(${1+VS.br}) contrast(${VS.co}) saturate(${VS.sa}) ${VCSS[VS.filter]||""}`;
 vid.playbackRate=VS.speed;vid.muted=VS.mute;vid.volume=Math.min(1,VS.vol);
 const cb=$("vcrop"),k=VS.crop;cb.hidden=tool!=="crop";cb.style.top=k.t*100+"%";cb.style.bottom=k.b*100+"%";cb.style.left=k.l*100+"%";cb.style.right=k.r*100+"%";
 $("vvig").hidden=VS.filter!=="vignette";
 const cap=$("vcap");cap.hidden=!VS.text;if(VS.text){cap.textContent=VS.text;cap.style.fontSize=Ch*s*VS.tsize/100+"px";cap.style.color=VS.tcol;cap.style.background=VS.tbox?"rgba(0,0,0,.55)":"none";cap.style.top=VS.tpos==="top"?"6%":VS.tpos==="middle"?"50%":"auto";cap.style.bottom=VS.tpos==="bottom"?"10%":"auto";cap.style.transform=VS.tpos==="middle"?"translateY(-50%)":"none"}ovLive()}
async function renderVideo(btn){await run(btn,"Rendering your video…",async()=>{vid.pause();const c=VS.crop;
 let r=await post("/api/video/edit",F({file:vidSrc,start:VS.start,end:VS.end,speed:VS.speed,mute:VS.mute,volume:VS.vol,filter:VS.filter,text:VS.text,scale_height:VS.h,rotate:VS.rot,flip_h:VS.fH,flip_v:VS.fV,
  brightness:VS.br,contrast:VS.co,saturation:VS.sa,fade:VS.fade,crop_l:c.l,crop_t:c.t,crop_r:c.r,crop_b:c.b,segments:pRender(),
  reverse:VS.rev,loops:VS.loop,sharpen:VS.sharp,denoise:VS.dn,warmth:VS.warm,tint:VS.tint,canvas:VS.canvas,zoom:VS.zoom,normalize:VS.norm,denoise_audio:VS.anr,bass:VS.bass,
  tsize:VS.tsize,tcol:VS.tcol,tpos:VS.tpos,tbox:VS.tbox,...ovForm()}));
 if(musicFile){const b=await getBlob(r.file);b.name="v.mp4";r=await post("/api/video/add-audio",F({video:b,audio:musicFile}))}
 bump("edit");openSheet({type:"video",kind:"video",url:r.file,source:vidOrig,state:JSON.parse(JSON.stringify(VS)),projId:curProj.video})})}
$("vfile").onchange=e=>{if(e.target.files[0])startVideo(e.target.files[0])};
$("doneBtn").onclick=e=>editing==="image"?renderImage(e.currentTarget):renderVideo(e.currentTarget);

/* ================= FINISHED PROJECT + SAVED PROJECTS ================= */
let sheetCtx=null;
const DB={open(){return new Promise((res,rej)=>{const r=indexedDB.open("vl_projects",1);r.onupgradeneeded=()=>r.result.createObjectStore("p",{keyPath:"id"});r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})},
 async tx(mode,fn){const db=await this.open();return new Promise((res,rej)=>{const t=db.transaction("p",mode);const rq=fn(t.objectStore("p"));t.oncomplete=()=>res(rq&&rq.result);t.onerror=()=>rej(t.error)})},
 put(o){return this.tx("readwrite",s=>s.put(o))},all(){return this.tx("readonly",s=>s.getAll())},del(id){return this.tx("readwrite",s=>s.delete(id))}};
function openSheet(ctx){sheetCtx=ctx;const m=$("sheetMedia"),full=ctx.local||(base()+ctx.url);
 m.innerHTML=ctx.type==="video"?`<video src="${full}" controls playsinline></video>`:ctx.type==="audio"?`<audio src="${full}" controls></audio>`:`<img src="${full}" alt="result">`;
 $("sheetName").value=ctx.name||({image:"Image",video:"Video",design:"Design"}[ctx.kind]||"Project")+" "+new Date().toLocaleDateString();
 $("sheetProj").hidden=!ctx.state;$("sheetShare").hidden=!navigator.share;$("sheet").hidden=false;paintIcons()}
const closeSheet=()=>{$("sheet").hidden=true;$("sheetMedia").innerHTML=""};
$("sheetClose").onclick=closeSheet;$("sheetBack").onclick=closeSheet;
const safeName=()=>($("sheetName").value||"visuality").replace(/[^\w\- ]+/g,"").trim()||"visuality";
const sheetExt=c=>c.ext||c.url.split(".").pop();
const sheetBlob=c=>c.blob?Promise.resolve(c.blob):getBlob(c.url);
function saveBlob(b,name){const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
$("sheetFile").onclick=async()=>{try{saveBlob(await sheetBlob(sheetCtx),safeName()+"."+sheetExt(sheetCtx));toast("Saved to downloads ✓");if(sheetCtx.state)leaveEditor();else closeSheet()}catch(e){toast(e.message,true)}};
$("sheetShare").onclick=async()=>{try{const b=await sheetBlob(sheetCtx);const f=new File([b],safeName()+"."+sheetExt(sheetCtx),{type:b.type});
 if(navigator.canShare&&navigator.canShare({files:[f]}))await navigator.share({files:[f],title:safeName()});else await navigator.share({title:safeName(),text:"Made with Visuality Lab"})}catch(e){if(e.name!=="AbortError")toast(e.message,true)}};
const isUuid=s=>/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s||"");
const uuid=()=>{if(crypto.randomUUID)try{return crypto.randomUUID()}catch{}const b=crypto.getRandomValues(new Uint8Array(16));b[6]=b[6]&15|64;b[8]=b[8]&63|128;const x=[...b].map(n=>n.toString(16).padStart(2,"0")).join("");return `${x.slice(0,8)}-${x.slice(8,12)}-${x.slice(12,16)}-${x.slice(16,20)}-${x.slice(20)}`};
$("sheetProj").onclick=async()=>{const c=sheetCtx;try{const result=await sheetBlob(c);let id=c.projId;if(!isUuid(id)){if(id)await DB.del(id).catch(()=>{});id=uuid()}
 const rec={id,type:c.kind,rtype:c.type,name:$("sheetName").value||"Untitled",created:Date.now(),source:c.source||null,state:c.state,result};await DB.put(rec);
 c.projId=id;curProj[c.kind]=id;if(c.kind==="design")dprojId=id;renderProjects();
 leaveEditor();
 if(user){toast("Saving to your account…",false,0);try{await cloudSave(rec);toast("Saved to your account ☁ ✓")}catch(err){console.warn("Cloud save:",err);toast(isFullErr(err)?"Visuality Lab storage full. Saved on this device instead.":"Saved on this device ✓",isFullErr(err),5000)}}
 else toast("Saved on this device. Sign in to sync it to the cloud.")}catch(err){toast("Could not save project: "+err.message,true)}};
async function renderProjects(){let all=[];try{all=await DB.all()}catch{}all.sort((a,b)=>b.created-a.created);
 document.querySelectorAll(".projlist").forEach(box=>{const ty=box.dataset.type;const list=all.filter(p=>ty==="all"||p.type===ty);
  box.innerHTML=list.length?"":'<div class="empty">No saved projects yet. Press Done, then “Save as project”.</div>';
  list.forEach(p=>{const d=document.createElement("div");d.className="proj glass";const u=URL.createObjectURL(p.result);
   d.innerHTML=`<div class="pv">${p.rtype==="video"?`<video src="${u}#t=0.1" muted preload="metadata"></video>`:`<img src="${u}" alt="">`}</div><b></b><small>${new Date(p.created).toLocaleDateString()} · ${p.type}${p.synced?" · ☁":""}</small>`;
   d.querySelector("b").textContent=p.name;const row=document.createElement("div");row.className="row";
   const o=document.createElement("button");o.className="glass-btn";o.textContent="Open";o.onclick=()=>p.type==="image"?startImage(p.source,p.state,p.id):p.type==="video"?startVideo(p.source,p.state,p.id):startDesign(null,p.state,p.id);
   const x=document.createElement("button");x.className="glass-btn";x.textContent="Delete";x.onclick=async()=>{await DB.del(p.id);if(user&&isUuid(p.id))cloudDelete(p.id).catch(()=>{});renderProjects()};
   row.append(o,x);d.appendChild(row);box.appendChild(d)})})}


/* ================= DESIGN STUDIO ================= */
function mkColor(p,label,get,set){const l=document.createElement("label");l.className="big";l.append(label);const i=document.createElement("input");i.type="color";i.value=get();i.oninput=()=>set(i.value);l.appendChild(i);p.appendChild(l);return i}
function mkArea(p,o){const t=document.createElement("textarea");t.value=o.get();t.rows=2;t.placeholder=o.ph||"";t.oninput=()=>o.set(t.value);p.appendChild(t);return t}
const DFONTS={Sans:'system-ui,"Segoe UI",Roboto,Arial,sans-serif',Serif:'Georgia,"Times New Roman",serif',Mono:'"Courier New",ui-monospace,monospace',Impact:'Impact,"Arial Black",sans-serif',Script:'"Brush Script MT","Segoe Script","Comic Sans MS",cursive',Rounded:'"Trebuchet MS","Arial Rounded MT Bold",sans-serif',Display:'"Arial Black","Helvetica Neue",Arial,sans-serif',Classic:'"Times New Roman",Times,serif'};
const SHAPES=["rect","round","circle","triangle","diamond","star","hexagon","heart","line","arrow"];
const EMOJI=["😀","😂","😍","🥳","😎","🤩","😱","🔥","✨","💥","❤️","💯","👍","👏","🎉","🎬","🎵","📸","⭐","🌈","🚀","💡","🏆","🌟","⚡","🎯","💎","🍕","🌸","🐱","🐶","🦋","🌍","☀️","🌙","✅","❌","➡️","📍","🛒"];
const cv=$("cv"),ctx=cv.getContext("2d"),mctx=document.createElement("canvas").getContext("2d");
let DS=null,dsel=null,dhist=[],dredo=[],dnid=1,dgrid=false,dprojId=null,dguides=null,dlast="",dm=null,ptrs=new Map(),dbrush={c:"#ffffff",w:14,mode:"Brush"};
const cloneL=l=>({...l,grad:{...l.grad},stroke:{...l.stroke},shadow:{...l.shadow},fx:l.fx?{...l.fx}:undefined});
const dsnap=()=>({cw:DS.cw,ch:DS.ch,bg:{...DS.bg},layers:DS.layers.map(cloneL)});
const dsig=()=>JSON.stringify({cw:DS.cw,ch:DS.ch,bg:{...DS.bg,img:0,blob:0},layers:DS.layers.map(l=>({...l,img:0,blob:0}))});
function dpush(){if(!DS)return;const s=dsig();if(s===dlast)return;dhist.push(dsnap());if(dhist.length>60)dhist.shift();dredo.length=0;dlast=s}
function drestore(s){DS.cw=s.cw;DS.ch=s.ch;DS.bg=s.bg;DS.layers=s.layers;dsel=null;dlast="";cv.width=DS.cw;cv.height=DS.ch;fitCanvas();drawAll();selChanged()}
function dundo(){const h=dhist.pop();if(!h)return toast("Nothing to undo");dredo.push(dsnap());drestore(h)}
function dredoFn(){const h=dredo.pop();if(!h)return toast("Nothing to redo");dhist.push(dsnap());drestore(h)}
function baseL(o){return {id:dnid++,type:"shape",shape:"rect",x:0,y:0,w:300,h:300,rot:0,op:1,fill:"#ffffff",grad:{on:false,c2:"#8b5cf6",ang:45},stroke:{c:"#000000",w:0},shadow:{on:false,c:"#000000",b:20,x:0,y:10},radius:0,hide:false,flipH:false,flipV:false,...o}}
function fontStr(l){return `${l.italic?"italic ":""}${l.bold?"800":"400"} ${l.size}px ${DFONTS[l.font]||DFONTS.Sans}`}
function measureText(l){mctx.font=fontStr(l);try{mctx.letterSpacing=l.sp+"px"}catch{}const lines=String(l.text).split("\n");let w=0;lines.forEach(s=>w=Math.max(w,mctx.measureText(s).width));l.w=Math.max(10,w);l.h=Math.max(10,lines.length*l.size*l.lh);return lines}
function mkTextL(text,o={}){const l=baseL({type:"text",text,size:96,font:"Sans",bold:true,italic:false,align:"center",sp:0,lh:1.15,fill:"#ffffff",...o});measureText(l);
 if(o.cx!==undefined)l.x=o.cx-l.w/2;if(o.cy!==undefined)l.y=o.cy-l.h/2;return l}
function mkShapeL(shape,o={}){const l=baseL({shape,...o});if(o.cx!==undefined)l.x=o.cx-l.w/2;if(o.cy!==undefined)l.y=o.cy-l.h/2;return l}
function rr(c,x,y,w,h,r){r=Math.max(0,Math.min(r,w/2,h/2));c.moveTo(x+r,y);c.lineTo(x+w-r,y);c.quadraticCurveTo(x+w,y,x+w,y+r);c.lineTo(x+w,y+h-r);c.quadraticCurveTo(x+w,y+h,x+w-r,y+h);c.lineTo(x+r,y+h);c.quadraticCurveTo(x,y+h,x,y+h-r);c.lineTo(x,y+r);c.quadraticCurveTo(x,y,x+r,y);c.closePath()}
function poly(c,pts){pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()}
function shapePath(c,shape,w,h,r){const x=-w/2,y=-h/2;c.beginPath();
 switch(shape){
  case "rect":r>0?rr(c,x,y,w,h,r):c.rect(x,y,w,h);break;
  case "round":rr(c,x,y,w,h,r||Math.min(w,h)*.2);break;
  case "circle":c.ellipse(0,0,Math.abs(w/2),Math.abs(h/2),0,0,Math.PI*2);break;
  case "triangle":poly(c,[[0,y],[w/2,h/2],[-w/2,h/2]]);break;
  case "diamond":poly(c,[[0,y],[w/2,0],[0,h/2],[-w/2,0]]);break;
  case "hexagon":poly(c,[0,1,2,3,4,5].map(i=>[Math.cos(i*Math.PI/3)*w/2,Math.sin(i*Math.PI/3)*h/2]));break;
  case "star":poly(c,Array.from({length:10},(_,i)=>{const a=-Math.PI/2+i*Math.PI/5,k=i%2?.22:.5;return[Math.cos(a)*w*k,Math.sin(a)*h*k]}));break;
  case "heart":c.moveTo(0,h/2);c.bezierCurveTo(-w*.62,h*.1,-w*.45,-h/2,0,-h*.2);c.bezierCurveTo(w*.45,-h/2,w*.62,h*.1,0,h/2);c.closePath();break;
  case "line":c.moveTo(x,0);c.lineTo(-x,0);break;
  case "arrow":poly(c,[[x,-h*.2],[w*.2,-h*.2],[w*.2,y],[w/2,0],[w*.2,h/2],[w*.2,h*.2],[x,h*.2]]);break}}
function drawLayer(c,l){if(l.hide)return;c.save();c.translate(l.x+l.w/2,l.y+l.h/2);c.rotate(l.rot*Math.PI/180);c.scale(l.flipH?-1:1,l.flipV?-1:1);c.globalAlpha=l.op;
 if(l.shadow.on){c.shadowColor=l.shadow.c;c.shadowBlur=l.shadow.b;c.shadowOffsetX=l.shadow.x;c.shadowOffsetY=l.shadow.y}
 const fs=()=>{if(!l.grad.on)return l.fill;const a=l.grad.ang*Math.PI/180,dx=Math.cos(a)*l.w/2,dy=Math.sin(a)*l.h/2,g=c.createLinearGradient(-dx,-dy,dx,dy);g.addColorStop(0,l.fill);g.addColorStop(1,l.grad.c2);return g};
 if(l.type==="shape"){shapePath(c,l.shape,l.w,l.h,l.radius);
  if(l.shape==="line"){c.strokeStyle=fs();c.lineWidth=Math.max(4,l.stroke.w||8);c.lineCap="round";c.stroke()}
  else{c.fillStyle=fs();c.fill();if(l.stroke.w>0){c.shadowColor="transparent";c.strokeStyle=l.stroke.c;c.lineWidth=l.stroke.w;c.lineJoin="round";c.stroke()}}}
 else if(l.type==="text"){const lines=measureText(l);c.font=fontStr(l);try{c.letterSpacing=l.sp+"px"}catch{}c.textBaseline="top";c.textAlign=l.align;
  const tx=l.align==="left"?-l.w/2:l.align==="right"?l.w/2:0;c.fillStyle=fs();
  lines.forEach((s,i)=>{const y=-l.h/2+i*l.size*l.lh;if(l.stroke.w>0){c.lineWidth=l.stroke.w;c.strokeStyle=l.stroke.c;c.lineJoin="round";c.strokeText(s,tx,y)}c.fillText(s,tx,y)})}
 else if(l.type==="image"&&l.img){const f=l.fx;
  if(l.mask&&l.mask!=="none"){shapePath(c,l.mask==="circle"?"circle":"round",l.w,l.h,l.radius||Math.min(l.w,l.h)*.12);c.save();c.clip()}
  c.filter=`brightness(${f.br}) contrast(${f.co}) saturate(${f.sa}) blur(${f.bl}px)${f.gray?" grayscale(1)":""}${f.sepia?" sepia(1)":""}`;
  c.drawImage(l.img,-l.w/2,-l.h/2,l.w,l.h);c.filter="none";if(l.mask&&l.mask!=="none")c.restore();
  if(l.stroke.w>0){c.shadowColor="transparent";c.strokeStyle=l.stroke.c;c.lineWidth=l.stroke.w;if(l.mask&&l.mask!=="none")shapePath(c,l.mask==="circle"?"circle":"round",l.w,l.h,l.radius||Math.min(l.w,l.h)*.12);else{c.beginPath();c.rect(-l.w/2,-l.h/2,l.w,l.h)}c.stroke()}}
 else if(l.type==="draw"){c.lineCap="round";c.lineJoin="round";l.strokes.forEach(s=>{c.strokeStyle=s.c;c.lineWidth=s.w;c.globalAlpha=l.op*(s.op||1);c.beginPath();
  s.pts.forEach(([u,v],i)=>{const x=(u-.5)*l.w,y=(v-.5)*l.h;i?c.lineTo(x,y):c.moveTo(x,y)});if(s.pts.length===1)c.lineTo((s.pts[0][0]-.5)*l.w+.1,(s.pts[0][1]-.5)*l.h);c.stroke()})}
 c.restore()}
function renderScene(c,w,h){const b=DS.bg;
 if(b.type==="solid"){c.fillStyle=b.c1;c.fillRect(0,0,w,h)}
 else if(b.type==="grad"){const a=b.ang*Math.PI/180,r=Math.hypot(w,h)/2,g=c.createLinearGradient(w/2-Math.cos(a)*r,h/2-Math.sin(a)*r,w/2+Math.cos(a)*r,h/2+Math.sin(a)*r);g.addColorStop(0,b.c1);g.addColorStop(1,b.c2);c.fillStyle=g;c.fillRect(0,0,w,h)}
 else if(b.type==="img"&&b.img){const s=Math.max(w/b.img.naturalWidth,h/b.img.naturalHeight),iw=b.img.naturalWidth*s,ih=b.img.naturalHeight*s;c.drawImage(b.img,(w-iw)/2,(h-ih)/2,iw,ih)}
 DS.layers.forEach(l=>drawLayer(c,l))}
const pxs=()=>cv.width/Math.max(1,cv.getBoundingClientRect().width);
const rot2=(x,y,a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)];
const SG=[[-1,-1],[1,-1],[1,1],[-1,1]];
function handles(l){const px=pxs(),a=l.rot*Math.PI/180,cx=l.x+l.w/2,cy=l.y+l.h/2;
 const hs=SG.map(([sx,sy])=>{const[x,y]=rot2(sx*l.w/2,sy*l.h/2,a);return{x:cx+x,y:cy+y}});const[rx,ry]=rot2(0,-l.h/2-38*px,a);return{hs,rot:{x:cx+rx,y:cy+ry},cx,cy,px,a}}
function drawAll(){if(!DS)return;ctx.clearRect(0,0,cv.width,cv.height);renderScene(ctx,cv.width,cv.height);
 const px=pxs();
 if(dgrid){ctx.save();ctx.strokeStyle="rgba(255,255,255,.45)";ctx.lineWidth=px;ctx.beginPath();for(let i=1;i<3;i++){ctx.moveTo(cv.width*i/3,0);ctx.lineTo(cv.width*i/3,cv.height);ctx.moveTo(0,cv.height*i/3);ctx.lineTo(cv.width,cv.height*i/3)}ctx.stroke();ctx.restore()}
 if(dguides){ctx.save();ctx.strokeStyle="#ff4fd8";ctx.lineWidth=1.5*px;ctx.beginPath();if(dguides.v){ctx.moveTo(cv.width/2,0);ctx.lineTo(cv.width/2,cv.height)}if(dguides.h){ctx.moveTo(0,cv.height/2);ctx.lineTo(cv.width,cv.height/2)}ctx.stroke();ctx.restore()}
 if(dsel&&!dsel.hide&&DS.layers.includes(dsel)&&curTool.design!=="draw"){const H=handles(dsel);ctx.save();ctx.translate(H.cx,H.cy);ctx.rotate(H.a);ctx.strokeStyle="#22d3ee";ctx.lineWidth=2*px;ctx.setLineDash([8*px,6*px]);ctx.strokeRect(-dsel.w/2,-dsel.h/2,dsel.w,dsel.h);ctx.setLineDash([]);
  ctx.beginPath();ctx.moveTo(0,-dsel.h/2);ctx.lineTo(0,-dsel.h/2-38*px);ctx.stroke();ctx.restore();
  const dot=(x,y,col)=>{ctx.beginPath();ctx.arc(x,y,10*px,0,7);ctx.fillStyle=col;ctx.fill();ctx.lineWidth=2.5*px;ctx.strokeStyle="#22d3ee";ctx.stroke()};
  H.hs.forEach(p=>dot(p.x,p.y,"#fff"));dot(H.rot.x,H.rot.y,"#22d3ee")}}
function fitCanvas(){if(!DS)return;const st=$("dstage"),aw=st.clientWidth-16,ah=st.clientHeight-16;if(aw<=0||ah<=0)return;const s=Math.min(aw/DS.cw,ah/DS.ch);cv.style.width=DS.cw*s+"px";cv.style.height=DS.ch*s+"px";drawAll()}
function loadImg(blob){return new Promise((res,rej)=>{const im=new Image();im.onload=()=>res(im);im.onerror=()=>rej(new Error("Could not read image"));im.src=URL.createObjectURL(blob)})}
function addL(l,center=true){dpush();if(center&&l.cx===undefined&&!l.placed){l.x=(DS.cw-l.w)/2;l.y=(DS.ch-l.h)/2}DS.layers.push(l);dsel=l;drawAll();selChanged(true)}
function addText(t="Your text",o={}){const l=mkTextL(t,{size:Math.round(DS.cw/9),...o});l.x=(DS.cw-l.w)/2;l.y=(DS.ch-l.h)/2;addL(l,false)}
async function addImageBlob(blob){const im=await loadImg(blob),s=Math.min(1,DS.cw*.7/im.naturalWidth,DS.ch*.7/im.naturalHeight);
 addL(baseL({type:"image",img:im,blob,w:im.naturalWidth*s,h:im.naturalHeight*s,mask:"none",fx:{br:1,co:1,sa:1,bl:0,gray:false,sepia:false}}))}
async function restoreImages(){for(const l of DS.layers)if(l.type==="image"&&l.blob)l.img=await loadImg(l.blob);if(DS.bg.type==="img"&&DS.bg.blob)DS.bg.img=await loadImg(DS.bg.blob)}
const TEMPLATES={
 "Quote":()=>({cw:1080,ch:1080,bg:{type:"grad",c1:"#6d28d9",c2:"#2563eb",ang:45},layers:[
  mkShapeL("circle",{x:-220,y:-220,w:720,h:720,fill:"#ffffff",op:.12}),mkShapeL("circle",{x:660,y:700,w:620,h:620,fill:"#22d3ee",op:.22}),
  mkTextL("“Make it\nbeautiful.”",{x:130,y:330,size:140,align:"left",font:"Serif"}),mkTextL("— Your Name",{x:134,y:790,size:52,bold:false,align:"left",fill:"#e0e7ff"})]}),
 "Thumbnail":()=>({cw:1280,ch:720,bg:{type:"grad",c1:"#0b0f2a",c2:"#312e81",ang:30},layers:[
  mkShapeL("rect",{x:0,y:520,w:1280,h:200,fill:"#fde047",grad:{on:true,c2:"#fb923c",ang:0}}),
  mkTextL("SHOCKING\nRESULTS",{x:70,y:70,size:170,align:"left",font:"Impact",fill:"#fde047",stroke:{c:"#000000",w:14},shadow:{on:true,c:"#000000",b:20,x:6,y:8}}),
  mkTextL("😱",{cx:1020,cy:300,size:340}),mkTextL("WATCH NOW",{cx:640,cy:620,size:110,font:"Display",fill:"#111827"})]}),
 "Sale banner":()=>({cw:1200,ch:630,bg:{type:"grad",c1:"#ef4444",c2:"#f97316",ang:20},layers:[
  mkShapeL("circle",{x:900,y:-120,w:520,h:520,fill:"#ffffff",op:.15}),mkTextL("MEGA SALE",{cx:520,cy:210,size:170,font:"Display",shadow:{on:true,c:"#7f1d1d",b:0,x:8,y:8}}),
  mkTextL("UP TO 50% OFF",{cx:520,cy:370,size:76,bold:false}),mkShapeL("round",{cx:520,cy:500,w:380,h:100,fill:"#ffffff",radius:50}),mkTextL("SHOP NOW",{cx:520,cy:500,size:52,fill:"#ef4444",font:"Display"})]}),
 "Story":()=>({cw:1080,ch:1920,bg:{type:"grad",c1:"#111827",c2:"#db2777",ang:70},layers:[
  mkTextL("✨",{cx:540,cy:520,size:300}),mkTextL("NEW\nPOST",{cx:540,cy:980,size:230,font:"Impact"}),mkShapeL("line",{cx:540,cy:1330,w:500,h:20,fill:"#ffffff"}),mkTextL("Swipe up",{cx:540,cy:1450,size:70,bold:false})]}),
 "Minimal poster":()=>({cw:1080,ch:1350,bg:{type:"solid",c1:"#f5efe6",c2:"#ffffff",ang:0},layers:[
  mkShapeL("circle",{cx:540,cy:520,w:560,h:560,fill:"#1f2937"}),mkShapeL("circle",{cx:640,cy:440,w:200,h:200,fill:"#f59e0b"}),
  mkTextL("Less is more",{cx:540,cy:1010,size:120,font:"Serif",fill:"#1f2937",bold:false,italic:true}),mkTextL("A MINIMAL POSTER",{cx:540,cy:1160,size:40,fill:"#6b7280",sp:10})]})};
const SIZES=[["Square",1080,1080],["Story",1080,1920],["Thumbnail",1280,720],["Banner",1200,630],["Portrait",1080,1350],["A4",1240,1754]];
async function startDesign(spec,state,projId){dprojId=projId||null;
 if(state){DS={cw:state.cw,ch:state.ch,bg:{...state.bg},layers:state.layers.map(cloneL)};DS.bg.img=null;DS.layers.forEach(l=>l.img=undefined);await restoreImages()}
 else if(spec&&spec.build){const t=spec.build();DS={cw:t.cw,ch:t.ch,bg:{c2:"#8b5cf6",ang:45,...t.bg,img:null},layers:t.layers}}
 else DS={cw:spec.w,ch:spec.h,bg:{type:"solid",c1:spec.c||"#0a1170",c2:"#8b5cf6",ang:45,img:null},layers:[]};
 DS.fmt=DS.fmt||"png";cv.width=DS.cw;cv.height=DS.ch;dsel=null;dhist=[];dredo=[];dlast="";curTool.design=null;$("dpanel").hidden=true;dActive=true;
 buildToolbar($("dtoolbar"),DTOOLS,(t,b)=>pickTool("design",t,b));goEdit("design");requestAnimationFrame(()=>{fitCanvas()})}
async function designFromImage(blob){const im=await loadImg(blob),s=Math.min(1,1280/Math.max(im.naturalWidth,im.naturalHeight)),w=Math.round(im.naturalWidth*s),h=Math.round(im.naturalHeight*s);
 await startDesign({w,h,c:"#000000"});addL(baseL({type:"image",img:im,blob,x:0,y:0,w,h,mask:"none",fx:{br:1,co:1,sa:1,bl:0,gray:false,sepia:false}}),false)}
function buildPicker(){const sb=$("dSizes");sb.innerHTML="";SIZES.forEach(([n,w,h])=>{const b=document.createElement("button");b.className="glass-btn";const k=60/Math.max(w,h);
 b.innerHTML=`<span class="shape" style="width:${w*k}px;height:${h*k}px"></span><b>${n}</b><small>${w}×${h}</small>`;b.onclick=()=>startDesign({w,h});sb.appendChild(b)});
 const tb=$("dTpls");tb.innerHTML="";Object.keys(TEMPLATES).forEach(n=>{const b=document.createElement("button");b.className="glass-btn";const t=TEMPLATES[n]();const k=60/Math.max(t.cw,t.ch);
  b.innerHTML=`<span class="shape" style="width:${t.cw*k}px;height:${t.ch*k}px"></span><b>${n}</b><small>${t.cw}×${t.ch}</small>`;b.onclick=()=>startDesign({build:TEMPLATES[n]});tb.appendChild(b)});
 $("dcustom").onclick=()=>{const w=+$("dcw").value,h=+$("dch").value;if(!(w>=100&&h>=100&&w<=4000&&h<=4000))return toast("Use sizes between 100 and 4000 px",true);startDesign({w,h})}}
const DTOOLS=[{id:"text",label:"Text",icon:"text"},{id:"font",label:"Font",icon:"font"},{id:"shape",label:"Shapes",icon:"shape"},{id:"imgadd",label:"Image",icon:"image",action:true},
 {id:"sticker",label:"Stickers",icon:"smile"},{id:"draw",label:"Draw",icon:"pen"},{id:"canvas",label:"Canvas",icon:"resize"},{id:"templ",label:"Templates",icon:"layout"},
 {id:"fill",label:"Color",icon:"palette"},{id:"stroke",label:"Outline",icon:"stroke"},{id:"shadow",label:"Shadow",icon:"shadow"},{id:"opacity",label:"Opacity",icon:"opacity"},{id:"corner",label:"Corners",icon:"corner"},
 {id:"imgfx",label:"Photo FX",icon:"filters"},{id:"arrange",label:"Arrange",icon:"align"},{id:"layers",label:"Layers",icon:"layers"},
 {id:"dup",label:"Duplicate",icon:"copy",action:true},{id:"del",label:"Delete",icon:"trash",action:true},{id:"undo",label:"Undo",icon:"undo",action:true},{id:"redo",label:"Redo",icon:"redo",action:true},
 {id:"grid",label:"Grid",icon:"grid",action:true},{id:"exp",label:"Export",icon:"download"}];
function selChanged(force){if(!$("dpanel").hidden&&curTool.design&&curTool.design!=="draw"&&(force||true))repanel("design");drawAll()}
const dName=l=>l.type==="text"?"“"+String(l.text).split("\n")[0].slice(0,14)+"”":l.type==="shape"?l.shape[0].toUpperCase()+l.shape.slice(1):l.type==="image"?"Image":"Drawing";
const need=(p,ok,msg)=>{if(!ok){hint(p,msg);return false}return true};
function dPanel(id,p){const l=dsel,redraw=()=>drawAll();
 if(id==="text"){mkBtns(p,[["+ Add text",()=>{addText("Your text")}]]);
  if(l&&l.type==="text"){mkArea(p,{get:()=>l.text,ph:"Type here (new line = Enter)",set:v=>{l.text=v||" ";redraw()}});
   mkSlider(p,{label:"Size",min:16,max:600,step:2,def:96,get:()=>Math.round(l.size),set:v=>l.size=v,after:redraw});mkChips(p,["left","center","right"],()=>l.align,n=>{l.align=n;redraw()})}else hint(p,"Select a text layer to edit it.");return}
 if(id==="font"){if(!need(p,l&&l.type==="text","Select a text layer first."))return;mkChips(p,Object.keys(DFONTS),()=>l.font,n=>{l.font=n;redraw()});
  mkChips(p,["Bold","Italic"],()=>"",n=>{if(n==="Bold")l.bold=!l.bold;else l.italic=!l.italic;redraw()});
  mkSlider(p,{label:"Letter spacing",min:-5,max:60,step:1,def:0,get:()=>l.sp,set:v=>l.sp=v,after:redraw});mkSlider(p,{label:"Line height",min:.8,max:2.5,step:.05,def:1.15,get:()=>l.lh,set:v=>l.lh=v,after:redraw});return}
 if(id==="shape"){hint(p,"Tap a shape to add it.");const g=document.createElement("div");g.className="chips wrap";SHAPES.forEach(s=>{const b=document.createElement("button");b.className="chip";b.textContent=s;
   b.onclick=()=>{const sz=Math.round(DS.cw*.35);const o=s==="line"?{w:sz*1.4,h:24,fill:"#ffffff"}:s==="round"?{w:sz,h:sz*.7,radius:Math.round(sz*.14),fill:"#22d3ee"}:{w:sz,h:sz,fill:"#22d3ee"};addL(baseL({shape:s,...o}))};g.appendChild(b)});p.appendChild(g);
  if(l&&l.type==="shape")mkChips(p,SHAPES,()=>l.shape,n=>{dpush();l.shape=n;redraw()});return}
 if(id==="sticker"){const g=document.createElement("div");g.className="emoji";EMOJI.forEach(e=>{const b=document.createElement("button");b.textContent=e;b.onclick=()=>{const t=mkTextL(e,{size:Math.round(DS.cw/4.5),bold:false});t.x=(DS.cw-t.w)/2;t.y=(DS.ch-t.h)/2;addL(t,false)};g.appendChild(b)});p.appendChild(g);return}
 if(id==="draw"){hint(p,"Drag on the canvas to draw. Close this tool to move things again.");mkChips(p,["Brush","Marker"],()=>dbrush.mode,n=>dbrush.mode=n);
  mkColor(p,"Colour",()=>dbrush.c,v=>dbrush.c=v);mkSlider(p,{label:"Thickness",min:2,max:80,step:1,def:14,get:()=>dbrush.w,set:v=>dbrush.w=v});return}
 if(id==="canvas"){mkChips(p,SIZES.map(s=>s[0]),()=>"",n=>{const s=SIZES.find(x=>x[0]===n);dpush();DS.cw=s[1];DS.ch=s[2];cv.width=DS.cw;cv.height=DS.ch;fitCanvas();repanel("design")});
  const r=document.createElement("div");r.className="row";p.appendChild(r);const wI=mkField(r,{type:"number",ph:"W",mode:"numeric",get:()=>DS.cw,set:()=>{}}),hI=mkField(r,{type:"number",ph:"H",mode:"numeric",get:()=>DS.ch,set:()=>{}});
  mkBtns(p,[["Apply size",()=>{const w=+wI.value,h=+hI.value;if(!(w>=100&&h>=100&&w<=4000&&h<=4000))return toast("Use 100–4000 px",true);dpush();DS.cw=w;DS.ch=h;cv.width=w;cv.height=h;fitCanvas()}]]);
  hint(p,"Background");mkChips(p,["Colour","Gradient","Picture","Transparent"],()=>({solid:"Colour",grad:"Gradient",img:"Picture",none:"Transparent"})[DS.bg.type],n=>{dpush();
   if(n==="Picture"){$("dbgIn").click();return}DS.bg.type=({Colour:"solid",Gradient:"grad",Transparent:"none"})[n];drawAll();repanel("design")});
  if(DS.bg.type==="solid"||DS.bg.type==="grad")mkColor(p,"Colour 1",()=>DS.bg.c1,v=>{DS.bg.c1=v;redraw()});
  if(DS.bg.type==="grad"){mkColor(p,"Colour 2",()=>DS.bg.c2,v=>{DS.bg.c2=v;redraw()});mkSlider(p,{label:"Angle",min:0,max:360,step:5,get:()=>DS.bg.ang,set:v=>DS.bg.ang=v,after:redraw})}return}
 if(id==="templ"){hint(p,"Replaces the current design. You can Undo.");mkChips(p,Object.keys(TEMPLATES),()=>"",n=>{dpush();const t=TEMPLATES[n]();DS.cw=t.cw;DS.ch=t.ch;DS.bg={c2:"#8b5cf6",ang:45,...t.bg,img:null};DS.layers=t.layers;dsel=null;cv.width=DS.cw;cv.height=DS.ch;fitCanvas();drawAll()});return}
 if(id==="fill"){if(!need(p,l&&l.type!=="image","Select a text, shape or drawing layer."))return;
  if(l.type==="draw"){mkColor(p,"Colour",()=>l.strokes[0].c,v=>{l.strokes.forEach(s=>s.c=v);redraw()});return}
  mkColor(p,l.grad.on?"Colour 1":"Colour",()=>l.fill,v=>{l.fill=v;redraw()});mkChips(p,["Solid","Gradient"],()=>l.grad.on?"Gradient":"Solid",n=>{l.grad.on=n==="Gradient";redraw();repanel("design")});
  if(l.grad.on){mkColor(p,"Colour 2",()=>l.grad.c2,v=>{l.grad.c2=v;redraw()});mkSlider(p,{label:"Angle",min:0,max:360,step:5,get:()=>l.grad.ang,set:v=>l.grad.ang=v,after:redraw})}return}
 if(id==="stroke"){if(!need(p,l&&l.type!=="draw","Select a layer first."))return;mkColor(p,"Outline colour",()=>l.stroke.c,v=>{l.stroke.c=v;redraw()});mkSlider(p,{label:"Width",min:0,max:60,step:1,def:0,get:()=>l.stroke.w,set:v=>l.stroke.w=v,after:redraw});return}
 if(id==="shadow"){if(!need(p,!!l,"Select a layer first."))return;mkChips(p,["Off","On"],()=>l.shadow.on?"On":"Off",n=>{l.shadow.on=n==="On";redraw()});mkColor(p,"Shadow colour",()=>l.shadow.c,v=>{l.shadow.c=v;redraw()});
  mkSlider(p,{label:"Blur",min:0,max:100,step:1,def:20,get:()=>l.shadow.b,set:v=>l.shadow.b=v,after:redraw});mkSlider(p,{label:"Offset X",min:-80,max:80,step:1,def:0,get:()=>l.shadow.x,set:v=>l.shadow.x=v,after:redraw});mkSlider(p,{label:"Offset Y",min:-80,max:80,step:1,def:10,get:()=>l.shadow.y,set:v=>l.shadow.y=v,after:redraw});return}
 if(id==="opacity"){if(!need(p,!!l,"Select a layer first."))return;mkSlider(p,{label:"Opacity",min:.05,max:1,step:.05,def:1,fmt:pct,get:()=>l.op,set:v=>l.op=v,after:redraw});return}
 if(id==="corner"){if(!need(p,l&&(l.type==="image"||(l.type==="shape"&&(l.shape==="rect"||l.shape==="round"))),"Select a rectangle, rounded shape or image."))return;
  if(l.type==="image")mkChips(p,["none","round","circle"],()=>l.mask,n=>{l.mask=n;redraw()});
  mkSlider(p,{label:"Corner radius",min:0,max:Math.round(Math.min(l.w,l.h)/2),step:1,def:0,get:()=>Math.round(l.radius),set:v=>l.radius=v,after:redraw});return}
 if(id==="imgfx"){if(!need(p,l&&l.type==="image","Select an image layer first."))return;const f=l.fx;
  mkSlider(p,{label:"Brightness",min:.2,max:2,step:.05,def:1,get:()=>f.br,set:v=>f.br=v,after:redraw});mkSlider(p,{label:"Contrast",min:.2,max:2,step:.05,def:1,get:()=>f.co,set:v=>f.co=v,after:redraw});
  mkSlider(p,{label:"Saturation",min:0,max:2,step:.05,def:1,get:()=>f.sa,set:v=>f.sa=v,after:redraw});mkSlider(p,{label:"Blur",min:0,max:20,step:1,def:0,get:()=>f.bl,set:v=>f.bl=v,after:redraw});
  mkChips(p,["Normal","Grayscale","Sepia"],()=>f.gray?"Grayscale":f.sepia?"Sepia":"Normal",n=>{f.gray=n==="Grayscale";f.sepia=n==="Sepia";redraw()});return}
 if(id==="arrange"){if(!need(p,!!l,"Select a layer first."))return;const al=(fn)=>()=>{dpush();fn();redraw()};
  mkBtns(p,[["⇤ Left",al(()=>l.x=0)],["↔ Centre",al(()=>l.x=(DS.cw-l.w)/2)],["⇥ Right",al(()=>l.x=DS.cw-l.w)]]);
  mkBtns(p,[["⤒ Top",al(()=>l.y=0)],["↕ Middle",al(()=>l.y=(DS.ch-l.h)/2)],["⤓ Bottom",al(()=>l.y=DS.ch-l.h)]]);
  const mv=(d)=>al(()=>{const a=DS.layers,i=a.indexOf(l);a.splice(i,1);const n=d==="front"?a.length:d==="back"?0:Math.max(0,Math.min(a.length,i+d));a.splice(n,0,l)});
  mkBtns(p,[["To front",mv("front")],["Forward",mv(1)],["Backward",mv(-1)],["To back",mv("back")]]);
  mkBtns(p,[["⟲ −90°",al(()=>l.rot=(l.rot+270)%360)],["⟳ +90°",al(()=>l.rot=(l.rot+90)%360)],["↔ Flip",al(()=>l.flipH=!l.flipH)],["↕ Flip",al(()=>l.flipV=!l.flipV)]]);
  if(l.type==="image")mkBtns(p,[["Fill canvas",al(()=>{const s=Math.max(DS.cw/l.img.naturalWidth,DS.ch/l.img.naturalHeight);l.w=l.img.naturalWidth*s;l.h=l.img.naturalHeight*s;l.x=(DS.cw-l.w)/2;l.y=(DS.ch-l.h)/2;l.rot=0})]]);return}
 if(id==="layers"){const box=document.createElement("div");box.style.cssText="display:flex;flex-direction:column;gap:6px";p.appendChild(box);
  const draw=()=>{box.innerHTML="";if(!DS.layers.length)hint(box,"No layers yet. Add text, shapes or images.");
   [...DS.layers].reverse().forEach(L=>{const r=document.createElement("div");r.className="lrow"+(L===dsel?" on":"");const t=document.createElement("b");t.textContent=dName(L);t.onclick=()=>{dsel=L;drawAll();draw()};r.appendChild(t);
    const bt=(txt,fn)=>{const b=document.createElement("button");b.textContent=txt;b.onclick=e=>{e.stopPropagation();dpush();fn();drawAll();draw()};r.appendChild(b)};
    bt(L.hide?"🚫":"👁",()=>L.hide=!L.hide);bt("▲",()=>{const a=DS.layers,i=a.indexOf(L);if(i<a.length-1){a.splice(i,1);a.splice(i+1,0,L)}});bt("▼",()=>{const a=DS.layers,i=a.indexOf(L);if(i>0){a.splice(i,1);a.splice(i-1,0,L)}});bt("✕",()=>{DS.layers=DS.layers.filter(x=>x!==L);if(dsel===L)dsel=null});box.appendChild(r)})};draw();return}
 if(id==="exp"){mkChips(p,["png","jpg","webp"],()=>DS.fmt,n=>DS.fmt=n);hint(p,`Size ${DS.cw}×${DS.ch}px. Press Done (top right) to export. PNG keeps transparency.`)}}
function dAction(t,btn){const l=dsel;
 if(t.id==="imgadd")return $("dimgIn").click();
 if(t.id==="undo")return dundo();if(t.id==="redo")return dredoFn();
 if(t.id==="grid"){dgrid=!dgrid;btn.classList.toggle("on",dgrid);return drawAll()}
 if(!l)return toast("Select a layer first",true);
 if(t.id==="dup"){dpush();const c=cloneL(l);c.id=dnid++;c.x+=40;c.y+=40;DS.layers.push(c);dsel=c;selChanged()}
 if(t.id==="del"){dpush();DS.layers=DS.layers.filter(x=>x!==l);dsel=null;selChanged()}}
$("dimgIn").onchange=async e=>{const f=e.target.files[0];e.target.value="";if(f)try{await addImageBlob(f)}catch(err){toast(err.message,true)}};
$("dbgIn").onchange=async e=>{const f=e.target.files[0];e.target.value="";if(!f)return;try{const im=await loadImg(f);dpush();DS.bg.type="img";DS.bg.img=im;DS.bg.blob=f;drawAll();repanel("design")}catch(err){toast(err.message,true)}};
$("dpanel").addEventListener("pointerdown",()=>dpush(),true);
/* canvas interaction */
const cpt=e=>{const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)*cv.width/r.width,y:(e.clientY-r.top)*cv.height/r.height}};
function hitLayer(l,p){if(l.hide)return false;const a=-l.rot*Math.PI/180,[x,y]=rot2(p.x-(l.x+l.w/2),p.y-(l.y+l.h/2),a),pad=l.type==="draw"||l.shape==="line"?20*pxs():0;return Math.abs(x)<=l.w/2+pad&&Math.abs(y)<=l.h/2+pad}
cv.addEventListener("pointerdown",e=>{if(!DS)return;cv.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,e);const p=cpt(e);
 if(ptrs.size===2&&dsel){const[a,b]=[...ptrs.values()];dpush();dm={mode:"pinch",d0:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY),a0:Math.atan2(b.clientY-a.clientY,b.clientX-a.clientX),w:dsel.w,h:dsel.h,s:dsel.size,r:dsel.rot,cx:dsel.x+dsel.w/2,cy:dsel.y+dsel.h/2};return}
 if(curTool.design==="draw"){dm={mode:"draw",pts:[[p.x,p.y]]};return}
 dpush();
 if(dsel&&!dsel.hide){const H=handles(dsel),r=22*H.px;
  if(Math.hypot(p.x-H.rot.x,p.y-H.rot.y)<r){dm={mode:"rotate"};return}
  const i=H.hs.findIndex(h=>Math.hypot(p.x-h.x,p.y-h.y)<r);
  if(i>=0){const[sx,sy]=SG[i],a=dsel.rot*Math.PI/180,[ax,ay]=rot2(-sx*dsel.w/2,-sy*dsel.h/2,a);dm={mode:"resize",sx,sy,A:{x:H.cx+ax,y:H.cy+ay},w0:dsel.w,h0:dsel.h,s0:dsel.size,a};return}}
 const hit=[...DS.layers].reverse().find(l=>hitLayer(l,p));
 if(hit!==dsel){dsel=hit||null;selChanged()}
 if(dsel)dm={mode:"move",dx:p.x-dsel.x,dy:p.y-dsel.y};else dm=null;drawAll()});
cv.addEventListener("pointermove",e=>{if(!ptrs.has(e.pointerId))return;ptrs.set(e.pointerId,e);if(!dm)return;const p=cpt(e),l=dsel;
 if(dm.mode==="draw"){dm.pts.push([p.x,p.y]);drawAll();ctx.save();ctx.strokeStyle=dbrush.c;ctx.lineWidth=dbrush.w;ctx.globalAlpha=dbrush.mode==="Marker"?.45:1;ctx.lineCap=ctx.lineJoin="round";ctx.beginPath();dm.pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();ctx.restore();return}
 if(!l)return;
 if(dm.mode==="pinch"&&ptrs.size===2){const[a,b]=[...ptrs.values()],k=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)/dm.d0;
  if(l.type==="text"){l.size=Math.max(8,dm.s*k);measureText(l)}else{l.w=dm.w*k;l.h=dm.h*k}l.x=dm.cx-l.w/2;l.y=dm.cy-l.h/2;l.rot=dm.r+(Math.atan2(b.clientY-a.clientY,b.clientX-a.clientX)-dm.a0)*180/Math.PI;drawAll();return}
 if(dm.mode==="move"){l.x=p.x-dm.dx;l.y=p.y-dm.dy;const th=10*pxs();dguides=null;const cx=l.x+l.w/2,cy=l.y+l.h/2;
  if(Math.abs(cx-DS.cw/2)<th){l.x=DS.cw/2-l.w/2;dguides={...dguides,v:true}}if(Math.abs(cy-DS.ch/2)<th){l.y=DS.ch/2-l.h/2;dguides={...dguides,h:true}}drawAll();return}
 if(dm.mode==="rotate"){const cx=l.x+l.w/2,cy=l.y+l.h/2;let a=Math.atan2(p.y-cy,p.x-cx)*180/Math.PI+90;const s=Math.round(a/15)*15;if(Math.abs(a-s)<4)a=s;l.rot=((a%360)+540)%360-180;drawAll();return}
 if(dm.mode==="resize"){const[lx,ly]=rot2(p.x-dm.A.x,p.y-dm.A.y,-dm.a);let w=Math.max(24,dm.sx*lx),h=Math.max(24,dm.sy*ly);
  if(l.type!=="shape"&&l.type!=="draw"||e.shiftKey){const k=Math.max(w/dm.w0,h/dm.h0);w=dm.w0*k;h=dm.h0*k}
  if(l.type==="text"){l.size=Math.max(8,dm.s0*w/dm.w0);measureText(l);w=l.w;h=l.h}else{l.w=w;l.h=h}
  const[ox,oy]=rot2(dm.sx*w/2,dm.sy*h/2,dm.a);l.x=dm.A.x+ox-w/2;l.y=dm.A.y+oy-h/2;drawAll()}});
const dEnd=e=>{if(dm&&dm.mode==="draw"&&ptrs.size===1&&dm.pts.length){const pts=dm.pts,xs=pts.map(q=>q[0]),ys=pts.map(q=>q[1]),pad=dbrush.w/2+2,x0=Math.min(...xs)-pad,y0=Math.min(...ys)-pad,x1=Math.max(...xs)+pad,y1=Math.max(...ys)+pad,w=x1-x0,h=y1-y0;
  dpush();const l=baseL({type:"draw",x:x0,y:y0,w,h,strokes:[{pts:pts.map(([x,y])=>[(x-x0)/w,(y-y0)/h]),c:dbrush.c,w:dbrush.w,op:dbrush.mode==="Marker"?.45:1}]});DS.layers.push(l);dsel=l}
 ptrs.delete(e.pointerId);if(ptrs.size<2&&dm&&dm.mode==="pinch")dm=null;if(!ptrs.size){dm=null;dguides=null}drawAll()};
cv.addEventListener("pointerup",dEnd);cv.addEventListener("pointercancel",dEnd);
cv.addEventListener("dblclick",()=>{if(dsel&&dsel.type==="text"){const b=$("dtoolbar").querySelector('[data-id=text]');if(curTool.design!=="text")b.click()}});
addEventListener("keydown",e=>{if(editing!=="design")return;if((e.key==="Delete"||e.key==="Backspace")&&dsel&&!/INPUT|TEXTAREA/.test(document.activeElement.tagName)){dAction({id:"del"})}
 if((e.ctrlKey||e.metaKey)&&e.key==="z"){e.preventDefault();dundo()}});
async function renderDesign(btn){await run(btn,"Exporting your design…",async()=>{const keep=dsel;dsel=null;const fmt=DS.fmt||"png",mime=fmt==="jpg"?"image/jpeg":"image/"+fmt;
 const c=document.createElement("canvas");c.width=DS.cw;c.height=DS.ch;const x=c.getContext("2d");if(fmt==="jpg"){x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height)}renderScene(x,c.width,c.height);
 const blob=await new Promise(r=>c.toBlob(r,mime,.95));if(!blob)throw new Error("Export failed (canvas too large?)");dsel=keep;drawAll();bump("edit");
 const st={cw:DS.cw,ch:DS.ch,fmt:DS.fmt,bg:{...DS.bg,img:undefined},layers:DS.layers.map(l=>({...l,img:undefined}))};
 openSheet({type:"image",kind:"design",local:URL.createObjectURL(blob),blob,ext:fmt==="jpg"?"jpg":fmt,state:st,source:null,projId:dprojId})})}
Object.assign(PANELS,{image:iPanel,video:vPanel,design:dPanel});Object.assign(ACTIONS,{image:iAction,video:vAction,design:dAction});
$("doneBtn").onclick=e=>editing==="image"?renderImage(e.currentTarget):editing==="video"?renderVideo(e.currentTarget):renderDesign(e.currentTarget);
buildPicker();

/* ================= SCREEN RECORDER ================= */
const RS={q:"1080p",fps:30,mic:"Off",sys:"On",cd:"3s"};let rec=null,recStream=null,recChunks=[],recT=null,recAcc=0,recT0=0,recState="idle",recCtx=null;
const RQ={"720p":[1280,720,2.5e6],"1080p":[1920,1080,5e6],"1440p":[2560,1440,9e6]};
const mkRow=(id,list,key)=>{const box=$(id);mkChips(box,list,()=>RS[key],n=>RS[key]=n)};
mkRow("recQ",Object.keys(RQ),"q");mkRow("recFps",[24,30,60],"fps");mkRow("recMic",["Off","On"],"mic");mkRow("recSys",["On","Off"],"sys");mkRow("recCd",["Off","3s","5s"],"cd");
const canRec=!!(navigator.mediaDevices&&navigator.mediaDevices.getDisplayMedia&&window.MediaRecorder);
$("recUnsupported").hidden=canRec;
const fmtT=s=>String(Math.floor(s/60)).padStart(2,"0")+":"+String(Math.floor(s%60)).padStart(2,"0");
const recTick=()=>{$("recTime").textContent=fmtT(recAcc+(recState==="rec"?(performance.now()-recT0)/1000:0))};
async function recStart(){if(!canRec)return toast("Screen capture isn't supported in this browser/app",true);
 let disp;try{const q=RQ[RS.q];disp=await navigator.mediaDevices.getDisplayMedia({video:{frameRate:RS.fps,width:{ideal:q[0]},height:{ideal:q[1]}},audio:RS.sys==="On"})}catch(e){return toast("Recording was cancelled or blocked",true)}
 let mic=null;if(RS.mic==="On"){try{mic=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}})}catch{toast("Microphone unavailable. Recording without it.",true)}}
 const stream=new MediaStream(disp.getVideoTracks()),au=[...disp.getAudioTracks(),...(mic?mic.getAudioTracks():[])];
 if(au.length>1){recCtx=new AudioContext();const dest=recCtx.createMediaStreamDestination();au.forEach(t=>recCtx.createMediaStreamSource(new MediaStream([t])).connect(dest));dest.stream.getAudioTracks().forEach(t=>stream.addTrack(t))}else au.forEach(t=>stream.addTrack(t));
 recState="starting";recStream=stream;const live=$("recLive");live.srcObject=stream;live.play().catch(()=>{});document.querySelector(".rec-view").classList.add("live");
 disp.getVideoTracks()[0].onended=()=>recStop();
 const n=RS.cd==="Off"?0:parseInt(RS.cd);for(let i=n;i>0;i--){$("recCount").hidden=false;$("recCount").textContent=i;await new Promise(r=>setTimeout(r,1000));if(!recStream)return}$("recCount").hidden=true;
 const mime=["video/webm;codecs=vp9,opus","video/webm;codecs=vp8,opus","video/webm","video/mp4"].find(m=>MediaRecorder.isTypeSupported(m));
 recChunks=[];rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:RQ[RS.q][2]});rec.ondataavailable=e=>{if(e.data&&e.data.size)recChunks.push(e.data)};rec.onstop=recDone;rec.start(1000);
 recAcc=0;recT0=performance.now();recState="rec";recT=setInterval(recTick,250);$("recBtn").classList.add("on");$("recTime").classList.add("on");$("recPause").hidden=false;$("recPause").textContent="Pause";$("recHint").textContent="Recording… tap the square to stop."}
function recStop(){if(rec&&rec.state!=="inactive")rec.stop();else cleanupRec()}
function cleanupRec(){clearInterval(recT);if(recStream)recStream.getTracks().forEach(t=>t.stop());recStream=null;if(recCtx){recCtx.close().catch(()=>{});recCtx=null}
 document.querySelector(".rec-view").classList.remove("live");$("recLive").srcObject=null;recState="idle";$("recBtn").classList.remove("on");$("recTime").classList.remove("on");$("recPause").hidden=true;$("recCount").hidden=true;$("recHint").textContent="Tap the red button, then choose a screen, window or tab to record."}
function recDone(){const type=(rec&&rec.mimeType)||"video/webm",ext=type.includes("mp4")?"mp4":"webm",blob=new Blob(recChunks,{type}),dur=recAcc+(performance.now()-recT0)/1000;cleanupRec();
 const f=new File([blob],"recording."+ext,{type});const u=URL.createObjectURL(blob);const d=document.createElement("div");d.className="res glass";d.innerHTML=`<video src="${u}" controls playsinline></video><small class="muted">Recorded ${fmtT(dur)} · ${(blob.size/1048576).toFixed(1)} MB · ${ext.toUpperCase()}</small>`;
 const row=document.createElement("div");row.className="row";const add=(t,fn,cls="glass-btn")=>{const b=document.createElement("button");b.className=cls;b.textContent=t;b.onclick=()=>run(b,t+"…",()=>fn(b));row.appendChild(b)};
 add("Save",async()=>saveBlob(f,"screen-recording-"+Date.now()+"."+ext));
 add("Edit",async()=>{const r=await post("/api/video/edit",F({file:f}));const b=await getBlob(r.file);b.name="recording.mp4";startVideo(b)});
 add("To MP4",async()=>{const r=await post("/api/video/edit",F({file:f}));saveBlob(await getBlob(r.file),"screen-recording-"+Date.now()+".mp4")});
 const del=document.createElement("button");del.className="glass-btn";del.textContent="Delete";del.onclick=()=>d.remove();row.appendChild(del);d.appendChild(row);$("recResult").prepend(d);toast("Recording saved below ✓")}
$("recBtn").onclick=()=>recState==="idle"?recStart():recStop();
$("recPause").onclick=()=>{if(!rec)return;if(rec.state==="recording"){rec.pause();recAcc+=(performance.now()-recT0)/1000;recState="paused";$("recPause").textContent="Resume"}else if(rec.state==="paused"){rec.resume();recT0=performance.now();recState="rec";$("recPause").textContent="Pause"}recTick()};

/* ================= ACCOUNT + CLOUD (Supabase) ================= */
let sb=null,user=null,authMode="in";
const SBU=CFG.SUPABASE_URL,SBK=CFG.SUPABASE_KEY;
const amsg=(t,bad)=>{$("amsg").innerHTML=t?`<span class="pill ${bad?"bad":"ok"}">${t}</span>`:""};
const loadScript=src=>new Promise((res,rej)=>{const s=document.createElement("script");s.src=src;s.onload=res;s.onerror=()=>rej(new Error("load failed"));document.head.appendChild(s)});
function friendly(e){const m=(e&&e.message)||String(e);if(/Invalid login/i.test(m))return"Wrong email or password.";if(/Email not confirmed/i.test(m))return"Please confirm your email first (check your inbox).";
 if(/rate limit/i.test(m))return"Too many emails sent. Please wait a bit and try again.";if(/already registered/i.test(m))return"That email already has an account. Try signing in.";if(/Password should/i.test(m))return"Password must be at least 6 characters.";return m}
function renderAccount(){const on=!!user;try{renderProfileHead()}catch{}if(on&&TOK.uid!==user.id){TOK.uid=user.id;loadTokens()}if(!on){TOK.uid="";TOK.bal=null}try{paintTokens()}catch{}$("acctOpen").hidden=on;$("asignout").hidden=!on;
 const rec=authMode==="recover",up=authMode==="up";$("asignin").querySelector(".t").textContent=rec?"Save new password":up?"Create account":"Sign in";$("asignup").hidden=rec;$("asignup").querySelector(".t").textContent=up?"I already have an account":"Create account";$("afname").hidden=!up;$("agoogle").hidden=rec;$("aforgot").hidden=rec||up;$("aemail").hidden=rec;document.querySelector(".or").hidden=rec;
 $("apass").placeholder=rec?"New password (6+ characters)":"Password (6+ characters)";$("gateTitle").textContent=rec?"Choose a new password":up?"Create your account":"Welcome to Visuality Lab";
 $("gateSub").textContent=rec?"Type a new password for your account.":up?"Tell us your name and pick a password. It takes a few seconds.":"Sign in to save your projects to your account and open them on any device.";
 $("pplan").textContent=on?(user.email||"Signed in"):"Visuality Lab · Free plan"}
function openGate(){$("gate").hidden=false;paintIcons();renderAccount()}
function closeGate(dismissed){$("gate").hidden=true;if(authMode==="up")authMode="in";if(dismissed)sessionStorage.setItem("vl_gate_off","1")}
$("gateX").onclick=()=>closeGate(true);$("gateSkip").onclick=()=>closeGate(true);$("acctOpen").onclick=openGate;
async function initSupabase(){if(!SBU||!SBK){amsg("Accounts are not configured",true);return}
 try{try{await loadScript("vendor/supabase.js")}catch{await loadScript("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js")}
  sb=window.supabase.createClient(SBU,SBK,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
  const{data}=await sb.auth.getSession();user=data.session?data.session.user:null;window.__vl_at=data.session?data.session.access_token:"";
  sb.auth.onAuthStateChange((ev,s)=>{user=s?s.user:null;window.__vl_at=s?s.access_token:"";renderAccount();
   if(ev==="PASSWORD_RECOVERY"){authMode="recover";openGate();amsg("Type a new password below")}
   if(ev==="SIGNED_IN"&&authMode!=="recover"){amsg("");closeGate(true);toast("Signed in ✓");if(OAUTH_RETURN&&!window.__oauthDone){window.__oauthDone=1;go("profile")}setTimeout(()=>syncDown(true),50)}});
 }catch(e){amsg(SRV_MSG,true)}
 renderAccount();if(user)syncDown(true)}
const creds=()=>({email:$("aemail").value.trim(),password:$("apass").value});
$("asignin").onclick=e=>run(e.currentTarget,"Signing in…",async()=>{if(!sb)throw new Error(SRV_MSG);
 if(authMode==="recover"){const{password}=creds();if(password.length<6)throw new Error("Password must be at least 6 characters.");const{error}=await sb.auth.updateUser({password});if(error)throw error;authMode="in";$("apass").value="";renderAccount();closeGate(true);toast("Password updated ✓");return}
 if(authMode==="up"){const name=$("afname").value.trim().replace(/\s+/g," "),{email,password}=creds();if(name.length<2||!/\S+\s+\S+/.test(name)&&name.length<3)throw new Error("Enter your full name.");if(!email||password.length<6)throw new Error("Enter an email and a password of 6+ characters.");
  const{data,error}=await sb.auth.signUp({email,password,options:{data:{full_name:name},emailRedirectTo:location.origin+location.pathname}});if(error)throw new Error(friendly(error));LS.set("name",name);
  if(data.session){amsg("Account created ✓");$("apass").value=""}else amsg("Account created. Check your email to confirm it, then sign in.");return}
 const{email,password}=creds();if(!email||!password)throw new Error("Enter your email and password.");const{error}=await sb.auth.signInWithPassword({email,password});if(error)throw new Error(friendly(error));$("apass").value="";amsg("")}).catch(()=>{});
$("asignup").onclick=()=>{authMode=authMode==="up"?"in":"up";amsg("");renderAccount()};
$("aforgot").onclick=e=>run(e.currentTarget,"Sending reset email…",async()=>{const{email}=creds();if(!email)throw new Error("Type your email above first.");
 const{error}=await sb.auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname});if(error)throw new Error(friendly(error));amsg("Reset link sent. Check your email.")});
async function authSettings(){try{const r=await fetch(SBU+"/auth/v1/settings",{headers:{apikey:SBK}});return r.ok?await r.json():null}catch{return null}}
const PNAME={google:"Google"};
const oauth=(provider)=>e=>run(e.currentTarget,"Opening "+PNAME[provider]+"…",async()=>{if(!sb)throw new Error(SRV_MSG);
 if(window.__TAURI__||window.__TAURI_INTERNALS__||!/^https?:$/.test(location.protocol)||location.hostname.endsWith("tauri.localhost"))throw new Error(PNAME[provider]+" sign-in works in the web version. The Android app needs extra deep-link setup.");
 const s=await authSettings();if(s&&s.external&&s.external[provider]===false){console.warn(PNAME[provider]+" provider is switched off in Supabase");throw new Error(PNAME[provider]+" sign-in isn't available right now. Please use email instead.")};
 const opts={redirectTo:location.origin+location.pathname};if(provider==="google")opts.queryParams={prompt:"select_account"};
 const{error}=await sb.auth.signInWithOAuth({provider,options:opts});if(error)throw new Error(friendly(error))});
$("agoogle").onclick=oauth("google");
const closeCfm=()=>{$("cfm").hidden=true;$("asignout").classList.remove("hot")};
$("asignout").onclick=()=>{$("asignout").classList.add("hot");$("cfm").hidden=false};
$("cfmNo").onclick=closeCfm;$("cfm").onclick=e=>{if(e.target.id==="cfm")closeCfm()};
$("cfmYes").onclick=async()=>{closeCfm();if(sb)await sb.auth.signOut();user=null;window.__vl_at="";renderAccount();toast("Signed out. Projects stay on this device.")};
$("async").onclick=e=>run(e.currentTarget,"Syncing…",()=>syncDown(false,true));
/* cloud storage helpers */
const bkt=()=>sb.storage.from("projects");
async function upBlob(path,blob){const{error}=await bkt().upload(path,blob,{upsert:true,contentType:blob.type||undefined});if(error)throw error}
async function dl(path){const{data,error}=await bkt().download(path);if(error)throw error;return data}
const extFromBlob=b=>((b.type||"").split("/")[1]||"bin").split(";")[0].replace("jpeg","jpg").replace("x-matroska","mkv");
const FULL=()=>Object.assign(new Error("Visuality Lab storage full"),{full:true});
const isFullErr=e=>!!(e&&(e.full||/row-level security|exceeded|quota|payload too large/i.test((e.message||"")+(e.error||""))));
async function reserveSpace(rec){let n=(rec.result&&rec.result.size)||0;if(rec.source&&rec.type!=="design"&&rec.source.size<=45*1048576)n+=rec.source.size;
 if(rec.type==="design"&&rec.state){for(const l of rec.state.layers||[])if(l.blob)n+=l.blob.size;if(rec.state.bg&&rec.state.bg.blob)n+=rec.state.bg.blob.size}
 const{data,error}=await sb.rpc("reserve_space",{bytes:n,pid:rec.id});if(error){console.warn("reserve_space:",error);return}if(data===false)throw FULL()}
async function cloudSave(rec){if(!sb||!user)return;await reserveSpace(rec);const base=`${user.id}/${rec.id}`,rep=(k,v)=>v instanceof Blob?undefined:v;
 const st=JSON.parse(JSON.stringify(rec.state||{},rep));
 if(rec.type==="design"&&rec.state){for(let i=0;i<(rec.state.layers||[]).length;i++){const l=rec.state.layers[i];if(l.blob){const pth=`${base}/layer-${l.id}`;await upBlob(pth,l.blob);st.layers[i].blobPath=pth}}
  if(rec.state.bg&&rec.state.bg.blob){const pth=`${base}/bg`;await upBlob(pth,rec.state.bg.blob);st.bg.blobPath=pth}}
 const result_path=`${base}/result.${extFromBlob(rec.result)}`;await upBlob(result_path,rec.result);
 let source_path=null;if(rec.source&&rec.type!=="design"){if(rec.source.size<=45*1048576){source_path=`${base}/source.${extFromBlob(rec.source)}`;await upBlob(source_path,rec.source)}else toast("Source is over 45 MB, so only the finished file is saved to the cloud.",true,6000)}
 const now=new Date().toISOString();const{error}=await sb.from("projects").upsert({id:rec.id,type:rec.type,name:rec.name,state:st,source_path,result_path,updated_at:now});if(error)throw error;
 await DB.put({...rec,synced:Date.parse(now)})}
async function cloudDelete(id){if(!sb||!user)return;const dir=`${user.id}/${id}`;const{data}=await bkt().list(dir);if(data&&data.length)await bkt().remove(data.map(f=>`${dir}/${f.name}`));await sb.from("projects").delete().eq("id",id)}
let syncing=false;
async function syncDown(silent,throwErr){if(!sb||!user||syncing)return;syncing=true;const t=$("async_t");t.textContent="Syncing…";
 try{const{data,error}=await sb.from("projects").select("*").order("updated_at",{ascending:false});if(error)throw error;
  const local=new Map((await DB.all()).map(p=>[p.id,p])),cloud=new Set();let down=0,up=0;
  for(const r of data){cloud.add(r.id);const L=local.get(r.id),t0=Date.parse(r.updated_at);if(L&&(L.synced||0)>=t0)continue;
   const result=await dl(r.result_path),source=r.source_path?await dl(r.source_path):null,state=r.state||{};
   if(r.type==="design"){for(const l of state.layers||[])if(l.blobPath)l.blob=await dl(l.blobPath);if(state.bg&&state.bg.blobPath)state.bg.blob=await dl(state.bg.blobPath)}
   await DB.put({id:r.id,type:r.type,rtype:r.type==="video"?"video":"image",name:r.name,created:Date.parse(r.created_at),source,state,result,synced:t0});down++}
  for(const p of local.values()){if(isUuid(p.id)&&!cloud.has(p.id)){try{await cloudSave(p);up++}catch(e){if(!isFullErr(e))throw e}}}
  t.textContent=`Cloud sync is on · ${data.length+up} project${data.length+up===1?"":"s"}`;renderProjects();if(!silent)toast(`Synced ✓ (${down} downloaded, ${up} uploaded)`)}
 catch(e){t.textContent="Sync paused";syncing=false;console.warn("Cloud sync:",e);if(throwErr)throw e}finally{syncing=false}}

const avKey=()=>"av_"+(user?user.id:"guest");
const metaName=()=>user&&user.user_metadata&&(user.user_metadata.full_name||user.user_metadata.name)||"";
const metaPic=()=>user&&user.user_metadata&&(user.user_metadata.avatar_url||user.user_metadata.picture)||"";
let avTried="";
function renderProfileHead(){const own=LS.get(avKey()),pic=own||metaPic();
 $("pname").textContent=user?(metaName()||LS.get("name")||(user.email||"").split("@")[0]||"Anonymous"):"Anonymous";
 $("avimg").hidden=!pic;$("avico").hidden=!!pic;if(pic&&$("avimg").getAttribute("src")!==pic)$("avimg").src=pic;$("avrm").hidden=!own;
 if(user&&sb&&!own&&avTried!==user.id){avTried=user.id;dl(user.id+"/_avatar.jpg").then(b=>{const fr=new FileReader();fr.onload=()=>{try{LS.set(avKey(),fr.result)}catch{}renderProfileHead()};fr.readAsDataURL(b)}).catch(()=>{})}}
$("avatar").onclick=()=>$("avfile").click();
$("avfile").onchange=async e=>{const f=e.target.files[0];e.target.value="";if(!f)return;
 try{const im=await loadImg(f),s=Math.min(im.naturalWidth,im.naturalHeight),c=document.createElement("canvas");c.width=c.height=256;
  c.getContext("2d").drawImage(im,(im.naturalWidth-s)/2,(im.naturalHeight-s)/2,s,s,0,0,256,256);
  const blob=await new Promise(r=>c.toBlob(r,"image/jpeg",.86));LS.set(avKey(),c.toDataURL("image/jpeg",.86));renderProfileHead();toast("Profile picture updated ✓");
  if(user&&sb)upBlob(user.id+"/_avatar.jpg",blob).catch(()=>{})}catch(err){toast("Could not use that picture",true)}};
$("avrm").onclick=()=>{LS.set(avKey(),"");if(user&&sb)bkt().remove([user.id+"/_avatar.jpg"]).catch(()=>{});renderProfileHead();toast("Photo removed")};
renderProfileHead();
$("api").value=LS.get("api");$("api").onchange=e=>LS.set("api",e.target.value.trim());
$("tok").value=LS.get("tok");$("tok").onchange=e=>LS.set("tok",e.target.value.trim());
$("tokEye").onclick=e=>{const p=$("tok").type==="password";$("tok").type=p?"text":"password";e.target.textContent=p?"Hide":"Show"};
$("pdAspect").value=LS.get("d_aspect","1:1");$("pdAspect").onchange=e=>{LS.set("d_aspect",e.target.value);if(gmode==="image")$("ga").value=e.target.value};
$("pdFmt").value=LS.get("d_fmt","png");$("pdFmt").onchange=e=>LS.set("d_fmt",e.target.value);
const pill=(t,ok)=>`<span class="pill ${ok?"ok":"bad"}">${ok?"✓":"✕"} ${t}</span>`;
async function testConn(btn){await run(btn,"Testing connection…",async()=>{const s=$("status");s.innerHTML="";
 let h;try{const r=await fetch(base()+"/api/health");h=await r.json()}catch{s.innerHTML=pill("Server unreachable",false);throw new Error("Cannot reach server")}
 let tokOk=true;if(h.auth){const r=await fetch(base()+"/api/image/remove-bg-simple",{method:"POST",body:new FormData(),headers:hdr()});tokOk=r.status!==401}
 s.innerHTML=pill("Server online",true)+pill("FFmpeg",h.ffmpeg)+pill("Gemini key",h.key)+pill("Disk "+(h.free_mb??"?")+" MB free",(h.free_mb??9999)>800)+(h.auth?pill("App token",tokOk):pill("No token required",true));
 const as=await authSettings();if(as){s.innerHTML+=pill("Supabase",true)+pill("Google sign-in",!!(as.external&&as.external.google))+pill("No email confirmation",!!as.mailer_autoconfirm)}else s.innerHTML+=pill("Supabase unreachable",false);
 if(!h.key)throw new Error("Server has no GEMINI_API_KEY in .env");if(!tokOk)throw new Error("App token is wrong");if(!h.ffmpeg)throw new Error("FFmpeg not found on server")})}
$("ptest").onclick=e=>testConn(e.currentTarget);
$("pclear").onclick=()=>{if(confirm("Reset all settings and counters?")){Object.keys(localStorage).filter(k=>k.startsWith("vl_")).forEach(k=>localStorage.removeItem(k));location.reload()}};

paintIcons();applyTheme();setMode("image");stats();
show(location.hash.slice(1)||"create");window.__initP=initSupabase();
hideSplash();

function hideSplash(){const sp=$("splash");if(!sp)return;const msgs=["Warming up your studio…","Loading tools…","Almost ready…"];let i=0;const t=setInterval(()=>{i=Math.min(i+1,msgs.length-1);$("spLoad").textContent=msgs[i]},650);
 const sleep=ms=>new Promise(r=>setTimeout(r,ms));
 Promise.race([Promise.all([sleep(2000),Promise.resolve(window.__initP).catch(()=>{}),new Promise(r=>document.readyState==="complete"?r():addEventListener("load",r))]),sleep(5500)]).then(()=>{clearInterval(t);sp.classList.add("out");setTimeout(()=>sp.remove(),700);setTimeout(()=>{if(window.__authErr){openGate();amsg(window.__authErr,true)}else if(!user&&!sessionStorage.getItem("vl_gate_off")&&SBU)openGate()},500)})}

document.querySelectorAll(".acch").forEach(b=>b.onclick=()=>{const it=b.parentElement,open=!it.classList.contains("open");document.querySelectorAll(".accitem").forEach(x=>x.classList.remove("open"));if(open){it.classList.add("open");if(it.querySelector(".projlist"))renderProjects()}});

(function(){let n=0,t;const el=$("verTap");if(LS.get("dev"))$("devItem").hidden=false;
 el.onclick=()=>{n++;clearTimeout(t);t=setTimeout(()=>n=0,2500);if(n>=7){n=0;const on=$("devItem").hidden;$("devItem").hidden=!on;LS.set("dev",on?"1":"");toast(on?"Developer options on":"Developer options off")}else if(n>=4)toast((7-n)+" more taps…",false,900)}})();

window.addEventListener("online",()=>{if(user)syncDown(true)});document.addEventListener("visibilitychange",()=>{if(!document.hidden&&user)syncDown(true)});

/* ================= TOKENS ================= */
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const nativeInvoke=()=>{const T=window.__TAURI__;return(T&&T.core&&T.core.invoke)||(window.__TAURI_INTERNALS__&&window.__TAURI_INTERNALS__.invoke)||null};
let PRICES=null;
function updGen(){const t=$("ggo").querySelector(".t");if(gmode==="image"){t.textContent="Generate image · Free";$("gsecNote").textContent="";return}const s=vidSecs();t.textContent="Generate video · "+vidCost()+" tokens";$("gsecNote").textContent="Videos are 5, 10 or 15 seconds. Yours: "+s+" s = "+vidCost()+" tokens."}
$("gc").onchange=updGen;
function paintTokens(){const v=TOK.bal==null?"–":TOK.bal;$("tokP").textContent=$("tokBig").textContent=v;updGen();paintIcons()}
async function loadTokens(){if(!user)return;let gotBal=false;
 if(sb){try{const{data,error}=await sb.rpc("my_balance");if(error)console.warn("Balance:",error.message||error);else if(typeof data==="number"){TOK.bal=data;gotBal=true}}catch(e){console.warn("Balance:",e)}}
 try{const r=await fetch(base()+"/api/tokens",{headers:hdr()});if(r.ok){const j=await r.json();
  Object.assign(TOK,{img:j.image_cost||0,vps:j.video_per_sec||20,ad:j.ad_reward,price:j.price_per_token||15,dev:!!j.dev_ads,ads:!!j.ads,buy:!!j.buy,packs:(j.packs&&j.packs.length?j.packs:TOK.packs)});if(!gotBal)TOK.bal=j.balance}}catch{}
 paintTokens();if(!$("tokSheet").hidden)renderPacks()}
async function renderPacks(){const box=$("tokPacks"),inv=nativeInvoke();
 if(inv&&TOK.buy&&PRICES===null){try{PRICES=await inv("plugin:visuality|get_products",{ids:TOK.packs.map(p=>p.id)})||{}}catch{PRICES={}}}
 box.innerHTML="";TOK.packs.forEach(p=>{const b=document.createElement("button");b.className="glass-btn";const pr=(PRICES&&PRICES[p.id])||"₦"+(p.tokens*TOK.price).toLocaleString();
  b.innerHTML=`<b>${p.tokens} tokens</b><span>${pr}</span>`;b.onclick=()=>busy(b,()=>buy(p));box.appendChild(b)});
 const canAd=!!inv||TOK.dev;$("tokAd").classList.toggle("soft",!canAd);$("tokAd").querySelector(".t").textContent="Watch an ad · +"+TOK.ad+" tokens";
 $("tokAdNote").textContent=canAd?"":"Reward ads work in the Android app.";$("tokNote").textContent=inv?"":"Buying tokens works in the Android app."}
function openTok(msg){if(!user){openGate();return}$("tokMsg").textContent=msg||(TOK.bal==null?"Couldn't load your balance right now.":`Images are free · Video = ${TOK.vps} tokens per second`);$("tokSheet").hidden=false;paintTokens();renderPacks();loadTokens()}
const closeTok=()=>{$("tokSheet").hidden=true};
const friendlyNative=e=>{const t=(e&&e.message)||String(e);return /plugin|command|not allowed|not found|undefined/i.test(t)?"Not available in this version yet.":t};
async function busy(btn,fn){if(btn.disabled)return;btn.disabled=true;btn.classList.add("busy");try{await fn()}catch(e){const t=friendlyNative(e);if(!/cancel/i.test(t))toast(t,true,6000)}finally{btn.disabled=false;btn.classList.remove("busy")}}
async function watchAd(){const inv=nativeInvoke(),before=TOK.bal;
 if(inv){const r=await inv("plugin:visuality|show_rewarded_ad",{userId:user.id});if(!r||!r.completed)throw new Error("Watch the whole ad to earn tokens.")}
 else if(TOK.dev){await sleep(1500);const r=await fetch(base()+"/api/ads/dev-reward",{method:"POST",headers:hdr()});if(!r.ok){let d="";try{d=(await r.json()).detail}catch{}throw new Error(r.status===429?"Daily ad limit reached. Try again tomorrow.":d||"Ads are not available right now.")}const j=await r.json();TOK.bal=j.balance;paintTokens();toast("+"+TOK.ad+" tokens ✓");return}
 else throw new Error("Reward ads work in the Android app.");
 for(let i=0;i<10;i++){await sleep(2000);await loadTokens();if(TOK.bal>before){toast("+"+(TOK.bal-before)+" tokens ✓");return}}
 throw new Error("No reward added. You may have reached today's ad limit.")}
async function buy(p){const inv=nativeInvoke();if(!inv)throw new Error("Buying tokens works in the Android app.");
 const r=await inv("plugin:visuality|buy_product",{productId:p.id,userId:user.id});if(!r||!r.purchaseToken)throw new Error("Purchase cancelled.");
 const j=await post("/api/tokens/purchase",F({product_id:p.id,purchase_token:r.purchaseToken}));TOK.bal=j.balance;paintTokens();toast("+"+p.tokens+" tokens ✓")}
$("tokAd").onclick=e=>busy(e.currentTarget,watchAd);
$("tokAdd").onclick=()=>openTok("");$("tokX").onclick=closeTok;$("tokSheet").onclick=e=>{if(e.target.id==="tokSheet")closeTok()};
updGen();

/* ================= EXTRA EDITING TOOLS ================= */
let ovFile=null,ovnat={w:0,h:0},ovdur=0,stFile=null,stnat={w:0,h:0};
const vov=$("vov"),ovbox=$("vovbox"),stimg=$("ist"),stbox=$("istbox");
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function dragBox(box,hnd,wrapId,o,ratio,after){let mode=null,sx=0,sy=0,ox=0,oy=0,ow=0;
 const W=()=>$(wrapId).clientWidth||1,H=()=>$(wrapId).clientHeight||1;
 const fit=()=>{o.w=clamp(o.w,.08,1);o.x=clamp(o.x,0,Math.max(0,1-o.w));const hf=o.w*W()*ratio()/H();o.y=clamp(o.y,0,Math.max(0,1-hf))};
 box.addEventListener("pointerdown",e=>{mode=e.target===hnd?"r":"m";sx=e.clientX;sy=e.clientY;ox=o.x;oy=o.y;ow=o.w;box.setPointerCapture(e.pointerId);e.preventDefault();e.stopPropagation()});
 box.addEventListener("pointermove",e=>{if(!mode)return;const dx=(e.clientX-sx)/W(),dy=(e.clientY-sy)/H();
  if(mode==="m"){o.x=ox+dx;o.y=oy+dy}else o.w=ow+dx;fit();after();if(curTool[editing]===(wrapId==="vwrap"?"ovl":"stk"))softPanel()});
 const up=()=>{mode=null};box.addEventListener("pointerup",up);box.addEventListener("pointercancel",up);
 return fit}
function softPanel(){}
function placeBox(o,hf,name){const m=.03;const f={"Top left":[m,m],"Top right":[1-o.w-m,m],"Bottom left":[m,1-hf-m],"Bottom right":[1-o.w-m,1-hf-m],"Center":[(1-o.w)/2,(1-hf)/2]}[name];o.x=Math.max(0,f[0]);o.y=Math.max(0,f[1])}

/* ---- video overlay ---- */
const ovRatio=()=>{const c=VS.ov.crop;return ovnat.w?(ovnat.h*(1-c.t-c.b))/(ovnat.w*(1-c.l-c.r)):.5625};
const ovFit=dragBox(ovbox,$("vovh"),"vwrap",new Proxy({}, {get:(_,k)=>VS.ov[k],set:(_,k,v)=>(VS.ov[k]=v,true)}),ovRatio,()=>liveV());
const ovOn=()=>!!(VS.ov.on&&ovFile&&ovnat.w);
const ovHf=()=>VS.ov.w*$("vwrap").clientWidth*ovRatio()/($("vwrap").clientHeight||1);
function clearOv(){psel={s:0,e:0};pHist=[];ovFile=null;ovnat={w:0,h:0};ovdur=0;try{vov.pause();vov.removeAttribute("src");vov.load()}catch{}if(VS&&VS.ov)VS.ov.on=false;ovbox.hidden=true}
function setOverlay(f){ovFile=f;VS.ov={...OV0(),on:true,mute:VS.ov.mute};vov.src=URL.createObjectURL(f);vov.load();toast("Overlay added. Drag it on the video.")}
vov.onloadedmetadata=()=>{ovnat={w:vov.videoWidth,h:vov.videoHeight};ovdur=vov.duration||0;liveV();if(curTool.video==="ovl")repanel("video")};
function ovLive(){ovbox.hidden=!ovOn();if(!ovOn())return;const o=VS.ov,c=o.crop,cw=1-c.l-c.r,ch=1-c.t-c.b,wr=$("vwrap"),W=wr.clientWidth,H=wr.clientHeight;if(!W||!H)return;
 ovFit();const bw=o.w*W,vw=bw/cw,vh=vw*ovnat.h/ovnat.w;
 ovbox.style.width=bw+"px";ovbox.style.height=vh*ch+"px";ovbox.style.left=o.x*W+"px";ovbox.style.top=o.y*H+"px";
 vov.style.width=vw+"px";vov.style.height=vh+"px";vov.style.left=-c.l*vw+"px";vov.style.top=-c.t*vh+"px";
 ovbox.style.outline=o.border?"4px solid #fff":"2px solid #fff";
 vov.muted=!!o.mute;vov.volume=clamp(o.vol,0,1);vov.playbackRate=VS.speed||1;ovSync()}
function ovSync(force){if(!ovOn())return;const o=VS.ov,d=ovdur||0;let t=(vid.currentTime-VS.start)/(VS.speed||1)-o.start;
 const vis=t>=0&&(o.loop||t<=d);ovbox.style.visibility=vis?"visible":"hidden";if(!vis){vov.pause();return}
 if(o.loop&&d)t=t%d;if(force||Math.abs(vov.currentTime-t)>.35){try{vov.currentTime=Math.min(t,d)}catch{}}
 if(!vid.paused&&vov.paused)vov.play().catch(()=>{vov.muted=true;vov.play().catch(()=>{})});else if(vid.paused&&!vov.paused)vov.pause()}
function ovForm(){if(!ovOn())return{};const o=VS.ov,c=o.crop;return{overlay:ovFile,ov_x:o.x,ov_y:o.y,ov_w:o.w,ov_cl:c.l,ov_ct:c.t,ov_cr:c.r,ov_cb:c.b,ov_vol:o.vol,ov_mute:o.mute,ov_start:o.start,ov_loop:o.loop,ov_border:o.border}}

/* ---- sticker on photo ---- */
const stRatio=()=>stnat.w?stnat.h/stnat.w:1;
const stFit=dragBox(stbox,$("isth"),"iwrap",new Proxy({}, {get:(_,k)=>IS.st[k],set:(_,k,v)=>(IS.st[k]=v,true)}),stRatio,()=>liveI());
stimg.onload=()=>{stnat={w:stimg.naturalWidth,h:stimg.naturalHeight};liveI()};
function setSticker(f){stFile=f;IS.st={...IS.st,on:true};stimg.src=URL.createObjectURL(f)}

/* ---- live previews that wrap the originals ---- */
const liveI0=liveI;liveI=function(){liveI0();
 const wr=$("iwrap"),W=wr.clientWidth,H=wr.clientHeight,v=$("ivig");
 v.hidden=!IS.vig;v.style.background=`radial-gradient(ellipse at center,transparent 40%,rgba(0,0,0,${Math.min(.9,IS.vig*.9)}) 100%)`;
 const m=Math.min(W,H);wr.style.borderRadius=IS.rad/100*m+"px";wr.style.boxShadow=IS.bw?`0 0 0 ${IS.bw/100*m}px ${IS.bcol}`:"";
 const on=IS.st.on&&stFile&&stnat.w;stbox.hidden=!on;
 if(on&&W&&H){stFit();const bw=IS.st.w*W;stbox.style.width=bw+"px";stbox.style.height=bw*stRatio()+"px";stbox.style.left=IS.st.x*W+"px";stbox.style.top=IS.st.y*H+"px";
  stimg.style.width="100%";stimg.style.height="100%";stimg.style.left="0";stimg.style.top="0";stimg.style.opacity=IS.st.op}};

/* ---- new image panels ---- */
function iPanelNew(id,p){
 if(id==="auto"){mkChips(p,["Off","On"],()=>IS.auto?"On":"Off",n=>IS.auto=n==="On");hint(p,"Balances contrast and colour in one tap. You see it when you press Done.");return true}
 if(id==="tone"){mkSlider(p,{label:"Warmth (cool ↔ warm)",min:-1,max:1,step:.05,def:0,get:()=>IS.warm,set:v=>IS.warm=v});
  mkSlider(p,{label:"Tint (green ↔ pink)",min:-1,max:1,step:.05,def:0,get:()=>IS.tint,set:v=>IS.tint=v});
  mkSlider(p,{label:"Hue shift",min:-180,max:180,step:5,def:0,fmt:v=>v+"°",get:()=>IS.hue,set:v=>IS.hue=v,after:liveI});
  hint(p,"Warmth and tint show when you press Done. Hue shows live.");return true}
 if(id==="vig"){mkSlider(p,{label:"Dark edges",min:0,max:1,step:.05,def:0,fmt:pct,get:()=>IS.vig,set:v=>IS.vig=v,after:liveI});return true}
 if(id==="grain"){mkSlider(p,{label:"Film grain",min:0,max:1,step:.05,def:0,fmt:pct,get:()=>IS.grain,set:v=>IS.grain=v});hint(p,"Shows when you press Done.");return true}
 if(id==="pix"){mkSlider(p,{label:"Pixel size",min:0,max:30,step:1,def:0,fmt:v=>v+"%",get:()=>IS.pix,set:v=>IS.pix=v});hint(p,"Turns the whole photo into blocks. Shows when you press Done.");return true}
 if(id==="face"){mkChips(p,["Off","On"],()=>IS.faces?"On":"Off",n=>IS.faces=n==="On");hint(p,"Blurs faces it finds, for privacy. Shows when you press Done.");return true}
 if(id==="bord"){mkSlider(p,{label:"Border width",min:0,max:15,step:.5,def:0,fmt:v=>v+"%",get:()=>IS.bw,set:v=>IS.bw=v,after:liveI});
  mkField(p,{type:"color",get:()=>IS.bcol,set:v=>{IS.bcol=v;liveI()}});
  mkSlider(p,{label:"Round corners",min:0,max:50,step:1,def:0,fmt:v=>v+"%",get:()=>IS.rad,set:v=>IS.rad=v,after:liveI});
  hint(p,"Rounded corners are transparent, so the file is saved as PNG.");return true}
 if(id==="stk"){const f=document.createElement("input");f.type="file";f.accept="image/*";f.onchange=()=>{if(f.files[0]){setSticker(f.files[0]);setTimeout(()=>repanel("image"),200)}};p.appendChild(f);
  hint(p,stFile?"Drag the sticker on the photo. Drag the blue corner to resize.":"Pick a logo or picture to place on top. PNG keeps transparency.");
  if(!stFile)return true;
  mkSlider(p,{label:"Size",min:.05,max:1,step:.01,def:.3,fmt:pct,get:()=>IS.st.w,set:v=>IS.st.w=v,after:liveI});
  mkSlider(p,{label:"Opacity",min:.1,max:1,step:.05,def:1,fmt:pct,get:()=>IS.st.op,set:v=>IS.st.op=v,after:liveI});
  mkChips(p,["Top left","Top right","Bottom left","Bottom right","Center"],()=>"",n=>{placeBox(IS.st,IS.st.w*$("iwrap").clientWidth*stRatio()/($("iwrap").clientHeight||1),n);liveI()});
  mkBtns(p,[["Remove sticker",()=>{stFile=null;IS.st.on=false;liveI();repanel("image")}]]);return true}
 return false}
{const o=PANELS.image;PANELS.image=(id,p)=>iPanelNew(id,p)||o(id,p)}

/* ---- new video panels ---- */
function vPanelNew(id,p){
 if(id==="ovl"){const o=VS.ov;
  const f=document.createElement("input");f.type="file";f.accept="video/*";f.onchange=()=>{if(f.files[0])setOverlay(f.files[0])};p.appendChild(f);
  hint(p,ovFile?"Overlay: "+ovFile.name+". Drag it on the video. Drag the blue corner to resize.":"Pick a second video to drop on top of this one.");
  if(!ovFile)return true;
  mkChips(p,["Small","Medium","Large","Full"],()=>"",n=>{o.w={Small:.25,Medium:.4,Large:.65,Full:1}[n];if(n==="Full"){o.x=0;o.y=0;o.crop={l:0,t:0,r:0,b:0}}liveV();repanel("video")});
  mkSlider(p,{label:"Overlay size",min:.1,max:1,step:.01,def:.4,fmt:pct,get:()=>o.w,set:v=>o.w=v,after:liveV});
  mkChips(p,["Top left","Top right","Bottom left","Bottom right","Center"],()=>"",n=>{placeBox(o,ovHf(),n);liveV()});
  hint(p,"Crop the overlay (make it smaller or bigger than the main video):");
  [["l","Left"],["t","Top"],["r","Right"],["b","Bottom"]].forEach(([k,n])=>mkSlider(p,{label:n,min:0,max:.7,step:.01,def:0,fmt:pct,get:()=>o.crop[k],set:v=>o.crop[k]=v,after:liveV}));
  hint(p,"Sound: both play together when you export. Switch one off to remove it.");
  mkChips(p,["Main sound on","Main sound off"],()=>VS.mute?"Main sound off":"Main sound on",n=>{VS.mute=n.endsWith("off");liveV()});
  mkChips(p,["Overlay sound on","Overlay sound off"],()=>o.mute?"Overlay sound off":"Overlay sound on",n=>{o.mute=n.endsWith("off");liveV()});
  mkSlider(p,{label:"Overlay volume",min:0,max:2,step:.1,def:1,fmt:pct,get:()=>o.vol,set:v=>o.vol=v,after:liveV});
  const len=Math.max(1,((VS.end||vdur)-VS.start)/(VS.speed||1));
  mkSlider(p,{label:"Overlay starts at",min:0,max:+len.toFixed(1),step:.1,def:0,fmt:fmtS,get:()=>Math.min(o.start,len),set:v=>o.start=v,after:()=>ovSync(true)});
  mkChips(p,["Play once","Repeat"],()=>o.loop?"Repeat":"Play once",n=>{o.loop=n==="Repeat";ovSync(true)});
  mkChips(p,["No border","White border"],()=>o.border?"White border":"No border",n=>{o.border=n==="White border";liveV()});
  mkBtns(p,[["Save overlay sound",()=>{const b=$("vtoolbar").querySelector("[data-id=ovl]");run(b,"Extracting audio…",async()=>{const r=await post("/api/video/extract-audio",F({file:ovFile}));openSheet({type:"audio",kind:"video",url:r.file})})}],
   ["Remove overlay",()=>{clearOv();liveV();repanel("video")}]]);return true}
 if(id==="rev"){mkChips(p,["Off","On"],()=>VS.rev?"On":"Off",n=>VS.rev=n==="On");hint(p,"Plays the clip backwards, sound too. Works on up to 60 seconds, so trim first. Applied when you press Done.");return true}
 if(id==="loop"){mkChips(p,["1×","2×","3×","4×","5×"],()=>VS.loop+"×",n=>VS.loop=parseInt(n));hint(p,"Repeats the finished clip. Handy for short loops and GIF-style clips.");return true}
 if(id==="canvas"){mkChips(p,["Original","9:16","1:1","4:5","16:9"],()=>VS.canvas||"Original",n=>{VS.canvas=n==="Original"?"":n;liveV()});hint(p,"Fits your video inside a new shape with a blurred background (Reels, Status, Shorts). The blur appears when you press Done.");return true}
 if(id==="zoom"){mkChips(p,["Off","In","Out"],()=>VS.zoom==="in"?"In":VS.zoom==="out"?"Out":"Off",n=>VS.zoom=n==="Off"?"":n.toLowerCase());hint(p,"Slow push-in or pull-out over the whole clip. Applied when you press Done.");return true}
 if(id==="tone"){mkSlider(p,{label:"Warmth (cool ↔ warm)",min:-1,max:1,step:.05,def:0,get:()=>VS.warm,set:v=>VS.warm=v});mkSlider(p,{label:"Tint (green ↔ pink)",min:-1,max:1,step:.05,def:0,get:()=>VS.tint,set:v=>VS.tint=v});hint(p,"Applied when you press Done.");return true}
 if(id==="det"){mkSlider(p,{label:"Sharpen",min:0,max:3,step:.1,def:0,get:()=>VS.sharp,set:v=>VS.sharp=v});mkSlider(p,{label:"Clean up noise",min:0,max:1,step:.05,def:0,fmt:pct,get:()=>VS.dn,set:v=>VS.dn=v});hint(p,"Applied when you press Done.");return true}
 if(id==="fx"){mkChips(p,["Even loudness off","Even loudness on"],()=>VS.norm?"Even loudness on":"Even loudness off",n=>VS.norm=n.endsWith("on"));
  mkChips(p,["Noise cut off","Noise cut on"],()=>VS.anr?"Noise cut on":"Noise cut off",n=>VS.anr=n.endsWith("on"));
  mkSlider(p,{label:"Bass boost",min:0,max:12,step:1,def:0,fmt:v=>v+" dB",get:()=>VS.bass,set:v=>VS.bass=v});hint(p,"Applied to the main video's sound when you press Done. Fade in/out is in the Fade tool.");return true}
 if(id==="cap"){mkField(p,{ph:"Caption",get:()=>VS.text,set:v=>{VS.text=v;liveV()}});
  mkSlider(p,{label:"Text size",min:3,max:15,step:1,def:7,fmt:v=>v+"%",get:()=>VS.tsize,set:v=>VS.tsize=v,after:liveV});
  mkChips(p,["Top","Middle","Bottom"],()=>VS.tpos[0].toUpperCase()+VS.tpos.slice(1),n=>{VS.tpos=n.toLowerCase();liveV()});
  mkChips(p,["No box","Dark box"],()=>VS.tbox?"Dark box":"No box",n=>{VS.tbox=n==="Dark box";liveV()});
  mkField(p,{type:"color",get:()=>VS.tcol,set:v=>{VS.tcol=v;liveV()}});return true}
 return false}
{const o=PANELS.video;PANELS.video=(id,p)=>vPanelNew(id,p)||o(id,p)}

/* ================= CUT / COPY / CHANGE PARTS ================= */
let psel={s:0,e:0},pHist=[];
const SEGD={speed:1,mute:false,rev:false,filter:"none"};
const pBase=()=>VS.segs&&VS.segs.length?VS.segs:[{a:VS.start,b:VS.end||vdur,...SEGD}];
const pEff=()=>pBase().map(s=>({...s,a:Math.max(s.a,VS.start),b:Math.min(s.b,VS.end||vdur)})).filter(s=>s.b-s.a>.04);
const pRender=()=>VS.segs&&VS.segs.length?JSON.stringify(pEff()):"";
const pSplit=(segs,t)=>{const o=[];segs.forEach(s=>{if(t>s.a+.03&&t<s.b-.03)o.push({...s,b:t},{...s,a:t});else o.push(s)});return o};
function pOp(op,val){const s=psel.s,e=psel.e;if(e-s<.05)return toast("Select a part first: set its start and end",true);
 let segs=pSplit(pSplit(pEff().map(x=>({...x})),s),e);const inside=x=>x.a>=s-.03&&x.b<=e+.03;
 if(!segs.some(inside))return toast("That part is already deleted",true);
 if(op==="delete"){const rest=segs.filter(x=>!inside(x));if(!rest.length)return toast("You can't delete the whole video",true);segs=rest}
 else if(op==="copy"){const i0=segs.findIndex(inside);let i1=i0;while(i1+1<segs.length&&inside(segs[i1+1]))i1++;segs.splice(i1+1,0,...segs.slice(i0,i1+1).map(x=>({...x})));toast("Copy added right after the part")}
 else segs.forEach(x=>{if(inside(x))x[op]=val});
 pHist.push(JSON.stringify(VS.segs||[]));VS.segs=segs;partsDraw();liveV();repanel("video")}
function pUndo(){if(!pHist.length)return toast("Nothing to undo");VS.segs=JSON.parse(pHist.pop());partsDraw();liveV();repanel("video")}
function stepPh(d){vid.pause();vid.currentTime=clamp(vid.currentTime+d,0,vdur);tlUpdate()}
function pPlay(){if(!VS.segs||!VS.segs.length||vid.paused)return;const eff=pEff().sort((a,b)=>a.a-b.a),t=vid.currentTime;if(!eff.length)return;
 const cur=eff.find(s=>t>=s.a-.02&&t<s.b);
 if(!cur){const nx=eff.find(s=>s.a>t);if(nx)vid.currentTime=nx.a;else{vid.pause();vid.currentTime=eff[0].a}return}
 const r=clamp((cur.speed||1)*VS.speed,.25,4);if(vid.playbackRate!==r)vid.playbackRate=r;vid.muted=!!(VS.mute||cur.mute)}
function partsDraw(){const box=$("vgaps");if(!box)return;box.innerHTML="";if(!vdur)return;const pc=t=>t/vdur*100+"%";
 const add=(cls,a,b,txt)=>{const d=document.createElement("div");d.className=cls;d.style.left=pc(a);d.style.width=(b-a)/vdur*100+"%";if(txt)d.textContent=txt;box.appendChild(d)};
 const lo=VS.start,hi=VS.end||vdur;
 if(VS.segs&&VS.segs.length){const eff=pEff().sort((a,b)=>a.a-b.a);let c=lo;eff.forEach(s=>{if(s.a>c+.02)add("tl-gap",c,s.a);c=Math.max(c,s.b)});if(hi>c+.02)add("tl-gap",c,hi);
  const seen={};eff.forEach(s=>{const k=s.a.toFixed(2)+"-"+s.b.toFixed(2);seen[k]=(seen[k]||0)+1});
  const done={};eff.forEach(s=>{const k=s.a.toFixed(2)+"-"+s.b.toFixed(2);if(done[k])return;done[k]=1;
   const tag=[seen[k]>1?"×"+seen[k]:"",s.speed!==1?s.speed+"×":"",s.mute?"🔇":"",s.rev?"⏪":"",s.filter&&s.filter!=="none"?"✦":""].filter(Boolean).join(" ");if(tag)add("tl-tag",s.a,s.b,tag)})}
 if(psel.e-psel.s>.04&&curTool.video==="parts")add("tl-psel",psel.s,psel.e)}
{const t0=tlUpdate;tlUpdate=function(){t0();partsDraw()}}
function vPanelParts(id,p){if(id!=="parts")return false;
 const info=hint(p,"");const upd=()=>{const d=psel.e-psel.s;info.textContent=d>.04?`Selected ${psel.s.toFixed(2)}s to ${psel.e.toFixed(2)}s  ·  ${d.toFixed(2)}s long`:"Nothing selected yet"};upd();
 hint(p,"Tap the filmstrip to move the playhead, then mark where the part starts and ends. The part turns pink.");
 mkBtns(p,[["◀ Frame",()=>stepPh(-1/30)],["Frame ▶",()=>stepPh(1/30)],["◀ 1s",()=>stepPh(-1)],["1s ▶",()=>stepPh(1)]]);
 mkBtns(p,[["Start = now",()=>{psel.s=vid.currentTime;if(psel.e<=psel.s)psel.e=Math.min(vdur,psel.s+1);upd();partsDraw()}],["End = now",()=>{psel.e=vid.currentTime;if(psel.s>=psel.e)psel.s=Math.max(0,psel.e-1);upd();partsDraw()}]]);
 const nd=document.createElement("div");nd.className="nudge";p.appendChild(nd);
 [["Start −0.1",()=>psel.s=Math.max(0,psel.s-.1)],["Start +0.1",()=>psel.s=Math.min(psel.e-.05,psel.s+.1)],["End −0.1",()=>psel.e=Math.max(psel.s+.05,psel.e-.1)],["End +0.1",()=>psel.e=Math.min(vdur,psel.e+.1)]].forEach(([t,fn])=>{const x=document.createElement("button");x.className="glass-btn";x.textContent=t;x.onclick=()=>{fn();upd();partsDraw()};nd.appendChild(x)});
 mkBtns(p,[["Delete part",()=>pOp("delete")],["Copy part",()=>pOp("copy")]]);
 hint(p,"Change only the selected part:");
 mkChips(p,["0.25×","0.5×","1×","2×","4×"],()=>"",n=>pOp("speed",parseFloat(n)));
 mkChips(p,["Sound on","Sound off"],()=>"",n=>pOp("mute",n==="Sound off"));
 mkChips(p,["Forward","Reverse"],()=>"",n=>pOp("rev",n==="Reverse"));
 mkChips(p,["none","grayscale","sepia","vivid","cool","warm","vintage","blur","negate"],()=>"",n=>pOp("filter",n));
 mkBtns(p,[["Undo",pUndo],["Reset parts",()=>{pHist.push(JSON.stringify(VS.segs||[]));VS.segs=[];partsDraw();liveV();repanel("video")}]]);
 hint(p,"Deletes, speed, sound and filters show in this preview. Copies and reversed parts appear in the exported video. Press Done to render.");
 partsDraw();return true}
{const o=PANELS.video;PANELS.video=(id,p)=>vPanelParts(id,p)||o(id,p)}
