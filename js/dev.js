// Herramientas de desarrollador (solo funcionan con la cuenta de desarrollador: lo comprueba el servidor)
// Se cargan en orden desde index.html y comparten variables globales (scripts clásicos).
// --- Desarrollador: fechas del MoodRecap para todo el mundo ---
const toLocalInput=d=>new Date(d.getTime()-d.getTimezoneOffset()*6e4).toISOString().slice(0,16);
function paintRecapDev(){ const a=document.getElementById("rcStart"), b=document.getElementById("rcEnd"); if(document.activeElement!==a) a.value=toLocalInput(RECAP_CFG.start); if(document.activeElement!==b) b.value=toLocalInput(RECAP_CFG.end); }
async function saveRecapDates(st,en){ const {error}=await sb.rpc("dev_set_recap",{p_start:st.toISOString(),p_end:en.toISOString()});
  if(error){ toast("No se ha podido guardar: "+error.message); return; }
  await loadRecapCfg(); renderAjustes(); if(typeof renderRecapSlot==="function") renderRecapSlot(); toast("Fechas del MoodRecap guardadas"); }
// --- Desarrollador: gestionar recaps (cuál ven todos y a quién se le enseña ya) ---
document.getElementById("rcManage").onclick=async()=>{
  const opts=(v,def)=>(def?`<option value="">Por defecto</option>`:"")+RECAPS.map(r=>`<option value="${r.f}"${r.f===v?" selected":""}>${r.n} · ${r.f}</option>`).join("");
  const {host,close}=sheet(`<div class="fhead"><div><h1>Recaps</h1><div class="fsub">A quién se lo enseñas ya</div></div><button class="iconbtn" data-close aria-label="Cerrar">✕</button></div>
    ${RECAPS.length>1?`<div class="card"><h2>Recap por defecto</h2><select id="rmDef" class="sel">${opts(RECAP_FILE)}</select><button class="btn ghost" id="rmDefSave" style="margin-top:8px">Usar para todos</button></div>`:""}
    <div class="card"><h2>Por cuenta</h2><input type="text" id="rmQ" style="width:100%" placeholder="Nombre o email" autocomplete="off"><div id="rmList" class="slist" style="margin-top:8px"><p class="note">Cargando…</p></div></div>`);
  if(host.querySelector("#rmDefSave")) host.querySelector("#rmDefSave").onclick=async()=>{ const f=host.querySelector("#rmDef").value; const {error}=await sb.rpc("dev_set_recap_file",{p_file:f});
    if(error){ toast("Error: "+error.message); return; } RECAP_FILE=f; try{ localStorage.setItem("mood-recap-file",f); }catch(e){} toast("Recap por defecto: "+f); };
  const {data,error}=await sb.rpc("dev_list_recap_users"); const L=host.querySelector("#rmList");
  if(error){ L.innerHTML=`<p class="note">No se han podido cargar las cuentas</p>`; return; }
  const paint=()=>{ const q=norm(host.querySelector("#rmQ").value.trim());
    L.innerHTML=data.filter(u=>!q||norm((u.name||"")+" "+(u.email||"")).includes(q)).map(u=>`<div class="rmrow" data-id="${u.id}" style="padding:10px 0;border-top:1px solid var(--line)">
      <b>${esc(u.name||"Sin nombre")}${u.id===USER.id?" (tú)":""}</b> <small style="color:var(--muted)">${esc(u.email||"")}</small>
      <div style="display:flex;gap:8px;align-items:center;margin-top:6px;flex-wrap:wrap">
        <label style="display:flex;gap:6px;align-items:center;font-size:.9rem"><input type="checkbox" class="rmF"${u.recap_force?" checked":""}> Enseñarle el recap ya</label>
        <select class="sel rmS" style="flex:1;min-width:140px"${RECAPS.length>1?"":" hidden"}>${opts(u.recap_file||"",true)}</select></div>
      <details style="margin-top:8px"><summary style="cursor:pointer;font-size:.88rem;font-weight:700">Dedicatoria${u.recap_note?" ✓":""}</summary>
        <textarea class="rmN" rows="5" style="width:100%;box-sizing:border-box;margin-top:6px" placeholder="Un mensaje tuyo al final de su MoodRecap. Solo lo ve esta cuenta.">${esc(u.recap_note||"")}</textarea>
        <button class="btn ghost rmNs" style="margin-top:6px">Guardar dedicatoria</button></details></div>`).join("")||`<p class="note">Nadie con ese nombre.</p>`;
    L.querySelectorAll(".rmrow").forEach(r=>{ const u=data.find(x=>x.id===r.dataset.id), save=async()=>{
        u.recap_force=r.querySelector(".rmF").checked; u.recap_file=r.querySelector(".rmS").value||null;
        const {error}=await sb.rpc("dev_set_user_recap",{target:u.id,p_force:u.recap_force,p_file:u.recap_file});
        if(error) toast("Error: "+error.message); else { toast(`Guardado para ${u.name||u.email}`); if(u.id===USER.id){ PROFILE.recap_force=u.recap_force; PROFILE.recap_file=u.recap_file; } } };
      r.querySelector(".rmF").onchange=save; r.querySelector(".rmS").onchange=save;
      r.querySelector(".rmNs").onclick=async()=>{ const v=r.querySelector(".rmN").value; const {error}=await sb.rpc("dev_set_recap_note",{target:u.id,p_note:v});
        if(error) toast("Error: "+error.message); else { u.recap_note=v.trim()||null; toast(v.trim()?`Dedicatoria guardada para ${u.name||u.email}`:"Dedicatoria quitada"); if(u.id===USER.id) PROFILE.recap_note=u.recap_note; } }; }); };
  host.querySelector("#rmQ").oninput=paint; paint(); };
