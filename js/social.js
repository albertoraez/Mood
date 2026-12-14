// Social: amigos, bola de la semana, reacciones, Tu gente y la campana de actividad
// Se cargan en orden desde index.html y comparten variables globales (scripts clásicos).
// ================= SOCIAL =================
const INV_KEY="mood-invite";
{ const inv=new URLSearchParams(location.search).get("invite"); if(inv){ try{ localStorage.setItem(INV_KEY,inv); }catch(e){} history.replaceState(null,"",location.pathname); } }
let SOC={friends:[],received:[],sent:[]};
const emoNameG=(id,g)=>{ const e=emo(id)||PHYS.find(x=>x.id===id); if(!e) return id; return (e.base||e.n).replace(/\{a\}/g,["a","o","e"]["fmn".indexOf(g||"f")]||"a"); };
function whenTxt(d){ if(!d) return ""; const x=parse(d), diff=Math.round((today-x)/864e5); return diff<=0?"hoy":diff===1?"ayer":diff<7?`hace ${diff} días`:`el ${x.getDate()} de ${MESES[x.getMonth()].slice(0,3)}`; }
function friendDot(f){ const em=f.last_emos&&Object.keys(f.last_emos).length?f.last_emos:null;
  return em?`background:${gradient(em,135)}`:(f.last_phys&&f.last_phys.length?"background:repeating-linear-gradient(135deg,var(--sunk) 0 4px,var(--line) 4px 5px)":"background:var(--sunk)"); }
function friendMood(f){ const em=f.last_emos&&Object.keys(f.last_emos).length?Object.entries(f.last_emos).sort((a,b)=>b[1]-a[1]).map(([i])=>emoNameG(i,f.gender)).slice(0,2).join(" + "):(f.last_phys&&f.last_phys.length?f.last_phys.map(i=>emoNameG(i,f.gender)).join(" + "):"");
  return em?`${em} · ${whenTxt(f.last_day)}`:(f.last_day?"Sin novedades":"Aún no ha registrado nada"); }
async function loadSocial(){ if(!sb||!USER) return;
  const [{data,error},wk,am]=await Promise.all([sb.rpc("social_overview"),sb.rpc("social_week"),sb.rpc("friend_amulets")]); if(error){ toast("No he podido cargar Social. Revisa tu conexión","triste"); return; }
  const W=Object.fromEntries(((wk&&wk.data)||[]).map(r=>[r.id,r]));
  const AM=Object.fromEntries(((am&&am.data)||[]).map(r=>[r.id,r]));
  data.forEach(r=>{ r.amu=AM[r.id]||null; const w=W[r.id]; r.wdays=w?w.ndays:0; r.week=w?Object.fromEntries(Object.entries(w.week||{}).filter(([id])=>emo(id)).map(([id,v])=>[id,+v])):{}; });
  // Ignora emociones que esta versión de la app no conoce, para que nada se rompa al pintar
  data.forEach(r=>{ if(r.last_emos) r.last_emos=Object.fromEntries(Object.entries(r.last_emos).filter(([id])=>emo(id))); });
  // amigos: primero el estado más reciente; quien no tiene estado visible, al final
  const byRecent=(a,b)=>(hasMood(b)?1:0)-(hasMood(a)?1:0)||String(b.last_day||"").localeCompare(String(a.last_day||""));
  SOC={friends:data.filter(r=>r.kind==="friend").sort(byRecent),received:data.filter(r=>r.kind==="received"),sent:data.filter(r=>r.kind==="sent")};
  document.getElementById("navDot").hidden=!SOC.received.length;
  backfillLinkAliases(); paintBdayNote(); loadActivity();
  if(view==="hoy") renderPeople(); }
async function myHandle(){ if(PROFILE&&PROFILE.handle) return PROFILE.handle;
  const {data}=await sb.from("profiles").select("handle").eq("id",USER.id).maybeSingle(); if(data&&data.handle){ PROFILE={...(PROFILE||{}),handle:data.handle}; persist(); } return data&&data.handle; }

// ---------- Social vistoso: sólo se ve la última emoción de cada amigo ----------
const RX=["❤️","🔥","🤗","💪","😢"]; let RXS={sent:{},received:[],ok:true}, RXC={}, socAnimated=false;
async function loadReactions(){
  if(!sb||!USER) return; const since=iso(addDays(today,-3));
  const {data,error}=await sb.from("mood_reactions").select("from_id,to_id,day,emoji,created_at").or(`to_id.eq.${USER.id},from_id.eq.${USER.id}`).gte("day",since);
  if(error){ RXS={sent:{},received:[],ok:false}; return; }
  RXS={ok:true,sent:{},received:[]};
  data.forEach(x=>{ if(x.from_id===USER.id) RXS.sent[x.to_id+"|"+x.day]=x.emoji; else RXS.received.push(x); });
  RXS.received.sort((a,b)=>a.created_at<b.created_at?1:-1);
  RXC={}; const {data:cnt}=await sb.rpc("social_reaction_counts",{since});
  (cnt||[]).forEach(x=>{ const k=x.to_id+"|"+x.day; (RXC[k]=RXC[k]||{})[x.emoji]=Number(x.n); });
}
const rxTotal=k=>Object.values(RXC[k]||{}).reduce((a,b)=>a+b,0);
// Selector con todos los emojis (botón +)
const EMOJI_CATS=[
 ["😀","😀😃😄😁😆😅🤣😂🙂🙃😉😊😇🥰😍🤩😘😗😚😙🥲😋😛😜🤪😝🤑🤗🤭🤫🤔🫡🤐🤨😐😑😶🫥😏😒🙄😬😮‍💨🤥😌😔😪🤤😴😷🤒🤕🤢🤮🤧🥵🥶🥴😵😵‍💫🤯🤠🥳🥸😎🤓🧐😕🫤😟🙁😮😯😲😳🥺🥹😦😧😨😰😥😢😭😱😖😣😞😓😩😫🥱😤😡😠🤬😈👿💀☠️💩🤡👻👽🤖"],
 ["❤️","❤️🧡💛💚💙💜🖤🤍🤎❤️‍🔥❤️‍🩹💔❣️💕💞💓💗💖💘💝💟♥️💌💋"],
 ["👍","👍👎👏🙌🫶👐🤲🙏✌️🤞🫰🤟🤘👌🤌🤏👈👉👆👇☝️✋🤚🖐️🖖👋🤙💪🦾✍️🫂👀🧠"],
 ["🎉","🎉🎊🎂🎁🎈🥂🍾🍻🍕🍔🍟🌮🍣🍦🍩🍪🍫☕🍷🍹⚽🏀🎾🏋️🧘🚴🎮🎧🎤🎸🎬📚✈️🏖️🏔️🌍"],
 ["🌞","🌞🌝🌈⭐🌟✨⚡🔥💥☀️🌤️⛅🌧️⛈️❄️☃️🌊🌸🌼🌻🌹🌷🍀🌱🌿🍂🌵🐶🐱🐻🐼🐨🦊🐸🐵🦄🐝🦋🐢🐬🐳"],
 ["💯","💯✅❌❗❓💤💢💫💬💭🗯️🎯🏆🥇👑💎🔔🎶🆗🆒🆕"]];
