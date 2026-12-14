// Hoy: el editor del día y el autoguardado
// Se cargan en orden desde index.html y comparten variables globales (scripts clásicos).
// ================= HOY (editor) =================
let editDate, draft;
function defaultDate(){
  // Antes de las 14:00, si ayer está sin rellenar, toca ayer
  const y = addDays(today,-1);
  return (new Date().getHours()<14 && !db.days[iso(y)]) ? y : new Date(today);
}
// Borradores en memoria por día: si cambias de pestaña o de día sin guardar, siguen ahí hasta cerrar la app
const DRAFTS={};
function draftDirty(k){ const d=DRAFTS[k]; if(!d) return false; const r=db.days[k];
  const norm=x=>JSON.stringify({emos:x.emos||{},phys:x.phys||[],people:x.people||[],note:x.note||"",acts:x.acts||[]});
  return norm(d)!==norm(r||{}); }
function setEditDate(d){
  if(editDate&&typeof autoSave==="function") autoSave(iso(editDate));
  editDate = new Date(d);
  const k = iso(editDate);
  if(!DRAFTS[k]){ const r = db.days[k]; DRAFTS[k] = r ? JSON.parse(JSON.stringify(r)) : {emos:{},phys:[],people:[],note:""}; delete DRAFTS[k].demo; }
  draft = DRAFTS[k]; draft.acts=draft.acts||[];
}
function renderHoy(){
  const k=iso(editDate), isT=k===iso(today), isY=k===iso(addDays(today,-1));
  document.getElementById("hoyKicker").textContent = isT||isY ? cap(editDate.toLocaleDateString("es-ES",{weekday:"long",day:"numeric",month:"long"})) : "Editando un día pasado";
  const dd=String(editDate.getDate()).padStart(2,"0")+"/"+String(editDate.getMonth()+1).padStart(2,"0");
  const ht=document.getElementById("hoyTitle"); ht.textContent = (isT||isY) ? (isT ? (NAME?`¿Qué tal hoy, ${NAME}?`:"¿Qué tal hoy?") : isY ? (NAME?`¿Qué tal ayer, ${NAME}?`:"¿Qué tal ayer?") : cap(editDate.toLocaleDateString("es-ES",{weekday:"long",day:"numeric",month:"long"})))+" " : (isT ? (NAME?`¿Qué tal hoy, ${NAME}?`:"¿Qué tal hoy?") : isY ? (NAME?`¿Qué tal ayer, ${NAME}?`:"¿Qué tal ayer?") : cap(editDate.toLocaleDateString("es-ES",{weekday:"long",day:"numeric",month:"long"})));
  document.getElementById("segAyer").setAttribute("aria-pressed",isY);
  document.getElementById("segHoy").setAttribute("aria-pressed",isT);
  paintSaveSt(k, draftDirty(k)?"pending":null); paintSegDots();
  document.querySelector("#v-hoy .orbwrap .label").textContent = isT?"Hoy te sientes":isY?"Ayer te sentiste":"Ese día te sentiste";
  renderEmos(); renderPhys(); renderActs(); renderPeople();
  document.getElementById("note").value = draft.note||"";
}
function renderMix(){
  const mo=document.getElementById("mixOrb"); mo.innerHTML=""; mo.style.background = gradient(draft.emos,135) || "";
  document.getElementById("mixTxt").textContent = mixName(draft.emos) || "Elige una o varias emociones";
}
function renderEmos(){
  const g = document.getElementById("emoGrid");
  g.innerHTML = EMOS.map(e=>`<button class="emo" data-id="${e.id}" style="--c:${e.c}" aria-pressed="${e.id in draft.emos}"><span class="face">${e.f}</span><span class="n">${e.n}</span></button>`).join("");
  g.querySelectorAll(".emo").forEach(b=>b.onclick=()=>{
    const id=b.dataset.id;
    if(id in draft.emos) delete draft.emos[id]; else draft.emos[id]=3;
    b.setAttribute("aria-pressed", id in draft.emos);
    renderIntensity(); renderMix();
  });
  renderIntensity(); renderMix();
}
function renderIntensity(){
  const sel = Object.keys(draft.emos), box=document.getElementById("intensity");
  box.hidden = sel.length<2;
  document.getElementById("irows").innerHTML = sel.map(id=>`<div class="irow" style="--c:${emo(id).c}"><span style="font-size:1.3rem">${emo(id).f}</span><span>${emo(id).n}</span><span class="dots" data-id="${id}">${[1,2,3,4,5].map(i=>`<button data-v="${i}" class="${i<=draft.emos[id]?"on":""}" aria-label="${emo(id).n} intensidad ${i}"></button>`).join("")}</span></div>`).join("");
  document.querySelectorAll("#irows .dots button").forEach(b=>b.onclick=()=>{
    const id=b.parentElement.dataset.id; draft.emos[id]=+b.dataset.v;
    b.parentElement.querySelectorAll("button").forEach(x=>x.classList.toggle("on", +x.dataset.v<=draft.emos[id]));
    renderMix();
  });
}
function topActs(){ const c={}; Object.values(db.days||{}).forEach(r=>(r.acts||[]).forEach(a=>c[a]=(c[a]||0)+1));
  const used=Object.keys(c).sort((a,b)=>c[b]-c[a]).map(id=>ACTS.find(x=>x.id===id)).filter(Boolean).slice(0,12);
  return used.concat(ACTS.slice(0,ACTS_BASE).filter(a=>!used.includes(a))).slice(0,12); }