document.getElementById("rcSave").onclick=()=>{ const st=new Date(document.getElementById("rcStart").value), en=new Date(document.getElementById("rcEnd").value);
  if(isNaN(st)||isNaN(en)||en<=st){ toast("Revisa las fechas: el final tiene que ir después del inicio"); return; } saveRecapDates(st,en); };
document.getElementById("rcNow").onclick=()=>{ const en=RECAP_CFG.end>new Date()?RECAP_CFG.end:addDays(new Date(),14); saveRecapDates(new Date(),en); };
// --- Desarrollador: asignar los datos de Paula a cualquier cuenta que haya entrado con Google ---
let devUsers=[];
async function loadDevUsers(){ const sel=document.getElementById("devUser");
  const {data,error}=await sb.rpc("dev_list_users"); if(error){ sel.innerHTML=`<option>No se han podido cargar</option>`; return; }
  devUsers=data; const prev=sel.value;
  sel.innerHTML=data.map(u=>`<option value="${u.id}">${(u.name?u.name+" · ":"")+u.email}${u.id===USER.id?" (tú)":""}</option>`).join("");
  if(data.some(u=>u.id===prev)) sel.value=prev; else sel.value=USER.id; devInfo(); }
function devInfo(){ const u=devUsers.find(x=>x.id===document.getElementById("devUser").value); document.getElementById("devUserInfo").textContent=u?`${u.days} días registrados, ${u.demo_days} de ellos de Paula.`:""; }
document.getElementById("devUser").onchange=devInfo;
document.querySelectorAll("#paulaYears .chip").forEach(b=>b.onclick=()=>b.setAttribute("aria-pressed",b.getAttribute("aria-pressed")!=="true"));
const paulaSel=()=>[...document.querySelectorAll('#paulaYears .chip[aria-pressed="true"]')].map(b=>+b.dataset.y);
document.getElementById("importDemo").onclick=async()=>{ const id=document.getElementById("devUser").value, u=devUsers.find(x=>x.id===id); if(!u) return;
  const ys=paulaSel(); if(!ys.length){ toast("Elige al menos un año"); return; }
  toast("Asignando…"); const {data,error}=await sb.rpc("dev_assign_dataset",{target:id,p_name:"paula",years:ys,ppl:PAULA_PPL});
  if(error){ toast("Error: "+error.message); return; }
  toast(`${data} días de Paula (${ys.join(", ")}) asignados a ${u.name||u.email}`); if(id===USER.id) await loadAll(); loadDevUsers(); };
document.getElementById("clearDemo").onclick=async()=>{ const id=document.getElementById("devUser").value, u=devUsers.find(x=>x.id===id); if(!u) return;
  const ys=paulaSel(); if(!ys.length){ toast("Elige al menos un año"); return; }
  const {data,error}=await sb.rpc("dev_clear_demo_years",{target:id,years:ys}); if(error){ toast("Error: "+error.message); return; }
  toast(`${data} días de Paula quitados a ${u.name||u.email}`); if(id===USER.id) await loadAll(); loadDevUsers(); };
