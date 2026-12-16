// Calendario (mes y año) y racha
// Se cargan en orden desde index.html y comparten variables globales (scripts clásicos).
// ================= CALENDARIO =================
let calMode="mes";
let calMonth = new Date(today.getFullYear(), today.getMonth(), 1);
let calYear = today.getFullYear();

// Fechas del MoodRecap: las decide la cuenta de desarrollador (tabla app_config). Por defecto, 7 dic 11:00 → 21 dic.
let RECAP_CFG=(()=>{ try{ const c=JSON.parse(localStorage.getItem("mood-recap-cfg")||"null"); if(c) return {start:new Date(c.start),end:new Date(c.end)}; }catch(e){}
  const y=new Date().getFullYear(); return {start:new Date(y,11,7,11,0),end:new Date(y,11,21,23,59,59)}; })();
// Qué archivo de recap se usa (lo elige el desarrollador para todos)
const RECAPS=[{f:"recap.js",n:"Clásico"}];
let RECAP_FILE=(()=>{ try{ const f=localStorage.getItem("mood-recap-file"); if(RECAPS.some(r=>r.f===f)) return f; }catch(e){} return "recap.js"; })();
async function loadRecapFile(){ if(!sb) return; const {data}=await sb.from("app_config").select("value").eq("key","recap_file").maybeSingle();
  const f=data&&data.value&&data.value.file; if(f&&RECAPS.some(r=>r.f===f)){ RECAP_FILE=f; try{ localStorage.setItem("mood-recap-file",f); }catch(e){} } }
async function loadRecapCfg(){ if(!sb) return; loadFeatures().then(()=>{ if(typeof calMode!=="undefined"&&calMode==="ano") renderCal(); }); _recapFileP=loadRecapFile().catch(()=>{}); const {data}=await sb.from("app_config").select("value").eq("key","recap").maybeSingle();
  if(data&&data.value&&data.value.start){ RECAP_CFG={start:new Date(data.value.start),end:new Date(data.value.end)}; try{ localStorage.setItem("mood-recap-cfg",JSON.stringify(data.value)); }catch(e){} } }
const RECAP_MIN_DAYS=60;   // más de 2 meses con emociones en el último año
// El recap cubre del 7 de diciembre del año anterior al 7 de diciembre (lo apuntado después no cuenta)
function recapRange(){ const Y=(RECAP_CFG&&RECAP_CFG.start?RECAP_CFG.start:today).getFullYear(), end=new Date(Y,11,7); return {Y, from:new Date(Y-1,11,7), end, to:today<end?today:end}; }
function recapDays(){ const {from,to}=recapRange(); return Object.entries(db.days).filter(([k,r])=>{ const d=parse(k); return d>=from&&d<=to&&r.emos&&Object.keys(r.emos).length; }).length; }
const hhmm=d=>String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0");
const dayMes=d=>d.getDate()+" de "+MESES[d.getMonth()];
function recapWindow(){
  // Para todos: entre las fechas guardadas y con al menos 30 días apuntados. Desarrollador: siempre puede verlo.
  const now=new Date(), {start,end}=RECAP_CFG, y=start.getFullYear(), s0=new Date(start.getFullYear(),start.getMonth(),start.getDate());
  const F=!!(typeof PROFILE!=="undefined"&&PROFILE&&PROFILE.recap_force);
  return {y, open: F || (now>=start && now<=end), before: !F && now<start, daysTo: Math.round((s0-today)/864e5), start, end, enough: F || recapDays()>=RECAP_MIN_DAYS};
}
// Mini recap del mes anterior: solo los días 1 y 2, y si ese mes tiene al menos 10 días apuntados
function renderMonthSlot(){ const el=document.getElementById("monthSlot"); if(!el) return; const d=today.getDate();
  const pm=new Date(today.getFullYear(),today.getMonth()-1,1), y=pm.getFullYear(), m=pm.getMonth();
  const n=Object.keys(db.days).filter(k=>{ const x=parse(k); return x.getFullYear()===y&&x.getMonth()===m&&Object.keys(db.days[k].emos||{}).length; }).length;
  if(d>2||n<10){ el.innerHTML=""; return; }
  el.innerHTML=`<button class="recapbar month" id="openMonth"><img class="mascot inbar" src="mascot/estrellas.webp" alt="" aria-hidden="true"><span><b>Tu ${MESES[m]}</b><small>${d===1?"Disponible hasta mañana":"Solo hoy"}</small></span><span class="go">Ver</span></button>`;
  document.getElementById("openMonth").onclick=async()=>{ try{ await loadRecap(); }catch(e){ return toast("No se ha podido abrir. Revisa tu conexión","triste"); } openMonthRecap(y,m); }; }