function openEmojiPicker(cb){
  const seg=s=>[...new Intl.Segmenter("es",{granularity:"grapheme"}).segment(s)].map(x=>x.segment);
  const {host,close}=sheet(`<div class="head"><div><h1>Reacciona</h1></div><button class="iconbtn" data-close aria-label="Cerrar">✕</button></div>
    <div class="ecats">${EMOJI_CATS.map(([ic],k)=>`<button data-c="${k}" aria-pressed="${k===0}">${ic}</button>`).join("")}</div><div class="egrid" id="eGrid"></div>`);
  const g=host.querySelector("#eGrid"), paint=k=>{ g.innerHTML=seg(EMOJI_CATS[k][1]).map(e=>`<button data-e="${e}">${e}</button>`).join("");
    host.querySelectorAll(".ecats button").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.c===k));
    g.querySelectorAll("button").forEach(b=>b.onclick=()=>{ close(); cb(b.dataset.e); }); };
  host.querySelectorAll(".ecats button").forEach(b=>b.onclick=()=>paint(+b.dataset.c)); paint(0); }
function rxPills(k,mine){ const extra=Object.keys(RXC[k]||{}).filter(e=>!RX.includes(e)&&(RXC[k][e]||0)>0); if(mine&&!RX.includes(mine)&&!extra.includes(mine)) extra.push(mine);
  return [...RX,...extra].map(e=>{ const n=(RXC[k]||{})[e]||0;
  return `<button class="rxb${n?" has":""}" data-e="${e}" aria-pressed="${mine===e}" aria-label="Reaccionar ${e}${n?`, ${n}`:""}"><span class="re">${e}</span><b class="rn">${n||""}</b></button>`; }).join("")+`<button class="rxb rxplus" data-plus="1" aria-label="Más emojis"><span class="re">＋</span></button>`; }
const pplTxt=n=>n===1?"1 persona ha reaccionado":`${n} personas han reaccionado`;
// El estado de un amigo solo se ve 2 días enteros: el día que lo apunta y el siguiente. Después, como si no hubiera puesto nada.
const moodFresh=f=>!!f.last_day&&parse(f.last_day)>=addDays(today,-1);
const hasMood=f=>f.last_emos&&Object.keys(f.last_emos).length&&moodFresh(f);
// Color de texto legible sobre el color dominante de cada amigo
function inkFor(hex){ const h=hex.replace("#",""), r=parseInt(h.slice(0,2),16), g=parseInt(h.slice(2,4),16), b=parseInt(h.slice(4,6),16);
  return (0.299*r+0.587*g+0.114*b)>150 ? "dark" : "light"; }
const domEmo=f=>hasMood(f)?Object.entries(f.last_emos).sort((a,b)=>b[1]-a[1])[0][0]:null;
const nmOf=f=>esc(f.alias||f.name||"@"+f.handle);
function rxSummary(k){ const c=RXC[k]||{}; return Object.entries(c).filter(([,n])=>n>0).sort((a,b)=>b[1]-a[1]).map(([e,n])=>`${e} ${n}`).join(" · "); }
// --- Bola de la semana: colores de los últimos 7 días flotando como lámpara de lava ---
function weekStats(f){ const raw=Object.entries(f.week||{}), tot=raw.reduce((a,x)=>a+x[1],0);
  let pos=0,neg=0; raw.forEach(([id,v])=>{ const p=emo(id).pos; if(p>0) pos+=v; else if(p<0) neg+=v; });
  // en empate manda la emoción que va con el tono de la semana (así el color de fondo no contradice la frase)
  const tone=pos>=neg?1:-1, e=raw.sort((a,b)=>b[1]-a[1]||(Math.sign(emo(b[0]).pos)===tone)-(Math.sign(emo(a[0]).pos)===tone));
  return {e,tot,k:e.length,pos:tot?pos/tot:0,neg:tot?neg/tot:0,n:f.wdays||0}; }
function weekOrb(f,cls=""){ const w=weekStats(f);
  if(!w.tot) return `<span class="worb off ${cls}" aria-hidden="true"></span>`;
  const sp=Math.max(.35,1-w.neg*.45-Math.min(w.k,6)*.07);   // semana movida → más rápido
  const P=[[-12,-10],[46,4],[6,50],[54,54],[28,24],[60,26]];
  const bl=w.e.slice(0,6).map(([id,v],i)=>{ const sz=Math.round(38+Math.sqrt(v/w.tot)*70), [x,y]=P[i], d=(11*sp+i*.9).toFixed(1);
    return `<i style="--c:${emo(id).c};--w:${sz}%;--x:${x}%;--y:${y}%;--d:${d}s;--dl:-${(i*1.7).toFixed(1)}s;--mx:${(i%2?-1:1)*(14+i*3)}%;--my:${16+i*2}%"></i>`; }).join("");
  return `<span class="worb ${cls}" style="--base:${emo(w.e[0][0]).c}" aria-hidden="true">${bl}</span>`; }
// Barra difuminada con los colores de sus últimos 7 días (solo cuánto pesó cada emoción, sin decir qué día fue cada una)
function weekBar(f,cls=""){ const w=weekStats(f);
  if(!w.tot) return `<span class="wbar off ${cls}" aria-hidden="true"><i></i></span>`;
  let acc=0; const st=w.e.slice(0,6), T=st.reduce((a,[,v])=>a+v,0);
  const stops=st.map(([id,v])=>{ const mid=(acc+v/2)/T*100; acc+=v; return `${emo(id).c} ${mid.toFixed(0)}%`; });
  const bg=stops.length>1?`linear-gradient(90deg,${stops.join(",")})`:emo(st[0][0]).c;
  // el color ocupa la parte de la semana que ha apuntado (5 de 7 días → 5/7 de la barra); el resto queda vacío
  // hoy no cuenta como hueco hasta que lo rellena: la gente suele apuntar el día por la noche
  const den=f.last_day===iso(today)?7:6, fill=Math.max(1,Math.min(den,w.n||den))/den*100;
  return `<span class="wbar ${cls}" aria-hidden="true" title="Ha apuntado ${w.n||"algunos"} de los últimos 7 días"><i style="background:${bg};width:${fill.toFixed(1)}%"></i></span>`; }
