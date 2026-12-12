// Instalar, tutorial, tus datos, arranque de la app y cumpleaños
// Se cargan en orden desde index.html y comparten variables globales (scripts clásicos).
// --- Instalar la app: se ofrece al entrar; «Recuérdamelo más tarde» = como mucho una vez al día ---
const IS_STANDALONE=matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
document.getElementById("installCard").hidden=IS_STANDALONE||(()=>{ try{ return JSON.parse(localStorage.getItem("mood-install")||"{}").done; }catch(e){ return false; } })();
async function maybeAskInstall(force){
  if(IS_STANDALONE) return;
  let st={}; try{ st=JSON.parse(localStorage.getItem("mood-install")||"{}"); }catch(e){}
  if(!force&&(st.done||st.snooze===iso(today)||(PROFILE&&PROFILE.install_no))) return;
  const ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
  // en Android/Chrome el navegador tarda un poco en ofrecer la instalación directa: se espera hasta 4 s
  if(!ios&&!installEvt&&!force) for(let t=0;t<20&&!installEvt;t++) await new Promise(r=>setTimeout(r,200));
  const how = ios ? `<ol class="ihow"><li>Pulsa <b>Compartir</b> <span class="ik">⬆︎</span> abajo en Safari.</li><li>Elige <b>Añadir a pantalla de inicio</b>.</li><li>Pulsa <b>Añadir</b>.</li></ol>`
    : (installEvt ? "" : `<ol class="ihow"><li>Abre el menú del navegador <span class="ik">⋮</span>.</li><li>Pulsa <b>Instalar aplicación</b> o <b>Añadir a pantalla de inicio</b>.</li></ol>`);
  const host=document.getElementById("installHost");
  host.innerHTML=`<div class="sheetbg"><div class="sheet installsheet" role="dialog" aria-modal="true">
    <img class="l-logo sm" src="icon-512.png" alt="">
    <h1>Instala Mood</h1>
    <p class="note nlead">Tenla en tu pantalla de inicio, ábrela de un toque como cualquier app y recibe el aviso diario para rellenar tu día.</p>
    ${how}
    <button class="btn wide" id="instOk">${installEvt?"Instalar":"Vale"}</button>
    <button class="btn ghost wide" id="instLater">Recuérdamelo más tarde</button>
    <button class="btn ghost wide" id="instNo" style="opacity:.7">No, gracias</button></div></div>`;
  const close=()=>host.innerHTML="";
  // «No, gracias»: no se vuelve a preguntar con esta cuenta (en ningún dispositivo). Desde Ajustes se puede instalar igual
  if(force){ document.getElementById("instNo").remove(); document.getElementById("instLater").textContent="Ahora no"; }
  document.getElementById("instNo")&&(document.getElementById("instNo").onclick=()=>{ if(USER){ PROFILE={...(PROFILE||{}),install_no:true}; if(sb) sb.from("profiles").update({install_no:true}).eq("id",USER.id).then(()=>{}); } close(); });
  document.getElementById("instLater").onclick=()=>{ if(force){ close(); return; } try{ localStorage.setItem("mood-install",JSON.stringify({snooze:iso(today)})); }catch(e){} close(); };
  document.getElementById("instOk").onclick=async()=>{
    if(installEvt){ installEvt.prompt(); const r=await installEvt.userChoice; installEvt=null;
      try{ localStorage.setItem("mood-install",JSON.stringify(r.outcome==="accepted"?{done:true}:{snooze:iso(today)})); }catch(e){} }
    else { try{ localStorage.setItem("mood-install",JSON.stringify({snooze:iso(today)})); }catch(e){} }
    close(); };
}
addEventListener("appinstalled",()=>{ document.getElementById("installCard").hidden=true; try{ localStorage.setItem("mood-install",JSON.stringify({done:true})); }catch(e){} document.getElementById("installHost").innerHTML=""; });
async function handleInvite(){ let inv=null; try{ inv=localStorage.getItem(INV_KEY); }catch(e){} if(!inv||!sb) return false;
  try{ localStorage.removeItem(INV_KEY); }catch(e){}
  const {data,error}=await sb.rpc("social_join",{h:inv}); if(error||!data||!data[0]) return false;
  const r=data[0]; if(r.result==="friend"){ toast(`¡Ahora eres amig${gx("{a}")} de ${r.name}!`); show("social"); return true; }
  return false; }