// --- Desarrollador: datos de prueba en tu propia cuenta ---
document.getElementById("devRandom").onclick=async()=>{
  if(!confirm("¿Rellenar con días aleatorios todos los días vacíos del último año?")) return;
  const pick=a=>a[Math.floor(Math.random()*a.length)], mood=Math.random();
  const P=EMOS.filter(e=>e.pos>0&&!e.only), N=EMOS.filter(e=>e.pos<=0), ppl=db.people.length?db.people:["Ana","Leo","Mar"];
  const rows=[];
  for(let d=1; d<=365; d++){ const k=iso(addDays(today,-d)); if(db.days[k]||Math.random()<.08) continue;
    const emos={}, n=1+Math.floor(Math.random()*Math.random()*3);
    for(let j=0;j<n;j++) emos[pick(Math.random()<.45+mood*.35?P:N).id]=1+Math.floor(Math.random()*5);
    const r={emos,phys:Math.random()<.2?[pick(PHYS).id]:[],people:Math.random()<.5?[...new Set([pick(ppl),...(Math.random()<.3?[pick(ppl)]:[])])]:[],note:"",acts:Math.random()<.4?[pick(ACTS).id]:[],demo:true};
    db.days[k]=r; rows.push({user_id:USER.id,day:k,emos:r.emos,phys:r.phys,people:r.people,note:"",acts:r.acts,demo:true,updated_at:new Date().toISOString()}); }
  persist(); toast(`Creando ${rows.length} días…`);
  for(let j=0;j<rows.length;j+=200){ const {error}=await sb.from("days").upsert(rows.slice(j,j+200)); if(error){ toast("Error: "+error.message); return; } }
  toast(`${rows.length} días aleatorios creados`); if(typeof renderCal==="function") renderCal(); };
{ const pm=new Date(today.getFullYear(),today.getMonth()-1,1); document.getElementById("devMonthPick").value=`${pm.getFullYear()}-${String(pm.getMonth()+1).padStart(2,"0")}`; }
document.getElementById("devMonth").onclick=async()=>{ const v=document.getElementById("devMonthPick").value; if(!v) return; const [y,m]=v.split("-").map(Number);
  await loadRecap(); openMonthRecap(y,m-1); };