function renderRecapSlot(){ renderMonthSlot();
  const w = recapWindow(), slot = document.getElementById("recapSlot");
  if(!w.enough&&!IS_DEV){ slot.innerHTML=""; return; }   // sin 30 días apuntados no se ve nada
  if(w.open){
    // después de verlo una vez, se queda como una fila fina para no empujar el calendario
    let seen=false; try{ seen=!!localStorage.getItem("mood-recap-seen-"+w.y); }catch(e){}
    if(seen&&feat("compartir")){ slot.innerHTML=""; return; }   // volver a verlo queda solo en Ajustes
    slot.innerHTML = seen ? `<button class="recapbar slim" id="openRecap"><span><b>Volver a ver tu MoodRecap ${w.y}</b></span><span class="go">Abrir</span></button>`
    : `<button class="recapbar" id="openRecap"><img class="mascot inbar" src="mascot/estrellas.webp" alt="" aria-hidden="true"><span><b>Tu MoodRecap ${w.y} está listo</b><small>Disponible hasta el ${dayMes(w.end)}</small></span><span class="go">Abrir</span></button>`;
    document.getElementById("openRecap").onclick = openRecap;
  } else if(w.before && w.daysTo<=30){
    const when = w.daysTo<=0 ? `Hoy a las ${hhmm(w.start)}` : w.daysTo===1 ? `Mañana a las ${hhmm(w.start)}` : `Llega en ${w.daysTo} días, el ${dayMes(w.start)}`;
    slot.innerHTML = `<div class="recapbar teaser"><span><b>MoodRecap ${w.y}</b><small>${when}</small></span>${IS_DEV?`<button class="go" id="peek">Ver adelanto</button>`:`<span class="go lock">Pronto</span>`}</div>`;
    if(IS_DEV) document.getElementById("peek").onclick = openRecap;
  } else slot.innerHTML="";
}
let calTarget=null; // si no es null, se pinta ahí (vista previa del mes/año vecino al deslizar)
// --- Racha: días seguidos rellenando. 1 día libre por semana no la rompe; hoy aún no cuenta en contra ---
function streakInfo(extra){
  // solo cuentan los días rellenados a tiempo: ese mismo día o al siguiente (rellenar días antiguos no sube la racha)
  const onTime=(k,r)=>{ if(!r.filled_at) return true; const f=new Date(r.filled_at); f.setHours(0,0,0,0); return (f-parse(k))/864e5<=1; };
  const has=k=>{ if(extra===k) return true; const r=db.days[k]; return r&&!r.demo&&((r.emos&&Object.keys(r.emos).length)||(r.phys&&r.phys.length))&&onTime(k,r); };   // los días importados no cuentan
  let d=has(iso(today))?new Date(today):addDays(today,-1), n=0, free=[];
  while(true){ const k=iso(d);
    if(has(k)){ n++; }
    else { const recent=free.filter(f=>(f-d)/864e5<7); if(recent.length||n===0) break; free.push(new Date(d)); }
    d=addDays(d,-1); if(n>3000) break; }
  let best=0,run=0,prev=null; Object.keys(db.days).filter(has).sort().forEach(k=>{ const x=parse(k); run=prev&&Math.round((x-prev)/864e5)===1?run+1:1; best=Math.max(best,run); prev=x; });
  return {n, best:Math.max(best,n), today:!!has(iso(today)), freeUsed:free.length>0};
}
// Recuperar la racha: si rellenando un día que te saltaste (de la última semana) la racha vuelve a crecer.
// Se puede usar una vez cada 30 días.
function streakRescue(){
  let last=null; try{ last=localStorage.getItem("mood-rescue"); }catch(e){}
  if(last&&(today-parse(last))/864e5<30) return null;
  const now=streakInfo().n; let best=null;
  for(let i=1;i<=7;i++){ const k=iso(addDays(today,-i)), r=db.days[k];
    const late=r&&r.filled_at&&(new Date(r.filled_at).setHours(0,0,0,0)-parse(k))/864e5>1;   // rellenado tarde: se puede rescatar
    if(r&&((r.emos&&Object.keys(r.emos).length)||(r.phys&&r.phys.length))&&!late) continue;
    const n=streakInfo(k).n; if(n>now+1&&(!best||n>best.n)) best={k,n}; }
  return best; }