// «Lo que se respira hoy» en tu gente: cada emoción como lo que se nota en el ambiente
const AIRE={genial:"subidón",feliz:"alegría",orgullosa:"orgullo",querida:"cariño",tranquila:"calma",normal:"normalidad",aburrida:"aburrimiento",rara:"rarezas",ansiosa:"nervios",estresada:"estrés",frustrada:"frustración",enfadada:"mal humor",triste:"bajón",mierda:"días malos"};
function pulseLine(rk,all){ const nm=id=>AIRE[id]||gx(emo(id).n).toLowerCase(), sh=v=>v/all;
  const sg=id=>Math.sign(emo(id).pos||0), first=rk[0][0];
  // la segunda va con la primera si es del mismo tono (o pesa mucho); si no, pasa a «con algo de…»
  const main=rk.filter(([id,v],i)=>i===0||(i===1&&sh(v)>=.25&&(sg(id)===sg(first)||sh(v)>=.4))).slice(0,2);
  const rest=rk.filter(x=>!main.includes(x)), minor=rest.find(([,v])=>sh(v)>=.12);
  const neg=rk.reduce((a,[id,v])=>a+(emo(id).pos<0?v:0),0)/all, bad=sg(first)<0;
  let t=`Hoy en tu gente ${bad?"hay":"se respira"} ${main.map(([id])=>nm(id)).join(" y ")}`;
  if(minor) t+=`, con algo de ${nm(minor[0])}`;
  t+=".";
  if(neg>=.5) t+=" Igual alguien agradece un mensaje.";
  return t; }
function weekLine(f){ const w=weekStats(f);
  if(!w.tot) return "Esta semana aún no ha apuntado nada.";
  const few=w.n<=2?"Ha apuntado poco, pero ":"";
  let t;
  if(w.k>=5) t=w.neg>=.5?"semana muy movida, con muchas emociones distintas y algún día cuesta arriba.":w.pos>=.6?"semana llena de emociones distintas, casi todas buenas.":"semana muy variada, con muchas emociones distintas.";
  else if(w.pos>=.75) t="está teniendo una semana muy buena.";
  else if(w.pos>=.55) t="lleva una semana bastante buena.";
  else if(w.neg>=.6) t="parece que está siendo una semana complicada.";
  else if(w.neg>=.35) t="semana con altibajos.";
  else t="semana tranquila, sin grandes sobresaltos.";
  const out=few+t; return out.charAt(0).toUpperCase()+out.slice(1); }
let worbIO=null;
function watchOrbs(root){ if(!("IntersectionObserver" in window)) return; if(!worbIO) worbIO=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle("paused",!e.isIntersecting)));
  root.querySelectorAll(".worb").forEach(o=>worbIO.observe(o)); }
function paintSocialLive(){
  const fr=SOC.friends;
  // Aviso de reacciones recibidas
  const note=document.getElementById("rxNote"); note.hidden=true; const recent=[]||RXS.received.filter(x=>(today-parse(x.day))/864e5<=1);
  if(recent.length){ const em=[...new Set(recent.map(x=>x.emoji))].slice(0,3).join("");
    note.innerHTML=`<span class="re">${em}</span><span>${pplTxt(recent.length).replace("han reaccionado","han reaccionado a tu día").replace("ha reaccionado","ha reaccionado a tu día")}</span><span class="chev">›</span>`;
    note.hidden=false; note.onclick=openReactionsSheet; } else note.hidden=true;
  // Pulso del grupo
  const today2=fr.filter(f=>hasMood(f)&&f.last_day&&(today-parse(f.last_day))/864e5<=1), tot={}; let all=0;
  today2.forEach(f=>Object.entries(f.last_emos).forEach(([id,v])=>{ tot[id]=(tot[id]||0)+v; all+=v; }));
  const rk=Object.entries(tot).sort((a,b)=>b[1]-a[1]); document.getElementById("pulse2").hidden=!rk.length;
  // barra difuminada: cada color se funde con el siguiente (paradas en el centro de cada tramo)
  { let acc=0; const st=rk.map(([id,v])=>{ const c=(acc+v/2)/all*100; acc+=v; return `${emo(id).c} ${c.toFixed(1)}%`; });
    document.getElementById("pulseBar").innerHTML=rk.length?`<span style="flex:1;background:${rk.length>1?`linear-gradient(90deg,${st.join(",")})`:emo(rk[0][0]).c}"></span>`:""; }
  document.getElementById("pulseTxt").textContent=rk.length?pulseLine(rk,all):"";
  // Cuadrícula: primero quien ha actualizado más recientemente
  const order=fr.slice().sort((a,b)=>(b.last_day||"")>(a.last_day||"")?1:(b.last_day||"")<(a.last_day||"")?-1:nmOf(a).localeCompare(nmOf(b)));
  const g=document.getElementById("fgrid");
  document.getElementById("fmid").classList.toggle("anim",!socAnimated); g.classList.toggle("anim",!socAnimated); socAnimated=true;
  const wk=f=>weekStats(f).tot>0, idle=order.filter(f=>!hasMood(f)&&!wk(f)), act=order.filter(f=>hasMood(f)||wk(f));
  const fi=document.getElementById("fidle"); fi.hidden=!idle.length;
  document.getElementById("fpills").innerHTML=idle.map(f=>`<button class="fpill" data-id="${f.id}">${weekOrb(f,"pworb")}${nmOf(f)}</button>`).join("");
  fi.querySelectorAll(".fpill").forEach(b=>b.onclick=()=>openFriend(fr.find(x=>x.id===b.dataset.id)));
  const big=act.filter(hasMood), mids=act.filter(f=>!hasMood(f)); const tileHTML=(f,i)=>{ const d=domEmo(f), k=f.id+"|"+f.last_day, mine=RXS.sent[k], stale=!f.last_day||(today-parse(f.last_day))/864e5>1;
    const bg=d?watercolor(f.last_emos):"var(--sunk)", ink=d?inkFor(emo(d).c):"none", sum=rxSummary(k);
    const what=hasMood(f)?Object.entries(f.last_emos).sort((a,b)=>b[1]-a[1]).slice(0,2).map(([id])=>emoNameG(id,f.gender)).join(" + "):(f.last_day?"Sin novedades":"Aún no ha registrado nada");
    return `<div class="tile ink-${ink}${stale?" stale":""}${hasMood(f)?"":" mid"}" role="button" tabindex="0" style="background:${bg};animation-delay:${i*45}ms" data-id="${f.id}">
      <span class="tn">${nmOf(f)}</span><span class="tw">${esc(what)}</span>
      <span class="tf"><span class="tt">${f.last_day?whenTxt(f.last_day):""}</span>${sum?`<span class="trx">${sum}</span>`:""}</span>
      ${weekBar(f,"twbar")}
      ${d&&RXS.ok?`<button class="tplus${mine?" on":""}" aria-label="${mine?"Tu reacción: "+mine+". Cambiar":"Reaccionar"}">${mine||`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6v12M6 12h12"/></svg>`}</button>`:""}</div>`; };
  g.innerHTML=big.length?big.map(tileHTML).join(""):`<p class="note" style="grid-column:1/-1">Nadie ha contado nada ${mids.length?"hoy ni ayer":"esta semana"}.</p>`;
  const gm=document.getElementById("fmid"); gm.innerHTML=mids.map((f,i)=>tileHTML(f,i+big.length)).join(""); gm.hidden=!mids.length;

  watchOrbs(g); watchOrbs(gm);
  [...g.querySelectorAll(".tile"),...gm.querySelectorAll(".tile")].forEach(t=>{ const f=fr.find(x=>x.id===t.dataset.id);
    // un toque abre su ficha; dos toques seguidos le mandan un ❤️ (como en Instagram)
    let tapT=null; t.onclick=e=>{ if(e.target.closest(".tplus")) return;
      if(e.target.closest(".tn")&&!tapT){ openFriend(f); return; }   // tocar el nombre abre su perfil al momento
      if(tapT){ clearTimeout(tapT); tapT=null; if(RXS.ok&&hasMood(f)&&RXS.sent[f.id+"|"+f.last_day]!=="❤️"){ heartBurst(t); reactTo(f,"❤️"); } return; }
      tapT=setTimeout(()=>{ tapT=null; openFriend(f); },260); };
    t.onkeydown=e=>{ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); openFriend(f); } };
    const pb=t.querySelector(".tplus"); if(pb) pb.onclick=e=>{ e.stopPropagation(); openRxPop(f,pb); }; });
}
// Doble toque: la tarjeta late, un corazón grande salta y unos corazoncitos se esparcen
function heartBurst(el){
  // va en una capa aparte: la casilla se vuelve a pintar al llegar la reacción y se llevaría la animación
  const r=el.getBoundingClientRect(), id=el.dataset.id;
  const w=document.createElement("span"); w.className="hwrap"; w.style.left=(r.left+r.width/2)+"px"; w.style.top=(r.top+r.height*.48)+"px";
  w.innerHTML=`<span class="hburst">❤️</span>`+[0,1,2,3,4,5].map(i=>{ const a=-90+(i-2.5)*38, r=46+(i%2)*14;
    return `<span class="hmini" style="--x:${(Math.cos(a*Math.PI/180)*r).toFixed(0)}px;--y:${(Math.sin(a*Math.PI/180)*r).toFixed(0)}px;--d:${i*25}ms">❤️</span>`; }).join("");
  document.body.appendChild(w); setTimeout(()=>w.remove(),1100);
  requestAnimationFrame(()=>{ const t=document.querySelector(`.tile[data-id="${id}"]`)||el; t.classList.remove("beat"); void t.offsetWidth; t.classList.add("beat"); });
  try{ navigator.vibrate&&navigator.vibrate([10,40,18]); }catch(e){} }
