// Ajustes y sus submenús
// Se cargan en orden desde index.html y comparten variables globales (scripts clásicos).
// ================= AJUSTES =================
function renderAjustes(){ try{ paintStatsRow(); }catch(e){}
  document.getElementById("remindAt").value=db.remindAt;
  document.getElementById("remindToggle").textContent=REMIND_ON?"Desactivar recordatorio":"Activar recordatorio";
  document.getElementById("remindToggle").className=REMIND_ON?"btn ghost":"btn";
  document.getElementById("remindTest").hidden=!REMIND_ON;
  document.getElementById("remindNote").textContent = REMIND_ON ? `Activado: te aviso a las ${db.remindAt} si aún no has rellenado el día.` : (isIOS&&!standalone ? "En iPhone, instala primero la app (Compartir → Añadir a pantalla de inicio) para poder recibir avisos." : "Te mando una notificación a esta hora si aún no has rellenado el día.");
  document.getElementById("accEmail").textContent=USER?USER.email:"";
  document.getElementById("setShareBday").checked=!PROFILE||PROFILE.share_bday!==false;
  { const on=feat("compartir"); document.querySelectorAll("[data-share]").forEach(e=>e.hidden=!on); document.getElementById("privOld").hidden=on; document.getElementById("privNew").hidden=!on;
    document.getElementById("setShareActs").checked=!!(PROFILE&&PROFILE.share_acts); document.getElementById("setSharePhys").checked=!!(PROFILE&&PROFILE.share_phys); }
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

// ===== Estadísticas (novedad en prueba) =====
let STAT_P=null, STAT_ACT="n", STAT_ALL=false;   // año elegido ("all" = todo), orden de actividades, ver todas
function statGood(r){ let p=0,w=0; Object.entries(r.emos||{}).forEach(([id,v])=>{ if(emo(id)){ w+=v; p+=emoVal(id)*v; } }); return w?p/w:0; }
function paintStatsRow(){ const r=document.getElementById("statsRow"); if(r) r.hidden=!feat("estadisticas"); }
function renderStats(){
  const years=[...new Set(Object.keys(db.days).filter(k=>Object.keys(db.days[k].emos||{}).length).map(k=>+k.slice(0,4)))].sort((a,b)=>b-a);
  if(STAT_P==null) STAT_P=years.includes(today.getFullYear())?today.getFullYear():(years[0]||today.getFullYear());
  const ys=document.getElementById("statYears"), L=[...years.slice().reverse(),"all"], ix=Math.max(0,L.findIndex(v=>String(v)===String(STAT_P)));
  ys.innerHTML=`<button class="yb" data-d="-1" aria-label="Anterior" ${ix<=0?"disabled":""}>‹</button><b>${STAT_P==="all"?"Todos los años":STAT_P}</b><button class="yb" data-d="1" aria-label="Siguiente" ${ix>=L.length-1?"disabled":""}>›</button>`;
  ys.querySelectorAll(".yb").forEach(b=>b.onclick=()=>{ const j=ix+ +b.dataset.d; if(L[j]==null) return; STAT_P=L[j]; renderStats(); });
  const inP=k=>STAT_P==="all"||k.startsWith(STAT_P+"-");
  const E=Object.entries(db.days).filter(([k,r])=>inP(k)&&Object.keys(r.emos||{}).length).sort((a,b)=>a[0]<b[0]?-1:1);
  const B=document.getElementById("statBody");
  if(E.length<3){ B.innerHTML=`<div class="card"><p class="note">Aún hay muy pocos días apuntados en este periodo.</p></div>`; return; }
  const n=E.length, good=E.filter(([,r])=>statGood(r)>0).length, gPct=Math.round(good/n*100);
  // racha más larga de días seguidos apuntados
  let best=0,run=0,prev=null; E.forEach(([k])=>{ const d=parse(k); run=prev&&Math.round((d-prev)/864e5)===1?run+1:1; best=Math.max(best,run); prev=d; });
  const pctGood=arr=>arr.length?Math.round(arr.filter(([,r])=>statGood(r)>0).length/arr.length*100):0;
  const card=(t,h)=>`<div class="card stat"><div class="label">${t}</div>${h}</div>`;
  let h=`<div class="statnums"><div><b>${n}</b><small>días apuntados</small></div><div><b>${best}</b><small>racha más larga</small></div><div><b>${gPct}%</b><small>días buenos</small></div></div>`;
  // 2 · emociones
  h+=emoDonut(k=>inP(k), STAT_P==="all"?"Tus emociones":`Tus emociones en ${STAT_P}`);
  // 3 · actividades: cuántos días has hecho cada cosa, o qué te sienta mejor
  const A={}; E.forEach(([k,r])=>(r.acts||[]).forEach(a=>(A[a]=A[a]||[]).push([k,r])));
  const AL=Object.entries(A).map(([id,a])=>({A:ACTS.find(x=>x.id===id),n:a.length,p:pctGood(a)})).filter(x=>x.A);
  const byGood=STAT_ACT==="good", al=byGood?AL.filter(x=>x.n>=3).sort((a,b)=>b.p-a.p||b.n-a.n):AL.sort((a,b)=>b.n-a.n||b.p-a.p);
  const amx=Math.max(1,...al.map(x=>x.n)), ashow=STAT_ALL?al:al.slice(0,10);
  h+=card("Lo que haces", AL.length?`<div class="seg sseg"><button data-a="n" aria-pressed="${!byGood}">Más veces</button><button data-a="good" aria-pressed="${byGood}">% días buenos</button></div>
    ${al.length?`<div class="slist">${ashow.map(x=>{ const d=x.p-gPct, w=byGood?x.p:x.n/amx*100;
      return `<div class="srow bar"><span class="si">${x.A.i}</span><span><b>${esc(x.A.n)}</b><span class="hb"><span style="width:${Math.max(3,w)}%"></span></span></span><span class="sv">${byGood?`${x.p}%<small class="${d>=0?"up":"down"}">${d>=0?"+":""}${d}</small>`:`${x.n}<small>${x.n===1?"día":"días"}</small>`}</span></div>`; }).join("")}</div>
    ${al.length>10?`<button class="btn ghost smore" id="statMore">${STAT_ALL?"Ver menos":`Ver todas (${al.length})`}</button>`:""}
    ${byGood?`<p class="note" style="margin-top:8px">Qué parte de los días en que hiciste cada cosa fueron buenos, comparado con tu ${gPct}% de siempre. Solo cosas que has hecho 3 veces o más.</p>`:""}`
    :`<p class="note">Aún no hay nada que hayas hecho 3 veces o más.</p>`}`
    :`<p class="note">Apunta qué has hecho en tus días y aquí verás qué te sienta mejor.</p>`);
  // 4 · gente: cuántos días con cada persona y de qué colores fueron
  const P={}; E.forEach(([k,r])=>(r.people||[]).filter(x=>x!=="Otros").forEach(p=>(P[p]=P[p]||[]).push([k,r])));
  const ppl=Object.entries(P).map(([p,a])=>{ const w={}; a.forEach(([,r])=>{ const es=Object.entries(r.emos||{}).filter(([id,v])=>emo(id)&&v>0), t=es.reduce((x,[,v])=>x+v,0); es.forEach(([id,v])=>{ const i2=emo(id).id||id; w[i2]=(w[i2]||0)+v/t; }); });
    return {p,n:a.length,g:pctGood(a),w:Object.entries(w).sort((x,y)=>emoVal(y[0])-emoVal(x[0]))}; }).sort((a,b)=>b.n-a.n);
  const pmx=Math.max(1,...ppl.map(x=>x.n)), sunny=ppl.filter(x=>x.n>=4).sort((a,b)=>b.g-a.g)[0];
  h+=card("Con quién has estado", ppl.length?`<div class="slist">${ppl.slice(0,8).map(x=>`<div class="srow bar"><span class="si av">${esc(x.p[0].toUpperCase())}</span><span><b>${esc(x.p)}</b><span class="hb hbe" style="width:${Math.max(8,x.n/pmx*100)}%">${x.w.map(([id,v])=>`<span style="flex:${v};background:${emo(id).c}"></span>`).join("")}</span></span><span class="sv">${x.n}<small>${x.n===1?"día":"días"}</small></span></div>`).join("")}</div>
    <p class="note" style="margin-top:8px">Cada barra lleva los colores de lo que sentiste los días que estuviste con esa persona.${sunny?` Tus mejores días, con <b>${esc(sunny.p)}</b>: ${sunny.g}% fueron buenos.`:""}</p>`
    :`<p class="note">Apunta con quién estás y aquí verás con quién más compartes tus días.</p>`);
  // 5 · semana
  const wd=[1,2,3,4,5,6,0].map(d=>{ const a=E.filter(([k])=>parse(k).getDay()===d); return {d,n:a.length,g:pctGood(a)}; });
  const ok=wd.filter(x=>x.n), mx=Math.max(...ok.map(x=>x.g),1), mn=Math.min(...ok.map(x=>x.g),0), bw=wd.filter(x=>x.n>=2).sort((a,b)=>b.g-a.g)[0];
  h+=card("Tu semana",`<div class="swk">${wd.map((x,i)=>`<div><span class="sb" style="height:${x.n?20+(x.g-mn)/((mx-mn)||1)*80:4}%;${bw&&x.d===bw.d?"background:var(--fg)":""}"></span><small>${"LMXJVSD"[i]}</small><em>${x.n?x.g+"%":"–"}</em></div>`).join("")}</div>${bw?`<p class="note" style="margin-top:8px">Los <b>${DIAS[bw.d].toLowerCase().replace(/s$/,"")}s</b> son tus mejores días.</p>`:""}`);
  // 6 · mes a mes
  const wx=a=>{ const p=Math.round((Math.max(-1,Math.min(1,a))+1)*50); return [p, p>=85?"☀️":p>=70?"🌤️":p>=58?"⛅":p>=46?"🌥️":p>=34?"☁️":p>=20?"🌧️":"🌩️"]; };
  const M={}; E.forEach(([k,r])=>{ const mk=k.slice(0,7); (M[mk]=M[mk]||[]).push(r); });
  const mks=STAT_P==="all"?Object.keys(M).sort().slice(-12):Array.from({length:12},(_,i)=>`${STAT_P}-${String(i+1).padStart(2,"0")}`);
  const mdat=mks.map(mk=>{ const a=M[mk]; if(!a||!a.length) return {mk}; const [p,ic]=wx(a.reduce((x,r)=>x+statGood(r),0)/a.length), w={};
    a.forEach(r=>Object.entries(r.emos||{}).forEach(([id,v])=>{ if(emo(id)&&v>0){ const i2=emo(id).id||id; w[i2]=(w[i2]||0)+v; } }));
    const top=Object.entries(w).sort((x,y)=>y[1]-x[1])[0]; return {mk,p,ic,c:top?emo(top[0]).c:"var(--muted)",n:a.length}; });
  const bestM=mdat.filter(x=>x.n>=5).sort((a,b)=>b.p-a.p)[0];
  h+=card(STAT_P==="all"?"Tus últimos meses":"Mes a mes",`<div class="smo2"><span class="mid"></span>${mdat.map(x=>`<div><span class="mt">${x.p!=null?`<span class="mb" style="height:${Math.max(4,x.p)}%;background:${x.c}"><b>${x.p}</b></span><em style="bottom:calc(${Math.max(4,x.p)}% + 3px)">${x.ic}</em>`:`<span class="mb none"></span>`}</span><small>${MESES[+x.mk.slice(5,7)-1].slice(0,1).toUpperCase()}</small></div>`).join("")}</div>
    <p class="note" style="margin-top:8px">Nota de 0 a 100 según lo bueno o malo que fue cada mes; el color es la emoción que más sentiste.${bestM?` Tu mejor mes: <b>${MESES[+bestM.mk.slice(5,7)-1].toLowerCase()}</b>.`:""}</p>`);
  // 7 · cuerpo
  const ph=id=>E.filter(([,r])=>(r.phys||[]).includes(id)).length, sick=ph("enferma"), tired=ph("cansada"), regla=ph("regla");
  if(sick||tired||regla) h+=card("Tu cuerpo",`<div class="statnums">${sick?`<div><b>${sick}</b><small>días enferm${gx("{a}")}</small></div>`:""}${tired?`<div><b>${tired}</b><small>días cansad${gx("{a}")}</small></div>`:""}${regla?`<div><b>${regla}</b><small>días con la regla</small></div>`:""}</div>`);
  // 8 · a qué hora sueles apuntar
  const hrs=E.map(([k,r])=>r.filled_at?new Date(r.filled_at):null).filter(d=>d&&!isNaN(d)).map(d=>d.getHours()+d.getMinutes()/60);
  if(hrs.length>=5){ const s=hrs.map(x=>x<5?x+24:x).sort((a,b)=>a-b), med=s[Math.floor(s.length/2)]%24, hh=Math.floor(med), mm=Math.round((med-hh)*4)*15;
    h+=card("Una curiosidad",`<p class="scur">Sueles apuntar tu día sobre las <b>${String(hh).padStart(2,"0")}:${String(mm%60).padStart(2,"0")}</b>.</p>`); }
  B.innerHTML=h; if(typeof wireDonut==="function") wireDonut(B);
  B.querySelectorAll(".sseg button").forEach(b=>b.onclick=()=>{ STAT_ACT=b.dataset.a; STAT_ALL=false; renderStats(); });
  const mo=document.getElementById("statMore"); if(mo) mo.onclick=()=>{ STAT_ALL=!STAT_ALL; renderStats(); };
}
document.getElementById("statsRow").addEventListener("click",()=>setTimeout(renderStats,0));