function renderActs(){
  draft.acts=draft.acts||[]; const c=document.getElementById("actChips");
  const q=(document.getElementById("actQ")||{}).value||"", nq=norm(q.trim());
  const shown=nq?ACTS.filter(a=>norm(a.n+" "+(ACT_K[a.id]||"")).includes(nq)).sort((a,b)=>(norm(b.n).includes(nq)?1:0)-(norm(a.n).includes(nq)?1:0)):topActs().filter(a=>!draft.acts.includes(a.id)).concat(ACTS.filter(a=>draft.acts.includes(a.id)));
  c.innerHTML=(shown.length?"":`<p class="note">Nada con «${esc(q)}».</p>`)+shown.slice(0,40).map(a=>`<button class="chip" data-id="${a.id}" aria-pressed="${draft.acts.includes(a.id)}"><span aria-hidden="true">${a.i}</span>${a.n}</button>`).join("");
  c.querySelectorAll("button").forEach(b=>b.onclick=()=>{ const id=b.dataset.id; draft.acts=draft.acts.includes(id)?draft.acts.filter(x=>x!==id):[...draft.acts,id]; const aq=document.getElementById("actQ"); if(aq.value){ aq.value=""; aq.blur(); } renderActs(); });
  document.getElementById("actCount").textContent=draft.acts.length||"";
  const f=document.getElementById("actFold"); if(draft.acts.length&&!f.dataset.touched) f.open=true;
}
document.getElementById("actQ").oninput=renderActs;
document.getElementById("actFold").addEventListener("toggle",e=>e.currentTarget.dataset.touched=1);
function renderPhys(){
  const c=document.getElementById("physChips");
  c.innerHTML = PHYS.map(p=>`<button class="chip" data-id="${p.id}" aria-pressed="${draft.phys.includes(p.id)}"><span aria-hidden="true">${p.i}</span>${p.n}</button>`).join("");
  c.querySelectorAll("button").forEach(b=>b.onclick=()=>{ const id=b.dataset.id; draft.phys = draft.phys.includes(id)?draft.phys.filter(x=>x!==id):[...draft.phys,id]; renderPhys(); });
}
function topPeople(all){
  const cnt={}; const from=addDays(today,-60);
  Object.entries(db.days).forEach(([k,r])=>{ if(parse(k)>=from) r.people.forEach(p=>cnt[p]=(cnt[p]||0)+1); });
  const list = db.people.slice().sort((a,b)=>(cnt[b]||0)-(cnt[a]||0)||a.localeCompare(b));
  if(all) return list;
  const top=list.slice(0,6); draft.people.forEach(n=>{ if(!top.includes(n)) top.push(n); });  // las elegidas siempre a la vista
  return top;
}
let showAllPeople=false;
function togglePerson(n){ draft.people = draft.people.includes(n)?draft.people.filter(x=>x!==n):[...draft.people,n]; renderPeople(); }
const MARKED={};
async function loadMarked(k){ MARKED[k]=[]; if(!sb||!USER) return; const r=await sb.rpc("friends_marked_me",{p_day:k}), data=r&&r.data;
  MARKED[k]=(data||[]).map(r=>r.id); if(MARKED[k].length&&view==="hoy"&&iso(editDate)===k) renderPeople(); }
