// Ajustes y sus submenús
// Se cargan en orden desde index.html y comparten variables globales (scripts clásicos).
// ================= AJUSTES =================
function renderAjustes(){
  document.getElementById("remindAt").value=db.remindAt;
  document.getElementById("remindToggle").textContent=REMIND_ON?"Desactivar recordatorio":"Activar recordatorio";
  document.getElementById("remindToggle").className=REMIND_ON?"btn ghost":"btn";
  document.getElementById("remindTest").hidden=!REMIND_ON;
  document.getElementById("remindNote").textContent = REMIND_ON ? `Activado: te aviso a las ${db.remindAt} si aún no has rellenado el día.` : (isIOS&&!standalone ? "En iPhone, instala primero la app (Compartir → Añadir a pantalla de inicio) para poder recibir avisos." : "Te mando una notificación a esta hora si aún no has rellenado el día.");
  document.getElementById("accEmail").textContent=USER?USER.email:"";
  document.getElementById("setShareBday").checked=!PROFILE||PROFILE.share_bday!==false;
  document.getElementById("setName").value=NAME; paintAccRows(); document.getElementById("setBday").value=(PROFILE&&PROFILE.birthday)||"";
  document.querySelectorAll("#setGen button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.g===GEN));
  const curT=(()=>{ try{ return localStorage.getItem("mood-theme")||"auto"; }catch(e){ return "auto"; } })();
  document.querySelectorAll("#themes button").forEach(b=>{ b.setAttribute("aria-pressed",b.dataset.t===curT); b.onclick=()=>{ setTheme(b.dataset.t); renderAjustes(); }; });
  document.getElementById("devRow").hidden=!IS_DEV; if(IS_DEV&&sb) loadDevUsers();
  // la fila solo aparece el mes antes de que se abra y mientras se puede ver (igual que el aviso del calendario)
  const w=recapWindow(), soon=w.open||(w.before&&w.daysTo<=30);
  document.getElementById("recapRow").hidden=!IS_DEV&&!(w.enough&&soon);
  document.getElementById("recapNote").textContent = w.open ? `Ya puedes verlo, hasta el ${dayMes(w.end)}.` : w.before ? `Se abre el ${dayMes(w.start)} a las ${hhmm(w.start)} y podrás verlo hasta el ${dayMes(w.end)}.` : "El MoodRecap de este año ya ha cerrado. ¡Nos vemos el año que viene!";
  const rg=document.getElementById("recapGo"); rg.hidden=!w.open; rg.onclick=()=>openRecap();
  if(IS_DEV) paintRecapDev();
  const l=document.getElementById("peopleList");
  const fr=(typeof SOC!=="undefined"&&SOC.friends)||[];
  l.innerHTML = db.people.map((n,i)=>{ const f=fr.find(x=>x.id===LINKS[n]);
    return `<div class="person pl"><span class="pdot" style="${f?friendDot(f):"background:var(--sunk)"}"></span><span class="pn"><b>${esc(n)}</b>${f?`<small>Vinculado a @${esc(f.handle)}</small>`:LINKS[n]?`<small>Vinculado a un amigo</small>`:""}</span>
      ${fr.length?`<button class="mini" data-link="${i}">${LINKS[n]?"Cambiar":"Vincular"}</button>`:""}<button class="pq" data-i="${i}" aria-label="Quitar a ${esc(n)}">Quitar</button></div>`; }).join("") || `<p class="note">Aún no has añadido a nadie.</p>`;
  l.querySelectorAll(".pq").forEach(b=>b.onclick=()=>{ const n=db.people[+b.dataset.i]; db.people.splice(+b.dataset.i,1); delete LINKS[n]; saveProfile(); renderAjustes(); });
  l.querySelectorAll("[data-link]").forEach(b=>b.onclick=()=>pickFriendFor(db.people[+b.dataset.link]));
  if(!fr.length&&sb&&USER&&!renderAjustes._loaded){ renderAjustes._loaded=true; loadSocial().then(()=>{ if(view==="ajustes") renderAjustes(); }); }
}
document.getElementById("remindAt").onchange=e=>{ db.remindAt=e.target.value; patchProfile({remind_at:db.remindAt,last_reminded:null,tz:Intl.DateTimeFormat().resolvedOptions().timeZone||"Europe/Madrid"}); ensurePush(); renderAjustes(); toast("Recordatorio a las "+e.target.value); };
document.getElementById("demoRecap").onclick=()=>openRecap();
// --- Ajustes por submenús: cada fila abre su pantalla; atrás (botón o gesto del móvil) vuelve a la lista ---
const AJ=document.getElementById("v-ajustes");
function openSub(k,push=true){ AJ.querySelectorAll(".apane").forEach(p=>p.hidden=p.dataset.pane!==k); AJ.classList.add("sub"); window.scrollTo(0,0); if(push) history.pushState({sub:k},""); }
function closeSub(){ if(!AJ.classList.contains("sub")) return; AJ.classList.remove("sub"); AJ.querySelectorAll(".apane").forEach(p=>p.hidden=true); window.scrollTo(0,0); }
AJ.querySelectorAll(".arow").forEach(b=>b.onclick=()=>{ openSub(b.dataset.sub); if(b.dataset.sub==="amuletos") paintAmulets(); });
// Ventanita de información: aparece mientras mantienes pulsado y se va casi al soltar
let holdTip=null, holdT=null;
// Ficha de un amuleto: se abre al tocarlo (en tu colección o en la ficha de un amigo) y se cierra tocando fuera o en «Cerrar»
function openAmuCard(a,{gen,label}={}){ loadRecap().then(()=>{ const n=archInfo(a.key,gen);
  const ov=document.createElement("div"); ov.className="amucard"; ov.setAttribute("role","dialog"); ov.setAttribute("aria-label",n[0]);
  ov.innerHTML=`<div class="amubox"><div class="amubig" style="--c1:${a.c1};--c2:${a.c2}">${AMU.svg(a.key,a.c1,a.c2,true)}</div>
    <small>${esc(label||String(a.year))}</small><h2>${esc(n[0])}</h2><p class="amushort">${esc(n[1])}</p>${n[2]?`<p class="amulong">${esc(n[2])}</p>`:""}
    <button class="btn ghost wide">Cerrar</button></div>`;
  const close=()=>{ ov.classList.add("out"); setTimeout(()=>ov.remove(),220); document.removeEventListener("keydown",key); };
  const key=e=>{ if(e.key==="Escape") close(); };
  ov.onclick=e=>{ if(e.target===ov||e.target.closest("button")) close(); }; document.addEventListener("keydown",key);
  document.body.appendChild(ov); }).catch(()=>{}); }
function holdInfo(el,html){
  el.style.webkitTouchCallout="none"; el.addEventListener("contextmenu",e=>e.preventDefault());
  const showTip=()=>{ clearTimeout(holdT); if(!holdTip){ holdTip=document.createElement("div"); holdTip.className="holdtip"; document.body.appendChild(holdTip); }
    holdTip.innerHTML=html(); holdTip.classList.remove("out"); const r=el.getBoundingClientRect(), w=Math.min(280,innerWidth-24);
    holdTip.style.width=w+"px"; holdTip.style.left=Math.max(12,Math.min(innerWidth-w-12,r.left+r.width/2-w/2))+"px";
    const h=holdTip.offsetHeight, above=r.top-h-10; holdTip.style.top=(above>12?above:r.bottom+10)+"px"; holdTip.classList.add("on"); try{ navigator.vibrate&&navigator.vibrate(8); }catch(e){} };
  const hide=()=>{ clearTimeout(holdT); holdT=setTimeout(()=>{ if(holdTip){ holdTip.classList.remove("on"); } },120); };
  el.addEventListener("pointerdown",e=>{ e.preventDefault(); showTip(); });
  ["pointerup","pointercancel","pointerleave"].forEach(ev=>el.addEventListener(ev,hide));
}
async function paintAmulets(){ const g=document.getElementById("amuGrid");
  if(!sb||!USER){ g.innerHTML=""; return; } g.innerHTML='<p class="note">Cargando…</p>';
  const {data}=await sb.from("amulets").select("year,key,c1,c2").order("year",{ascending:false});
  if(!data||!data.length){ g.innerHTML='<div class="mempty"><img class="mascot " src="mascot/calma.webp" alt="" aria-hidden="true"><p class="note">Aún no tienes nada aquí. Lo que vayas ganando se guardará en tu colección.</p></div>'; return; }
  try{ await loadRecap(); }catch(e){ g.innerHTML='<p class="note">No se han podido cargar. Revisa tu conexión.</p>'; return; }
  g.innerHTML=data.map((a,k)=>{ const n=archInfo(a.key); return `<button class="amucell" data-k="${k}">${AMU.svg(a.key,a.c1,a.c2,false)}<b>${esc(n[0])}</b><small>${a.year}</small></button>`; }).join("");
  g.querySelectorAll(".amucell").forEach(b=>{ const a=data[+b.dataset.k]; b.onclick=()=>openAmuCard(a,{label:"Tu amuleto de "+a.year}); }); }
AJ.querySelectorAll(".aback").forEach(b=>b.onclick=()=>{ if(history.state&&history.state.sub) history.back(); else closeSub(); });
window.addEventListener("popstate",()=>closeSub());