// ================= TUTORIAL (3 globos en Hoy, solo la primera vez) =================
const TOUR=[
  {sel:"#emoGrid",title:"¿Cómo te has sentido?",txt:()=>`Toca una o varias emociones. Si eliges varias, podrás decir cuánto pesó cada una.`},
  {sel:"#topPeople",up:true,title:"¿Con quién has estado?",txt:()=>`Marca con quién has quedado. Puedes añadir a quien quieras con el buscador.`},
  {sel:'nav button[data-v="cal"]',title:"Tu año en colores",txt:()=>`Cada día que guardas pinta tu calendario con el color de lo que has sentido.`}
];
function startTour(force){
  // una sola vez por cuenta (se guarda en el perfil, así no vuelve a salir en otro dispositivo)
  if(!force&&PROFILE&&PROFILE.tour_done){ try{ localStorage.setItem("mood-tour","1"); }catch(e){} return false; }
  try{ if(!force&&localStorage.getItem("mood-tour")) return false; }catch(e){}
  if(view!=="hoy"){ setEditDate(today); show("hoy"); }
  let i=0; const ov=document.createElement("div"); ov.className="tour"; ov.innerHTML=`<div class="tspot"></div><div class="tbub" role="dialog" aria-live="polite"></div>`; document.body.appendChild(ov);
  const spot=ov.querySelector(".tspot"), bub=ov.querySelector(".tbub");
  const end=()=>{ try{ localStorage.setItem("mood-tour","1"); }catch(e){} if(USER&&!(PROFILE&&PROFILE.tour_done)){ PROFILE={...(PROFILE||{}),tour_done:true}; persist(); if(sb) sb.from("profiles").update({tour_done:true}).eq("id",USER.id).then(()=>{}); } ov.classList.add("out"); setTimeout(()=>ov.remove(),250); if(!force) setTimeout(maybeAskInstall,700); };
  const place=()=>{ const st=TOUR[i], el=document.querySelector(st.sel); if(!el){ end(); return; }
    if(!el.closest("nav")){ el.scrollIntoView({block:"center"}); }
    setTimeout(()=>{ const r=el.getBoundingClientRect(), pad=8;
      Object.assign(spot.style,{left:r.left-pad+"px",top:r.top-pad+"px",width:r.width+pad*2+"px",height:Math.min(r.height,innerHeight*.5)+pad*2+"px"});
      bub.innerHTML=`<div class="tstep">${i+1}/${TOUR.length}</div><b>${st.title}</b><p>${st.txt()}</p><div class="tact"><button class="tskip">Saltar</button><button class="tnext">${i===TOUR.length-1?"¡Entendido!":"Siguiente"}</button></div>`;
      const bh=bub.offsetHeight, below=r.top+Math.min(r.height,innerHeight*.5)+pad+14, above=r.top-pad-14-bh;
      const top=(st.sel.startsWith("nav")||below+bh>innerHeight-10)?Math.max(12,above):below;
      bub.style.top=top+"px"; bub.classList.toggle("up",top>r.top);  // flecha arriba si el globo queda debajo bub.style.setProperty("--ax",Math.min(Math.max(r.left+r.width/2-16,20),innerWidth-40)+"px");
      bub.classList.remove("in"); void bub.offsetWidth; bub.classList.add("in");
      bub.querySelector(".tskip").onclick=end; bub.querySelector(".tnext").onclick=()=>{ i++; if(i>=TOUR.length) end(); else place(); };
    },220); };
  place(); return true;
}

// ================= TUS DATOS: descargar y borrar =================
function download(name,text,type){ const b=new Blob([text],{type}), a=document.createElement("a"); a.href=URL.createObjectURL(b); a.download=name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),2000); }
document.getElementById("expJson").onclick=async()=>{ if(!sb||!USER) return; toast("Preparando tu copia…");
  try{ await loadAll();
    const [{data:prof},{data:soc},{data:al},{data:rx}]=await Promise.all([
      sb.from("profiles").select("*").eq("id",USER.id).maybeSingle(), sb.rpc("social_overview"),
      sb.from("friend_alias").select("friend,alias"), sb.from("mood_reactions").select("from_id,to_id,day,emoji,created_at")]);
    const who=id=>{ const f=(soc||[]).find(x=>x.id===id); return id===USER.id?"tú":f?`${f.name} (@${f.handle})`:"otra persona"; };
    const out={ exportado:new Date().toISOString(), cuenta:{correo:USER.email, ...prof},
      dias:Object.keys(db.days).sort().map(k=>({fecha:k,...db.days[k]})),
      amigos:(soc||[]).map(f=>({nombre:f.name,usuario:"@"+f.handle,estado:{friend:"amigos",sent:"solicitud enviada",received:"solicitud recibida"}[f.kind],alias:f.alias||null})),
      reacciones:(rx||[]).map(r=>({de:who(r.from_id),para:who(r.to_id),dia:r.day,emoji:r.emoji,fecha:r.created_at})) };
    download(`mood-mis-datos-${iso(today)}.json`,JSON.stringify(out,null,2),"application/json"); toast("Copia descargada");
  }catch(e){ toast("No se ha podido preparar la copia"); } };