let RESCUE_PENDING=null;
function streakBrokeNudge(){ const rs=streakRescue(); if(!rs||rs.n<3) return; const key="mood-streakmad-"+iso(today);
  try{ if(localStorage.getItem(key)) return; localStorage.setItem(key,"1"); }catch(e){}
  const dd=parse(rs.k), {close}=sheet(`<div class="madsheet"><img class="mascot" src="mascot/enfado.webp" alt=""><h1>¡Oye! Se te ha cortado la racha</h1>
    <p class="note">Llevabas <b>${rs.n} días</b> seguidos y se te pasó el ${DIAS[dd.getDay()]} ${dd.getDate()}. Aún estás a tiempo: rellénalo y la recuperas. Solo se puede una vez al mes.</p>
    <button class="btn wide" id="madGo">🔥 Recuperar mi racha</button><button class="btn ghost wide" data-close>Ahora no</button></div>`);
  document.getElementById("madGo").onclick=()=>{ close(); RESCUE_PENDING=rs.k; setEditDate(dd); show("hoy"); toast(`Rellena el ${dd.getDate()} de ${MESES[dd.getMonth()]} para recuperar tu racha`); }; }
function renderStreak(){
  const b=document.getElementById("streak"); if(!b) return; const s=streakInfo();
  const rs=streakRescue();
  b.hidden=s.n<2&&!rs; b.classList.toggle("cold",!s.today); b.classList.toggle("rescue",!!rs);
  b.innerHTML=`<span class="fl" aria-hidden="true">🔥</span><b>${s.n}</b>`; b.setAttribute("aria-label",`Racha de ${s.n} días`);
  b.onclick=()=>{ const t=document.createElement("div"); t.className="stip";
    const rs=streakRescue(), dd=rs&&parse(rs.k);
    t.innerHTML=`<b>${s.n} ${s.n===1?"día":"días"} seguidos</b><span>${s.today?"Hoy ya cuenta.":"Rellena hoy para mantenerla."} Tu récord: ${s.best} días.</span>
      ${rs?`<button class="rescue" id="rescueGo">🔥 Recuperar racha de ${rs.n} días</button><small>Rellena el ${DIAS[dd.getDay()]} ${dd.getDate()} que te saltaste. Puedes recuperarla una vez al mes.</small>`:`<small>Un día sin rellenar a la semana no rompe la racha.</small>`}`;
    if(rs) setTimeout(()=>{ const g=document.getElementById("rescueGo"); if(g) g.onclick=()=>{ t.remove(); RESCUE_PENDING=rs.k; setEditDate(parse(rs.k)); show("hoy"); toast(`Rellena el ${dd.getDate()} de ${MESES[dd.getMonth()]} para recuperar tu racha`); }; },0);
    document.querySelectorAll(".stip").forEach(x=>x.remove()); b.parentElement.appendChild(t);
    setTimeout(()=>document.addEventListener("pointerdown",function f(e){ if(!t.contains(e.target)){ t.remove(); document.removeEventListener("pointerdown",f,true); } },true),0); };
}
function renderCal(){
  renderStreak();
  const main=!calTarget;
  if(main){ renderRecapSlot();
  document.getElementById("segMes").setAttribute("aria-pressed",calMode==="mes");
  document.getElementById("segAno").setAttribute("aria-pressed",calMode==="ano"); }
  const body = calTarget || document.getElementById("calBody");
  if(calMode==="mes"){
    const y=calMonth.getFullYear(), m=calMonth.getMonth();
    if(main) document.getElementById("calKicker").textContent = y;
    if(main) document.getElementById("calTitle").textContent = cap(MESES[m]);
    if(main) document.getElementById("calNext").disabled = y===today.getFullYear() && m===today.getMonth();
    let h = `<div class="cal">`+["L","M","X","J","V","S","D"].map(d=>`<div class="dow">${d}</div>`).join("");
    const off=(new Date(y,m,1).getDay()+6)%7; for(let i=0;i<off;i++) h+=`<div></div>`;
    const n=new Date(y,m+1,0).getDate(); const tot={};
    for(let d=1; d<=n; d++){
      const dt=new Date(y,m,d), k=iso(dt), r=db.days[k];
      const has = r && Object.keys(r.emos).length;
      if(has) Object.entries(r.emos).forEach(([id,v])=>{ if(emo(id)) tot[id]=(tot[id]||0)+v; });
      const physOnly = !has && r && r.phys.length;
      const ph = (has||physOnly) && r.phys.length ? `<span class="phys">${r.phys.map(p=>PHYS.find(x=>x.id===p).i).join("")}</span>` : "";
      h += `<button class="day ${has||physOnly?"":"empty"} ${k===iso(today)?"today":""} ${isBday(dt)?"bday":""}" data-k="${k}" ${dt>today?"disabled":""} style="${has?`background:${watercolor(r.emos)};color:${inkFor(mainColor(r.emos))==="light"?"#fff":"#141414"}`:physOnly?"background:repeating-linear-gradient(135deg,var(--sunk) 0 4px,var(--line) 4px 5px)":""}" aria-label="${d} de ${MESES[m]}${has?": "+mixName(r.emos):""}">${d}${ph}</button>`;
    }
    h += `</div>`;
    const top = Object.entries(tot).sort((a,b)=>b[1]-a[1]).slice(0,3);
    h += top.length ? `<div><div class="label" style="margin-bottom:8px">Lo que más has sentido este mes</div><div class="monthsum">${top.map(([id])=>`<span class="pill" style="--c:${emo(id).c}"><i></i>${emo(id).n}</span>`).join("")}</div></div>` : `<p class="note">Aún no hay días guardados este mes.</p>`;
    body.innerHTML = h;
    body.querySelectorAll(".day[data-k]").forEach(b=>b.onclick=()=>openDay(b.dataset.k));
  } else {
    const y=calYear;
    if(main) document.getElementById("calKicker").textContent = "Resumen del año";
    if(main) document.getElementById("calTitle").textContent = y;
    if(main) document.getElementById("calNext").disabled = y>=today.getFullYear();
    let h = `<div class="year">`; const tot={}; let count=0, posW=0, allW=0;
    const strip=[];
    for(let m=0;m<12;m++){
      h += `<button class="mini ymo" data-m="${m}"><div class="mn">${cap(MESES[m]).slice(0,3)}</div><div class="g">`;
      const off=(new Date(y,m,1).getDay()+6)%7; for(let i=0;i<off;i++) h+=`<span style="background:none"></span>`;
      const n=new Date(y,m+1,0).getDate(); const mt={};
      for(let d=1; d<=n; d++){
        const r=db.days[iso(new Date(y,m,d))];
        if(r && Object.keys(r.emos).length){
          count++; Object.entries(r.emos).filter(([id])=>emo(id)).forEach(([id,v])=>{ tot[id]=(tot[id]||0)+v; mt[id]=(mt[id]||0)+v; allW+=v; if(emo(id).pos>0) posW+=v; });
          h += `<span class="${isBday(new Date(y,m,d))?"bd":""}" style="background:${watercolor(r.emos)}"></span>`;
        } else h += `<span class="${isBday(new Date(y,m,d))?"bd":""}"></span>`;
      }
      h += `</div></button>`;
      const best = Object.entries(mt).sort((a,b)=>b[1]-a[1])[0];
      strip.push(best?emo(best[0]).c:"var(--sunk)");
    }
    h += `</div>`;
    const top = Object.entries(tot).sort((a,b)=>b[1]-a[1]).slice(0,4);
    const sum = `<div class="card"><div class="label">El color de cada mes</div><div class="yearstrip">${strip.map(c=>`<span style="background:${c}"></span>`).join("")}</div>
      <div style="display:flex;gap:18px;flex-wrap:wrap;font-weight:800"><span><span style="font-family:var(--display);font-size:1.6rem">${count}</span> días registrados</span><span><span style="font-family:var(--display);font-size:1.6rem">${allW?Math.round(posW/allW*100):0}%</span> emociones buenas</span></div>
      ${top.length?`<div class="monthsum">${top.map(([id])=>`<span class="pill" style="--c:${emo(id).c}"><i></i>${emo(id).n}</span>`).join("")}</div>`:""}</div>`;
    const dn = feat("quesito")?yearDonut(y):"";
    body.innerHTML = h + dn + (dn&&feat("estadisticas")?`<button class="btn ghost wide morestats" id="moreStats">Ver más estadísticas</button>`:"");
    const ms=document.getElementById("moreStats"); if(ms) ms.onclick=()=>{ STAT_P=y; show("ajustes"); renderAjustes(); document.getElementById("statsRow").click(); };
    body.querySelectorAll(".mini").forEach(b=>b.onclick=()=>{ calMonth=new Date(y,+b.dataset.m,1); calMode="mes"; renderCal(); });
    wireDonut(body);
  }
}
document.getElementById("segMes").onclick=()=>{ calMode="mes"; renderCal(); };
document.getElementById("segAno").onclick=()=>{ calMode="ano"; calYear=calMonth.getFullYear(); renderCal(); };
document.getElementById("calPrev").onclick=()=>{ if(calMode==="mes") calMonth.setMonth(calMonth.getMonth()-1); else calYear--; renderCal(); };
document.getElementById("calNext").onclick=()=>{ if(calMode==="mes") calMonth.setMonth(calMonth.getMonth()+1); else calYear++; renderCal(); };
const calShift=dir=>{ if(calMode==="mes") calMonth.setMonth(calMonth.getMonth()+dir); else calYear+=dir; };
attachSwipe(document.getElementById("calWrap"),{
  stage:()=>document.getElementById("calBody"),
  width:()=>document.getElementById("calWrap").clientWidth,
  canGo:dir=> dir<0 || (calMode==="mes" ? !(calMonth.getFullYear()===today.getFullYear()&&calMonth.getMonth()===today.getMonth()) : calYear<today.getFullYear()),
  peek:dir=>{ const pm=new Date(calMonth), py=calYear; calShift(dir);
    const el=document.createElement("div"); el.className="calpeek"; calTarget=el; renderCal(); calTarget=null;
    calMonth=pm; calYear=py; document.getElementById("calWrap").appendChild(el); return el; },
  commit:dir=>{ calShift(dir); renderCal(); }
});

