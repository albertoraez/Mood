// Recordatorio por notificación y carga del MoodRecap
// Se cargan en orden desde index.html y comparten variables globales (scripts clásicos).
// --- Recordatorio por notificación push ---
const VAPID_PUBLIC="BLVZycPz4wPbJ8P0a_ApiUMxfamHR0txKQKFov-mzXn_s7wz_vVDfIVlqfv5JYXdX2lbmPAG2vmusO_sFv5HrKw";
const isIOS=/iphone|ipad|ipod/i.test(navigator.userAgent), standalone=matchMedia("(display-mode: standalone)").matches||navigator.standalone;
const b64u=b=>{ const p="=".repeat((4-b.length%4)%4), r=atob((b+p).replace(/-/g,"+").replace(/_/g,"/")); return Uint8Array.from([...r].map(c=>c.charCodeAt(0))); };
async function enablePush(){
  if(!("serviceWorker" in navigator)||!("PushManager" in window)||!("Notification" in window)){ toast(isIOS&&!standalone?"En iPhone, primero instala la app: Compartir → Añadir a pantalla de inicio":"Este navegador no permite notificaciones"); return; }
  const perm=await Notification.requestPermission();
  if(perm!=="granted"){ toast("Sin permiso no puedo avisarte. Actívalo en los ajustes del navegador"); return; }
  try{ const reg=await navigator.serviceWorker.ready; let sub=await reg.pushManager.getSubscription();
    if(!sub) sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64u(VAPID_PUBLIC)});
    const j=sub.toJSON(); const {error}=await sb.from("push_subs").upsert({user_id:USER.id,endpoint:j.endpoint,p256dh:j.keys.p256dh,auth:j.keys.auth},{onConflict:"endpoint"});
    if(error) throw error;
    REMIND_ON=true; await patchProfile({remind_on:true,remind_at:db.remindAt,tz:Intl.DateTimeFormat().resolvedOptions().timeZone||"Europe/Madrid"}); toast("Recordatorio activado a las "+db.remindAt); renderAjustes();
  }catch(e){ toast("No se ha podido activar: "+(e.message||e)); } }
// Si el recordatorio está activado pero este dispositivo no tiene suscripción (caducó o es un dispositivo nuevo con permiso), la renueva sola
async function ensurePush(){ try{
  if(!REMIND_ON||!USER||!sb||!("serviceWorker" in navigator)||!("PushManager" in window)||Notification.permission!=="granted") return;
  const reg=await navigator.serviceWorker.ready; let sub=await reg.pushManager.getSubscription();
  if(!sub) sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64u(VAPID_PUBLIC)});
  const j=sub.toJSON(); await sb.from("push_subs").upsert({user_id:USER.id,endpoint:j.endpoint,p256dh:j.keys.p256dh,auth:j.keys.auth},{onConflict:"endpoint"});
}catch(e){} }
async function disablePush(){ REMIND_ON=false; await patchProfile({remind_on:false});
  try{ const reg=await navigator.serviceWorker.ready, sub=await reg.pushManager.getSubscription(); if(sub){ await sb.from("push_subs").delete().eq("endpoint",sub.endpoint); await sub.unsubscribe(); } }catch(e){}
  toast("Recordatorio desactivado"); renderAjustes(); }
document.getElementById("remindToggle").onclick=()=>REMIND_ON?disablePush():enablePush();
document.getElementById("remindTest").onclick=async()=>{ const {data:{session}}=await sb.auth.getSession(); if(!session) return;
  try{ const r=await fetch(SB_URL+"/functions/v1/send-reminders",{method:"POST",headers:{Authorization:"Bearer "+session.access_token,apikey:SB_KEY,"Content-Type":"application/json"},body:"{}"}); const j=await r.json();
    toast(j.sent?"Notificación enviada":"No hay ningún dispositivo con el aviso activado"); }catch(e){ toast("No se ha podido enviar"); } };
let installEvt=null;
addEventListener("beforeinstallprompt",e=>{ e.preventDefault(); installEvt=e;
  // si la pantalla de instalar ya está abierta, se quitan las instrucciones: con «Instalar» basta
  const h=document.querySelector("#installHost .ihow"); if(h) h.remove(); const b=document.getElementById("instOk"); if(b) b.textContent="Instalar"; });
// Ajustes → «Instalar la app»: siempre visible si no la tienes instalada; abre la misma pantalla de instalar
document.getElementById("installCard").onclick=()=>maybeAskInstall(true);

// ================= MOODRECAP (en recap.js, se carga aparte) =================
let _recapP=null;
// qué recap toca: el de tu cuenta (si el desarrollador te ha puesto uno) o el de por defecto
const wantedRecap=()=>(typeof PROFILE!=="undefined"&&PROFILE&&RECAPS.some(r=>r.f===PROFILE.recap_file))?PROFILE.recap_file:RECAP_FILE;
let _recapFileP=null, _recapLoaded=null;
function loadRecap(){ if(window.openRecapReal) return Promise.resolve();
  return _recapP||(_recapP=(async()=>{ try{ await Promise.race([_recapFileP||Promise.resolve(),new Promise(r=>setTimeout(r,2500))]); }catch(e){}
    const f=wantedRecap(); await new Promise((ok,ko)=>{ const s=document.createElement("script"); s.src=f+"?v="+APPV; s.onload=()=>{ _recapLoaded=f; ok(); }; s.onerror=()=>{ _recapP=null; s.remove(); ko(); }; document.head.appendChild(s); }); })()); }
async function openRecap(){
  try{ localStorage.setItem("mood-recap-seen-"+recapWindow().y,"1"); setTimeout(renderRecapSlot,1500); }catch(e){}
  // si ya estaba cargado otro recap (p. ej. se cambió desde desarrollador), se recarga la app y se abre el bueno
  if(window.openRecapReal&&_recapLoaded&&_recapLoaded!==wantedRecap()){ try{ sessionStorage.setItem("mood-open-recap","1"); }catch(e){} location.reload(); return; }
  if(window.openRecapReal) return openRecapReal();
  try{ await loadRecap(); }catch(e){ toast("No se ha podido abrir el recap. Revisa tu conexión."); return; }
  openRecapReal(); }
// se descarga en segundo plano cuando la app ya está tranquila, para que al tocar el recap se abra al instante
(window.requestIdleCallback||(f=>setTimeout(f,1)))(()=>setTimeout(()=>loadRecap().catch(()=>{}),4000));