// --- Bocadillo de reacciones sobre cada casilla ---
async function reactTo(f,e){
  const k=f.id+"|"+f.last_day, was=RXS.sent[k];
  const bump=(em,d)=>{ if(!em) return; const m=(RXC[k]=RXC[k]||{}); m[em]=Math.max(0,(m[em]||0)+d); };
  bump(was,-1); if(was!==e){ bump(e,1); RXS.sent[k]=e; } else delete RXS.sent[k];
  paintSocialLive();
  const {error}= was===e ? await sb.from("mood_reactions").delete().match({from_id:USER.id,to_id:f.id,day:f.last_day})
                         : await sb.from("mood_reactions").upsert({from_id:USER.id,to_id:f.id,day:f.last_day,emoji:e,created_at:new Date().toISOString()});
  if(error){ toast("No se ha podido enviar la reacción"); if(was!==e) bump(e,-1); bump(was,1); if(was) RXS.sent[k]=was; else delete RXS.sent[k]; paintSocialLive(); }
}
function closeRxPop(){ const p=document.getElementById("rxPop"); if(p){ p.classList.add("out"); setTimeout(()=>p.remove(),150); }
  document.removeEventListener("pointerdown",rxPopOutside,true); document.getElementById("app").removeEventListener("scroll",closeRxPop); }
function rxPopOutside(e){ const p=document.getElementById("rxPop"); if(p&&!p.contains(e.target)&&!e.target.closest(".tplus")) closeRxPop(); }
function openRxPop(f,btn){
  const old=document.getElementById("rxPop"); if(old){ const same=old.dataset.id===f.id; old.remove(); if(same){ closeRxPop(); return; } }
  const mine=RXS.sent[f.id+"|"+f.last_day], pop=document.createElement("div");
  pop.id="rxPop"; pop.className="rxpop2"; pop.dataset.id=f.id; pop.setAttribute("role","menu");
  pop.innerHTML=[...RX,...(mine&&!RX.includes(mine)?[mine]:[])].map((e,i)=>`<button role="menuitem" data-e="${e}" class="${mine===e?"on":""}" style="animation-delay:${i*30}ms" aria-label="Reaccionar ${e}">${e}</button>`).join("")+`<button role="menuitem" data-plus="1" class="rxplus" style="animation-delay:${RX.length*30}ms" aria-label="Más emojis">＋</button>`;
  document.body.appendChild(pop);
  const r=btn.getBoundingClientRect(), w=pop.offsetWidth, h=pop.offsetHeight;
  let left=Math.min(innerWidth-w-10,Math.max(10,r.right-w+8)), top=r.top-h-8, below=false;
  if(top<10){ top=r.bottom+8; below=true; }
  pop.style.left=left+"px"; pop.style.top=top+"px"; pop.classList.toggle("below",below);
  pop.style.setProperty("--tail",(r.left+r.width/2-left)+"px");
  pop.querySelectorAll("button").forEach(b=>b.onclick=e=>{ e.stopPropagation(); closeRxPop(); if(b.dataset.plus) openEmojiPicker(em=>reactTo(f,em)); else reactTo(f,b.dataset.e); });
  setTimeout(()=>{ document.addEventListener("pointerdown",rxPopOutside,true); document.getElementById("app").addEventListener("scroll",closeRxPop,{once:true}); },0);
}
// --- Vincular «Tu gente» con amigos de Mood (solo lo ves tú) ---
// Al vincular a alguien de «Tu gente» con un amigo, el nombre que tú usabas pasa a ser su alias
// (si no tenía ya uno y no coincide con su nombre). Así, aunque se cambie el nombre, para ti sigue siendo «Carmen».
async function linkAlias(name,friendId){ const f=(SOC&&SOC.friends&&SOC.friends.find(x=>x.id===friendId))||null; if(!sb||!USER||!f||f.alias) return;
  if(norm(name)===norm(f.name||"")) return;
  f.alias=name; const {error}=await sb.from("friend_alias").upsert({owner:USER.id,friend:friendId,alias:name}); if(error) f.alias=null; }