// Hoja de un día: sólo lectura + botón editar
function dayHTML(k){
  const r = db.days[k], d = parse(k), arr = feat("flechasdia"), canN = dayStep(k,1)<=iso(today);
  const title = cap(d.toLocaleDateString("es-ES",{weekday:"long",day:"numeric",month:"long"}));
  let h = `<div class="head"><div><div class="label">${d.getFullYear()}</div><h1>${title}</h1></div>${arr?`<div class="arrows dayarrows"><button data-day="-1" aria-label="Día anterior">‹</button><button data-day="1" aria-label="Día siguiente" ${canN?"":"disabled"}>›</button></div>`:""}<button class="iconbtn" data-close aria-label="Cerrar">✕</button></div>`;
  if(r && (Object.keys(r.emos).length || r.phys.length)){
    if(Object.keys(r.emos).length) h += `<div class="orbwrap"><div class="orb sm" style="background:${gradient(r.emos,135)}"></div><div class="orbtxt">${mixName(r.emos)}</div></div>`;
    if(Object.keys(r.emos).length) h += `<div class="card">${Object.entries(r.emos).sort((a,b)=>b[1]-a[1]).map(([id,v])=>`<div class="ro-emo" style="--c:${emo(id).c}"><span class="e">${emo(id).f}</span><span>${emo(id).n}</span><span class="dots">${[1,2,3,4,5].map(i=>`<button tabindex="-1" disabled class="${i<=v?"on":""}" style="cursor:default"></button>`).join("")}</span></div>`).join("")}</div>`;
    if(r.phys.length) h += `<div class="chips">${r.phys.map(p=>{const x=PHYS.find(q=>q.id===p);return `<span class="pill">${x.i} ${x.n}</span>`}).join("")}</div>`;
    h += `<div class="card"><div class="label">Con quién</div>${r.people.length?`<div class="chips">${r.people.map(p=>`<span class="pill">${p}</span>`).join("")}</div>`:`<p class="note">No quedaste con nadie.</p>`}</div>`;
    if(feat("compartir")&&(r.acts||[]).length) h += `<div class="card"><div class="label">Qué hiciste</div><div class="chips">${r.acts.map(a=>ACTS.find(x=>x.id===a)).filter(Boolean).map(x=>`<span class="pill">${x.i} ${esc(x.n)}</span>`).join("")}</div></div>`;
    if(r.note) h += `<div class="card"><div class="label">Nota</div><div>${r.note.replace(/</g,"&lt;")}</div></div>`;
  } else h += `<p class="note">No rellenaste este día.</p>`;
  h += `<button class="btn ghost wide" data-edit>${r?"Editar":"Rellenar"} este día</button>`;
  return h;
}
const dayStep=(k,n)=>{ const d=parse(k); return iso(new Date(d.getFullYear(),d.getMonth(),d.getDate()+n)); };
function openDay(k){
  const host = document.getElementById("sheetHost"), arr = feat("flechasdia");
  host.innerHTML = `<div class="sheetbg" id="sheetBg"><div class="sheet" role="dialog" aria-modal="true"><div class="daywrap"><div class="daybody"></div></div></div></div>`;
  const sheet=host.querySelector(".sheet"), wrap=host.querySelector(".daywrap"), body=host.querySelector(".daybody");
  if(arr) sheet.classList.add("dayfix");   // altura fija: al pasar de día la cabecera no se mueve; si no cabe, se desplaza
  const close=()=>host.innerHTML="";
  const paint=k2=>{ k=k2; body.innerHTML=dayHTML(k); sheet.scrollTop=0;
    body.querySelector("[data-close]").onclick=close;
    body.querySelector("[data-edit]").onclick=()=>{ close(); setEditDate(parse(k)); show("hoy"); };
    body.querySelectorAll("[data-day]").forEach(b=>b.onclick=()=>go(+b.dataset.day)); };
  // al cambiar de día, el calendario de detrás también se pone en ese mes
  const go=n=>{ const k2=dayStep(k,n); if(n>0&&k2>iso(today)) return; const d2=parse(k2);
    if(calMode==="mes"&&(d2.getMonth()!==calMonth.getMonth()||d2.getFullYear()!==calMonth.getFullYear())){ calMonth=new Date(d2.getFullYear(),d2.getMonth(),1); renderCal(); }
    paint(k2); };
  paint(k);
  document.getElementById("sheetBg").onclick=e=>{ if(e.target.id==="sheetBg") close(); };
  if(arr) attachSwipe(wrap,{ stage:()=>body, width:()=>wrap.clientWidth,
    canGo:dir=>dir<0||dayStep(k,1)<=iso(today),
    peek:dir=>{ const el=document.createElement("div"); el.className="daypeek"; el.innerHTML=dayHTML(dayStep(k,dir)); wrap.appendChild(el); return el; },
    commit:dir=>{ body.style.transition="none"; body.style.transform=""; go(dir); } });
}