document.getElementById("expCsv").onclick=()=>{ const q=v=>`"${String(v??"").replace(/"/g,'""')}"`;
  const rows=[["Fecha","Emociones","Intensidad","Cuerpo","Actividades","Con quién","Nota"].join(";")];
  Object.keys(db.days).sort().forEach(k=>{ const r=db.days[k], e=Object.entries(r.emos||{}).sort((a,b)=>b[1]-a[1]);
    rows.push([k,q(e.map(([id])=>emo(id)?emo(id).n:id).join(", ")),q(e.map(([,v])=>v).join(", ")),q((r.phys||[]).map(p=>(PHYS.find(x=>x.id===p)||{n:p}).n).join(", ")),q((r.acts||[]).map(a=>(ACTS.find(x=>x.id===a)||{n:a}).n).join(", ")),q((r.people||[]).join(", ")),q(r.note)].join(";")); });
  download(`mood-mis-dias-${iso(today)}.csv`,"﻿"+rows.join("\r\n"),"text/csv;charset=utf-8"); toast("Días descargados"); };

document.getElementById("delAcc").onclick=()=>{
  const {host,close}=sheet(`<div class="head"><div><div class="label">Cuenta</div><h1>Borrar tu cuenta</h1></div><button class="iconbtn" data-close aria-label="Cerrar">✕</button></div>
    <div class="card"><p>Se borrarán para siempre tus días, tus notas, tu gente, tus amigos, tus reacciones y tus avisos. No se puede deshacer.</p>
    <p class="note">Si quieres conservar una copia, descárgala antes desde «Tus datos».</p>
    <div class="label">Escribe BORRAR para confirmar</div><input type="text" id="delTxt" autocomplete="off" autocapitalize="characters">
    <button class="danger solid" id="delGo" disabled>Borrar mi cuenta para siempre</button></div>`);
  const t=host.querySelector("#delTxt"), go=host.querySelector("#delGo");
  t.oninput=()=>go.disabled=t.value.trim().toUpperCase()!=="BORRAR";
  go.onclick=async()=>{ go.disabled=true; go.textContent="Borrando…";
    try{ const reg=await navigator.serviceWorker.ready, sub=await reg.pushManager.getSubscription(); if(sub) await sub.unsubscribe(); }catch(e){}
    const {error}=await sb.rpc("delete_my_account"); if(error){ toast("No se ha podido borrar: "+error.message); go.disabled=false; go.textContent="Borrar mi cuenta para siempre"; return; }
    try{ Object.keys(localStorage).filter(k=>k.startsWith("mood-")).forEach(k=>localStorage.removeItem(k)); }catch(e){}
    await sb.auth.signOut(); close(); alertGone(); }; };
function alertGone(){ document.body.innerHTML=`<div class="landing" style="text-align:center;align-items:center"><img class="l-logo sm" src="icon-512.png" alt=""><h1>Cuenta borrada</h1><p class="note">Todos tus datos se han eliminado. Gracias por haber usado Mood.</p><a class="btn" href="./" style="text-decoration:none">Volver al inicio</a></div>`; }

// ================= REBOTE =================
// Al tirar más allá del final, el contenido se estira con resistencia y vuelve con un muelle (arriba no).
// Solo se mueve el contenido: la barra de abajo queda quieta.
(()=>{ const ap=document.getElementById("app"); let last=null, pull=0, raf=0;
  const apply=()=>{ raf=0; const r=Math.sign(pull)*Math.min(110,Math.pow(Math.abs(pull),.82)*.55); ap.style.transform=pull?`translateY(${r}px)`:""; };
  ap.addEventListener("touchstart",e=>{ if(e.touches.length!==1) return; last=e.touches[0].clientY; pull=0; ap.style.transition="none"; },{passive:true});
  ap.addEventListener("touchmove",e=>{ if(last===null) return; const y=e.touches[0].clientY, d=y-last; last=y;
    const top=ap.scrollTop<=0, bot=ap.scrollTop+ap.clientHeight>=ap.scrollHeight-1;
    if(pull<0||(bot&&d<0)) pull=Math.min(0,pull+d); // solo abajo: arriba no se estira
    if(!raf) raf=requestAnimationFrame(apply); },{passive:true});
  const end=()=>{ last=null; if(!pull) return; pull=0; ap.style.transition="transform .5s cubic-bezier(.25,1.5,.45,1)"; ap.style.transform=""; };
  ap.addEventListener("touchend",end); ap.addEventListener("touchcancel",end);
})();