// para vínculos de antes de este cambio: una sola vez por amigo (si luego quitas el alias, no vuelve)
async function backfillLinkAliases(){ let done; try{ done=new Set(JSON.parse(localStorage.getItem("mood-linkalias")||"[]")); }catch(e){ done=new Set(); }
  for(const [n,id] of Object.entries(LINKS||{})){ if(done.has(id)||!SOC.friends.some(x=>x.id===id)) continue; await linkAlias(n,id); done.add(id); }
  try{ localStorage.setItem("mood-linkalias",JSON.stringify([...done])); }catch(e){} }
const linkedName=id=>Object.keys(LINKS).find(n=>LINKS[n]===id);
const timesWith=n=>Object.values(db.days).filter(r=>(r.people||[]).includes(n)).length;
function setLink(name,friendId){ Object.keys(LINKS).forEach(n=>{ if(LINKS[n]===friendId) delete LINKS[n]; });
  if(friendId) LINKS[name]=friendId; else delete LINKS[name];
  if(friendId) linkAlias(name,friendId);
  if(name&&!db.people.includes(name)) db.people.push(name);
  saveProfile(); }
function pickFriendFor(name){
  const fr=SOC.friends.slice().sort((a,b)=>nmOf(a).localeCompare(nmOf(b)));
  const {close,host}=sheet(`<div class="head"><div><div class="label">Tu gente</div><h1>¿Quién es ${esc(name)}?</h1></div><button class="iconbtn" data-close aria-label="Cerrar">✕</button></div>
    <p class="note">Elige a qué amigo de Mood corresponde. Solo lo ves tú.</p>
    <div class="card"><div class="slist">${fr.map(f=>`<div class="frow" data-id="${f.id}"><span class="fdot" style="${friendDot(f)}"></span><span class="fn"><b>${nmOf(f)}</b><small>@${esc(f.handle)}${linkedName(f.id)&&linkedName(f.id)!==name?` · ya es «${esc(linkedName(f.id))}»`:""}</small></span>${LINKS[name]===f.id?'<span class="chk">✓</span>':""}</div>`).join("")}</div></div>
    ${LINKS[name]?`<button class="btn ghost wide" id="unlink">Desvincular</button>`:""}`);
  host.querySelectorAll(".frow").forEach(r=>r.onclick=()=>{ setLink(name,r.dataset.id); close(); toast(`${name} vinculado`); if(view==="ajustes") renderAjustes(); });
  const u=host.querySelector("#unlink"); if(u) u.onclick=()=>{ setLink(name,null); close(); if(view==="ajustes") renderAjustes(); };
}
function linkCardHTML(f){
  const ln=linkedName(f.id);
  if(ln){ const t=timesWith(ln); return `<div class="card"><h2>En tu diario</h2><p class="note">Es <b>«${esc(ln)}»</b> en Tu gente${t?` · habéis quedado <b>${t} ${t===1?"día":"días"}</b>`:""}.</p><button class="btn ghost" id="unlinkF">Desvincular</button></div>`; }
  const free=db.people.filter(n=>!LINKS[n]), sug=free.find(n=>norm(n)===norm(f.name||"")||norm(n)===norm(f.alias||""));
  // plegado: es una opción útil pero secundaria, así no ocupa media ficha
  return `<details class="card linkfold"><summary><span>${sug?`¿Es «${esc(sug)}» de Tu gente?`:"¿Está en Tu gente?"}</span><small>Vincúlalo para ver cuántas veces habéis quedado</small></summary>
    <p class="note">Si ya apuntabas a ${esc(f.alias||f.name)} en tus días con otro nombre, vincúlalo. Solo lo ves tú.</p>
    ${free.length?`<select class="sel" id="linkSel"><option value="">Elige un nombre…</option>${free.map(n=>`<option ${n===sug?"selected":""}>${esc(n)}</option>`).join("")}</select><button class="btn" id="linkGo">Vincular</button>`:""}
    <button class="btn ghost" id="linkNew">Añadir a Tu gente como «${esc(f.alias||f.name)}»</button></details>`; }
function bindLinkCard(f,refresh){
  const g=id=>document.getElementById(id);
  if(g("unlinkF")) g("unlinkF").onclick=()=>{ setLink(linkedName(f.id),null); refresh(); };
  if(g("linkGo")) g("linkGo").onclick=()=>{ const v=g("linkSel").value; if(!v){ toast("Elige un nombre"); return; } setLink(v,f.id); toast(`${v} vinculado a ${f.alias||f.name}`); refresh(); };
  if(g("linkNew")) g("linkNew").onclick=()=>{ let n=(f.alias||f.name||"").trim(); if(!n) return; if(db.people.some(p=>norm(p)===norm(n))&&LINKS[n]) n+=" ("+f.handle+")"; setLink(n,f.id); toast(`${n} añadido a Tu gente`); refresh(); };
}
// Sugerencia automática: un amigo se llama igual que alguien de Tu gente sin vincular
function linkSuggestion(){
  let skip=[]; try{ skip=JSON.parse(localStorage.getItem("mood-linkskip")||"[]"); }catch(e){}
  for(const f of SOC.friends){ if(linkedName(f.id)) continue;
    const n=db.people.find(n=>!LINKS[n]&&(norm(n)===norm(f.name||"")||norm(n)===norm(f.alias||""))&&!skip.includes(f.id+"|"+n)); if(n) return {f,n}; }
  return null; }
function paintLinkSuggestion(){
  const box=document.getElementById("linkSug"), s=linkSuggestion(); if(!box) return; box.hidden=!s; if(!s) return;
  box.innerHTML=`<img class="mascot inrow" src="mascot/guino.webp" alt="" aria-hidden="true"><span class="ls"><b>¿«${esc(s.n)}» de Tu gente es ${nmOf(s.f)}?</b><small>@${esc(s.f.handle)} · así sabrás cuántas veces habéis quedado</small></span>
    <span class="acts"><button class="mini ok" id="lsYes">Sí</button><button class="mini" id="lsNo">No</button></span>`;
  document.getElementById("lsYes").onclick=()=>{ setLink(s.n,s.f.id); toast(`${s.n} vinculado`); paintLinkSuggestion(); };
  document.getElementById("lsNo").onclick=()=>{ let k=[]; try{ k=JSON.parse(localStorage.getItem("mood-linkskip")||"[]"); }catch(e){} k.push(s.f.id+"|"+s.n); try{ localStorage.setItem("mood-linkskip",JSON.stringify(k)); }catch(e){} paintLinkSuggestion(); };
}
function openReactionsSheet(){
  const fr=SOC.friends, byDay={}; RXS.received.forEach(x=>(byDay[x.day]=byDay[x.day]||[]).push(x));
  const days=Object.keys(byDay).sort().reverse().slice(0,3);
  const body=days.map(d=>{ const xs=byDay[d], c={}; xs.forEach(x=>c[x.emoji]=(c[x.emoji]||0)+1);
    return `<div class="rxday"><div class="rxdh"><b>Tu día ${whenTxt(d)==="hoy"?"de hoy":"de "+whenTxt(d)}</b><span>${pplTxt(xs.length)}</span></div>
      <div class="rxsum">${Object.entries(c).sort((a,b)=>b[1]-a[1]).map(([e,n])=>`<span class="rxchip"><span>${e}</span><b>${n}</b></span>`).join("")}</div>
      <div class="slist">${xs.map(x=>{ const f=fr.find(q=>q.id===x.from_id); return `<div class="frow"><span class="fdot" style="${f?friendDot(f):""}"></span><span class="fn"><b>${f?nmOf(f):"Alguien"}</b></span><span class="re">${x.emoji}</span></div>`; }).join("")}</div></div>`; }).join("");
  sheet(`<div class="head"><div><div class="label">Reacciones</div><h1>A tu día</h1></div><button class="iconbtn" data-close aria-label="Cerrar">✕</button></div><div class="card">${body}</div>`);
}
function sheet(html,onClose){ const host=document.getElementById("sheetHost");
  host.innerHTML=`<div class="sheetbg" id="sheetBg"><div class="sheet" role="dialog" aria-modal="true">${html}</div></div>`;
  const close=()=>{ if(onClose) onClose(); host.innerHTML=""; };
  host.querySelectorAll("[data-close]").forEach(b=>b.onclick=close); document.getElementById("sheetBg").onclick=e=>{ if(e.target.id==="sheetBg") close(); };
  return {host,close}; }