// ===== Quesito del año (novedad en prueba) =====
// Cada día se reparte entre sus emociones según su intensidad; la leyenda dice en cuántos días apareció cada una.
function yearDonut(y){ return emoDonut(k=>k.startsWith(y+"-"),`Tu ${y} en emociones`); }
function emoDonut(inPeriod,title){
  const w={}, d={}; let n=0;
  Object.entries(db.days).forEach(([k,r])=>{ if(!inPeriod(k)) return; const es=Object.entries(r.emos||{}).filter(([id,v])=>emo(id)&&v>0); if(!es.length) return;
    n++; const t=es.reduce((a,[,v])=>a+v,0); es.forEach(([id,v])=>{ const id2=emo(id).id||id; w[id2]=(w[id2]||0)+v/t; d[id2]=(d[id2]||0)+1; }); });
  if(n<3) return "";
  const rk=Object.entries(w).sort((a,b)=>b[1]-a[1]);   // todas las emociones, aunque sean muy pequeñas
  const R=80, SW=30; let a0=-Math.PI/2, paths="";
  rk.forEach(([id,v],i)=>{ const a1=a0+v/n*2*Math.PI, g=rk.length>1?Math.min(.012,(v/n*2*Math.PI)/4):0, c=id==="__otras"?"#8f8a80":emo(id).c;
    if(rk.length===1) paths+=`<circle cx="100" cy="100" r="${R}" stroke="${c}" stroke-width="${SW}" fill="none" data-i="${i}"/>`;
    else { const x0=100+R*Math.cos(a0+g), y0=100+R*Math.sin(a0+g), x1=100+R*Math.cos(a1-g), y1=100+R*Math.sin(a1-g);
      paths+=`<path d="M${x0.toFixed(1)} ${y0.toFixed(1)}A${R} ${R} 0 ${a1-a0>Math.PI?1:0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}" stroke="${c}" stroke-width="${SW}" fill="none" data-i="${i}"/>`; }
    a0=a1; });
  const items=rk.map(([id,v])=>({id, nm:id==="__otras"?"Otras":gx(emo(id).n), c:id==="__otras"?"#8f8a80":emo(id).c, pct:v/n*100<1?"<1":Math.round(v/n*100), days:id==="__otras"?null:d[id], pose:id==="__otras"?"hola":(typeof POSE!=="undefined"&&POSE[id])||({genial:"estrellas",feliz:"fiesta",orgullosa:"estrellas",querida:"carino",tranquila:"calma",normal:"hola",aburrida:"dormido",rara:"guino",ansiosa:"triste",estresada:"enfado",frustrada:"enfado",enfadada:"enfado",triste:"triste",mierda:"triste"})[id]||"hola"}));
  return `<div class="card donutcard" data-items="${esc(JSON.stringify(items))}"><div class="label">${esc(title)}</div>
    <div class="donut"><svg viewBox="0 0 200 200" aria-hidden="true">${paths}</svg><div class="dc"><img alt="" src="mascot/${items[0].pose}.webp"><b>${items[0].pct}%</b><span>${esc(items[0].nm)}</span></div></div>
    <div class="dlg">${items.map((it,i)=>`<button class="dli${i===0?" on":""}" data-i="${i}"><i style="background:${it.c}"></i><span>${esc(it.nm)}</span><b>${it.pct}%</b>${it.days!=null?`<small>${it.days} ${it.days===1?"día":"días"}</small>`:"<small></small>"}</button>`).join("")}</div></div>`;
}
function wireDonut(root){ const c=root.querySelector(".donutcard"); if(!c) return; let items=[]; try{ items=JSON.parse(c.dataset.items); }catch(e){ return; }
  const sel=i=>{ const it=items[i]; if(!it) return; const dc=c.querySelector(".dc"); dc.querySelector("img").src=`mascot/${it.pose}.webp`; dc.querySelector("b").textContent=it.pct+"%"; dc.querySelector("span").textContent=it.nm;
    c.querySelectorAll(".dli").forEach(b=>b.classList.toggle("on",+b.dataset.i===i)); c.querySelectorAll("svg [data-i]").forEach(p=>p.classList.toggle("dim",+p.dataset.i!==i)); };
  c.querySelectorAll(".dli,svg [data-i]").forEach(el=>el.addEventListener("click",e=>{ e.stopPropagation(); sel(+el.dataset.i); })); }