// ================= ARRANQUE =================
// Pantalla de carga → (sin sesión) landing → (primera vez) nombre y trato → app
const splashMin=new Promise(r=>setTimeout(r,1500));
function hideSplash(){ const sp=document.getElementById("splash"); sp.classList.add("out"); setTimeout(()=>sp.remove(),600); }
function showScreen(id){ document.body.classList.toggle("inapp",id==="app"); ["landing","onboard","app","nav"].forEach(x=>document.getElementById(x).hidden = x!==id && !(id==="app"&&x==="nav")); }
// ================= CUMPLEAÑOS =================
const mdOf=d=>String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
function isBday(d){ const b=PROFILE&&PROFILE.birthday; return !!(b&&d&&b.slice(5)===mdOf(d)); }
function bdayCelebrate(){ if(!isBday(today)) return; const key="mood-bday-"+today.getFullYear(); try{ if(localStorage.getItem(key)) return; localStorage.setItem(key,"1"); }catch(e){}
  const host=document.createElement("div"); host.className="bdayfx";
  const cols=["#ffd23f","#ff8db0","#6aa2f0","#86e0b0","#b07cff","#ff955a"];
  host.innerHTML=`<div class="bconf">${[...Array(60)].map((_,k)=>`<i style="left:${Math.random()*100}%;background:${cols[k%cols.length]};animation-duration:${2.6+Math.random()*2.4}s;animation-delay:${-Math.random()*4}s;--r:${Math.random()*720-360}deg;width:${5+Math.random()*5}px"></i>`).join("")}</div>
    <div class="bcard"><div class="bchar"><img src="mascot/fiesta.webp" alt=""></div>
      <div class="bbub"><b>¡Feliz cumple${NAME?", "+esc(NAME):""}! 🎂</b>Hoy es tu día. Que esté lleno de gente bonita y de esos momentos que dan ganas de apuntar «Genial». ¡Disfrútalo mucho!</div>
      <button class="btn bthanks">¡Gracias! 🎉</button></div>`;
  document.body.appendChild(host); try{ navigator.vibrate&&navigator.vibrate([30,60,30]); }catch(e){}
  host.querySelector(".bthanks").onclick=()=>{ host.classList.add("out"); setTimeout(()=>host.remove(),400); }; }
// cumpleaños de tus amigos (solo de quien lo comparte): aviso en Social el mismo día
let FBDAY={};
async function loadFriendBdays(){ if(!sb||!USER) return; const r=await sb.rpc("friend_birthdays"), data=r&&r.data; FBDAY=Object.fromEntries((data||[]).map(r=>[r.id,r.md])); paintBdayNote(); }
function paintBdayNote(){ const el=document.getElementById("bdayNote"); if(!el) return; const md=mdOf(today);
  const who=(SOC.friends||[]).filter(f=>FBDAY[f.id]===md);
  el.hidden=true; if(!who.length) return;   // ahora el cumple se avisa en Actividad (campana)
  const names=who.map(f=>esc(f.alias||f.name||"@"+f.handle)); const txt=names.length===1?names[0]:names.slice(0,-1).join(", ")+" y "+names.at(-1);
  el.innerHTML=`<span class="bn-i">🎂</span><span><b>Hoy es el cumple de ${txt}</b><small>Toca para felicitar${who.length>1?"les":"le"}</small></span>`;
  el.onclick=()=>openFriend(who[0]); }
function enterApp(){ applyGender(); showScreen("app"); setTimeout(bdayCelebrate,700); setTimeout(()=>{ if(!document.querySelector(".bdayfx,#sheetHost .sheet,.tour")) streakBrokeNudge(); },2600); loadFriendBdays();
  if(new URLSearchParams(location.search).get("v")==="hoy"){ setEditDate(today); show("hoy"); history.replaceState(null,"",location.pathname); }
  else { setEditDate(defaultDate()); show("cal"); }
  handleInvite(); loadSocial(); setTimeout(()=>{ if(!startTour()) maybeAskInstall(); },900); }   // primero el tutorial; la pantalla de instalar sale al acabarlo