function openAddSheet(){
  const panel=document.getElementById("addPanel"), home=panel.parentElement;
  const {host}=sheet(`<div class="head"><div><div class="label">Social</div><h1>Añadir amigos</h1></div><button class="iconbtn" data-close aria-label="Cerrar">✕</button></div><div id="addSlot"></div>`,
    ()=>{ panel.hidden=true; home.appendChild(panel); });
  host.querySelector("#addSlot").appendChild(panel); panel.hidden=false; }
document.getElementById("addBtn").onclick=openAddSheet;
// ================= ACTIVIDAD (campana): últimos 30 días, máximo 60 avisos =================
let ACT=[];
async function loadActivity(){ if(!sb||!USER) return; const r=await sb.rpc("activity_feed"); ACT=(r&&r.data)||[]; paintBell(); }
function actItems(){ const md=mdOf(today), items=[];
  (SOC.friends||[]).filter(f=>FBDAY[f.id]===md).forEach(f=>items.push({kind:"bday",who:f.id,name:f.alias||f.name,at:new Date(today).toISOString()}));
  // reacciones agrupadas por día de tu calendario
  const g={}; ACT.filter(a=>a.kind==="reaction").forEach(a=>{ (g[a.day]=g[a.day]||[]).push(a); });
  Object.entries(g).forEach(([day,l])=>items.push({kind:"reactions",day,list:l,at:l.map(x=>x.at).sort().at(-1)}));
  ACT.filter(a=>a.kind!=="reaction").forEach(a=>items.push(a));
  return items.sort((a,b)=>String(b.at).localeCompare(String(a.at))); }
const actSeen=()=>{ const s=PROFILE&&PROFILE.activity_seen; return s?new Date(s):new Date(0); };
function actUnread(it){ if(it.kind==="bday"){ try{ return !localStorage.getItem("mood-bdayseen-"+iso(today)+"-"+it.who); }catch(e){ return true; } } return new Date(it.at)>actSeen(); }
function paintBell(){ const n=actItems().filter(actUnread).length, b=document.getElementById("bellBadge"); if(!b) return;
  b.hidden=!n; b.textContent=n>9?"9+":n; document.getElementById("navDot").hidden=!n&&!(SOC.received||[]).length; }
function agoTxt(at){ const d=new Date(at), h=(Date.now()-d)/36e5; if(h<1) return "hace un momento"; if(h<24) return `hace ${Math.floor(h)} h`;
  const days=Math.floor((today-new Date(d.getFullYear(),d.getMonth(),d.getDate()))/864e5); if(days<7) return DIAS[d.getDay()].slice(0,3); return d.getDate()+" "+MESES[d.getMonth()].slice(0,3); }
document.getElementById("bellBtn").onclick=()=>{
  const items=actItems(), seen=actSeen(), fr=id=>(SOC.friends||[]).find(f=>f.id===id);
  const av=(id,name,badge)=>{ const f=fr(id); return `<div class="acav" style="${f&&hasMood(f)?`background:${gradient(f.last_emos,135)}`:""}">${esc((name||"?").charAt(0).toUpperCase())}${badge?`<i>${badge}</i>`:""}</div>`; };
  const dayTxt=k=>{ const d=parse(k), diff=Math.round((today-d)/864e5); return diff===0?"tu día de hoy":diff===1?"tu día de ayer":`tu día del ${DIAS[d.getDay()]} ${d.getDate()}`; };
  const row=it=>{ const u=actUnread(it)?" unread":"";
    if(it.kind==="bday") return `<button class="acrow${u}" data-open="${it.who}">${av(it.who,it.name,"🎂")}<span>Hoy es el <b>cumple de ${esc(it.name)}</b>.<small>Toca para felicitarle</small></span></button>`;
    if(it.kind==="reactions"){ const names=[...new Set(it.list.map(x=>x.name))], em=[...new Set(it.list.map(x=>x.emoji))].join("");
      const who=names.length===1?`<b>${esc(names[0])}</b> ha`:names.length===2?`<b>${esc(names[0])}</b> y <b>${esc(names[1])}</b> han`:`<b>${esc(names[0])}</b> y <b>${names.length-1} más</b> han`;
      return `<div class="acrow${u}">${av(it.list[0].who,names[0],em.slice(0,2))}<span>${who} reaccionado a ${dayTxt(it.day)} ${em}<small>${agoTxt(it.at)}</small></span></div>`; }
    if(it.kind==="request") return `<div class="acrow${u}">${av(it.who,it.name)}<span><b>${esc(it.name)}</b> quiere ser tu amig${GEN==="m"?"o":GEN==="n"?"e":"a"}.<small>${agoTxt(it.at)}</small></span><span class="acbtns"><button class="mini ok" data-r="${it.who}" data-a="1">Aceptar</button><button class="mini" data-r="${it.who}" data-a="0" aria-label="Rechazar">✕</button></span></div>`;
    if(it.kind==="accepted") return `<button class="acrow${u}" data-open="${it.who}">${av(it.who,it.name,"🤝")}<span><b>${esc(it.name)}</b> ha aceptado tu solicitud. Ya sois amigos.<small>${agoTxt(it.at)}</small></span></button>`;
    return ""; };
  const groups=[["Hoy",it=>(Date.now()-new Date(it.at))/864e5<1&&new Date(it.at)>=today],["Esta semana",it=>(today-new Date(it.at))/864e5<7],["Antes",()=>true]];
  let left=items.slice(), h="";
  groups.forEach(([t,f])=>{ const l=left.filter(f); left=left.filter(x=>!l.includes(x)); if(l.length) h+=`<div class="acsec">${t}</div>`+l.map(row).join(""); });
  const {host,close}=sheet(`<div class="head"><div><h1>Actividad</h1></div><button class="iconbtn" data-close aria-label="Cerrar">✕</button></div>
    ${h||`<div class="mempty"><img class="mascot" src="mascot/calma.webp" alt=""><p class="note">Todo tranquilo por aquí. Cuando tus amigos reaccionen a tus días o te escriban, lo verás aquí.</p></div>`}
    <p class="note acfoot">Se muestran los últimos 30 días.</p>`);
  host.querySelectorAll("[data-open]").forEach(b=>b.onclick=()=>{ const f=fr(b.dataset.open); if(f){ close(); openFriend(f); } });
  host.querySelectorAll("[data-r]").forEach(b=>b.onclick=async()=>{ b.disabled=true; const {error}=await sb.rpc("social_respond",{other:b.dataset.r,accept:b.dataset.a==="1"});
    if(error) return toast("Error: "+error.message); toast(b.dataset.a==="1"?"¡Ahora sois amigos!":"Solicitud rechazada"); b.closest(".acrow").remove(); await loadSocial(); paintSocial(); });
  // marcar como visto
  items.filter(x=>x.kind==="bday").forEach(x=>{ try{ localStorage.setItem("mood-bdayseen-"+iso(today)+"-"+x.who,"1"); }catch(e){} });
  patchProfile({activity_seen:new Date().toISOString()}).then(paintBell); paintBell();
};
async function renderSocial(){
  myHandle().then(h=>document.querySelectorAll(".myHandle").forEach(e=>e.textContent=h?"@"+h:"—"));
  await Promise.all([loadSocial(),loadReactions()]); paintSocial(); }