// Desarrollador: buscar a cualquier persona, ver sus amuletos y borrar los que elijas
document.getElementById("devAmuClear").onclick=async()=>{
  if(!devUsers.length){ const {data}=await sb.rpc("dev_list_users"); devUsers=data||[]; }
  const {host,close}=sheet(`<div class="fhead"><div><h1>Amuletos</h1><div class="fsub">Busca a alguien para ver los suyos</div></div><button class="iconbtn" data-close aria-label="Cerrar">✕</button></div>
    <input type="text" id="daQ" style="width:100%;margin-top:10px" placeholder="Nombre, @usuario o email" autocomplete="off">
    <div class="dalist" id="daList"></div><div id="daAmu"></div>`);
  const q=host.querySelector("#daQ"), list=host.querySelector("#daList"), box=host.querySelector("#daAmu");
  const label=u=>`${esc(u.name||"Sin nombre")}${u.id===USER.id?" (tú)":""}<small>${esc(u.handle?"@"+u.handle+" · ":"")}${esc(u.email||"")}</small>`;
  const paintList=()=>{ const t=norm(q.value.trim()); const r=devUsers.filter(u=>!t||norm([u.name,u.handle,u.email].join(" ")).includes(t)).slice(0,30);
    list.innerHTML=r.map(u=>`<button class="darow" data-id="${u.id}">${label(u)}</button>`).join("")||'<p class="note">Nadie coincide.</p>';
    list.querySelectorAll(".darow").forEach(b=>b.onclick=()=>pick(devUsers.find(u=>u.id===b.dataset.id))); };
  async function pick(u){ list.innerHTML=`<button class="darow sel" id="daBack">${label(u)}<i>cambiar</i></button>`; list.querySelector("#daBack").onclick=()=>{ box.innerHTML=""; paintList(); };
    box.innerHTML='<p class="note">Cargando…</p>';
    const [{data,error}]=await Promise.all([sb.rpc("dev_list_amulets",{target:u.id}),loadRecap()]);
    if(error){ box.innerHTML=`<p class="note">Error: ${esc(error.message)}</p>`; return; }
    const addBtn=`<button class="btn wide ghost" id="daAdd">Añadir amuleto</button>`;
    if(!data.length){ box.innerHTML='<p class="note">No tiene amuletos.</p>'+addBtn; box.querySelector("#daAdd").onclick=()=>addAmu(u); return; }
    box.innerHTML=addBtn+`<div class="amugrid">${data.map(a=>`<button class="amucell" data-y="${a.year}" aria-pressed="false">${AMU.svg(a.key,a.c1,a.c2,false)}<b>${esc(archInfo(a.key,u.gender)[0])}</b><small>${a.year}</small></button>`).join("")}</div>
      <button class="btn wide danger" id="daDel" disabled>Borrar seleccionados</button>`;
    const del=box.querySelector("#daDel"), sel=()=>[...box.querySelectorAll('.amucell[aria-pressed="true"]')].map(b=>+b.dataset.y);
    box.querySelectorAll(".amucell").forEach(b=>b.onclick=()=>{ b.setAttribute("aria-pressed",b.getAttribute("aria-pressed")!=="true"); const n=sel().length; del.disabled=!n; del.textContent=n?`Borrar ${n} amuleto${n>1?"s":""}`:"Borrar seleccionados"; });
    box.querySelector("#daAdd").onclick=()=>addAmu(u);
    del.onclick=async()=>{ const ys=sel(); if(!ys.length||!confirm(`¿Borrar ${ys.length} amuleto${ys.length>1?"s":""} de ${u.name||u.email}? No se puede deshacer.`)) return;
      const {data:n,error:e}=await sb.rpc("dev_delete_amulets",{target:u.id,years:ys}); if(e){ toast("Error: "+e.message); return; }
      toast(`${n} amuleto${n!==1?"s":""} borrado${n!==1?"s":""}`); pick(u); }; }
  // añadir: eliges año y tipo; los colores salen de la emoción típica de cada familia
  function addAmu(u){ const FC={L:"feliz",G:"querida",C:"tranquila",R:"rara",T:"estresada",F:"enfadada",N:"triste"};
    const col=k=>[emo(FC[k[0]]).c, emo(FC[k[1]]).c], keys=Object.keys(TYPES);
    box.innerHTML=`<div class="label">Año</div><input type="number" id="daY" value="${new Date().getFullYear()}" min="2020" max="2100" style="width:100%">
      <div class="label" style="margin-top:12px">Tipo</div><div class="amugrid">${keys.map(k=>{ const [a,b]=col(k); return `<button class="amucell" data-k="${k}" aria-pressed="false">${AMU.svg(k,a,b,false)}<b>${esc(archInfo(k,u.gender)[0])}</b></button>`; }).join("")}</div>
      <div class="devrcb" style="position:sticky;bottom:0;background:var(--bg);padding:10px 0"><button class="btn ghost" id="daCancel">Cancelar</button><button class="btn" id="daSave" disabled>Añadir</button></div>`;
    let pickK=null; const save=box.querySelector("#daSave");
    box.querySelectorAll(".amucell").forEach(b=>b.onclick=()=>{ box.querySelectorAll(".amucell").forEach(x=>x.setAttribute("aria-pressed","false")); b.setAttribute("aria-pressed","true"); pickK=b.dataset.k; save.disabled=false; });
    box.querySelector("#daCancel").onclick=()=>pick(u);
    save.onclick=async()=>{ const y=+box.querySelector("#daY").value; if(!pickK||!(y>=2020&&y<=2100)) return toast("Elige un tipo y un año válido");
      const [a,b]=col(pickK); const {error}=await sb.rpc("dev_add_amulet",{target:u.id,p_year:y,p_key:pickK,p_c1:a,p_c2:b});
      if(error) return toast("Error: "+error.message); toast(`Amuleto ${y} añadido`); pick(u); }; }
  q.oninput=paintList; paintList(); setTimeout(()=>q.focus(),200); };
