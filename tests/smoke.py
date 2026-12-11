# Prueba automática de Mood: abre la app con un Supabase simulado (tests/mock.js) y recorre
# todas las pantallas en tema claro y oscuro, Ajustes, el buscador de actividades y el MoodRecap entero.
# Falla si la página lanza cualquier error de JavaScript.
# Uso: pip install playwright && playwright install chromium && python tests/smoke.py
import subprocess, time, json, sys, os
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 8765
srv = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT), "-d", ROOT], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
MOCK = open(os.path.join(ROOT, "tests", "mock.js")).read()
st = {"session": {"user": {"id": "d1", "email": "albertoraez1998@gmail.com"}},
      "profiles": [{"id": "d1", "name": "Alberto", "gender": "m", "people": ["Pablo"], "remind_at": "22:00", "tour_done": True}], "days": []}
errs, fails = [], []
def check(name, ok):
    print(("OK   " if ok else "FALLA"), name)
    if not ok: fails.append(name)
try:
    with sync_playwright() as p:
        b = p.chromium.launch(); ctx = b.new_context(viewport={"width": 390, "height": 844}); pg = ctx.new_page()
        pg.on("pageerror", lambda e: errs.append(str(e)+" | "+(e.stack or "")[:300]))
        pg.route("**/cdn.jsdelivr.net/**", lambda r: r.fulfill(status=200, content_type="application/javascript", body=MOCK))
        pg.route("**/fonts.googleapis.com/**", lambda r: r.fulfill(status=200, content_type="text/css", body=""))
        pg.add_init_script(f"if(!localStorage.getItem('__mock')){{localStorage.setItem('__mock',{json.dumps(json.dumps(st))});localStorage.setItem('mood-install',JSON.stringify({{done:true}}));localStorage.setItem('mood-tour','1')}}")
        pg.goto(f"http://localhost:{PORT}/"); pg.wait_for_timeout(3000)
        check("la app arranca", pg.evaluate("typeof show==='function' && !!USER"))
        # un año de datos inventados, con días de varias emociones
        pg.evaluate("""const E=['querida','feliz','normal','genial','triste','estresada','rara','tranquila']; const D={};
          for(let i=0;i<420;i++){ const d=new Date(today); d.setDate(d.getDate()-i); const e={[E[i%8]]:3}; if(i%3==0) e[E[(i+3)%8]]=1;
            D[iso(d)]={emos:e,phys:i%17==0?['cansada']:[],people:i%2?['Pablo']:(i%5?['Dina','Otros']:[]),acts:i%7==0?['cafe']:[],note:i%40==0?'Un buen día':''}; }
          db.days=D; show('hoy')""")
        for th in ["light", "dark"]:
            pg.evaluate(f"document.documentElement.dataset.theme='{th}'")
            for v in ["hoy", "cal", "social", "ajustes"]:
                pg.evaluate(f"show('{v}')"); pg.wait_for_timeout(500)
                check(f"pantalla {v} ({th})", pg.evaluate(f"!document.getElementById('v-{v}').hidden && document.getElementById('v-{v}').innerText.length>20"))
            pg.evaluate("show('cal'); document.getElementById('segAno').click()"); pg.wait_for_timeout(500)
            check(f"calendario del año ({th})", pg.evaluate("document.querySelectorAll('#v-cal .mini.ymo').length>=12"))
            pg.evaluate("document.getElementById('segMes').click()")
        for sub in ["cuenta", "tema", "gente", "amuletos", "recap", "privacidad", "datos", "dev"]:
            pg.evaluate("show('ajustes')")
            ok = pg.evaluate(f"(()=>{{const b=document.querySelector('.arow[data-sub=\"{sub}\"]'); if(!b) return false; b.hidden=false; b.click(); return true}})()")
            pg.wait_for_timeout(250); check(f"ajustes → {sub}", ok)
        pg.evaluate("show('hoy'); document.getElementById('actFold').open=true"); pg.fill("#actQ", "bol"); pg.wait_for_timeout(300)
        check("buscador de actividades", pg.evaluate("[...document.querySelectorAll('#actChips button')].some(b=>b.textContent.includes('Bolos'))"))
        pg.evaluate("IS_DEV=true; openRecap()"); pg.wait_for_timeout(3000)
        n = pg.evaluate("typeof slides!=='undefined' ? slides.length : 0"); check(f"MoodRecap abre ({n} stories)", n >= 10)
        for i in range(n):
            pg.evaluate(f"go({i})"); pg.wait_for_timeout(400)
        check("MoodRecap recorrido entero", True)
        b.close()
finally:
    srv.kill()
for e in errs: print("ERROR JS:", e)
if errs or fails:
    print(f"\n{len(fails)} comprobaciones fallidas, {len(errs)} errores de JavaScript"); sys.exit(1)
print("\nTodo bien")