function paintSocial(){
  try{ paintSocialLive(); }catch(e){ console.error(e); }
  try{ paintLinkSuggestion(); }catch(e){ console.error(e); }
  const row=(f,right)=>`<div class="frow" data-id="${f.id}"><span class="fdot" style="${friendDot(f)}"></span><span class="fn"><b>${esc(f.alias||f.name||"@"+f.handle)}</b><small>@${esc(f.handle)}</small></span>${right}</div>`;
  const hasF=SOC.friends.length>0; document.getElementById("inviteCard").hidden=hasF; document.getElementById("fgrid").hidden=!hasF;
  document.getElementById("addDot").hidden=!SOC.received.length;
  document.getElementById("reqCard").hidden=!SOC.received.length; document.getElementById("reqCount").textContent=SOC.received.length||"";
  const rl=document.getElementById("reqList"); rl.innerHTML=SOC.received.map(f=>row(f,`<span class="acts"><button class="mini ok" data-a="1">Aceptar</button><button class="mini" data-a="0">Rechazar</button></span>`)).join("");
  rl.querySelectorAll(".frow").forEach(r=>r.querySelectorAll("button").forEach(b=>b.onclick=async e=>{ e.stopPropagation(); b.disabled=true;
    const {error}=await sb.rpc("social_respond",{other:r.dataset.id,accept:b.dataset.a==="1"}); if(error){ toast("Error: "+error.message); return; }
    toast(b.dataset.a==="1"?"¡Ahora sois amigos!":"Solicitud rechazada"); await loadSocial(); paintSocial(); }));
  document.getElementById("sentCard").hidden=!SOC.sent.length;
  const sl=document.getElementById("sentList"); sl.innerHTML=SOC.sent.map(f=>row(f,`<button class="mini">Cancelar</button>`)).join("");
  sl.querySelectorAll(".frow").forEach(r=>r.querySelector("button").onclick=async()=>{ await sb.rpc("social_remove",{other:r.dataset.id}); await loadSocial(); paintSocial(); });
}
let sT;
document.getElementById("sSearch").oninput=e=>{ clearTimeout(sT); const q=e.target.value.trim(), box=document.getElementById("sResults");
  if(q.replace("@","").length<2){ box.innerHTML=""; return; }
  sT=setTimeout(async()=>{ const {data,error}=await sb.rpc("social_search",{q}); if(error){ box.innerHTML=`<p class="note">No se ha podido buscar</p>`; return; }
    if(!data.length){ box.innerHTML=`<p class="note">No hay nadie con ese usuario. Puedes invitarle con tu enlace.</p>`; return; }
    const lab={none:"Añadir",sent:"Enviada",received:"Aceptar",friend:"Amigos"};
    box.innerHTML=data.map(u=>`<div class="frow" data-id="${u.id}"><span class="fdot"></span><span class="fn"><b>${esc(u.name)}</b><small>@${esc(u.handle)}</small></span><button class="mini ${u.relation==="none"||u.relation==="received"?"ok":""}" ${u.relation==="sent"||u.relation==="friend"?"disabled":""}>${lab[u.relation]}</button></div>`).join("");
    box.querySelectorAll(".frow").forEach(r=>{ const b=r.querySelector("button"); b.onclick=async()=>{ b.disabled=true;
      const {data:res,error}=await sb.rpc("social_request",{target:r.dataset.id}); if(error){ toast("Error: "+error.message); b.disabled=false; return; }
      b.textContent=res==="friend"?"Amigos":"Enviada"; b.classList.remove("ok"); toast(res==="friend"?"¡Ahora sois amigos!":"Solicitud enviada"); await loadSocial(); paintSocial(); }; });
  },300); };
const invite=async()=>{ const h=await myHandle(); if(!h){ toast("Un momento, estamos creando tu usuario"); return; }
  const url=location.origin+location.pathname+"?invite="+h, text=`${NAME?NAME+" te invita":"Te invito"} a Mood, un diario de emociones en colores 💛`;
  if(navigator.share){ try{ await navigator.share({title:"Mood",text,url}); }catch(e){} }
  else { try{ await navigator.clipboard.writeText(text+" "+url); toast("Enlace copiado. Pégalo donde quieras"); }catch(e){ toast("Tu enlace: "+url); } } };
document.getElementById("inviteBtn").onclick=invite; document.getElementById("inviteBtn2").onclick=invite;
function friendExtra(f){ const acts=(f.last_acts||[]).map(a=>ACTS.find(x=>x.id===a)).filter(Boolean), ph=f.phys_shared?(f.last_phys||[]).map(p=>PHYS.find(x=>x.id===p)).filter(Boolean):[];
  if(!acts.length&&!ph.length) return "";
  return `<div class="card fextra">${ph.length?`<div class="label">Cómo estaba</div><div class="chips">${ph.map(x=>`<span class="pill">${x.i} ${esc((x.base||x.n).replace(/\{a\}/g,["a","o","e"]["fmn".indexOf(f.gender||"f")]||"a"))}</span>`).join("")}</div>`:""}${acts.length?`<div class="label"${ph.length?' style="margin-top:12px"':""}>Qué hizo · ${whenTxt(f.last_day)}</div><div class="chips">${acts.map(x=>`<span class="pill">${x.i} ${esc(x.n)}</span>`).join("")}</div>`:""}</div>`; }