document.getElementById("setShareActs").onchange=e=>{ patchProfile({share_acts:e.target.checked}); toast(e.target.checked?"Tus amigos verán tus actividades":"Tus actividades quedan solo para ti"); };
document.getElementById("setSharePhys").onchange=e=>{ patchProfile({share_phys:e.target.checked}); toast(e.target.checked?"Tus amigos verán tu estado físico":"Tu estado físico queda solo para ti"); };
document.getElementById("setShareBday").onchange=e=>{ patchProfile({share_bday:e.target.checked}); toast(e.target.checked?"Tus amigos verán tu cumple":"Tu cumple queda solo para ti"); };
// Tu cuenta: nombre y cumpleaños se ven como texto; el lápiz abre la edición
function paintAccRows(){ const n=document.getElementById("nameTxt"), b=document.getElementById("bdayTxt"); if(!n) return;
  n.textContent=NAME||"Sin nombre"; const bd=PROFILE&&PROFILE.birthday;
  b.textContent=bd?new Date(bd+"T12:00").toLocaleDateString("es-ES",{day:"numeric",month:"long",year:"numeric"}):"Añadir tu cumpleaños"; b.classList.toggle("empty",!bd); }
document.getElementById("nameRow").onclick=()=>{ const row=document.getElementById("nameRow"), inp=document.getElementById("setName");
  row.hidden=true; inp.hidden=false; inp.value=NAME; inp.focus(); inp.select(); };
document.getElementById("setName").addEventListener("blur",e=>{ e.target.hidden=true; document.getElementById("nameRow").hidden=false; setTimeout(paintAccRows,50); });
document.getElementById("setName").addEventListener("keydown",e=>{ if(e.key==="Enter") e.target.blur(); });
document.getElementById("bdayRow").onclick=()=>{ const d=document.getElementById("setBday"); d.value=(PROFILE&&PROFILE.birthday)||"";
  try{ d.showPicker(); }catch(e){ d.focus(); d.click(); } };
document.getElementById("setBday").addEventListener("change",()=>setTimeout(paintAccRows,50));
document.getElementById("setBday").onchange=e=>{ const v=e.target.value; if(!v||new Date(v)>=new Date()) return toast("Esa fecha no cuadra"); patchProfile({birthday:v}); toast("Cumpleaños guardado 🎂"); };
document.getElementById("setName").onchange=e=>{ const v=e.target.value.trim(); if(!v){ e.target.value=NAME; return; } NAME=v; saveProfile(); toast("Nombre guardado"); };
document.querySelectorAll("#setGen button").forEach(b=>b.onclick=()=>{ GEN=b.dataset.g; applyGender(); saveProfile(); renderAjustes(); toast("Guardado"); });
const addP=()=>{ const i=document.getElementById("addPerson"), v=i.value.trim(); if(!v) return;
  if(db.people.some(p=>norm(p)===norm(v))){ toast(v+" ya está en tu gente"); return; } db.people.push(v); i.value=""; saveProfile(); renderAjustes(); toast(v+" añadido a tu gente"); };
document.getElementById("addPersonBtn").onclick=addP;
document.getElementById("addPerson").onkeydown=e=>{ if(e.key==="Enter"){ e.preventDefault(); addP(); } };
document.getElementById("logout").onclick=async()=>{ try{ const reg=await navigator.serviceWorker.ready, sub=await reg.pushManager.getSubscription(); if(sub&&sb){ await sb.from("push_subs").delete().eq("endpoint",sub.endpoint); await sub.unsubscribe(); } }catch(e){} try{ localStorage.removeItem(cacheKey()); }catch(e){} if(sb) await sb.auth.signOut(); location.reload(); };

// --- Novedades en prueba: publicar para todos o volver a dejarlas solo para ti ---
function paintFeatures(){ const L=document.getElementById("featList"); if(!L) return;
  L.innerHTML=FEATURES.map(f=>`<div class="featrow"><div><b>${esc(f.n)}</b><small>${esc(f.d)}</small></div><label class="fsw"><span>Para todos</span><input type="checkbox" data-f="${f.id}"${FEAT[f.id]?" checked":""}></label></div>`).join("");
  L.querySelectorAll("input[data-f]").forEach(i=>i.onchange=async()=>{ const {error}=await sb.rpc("dev_set_feature",{p_name:i.dataset.f,p_all:i.checked});
    if(error){ toast("Error: "+error.message); i.checked=!i.checked; return; } FEAT[i.dataset.f]=i.checked; try{ localStorage.setItem("mood-feat",JSON.stringify(FEAT)); }catch(e){}
    toast(i.checked?"Publicado para todos":"Ahora solo lo ves tú"); }); }
paintFeatures(); loadFeatures&&setTimeout(()=>loadFeatures().then(paintFeatures),1500);