function renderPeople(){
  // Cuadrícula de 3 en 3; si la persona está vinculada a un amigo, lleva el color de su última emoción
  const t=document.getElementById("topPeople"), total=db.people.length;
  // amigos que hoy te han marcado: van primero y con un brillo muy suave (sin decir por qué)
  const k=iso(editDate), hintN=(MARKED[k]||[]).map(id=>Object.keys(LINKS).find(n=>LINKS[n]===id)).filter(n=>n&&db.people.includes(n));
  let list=topPeople(showAllPeople); if(hintN.length) list=[...hintN,...list.filter(n=>!hintN.includes(n))].slice(0,Math.max(list.length,hintN.length));
  if(!(k in MARKED)) loadMarked(k);
  const fr=(typeof SOC!=="undefined"&&SOC.friends)||[];
  t.innerHTML = list.map(n=>{ const f=fr.find(x=>x.id===LINKS[n]), col=f&&f.last_emos&&Object.keys(f.last_emos).length, on=draft.people.includes(n);
    const d=col?Object.entries(f.last_emos).sort((a,b)=>b[1]-a[1])[0][0]:null;
    return `<button class="ptile${col?" col ink-"+inkFor(emo(d).c):""}${hintN.includes(n)&&!on?" hint":""}" aria-pressed="${on}" data-n="${esc(n)}" style="${col?`background:${gradient(f.last_emos,135)}`:""}">
      <span class="pini">${esc([...n.trim()][0]||"?").toUpperCase()}</span><span class="pnm${n.length>10?" xlong":n.length>7?" long":""}">${esc(n)}</span>${on?'<span class="pchk" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6 12.5l4 4 8-9"/></svg></span>':""}</button>`; }).join("")
    || `<p class="note">Aún no has añadido a nadie. Escribe un nombre abajo.</p>`;
  t.querySelectorAll(".ptile").forEach(b=>b.onclick=()=>togglePerson(b.dataset.n));
  const more=document.getElementById("pMore"), hidden=total-topPeople(false).length;
  more.hidden=!showAllPeople&&hidden<=0; more.textContent=showAllPeople?"Ver menos":`Ver todos (${total})`;
  more.onclick=()=>{ showAllPeople=!showAllPeople; renderPeople(); };
  const s=document.getElementById("selPeople"); s.innerHTML="";
}
const pSearch=document.getElementById("pSearch"), sugg=document.getElementById("sugg");
let suggList=[];
function renderSugg(){
  const q=pSearch.value.trim();
  if(!q){ sugg.hidden=true; return; }
  suggList = db.people.filter(p=>norm(p).includes(norm(q))).slice(0,6).map(p=>({p,add:false}));
  const frs=((typeof SOC!=="undefined"&&SOC.friends)||[]).filter(f=>!linkedName(f.id)&&[f.alias,f.name,f.handle].some(x=>x&&norm(x).includes(norm(q))));
  frs.slice(0,4).forEach(f=>{ const n=(f.alias||f.name||f.handle).trim(); if(!suggList.some(x=>x.p===n)) suggList.push({p:n,fr:f}); });
  if(!suggList.some(s=>norm(s.p)===norm(q))) suggList.push({p:q,add:true});
  sugg.innerHTML = suggList.map((s,i)=>`<button data-i="${i}" class="${i===0?"hl":""}">${s.fr?`${esc(s.p)} <small style="opacity:.6">· amig${s.fr.gender==="f"?"a":"o"} en Mood</small>`:s.add?`Añadir «${s.p.replace(/</g,"&lt;")}»`:(draft.people.includes(s.p)?"✓ ":"")+s.p}</button>`).join("");
  sugg.hidden=false;
  sugg.querySelectorAll("button").forEach(b=>b.onmousedown=e=>{ e.preventDefault(); chooseSugg(+b.dataset.i); });
}
function chooseSugg(i){
  const s=suggList[i]; if(!s) return;
  if(s.fr) setLink(s.p,s.fr.id);
  else if(s.add){ db.people.push(s.p); saveProfile(); }
  if(!draft.people.includes(s.p)) draft.people.push(s.p);
  pSearch.value=""; sugg.hidden=true; renderPeople();
}
pSearch.oninput=renderSugg;
pSearch.onkeydown=e=>{ if(e.key==="Enter"){ e.preventDefault(); chooseSugg(0); } if(e.key==="Escape") sugg.hidden=true; };
pSearch.onblur=()=>setTimeout(()=>sugg.hidden=true,100);
document.getElementById("note").oninput=e=>draft.note=e.target.value;
document.getElementById("segAyer").onclick=()=>{ setEditDate(addDays(today,-1)); renderHoy(); };
document.getElementById("segHoy").onclick=()=>{ setEditDate(today); renderHoy(); };
// ---- Autoguardado: se guarda solo 2 s después del último cambio (y al salir de Hoy o de la app) ----
let saveT=null, undoSnap=null, undoT=null;
function hoyChanged(){ clearTimeout(saveT); const k=iso(editDate); stashDraft(k); paintSaveSt(k, draftDirty(k)?"pending":null); saveT=setTimeout(()=>autoSave(k),2000); }
function autoSave(k){ clearTimeout(saveT); const d=DRAFTS[k]; if(!d||!draftDirty(k)) return;
  if(!Object.keys(d.emos).length){   // sin emociones el día no cuenta: si estaba guardado, se borra (calendario, racha y Social)
    if(!db.days[k]){ paintSaveSt(k,"need"); return; }
    const prev=JSON.parse(JSON.stringify(db.days[k])); deleteDayRemote(k);
    undoSnap={k,prev}; clearTimeout(undoT); undoT=setTimeout(()=>{ undoSnap=null; if(view==="hoy"&&iso(editDate)===k) paintSaveSt(k); },6000);
    try{ localStorage.removeItem("mood-draft"); }catch(e){} paintHoyNudge();
    if(view==="hoy"&&iso(editDate)===k){ paintSaveSt(k,"cleared"); paintSegDots(); renderStreak&&renderStreak(); } return; }
  const prev=db.days[k]?JSON.parse(JSON.stringify(db.days[k])):null;
  db.days[k]=JSON.parse(JSON.stringify(d));
  db.days[k].filled_at = RESCUE_PENDING===k ? parse(k).toISOString() : prev&&prev.filled_at ? prev.filled_at : new Date().toISOString();
  saveDayRemote(k);
  if(RESCUE_PENDING===k){ try{ localStorage.setItem("mood-rescue",iso(today)); }catch(e){} RESCUE_PENDING=null; setTimeout(()=>toast(`🔥 ¡Racha recuperada! ${streakInfo().n} días`),700); }
  undoSnap={k,prev}; clearTimeout(undoT); undoT=setTimeout(()=>{ undoSnap=null; if(view==="hoy"&&iso(editDate)===k) paintSaveSt(k); },6000);
  try{ localStorage.removeItem("mood-draft"); }catch(e){}
  paintHoyNudge();
  if(view==="hoy"&&iso(editDate)===k){ paintSaveSt(k,"saved"); paintSegDots(); }
}
// A partir de las 20:00 (y de madrugada), si falta rellenar, el botón Hoy late suave
function paintHoyNudge(){ const b=document.querySelector('nav button[data-v="hoy"]'); if(!b) return;
  const has=d=>{ const r=db.days[iso(d)]; return r&&Object.keys(r.emos||{}).length; };
  const h=new Date().getHours(), y=addDays(today,-1);
  // de 20:00 a medianoche: hoy o ayer vacíos · de madrugada (hasta las 6): ayer vacío, que para ti sigue siendo «esta noche»
  b.classList.toggle("nudge", (h>=20 && (!has(today)||!has(y))) || (h<6 && !has(y))); }