function openFriend(f){ if(!f) return;
  const host=document.getElementById("sheetHost");
  host.innerHTML=`<div class="sheetbg" id="sheetBg"><div class="sheet" role="dialog" aria-modal="true">
    <div class="head fhead"><div><h1 id="fTitle">${esc(f.alias||f.name)}</h1><div class="fsub" id="fSub">${f.alias?esc(f.name)+" · ":""}@${esc(f.handle)}</div>
      <button class="aliasbtn" id="aliasToggle">${f.alias?"Cambiar alias":"Añadir alias"}</button>
      <div class="aliasbox" id="aliasBox" hidden><input type="text" id="aliasIn" maxlength="30" value="${esc(f.alias||"")}" placeholder="Alias para ${esc(f.name)}"><button class="btn" id="aliasSave">Guardar</button>${f.alias?`<button class="aliasclr" id="aliasClr">Quitar alias</button>`:""}<p class="note">Solo lo ves tú.</p></div></div>
      ${f.amu?`<button class="famu" id="fAmu" aria-label="Ver su amuleto"></button>`:""}<button class="iconbtn" id="closeSheet" aria-label="Cerrar">✕</button></div>
    <div class="fhero${hasMood(f)?"":" empty"}" style="background:${hasMood(f)?gradient(f.last_emos,135):"var(--sunk)"}"><div class="label">${hasMood(f)?`Su última emoción · ${whenTxt(f.last_day)}`:"Su última emoción"}</div><div class="orbtxt">${esc(hasMood(f)?Object.entries(f.last_emos).sort((a,b)=>b[1]-a[1]).map(([id])=>emoNameG(id,f.gender)).join(" + "):(f.last_day?"Sin novedades":"Aún no ha registrado nada"))}</div></div>
    ${feat("compartir")?friendExtra(f):""}
    <div class="wkline wkcol"><div><div class="label">Sus últimos 7 días</div>${weekBar(f,"big")}<p>${esc(weekLine(f))}</p></div></div>
    ${hasMood(f)&&RXS.ok?`<div class="card"><h2>Reacciona</h2><div class="rx" id="fRx">${rxPills(f.id+"|"+f.last_day,RXS.sent[f.id+"|"+f.last_day])}</div><div class="rxtot" id="fRxTot" ${rxTotal(f.id+"|"+f.last_day)?"":"hidden"}>${pplTxt(rxTotal(f.id+"|"+f.last_day))}</div></div>`:""}
    <div id="linkCard">${linkCardHTML(f)}</div>
    <button class="btn ghost wide" id="unfriend">Quitar de amigos</button></div></div>`;
  const close=()=>{ host.innerHTML=""; paintSocialLive(); };
  if(f.amu){ const ab=document.getElementById("fAmu");
    loadRecap().then(()=>{ ab.innerHTML=AMU.svg(f.amu.key,f.amu.c1,f.amu.c2,false); const n=archInfo(f.amu.key,f.gender);
      ab.onclick=()=>openAmuCard(f.amu,{gen:f.gender,label:`Su amuleto de ${f.amu.year}`}); }).catch(()=>ab.remove()); }
  document.getElementById("closeSheet").onclick=close; document.getElementById("sheetBg").onclick=e=>{ if(e.target.id==="sheetBg") close(); };
  const refreshLink=()=>{ document.getElementById("linkCard").innerHTML=linkCardHTML(f); bindLinkCard(f,refreshLink); };
  bindLinkCard(f,refreshLink);
  const fx=document.getElementById("fRx");
  if(fx){ const k=f.id+"|"+f.last_day, bind=()=>fx.querySelectorAll("button").forEach(b=>b.onclick=async()=>{
      if(b.dataset.plus){ openEmojiPicker(async em=>{ await reactTo(f,em); openFriend(f); }); return; }
      const e=b.dataset.e, was=RXS.sent[k];
      const bump=(em,d)=>{ if(!em) return; const m=(RXC[k]=RXC[k]||{}); m[em]=Math.max(0,(m[em]||0)+d); };
      const paint=mine=>{ fx.innerHTML=rxPills(k,mine); const t=document.getElementById("fRxTot"), n=rxTotal(k); t.hidden=!n; t.textContent=pplTxt(n); bind(); };
      bump(was,-1); if(was!==e) bump(e,1); paint(was===e?undefined:e);
      const {error}= was===e ? await sb.from("mood_reactions").delete().match({from_id:USER.id,to_id:f.id,day:f.last_day})
                             : await sb.from("mood_reactions").upsert({from_id:USER.id,to_id:f.id,day:f.last_day,emoji:e,created_at:new Date().toISOString()});
      if(error){ toast("No se ha podido enviar la reacción"); if(was!==e) bump(e,-1); bump(was,1); paint(was); return; }
      if(was===e) delete RXS.sent[k]; else RXS.sent[k]=e; });
    bind(); }
  const box=document.getElementById("aliasBox"), inp=document.getElementById("aliasIn");
  document.getElementById("aliasToggle").onclick=()=>{ box.hidden=!box.hidden; if(!box.hidden){ inp.focus(); inp.select(); } };
  const saveAlias=async v=>{ const {error}=v?await sb.from("friend_alias").upsert({owner:USER.id,friend:f.id,alias:v}):await sb.from("friend_alias").delete().eq("friend",f.id);
    if(error){ toast("No se ha podido guardar"); return; }
    f.alias=v||null; const sf=SOC.friends.find(x=>x.id===f.id); if(sf) sf.alias=f.alias;
    document.getElementById("fTitle").textContent=f.alias||f.name;
    document.getElementById("fSub").textContent=(f.alias?f.name+" · ":"")+"@"+f.handle;
    document.getElementById("aliasToggle").textContent=f.alias?"Cambiar alias":"Añadir alias"; box.hidden=true;
    toast(v?"Alias guardado":"Alias quitado"); paintSocialLive(); };
  document.getElementById("aliasSave").onclick=()=>saveAlias(inp.value.trim());
  inp.onkeydown=e=>{ if(e.key==="Enter"){ e.preventDefault(); saveAlias(inp.value.trim()); } };
  const clr=document.getElementById("aliasClr"); if(clr) clr.onclick=()=>saveAlias("");
  let armed=false; document.getElementById("unfriend").onclick=async e=>{ if(!armed){ armed=true; e.target.textContent=`¿Seguro? Toca otra vez para quitar a ${f.alias||f.name}`; return; }
    await sb.rpc("social_remove",{other:f.id}); toast("Ya no sois amigos en Mood"); close(); await loadSocial(); paintSocial(); };
}