function showOnboarding(){
  showScreen("onboard"); let g=GEN||"f";
  const meta=(USER&&USER.user_metadata)||{}; const n=document.getElementById("obName"); n.value=NAME||(meta.full_name||meta.name||"").split(" ")[0]||"";
  document.querySelectorAll("#obGen button").forEach(b=>{ b.setAttribute("aria-pressed",b.dataset.g===g); b.onclick=()=>{ g=b.dataset.g; document.querySelectorAll("#obGen button").forEach(x=>x.setAttribute("aria-pressed",x===b)); }; });
  document.getElementById("obGo").onclick=async()=>{ const v=n.value.trim(); if(!v){ toast("Escribe tu nombre"); n.focus(); return; } const bd=document.getElementById("obBday").value; if(!bd){ toast("Dinos cuándo es tu cumple"); document.getElementById("obBday").focus(); return; }
    if(new Date(bd)>=new Date()||bd<"1900-01-02"){ toast("Esa fecha no cuadra"); return; }
    NAME=v; GEN=g; await saveProfile(); await patchProfile({birthday:bd}); enterApp(); };
}
// al volver a la app (estaba en segundo plano), recarga tus datos si hace más de un minuto: así ves los cambios sin cerrarla
document.addEventListener("visibilitychange",async()=>{ if(document.hidden||!USER||!sb||Date.now()-LAST_LOAD<6e4) return;
  if(!document.getElementById("recap")?.hidden) return;
  try{ await loadAll(); if(typeof view!=="undefined"&&view!=="hoy") show(view); else if(typeof renderCal==="function") renderCal(); }catch(e){} });
// Cuando el desarrollador cambia datos de esta cuenta (p. ej. asigna los de Paula), se recarga al momento
document.getElementById("appVer").textContent="Versión "+(+APPV/100).toFixed(2);
let pingCh=null, pingT=null;
function listenDevPings(){ if(!sb||!USER||pingCh) return;
  pingCh=sb.channel("ping-"+USER.id).on("postgres_changes",{event:"*",schema:"public",table:"dev_pings",filter:"user_id=eq."+USER.id},()=>{
    clearTimeout(pingT); pingT=setTimeout(async()=>{ if(!document.getElementById("recap")?.hidden) return;
      try{ await loadAll(); if(typeof view!=="undefined"&&view!=="hoy") show(view); else if(typeof renderCal==="function") renderCal(); toast("Tus datos se han actualizado"); }catch(e){} },900); }).subscribe(); }
let starting=false;
async function startWith(user){
  if(starting||USER) return; starting=true; USER=user; IS_DEV=(user.email||"").toLowerCase()===DEV_EMAIL;
  try{ const c=JSON.parse(localStorage.getItem(cacheKey())||"null"); if(c){ db=c.db; PROFILE=c.PROFILE; applyProfile(); } }catch(e){}
  try{ await loadAll(); }catch(e){ if(!PROFILE) toast("Sin conexión: te enseño lo último guardado","triste"); }
  // si en esta carga (o una anterior) la pantalla salió diminuta, se manda el diagnóstico para encontrar la causa
  try{ const dg=localStorage.getItem("mood-vpdiag"); if(dg&&sb&&USER){ localStorage.removeItem("mood-vpdiag"); sb.from("dev_diag").insert({kind:"viewport",data:JSON.parse(dg)}).then(()=>{}); } }catch(e){}
  try{ listenDevPings(); }catch(e){}
  try{ if(sessionStorage.getItem("mood-open-recap")){ sessionStorage.removeItem("mood-open-recap"); setTimeout(()=>openRecap(),600); } }catch(e){}
  await splashMin; hideSplash();
  if(!PROFILE||!PROFILE.name) showOnboarding(); else enterApp();
}
async function boot(){
  if(!sb){ await splashMin; hideSplash(); showScreen("landing"); toast("No se ha podido conectar. Revisa tu conexión"); return; }
  document.getElementById("gLogin").onclick=async()=>{ const {error}=await sb.auth.signInWithOAuth({provider:"google",options:{redirectTo:location.origin+location.pathname}}); if(error) toast("No se ha podido iniciar sesión: "+error.message); };
  sb.auth.onAuthStateChange((ev,session)=>{ if(session&&!USER) startWith(session.user); });
  let session=null; try{ ({data:{session}}=await sb.auth.getSession()); }catch(e){}
  if(session) return startWith(session.user);
  await splashMin; if(!USER){ hideSplash(); showScreen("landing"); try{ document.getElementById("invitedNote").hidden=!localStorage.getItem(INV_KEY); }catch(e){} }
}
applyGender(); boot();
if("serviceWorker" in navigator && location.protocol.startsWith("http")) addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));