setInterval(paintHoyNudge,60000); setTimeout(paintHoyNudge,1500);
function flushSave(){ if(editDate) autoSave(iso(editDate)); }
async function undoSave(){ if(!undoSnap) return; const {k,prev}=undoSnap; undoSnap=null; clearTimeout(undoT);
  if(prev){ db.days[k]=prev; saveDayRemote(k); } else { delete db.days[k]; persist(); if(sb&&USER) sb.from("days").delete().eq("user_id",USER.id).eq("day",k).then(()=>{}); }
  DRAFTS[k]=prev?JSON.parse(JSON.stringify(prev)):{emos:{},phys:[],people:[],note:""}; delete DRAFTS[k].demo; setEditDate(editDate); renderHoy(); toast("Cambios deshechos"); }
function paintSaveSt(k,st){ const el=document.getElementById("saveSt"); if(!el) return; const r=db.days[k];
  if(st==="pending") el.innerHTML='<span class="sv pend">Guardando…</span>';
  else if(st==="need") el.innerHTML='<span class="sv need">Elige una emoción para guardar</span>';
  else if(st==="saved") el.innerHTML='<span class="sv ok">✓ Guardado</span><button class="undo" id="undoBtn">Deshacer</button>';
  else if(st==="cleared") el.innerHTML='<span class="sv empty">Día vaciado</span><button class="undo" id="undoBtn">Deshacer</button>';
  else el.innerHTML = r&&Object.keys(r.emos||{}).length ? '<span class="sv ok">✓ Día guardado</span>' : '<span class="sv empty">Sin rellenar</span>';
  const u=document.getElementById("undoBtn"); if(u) u.onclick=undoSave; }
function paintSegDots(){ paintHoyNudge(); [["segAyer",addDays(today,-1)],["segHoy",today]].forEach(([id,d])=>{ const b=document.getElementById(id), r=db.days[iso(d)];
  const has=r&&Object.keys(r.emos||{}).length; b.classList.toggle("done",!!has); b.style.setProperty("--dc",has?(gradient(r.emos,135)||"var(--fg)"):"transparent"); }); }
{ const vh=document.getElementById("v-hoy"); vh.addEventListener("click",e=>{ if(!e.target.isConnected||e.target.closest("#hoySeg,.savest")) return; if(e.target.closest("button,.chip,.emo")) hoyChanged(); }); vh.addEventListener("input",hoyChanged); }
document.addEventListener("visibilitychange",()=>{ if(document.hidden) flushSave(); });
window.addEventListener("pagehide",flushSave);

