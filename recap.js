// MoodRecap: se carga aparte (solo cuando hace falta) para que la app arranque más ligera.
// Usa las funciones y datos globales de index.html.
// ================= MOODRECAP =================
// Tipos de persona: salen de tus dos familias de emociones principales (o de una sola si domina mucho)
const FAM={genial:"L",feliz:"L",orgullosa:"L",querida:"G",tranquila:"C",normal:"C",aburrida:"R",rara:"R",ansiosa:"T",estresada:"T",frustrada:"F",enfadada:"F",triste:"N",mierda:"N"};
const FORD="LGCRTFN";
const TYPES={
  LL:["Sol con Patas","Tienes luz propia y parece que nunca se te acaba la batería.","Eres de esa gente que entra en una habitación y la cambia. Tu alegría no es pose: es tu forma de estar en el mundo, y se contagia sin que te des cuenta. Este año has ido sumando días buenos como quien colecciona momentos."],
  GL:["Alma Magnética","Tienes ese algo que hace que la gente quiera estar cerca de ti.","Tienes un don raro: haces que los demás se sientan bien solo por estar cerca. Tu felicidad se multiplica cuando la compartes, y la gente lo nota. Este año tu luz y tu gente han ido de la mano."],
  CL:["Espíritu Bonito","Sabes disfrutar de la vida sin necesitar demasiado.","No necesitas grandes planes para estar bien. Un café tranquilo, una tarde sin prisa, una buena charla… y listo. Has aprendido algo que a mucha gente le cuesta una vida: que la felicidad también es calma."],
  LR:["Caos Encantador","Tienes una forma muy tuya de ver el mundo. Y eso te hace especial.","Tu manera de ver el mundo no se parece a ninguna otra, y eso es justo lo que te hace especial. Tienes días luminosos, días extraños y días que nadie entendería, pero todos llevan tu sello."],
  LT:["Energía Inagotable","Mil ideas, mil planes y una cabeza que nunca descansa.","Tu cabeza va siempre un paso por delante y tu agenda, dos. Vives con las pilas cargadas y mil cosas a la vez, y aun así te lo pasas bien. Solo recuerda que hasta el sol se pone cada día."],
  FL:["Pasión Andante","Sientes todo intensamente. Cuando algo te importa, se nota.","Contigo no hay términos medios: lo que te gusta, te encanta, y lo que te importa, lo defiendes. Este año has sentido a lo grande, para bien y para no tan bien, y eso te hace más viv{a} que nadie."],
  LN:["Corazón de Arcoíris","Has aprendido a encontrar luz incluso en tus días más complicados.","Ha habido días grises, y no los has escondido. Pero cada vez que ha llovido, has vuelto a encontrar la luz. Eso no es suerte: es una forma valiente de mirar la vida."],
  GG:["Imán Humano","Tu mundo está hecho de personas. Y tú eres hogar para muchas.","Tu mundo está hecho de nombres propios. Las personas que quieres son tu brújula, y tú eres el sitio al que muchas vuelven. Este año, lo mejor ha tenido nombre y apellidos."],
  CG:["Refugio Emocional","Transmites paz. Contigo la gente puede ser ella misma.","Eres de esas personas con las que el silencio no incomoda. A tu lado la gente baja la guardia, respira y se siente en casa. Este año has sido refugio, y también has sabido rodearte de buenos refugios."],
  GR:["Bicho Querible","Tienes tus rarezas, tus cosas y una personalidad imposible de copiar.","Tienes tus manías, tus rarezas y tu forma muy particular de hacer las cosas. Y aun así, o precisamente por eso, la gente te quiere cerca. Ser imposible de copiar también es una forma de brillar."],
  GT:["Corazón Multitarea","Siempre pendiente de todo el mundo, aunque a veces te olvides de ti.","Siempre estás para todo el mundo: el mensaje a tiempo, el favor de última hora, el «¿qué tal estás?». Este año has cuidado mucho a los demás. Ahora toca que alguien, empezando por ti, te cuide a ti."],
  FG:["{Protectora|Protector|Protector} Salvaje","Quieres fuerte, defiendes fuerte y no te da miedo demostrarlo.","Quieres con intensidad y defiendes a los tuyos como nadie. Cuando algo te duele, se nota; cuando alguien te importa, también. Tu carácter es fuerte, pero tu corazón lo es todavía más."],
  GN:["Alma Sensible","Sientes profundamente y valoras muchísimo a quienes se quedan.","Lo sientes todo un poco más hondo que los demás. Ha habido días duros, pero también personas que se quedaron a tu lado. Y eso, que sabes valorar a quien se queda, es un tesoro."],
  CC:["Espíritu Zen","Has encontrado tu propio ritmo y no necesitas competir con nadie.","Has encontrado tu propio ritmo y no tienes prisa por cambiarlo. Mientras el mundo corre, tú observas, respiras y sigues a lo tuyo. Esa paz no es aburrimiento: es equilibrio del bueno."],
  CR:["Alma Extraterrestre","Vas a tu ritmo, piensas diferente y tienes tu propio universo.","Vives a tu ritmo, en tu propio planeta, y desde ahí ves cosas que a otros se les escapan. No te hace falta encajar: tu universo tiene sus propias reglas, y funcionan."],
  CT:["{Sobrepensadora|Sobrepensador|Sobrepensador} Silencios{a}","Por fuera transmites calma. Por dentro pasan 200 cosas.","Por fuera transmites calma total, pero por dentro tu cabeza no deja de darle vueltas a todo. Planeas, imaginas, anticipas… Este año te mereces darte permiso para no pensar tanto."],
  CF:["Carácter Tranquilo","Tienes paciencia, pero también límites muy claros.","Tienes una paciencia enorme, de las que no se ven mucho. Pero también sabes dónde están tus límites y no dejas que nadie los cruce. Calma y carácter: una mezcla que impone respeto."],
  CN:["Alma Nostálgica","Reflexiv{a}, sensible y con una profundidad que no todo el mundo entiende.","Te gusta mirar hacia dentro, recordar y entender. Hay en ti una melancolía tranquila, de tardes de lluvia y canciones que dicen mucho. Esa profundidad es tu forma de querer al mundo."],
  RR:["Ser Inclasificable","No encajas en ninguna etiqueta. Y tampoco lo necesitas.","No hay etiqueta que te encaje, y la verdad es que ninguna te hace falta. Tus días han sido tan variados como tú: imprevisibles, distintos y, sobre todo, tuyos."],
  RT:["Mente Inquieta","Tu cabeza siempre está en algún sitio nuevo.","Tu cabeza es una fábrica de ideas que no cierra nunca. Saltas de un tema a otro, te ilusionas, te aburres, vuelves a empezar. Ese caos es, en el fondo, pura curiosidad."],
  FR:["Espíritu Indomable","Tienes carácter, personalidad y cero interés en fingir.","Vas a tu bola y no hay quien te dome. Dices lo que piensas, haces lo que sientes y no te interesa fingir. Este año has sido fiel a ti y a nadie más."],
  NR:["Poeta Incomprendid{a}","Ves, piensas y sientes cosas que otros ni siquiera perciben.","Ves belleza donde otros no miran y sientes cosas que no siempre sabes explicar. Puede que no todo el mundo te entienda, pero quien lo hace, descubre a alguien único."],
  TT:["Cerebro en Ebullición","Siempre pensando, organizando, imaginando o anticipando.","Tu mente no conoce el modo avión: siempre pensando, organizando y anticipando lo que viene. Has sostenido muchísimo este año. Te has ganado un descanso de verdad."],
  FT:["Personalidad Explosiva","Tienes intensidad para dar y regalar. No sabes vivir a medias.","Vives a mil y lo sientes todo a máxima potencia. Cuando algo te remueve, explota; cuando algo te ilusiona, también. No sabes vivir a medias, y eso hace que nunca pases sin dejar huella."],
  NT:["Alma Hiperpensante","Sientes mucho, piensas demasiado y a veces necesitas desconectar del mundo.","Sientes mucho y piensas todavía más. Hay noches en las que tu cabeza no se calla y días en los que el mundo pesa. Has sido muy valiente sosteniéndolo todo: ahora toca soltar un poco."],
  FF:["Espíritu de Fuego","Tienes una personalidad arrolladora y no pasas desapercibid{a}.","Tienes una personalidad que arrasa: intensa, directa y llena de energía. Este año no has pasado desapercibid{a}. Bien canalizado, ese fuego te lleva a donde quieras."],
  FN:["Corazón Indestructible","Has sentido mucho, has atravesado mucho y sigues teniendo mucho que dar.","Has sentido mucho y has atravesado más de lo que se ve desde fuera. Hubo rabia, hubo tristeza… y aun así aquí sigues, con un montón de cariño por dar. Eso es ser indestructible."],
  NN:["Alma de Invierno","Una sensibilidad enorme, un mundo interior profundo y una fortaleza que quizá no siempre ves.","Este año ha pesado, y no hace falta fingir lo contrario. Pero dentro de ti hay una sensibilidad enorme y una fuerza que quizá todavía no ves. Los inviernos también terminan, y tú sigues aquí."]
};
// → [nombre, frase, color 1, color 2]
function archOf(R){
  const w={}, lead={}; R.ranked.forEach(([id,v])=>{ const f=FAM[id]; if(!f) return; w[f]=(w[f]||0)+v; if(!lead[f]) lead[f]=id; });
  const fs=Object.entries(w).sort((a,b)=>b[1]-a[1]); const f1=fs[0][0], f2=fs[1]&&fs[1][1]>=fs[0][1]*.6?fs[1][0]:f1;
  const key=[f1,f2].sort((a,b)=>FORD.indexOf(a)-FORD.indexOf(b)).join(""), alt=key.split("").sort().join("");
  const t=TYPES[key]||TYPES[alt]||TYPES[f1+f1];
  const c1=emo(lead[f1]).c, c2=f2===f1?(R.ranked[1]?emo(R.ranked[1][0]).c:c1):emo(lead[f2]).c;
  const tk=TYPES[key]?key:TYPES[alt]?alt:f1+f1;
  return [gx(t[0]),gx(t[1]),c1,c2,tk,gx(t[2]||"")];
}
// ================= AMULETOS: uno por tipo de persona (forma + símbolo propios) =================
const AMU=(()=>{
  const f=n=>n.toFixed(1);
  const poly=(n,r1,r2,rot=0)=>{ let d=""; for(let k=0;k<n*2;k++){ const r=k%2?r2:r1, a=rot+k*Math.PI/n-Math.PI/2; d+=(k?"L":"M")+f(Math.cos(a)*r)+" "+f(Math.sin(a)*r); } return d+"Z"; };
  const ngon=(n,r,rot=0)=>{ let d=""; for(let k=0;k<n;k++){ const a=rot+k*2*Math.PI/n-Math.PI/2; d+=(k?"L":"M")+f(Math.cos(a)*r)+" "+f(Math.sin(a)*r); } return d+"Z"; };
  const wav=(n,r,b)=>{ let d=""; for(let k=0;k<n;k++){ const a0=k*2*Math.PI/n-Math.PI/2, a1=(k+1)*2*Math.PI/n-Math.PI/2; d+=(k?"":"M"+f(Math.cos(a0)*r)+" "+f(Math.sin(a0)*r))+`A${b} ${b} 0 0 1 ${f(Math.cos(a1)*r)} ${f(Math.sin(a1)*r)}`; } return d+"Z"; };
  const rads=(R)=>{ let d=""; R.forEach((r,k)=>{ const a=k*2*Math.PI/R.length-Math.PI/2; d+=(k?"L":"M")+f(Math.cos(a)*r)+" "+f(Math.sin(a)*r); }); return d+"Z"; };
  const K="#fffbe8", S=`fill="none" stroke="${K}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"`, F=`fill="${K}"`;
  const heart=(x,y,s,extra="")=>`<path ${extra} transform="translate(${x} ${y}) scale(${s})" d="M0 9C-10 2-12-3-9-7c2-3 6-3 9 1 3-4 7-4 9-1 3 4 1 9-9 16z" ${F}/>`;
  const magnet=`<path d="M-11 12V-1a11 11 0 0 1 22 0v13" ${S} stroke-width="6.5"/><rect x="-14.3" y="9" width="6.6" height="6" fill="#d9d2c0"/><rect x="7.7" y="9" width="6.6" height="6" fill="#d9d2c0"/>`;
  const SH={
    heart:"M0 50C-46 22-62-6-54-28-46-50-14-54 0-30 14-54 46-50 54-28 62-6 46 22 0 50Z",
    sunDeep:poly(10,62,44), sunSoft:poly(14,60,48), flower:wav(6,40,22), cloud:wav(9,44,16), boil:wav(12,47,30),
    blobA:"M6-56C34-58 58-34 54-4 50 26 30 54 0 52-30 50-58 30-54 0-50-28-22-54 6-56Z",
    blobB:"M-8-58C22-62 34-36 56-26 72-14 50 24 34 40 14 60-26 56-44 34-62 12-56-18-40-34-30-46-20-56-8-58Z",
    battery:"M-34-46H-10V-56H10V-46H34Q42-46 42-38V46Q42 54 34 54H-34Q-42 54-42 46V-38Q-42-46-34-46Z",
    octoStar:poly(8,60,48,Math.PI/8), rainbow:"M-56 40V8A56 56 0 0 1 56 8V40Q56 46 50 46H-50Q-56 46-56 40Z",
    house:"M0-60L54-12V46Q54 54 46 54H-46Q-54 54-54 46V-12Z", ladybug:"M0-50A44 52 0 1 1 0 54 44 52 0 1 1 0-50Z",
    squircle:"M-30-50H30Q52-50 52-28V28Q52 50 30 50H-30Q-52 50-52 28V-28Q-52-50-30-50Z",
    shield:"M0-58L50-42Q52 6 30 32 16 48 0 56-16 48-30 32-52 6-50-42Z", circle:"M0-54A54 54 0 1 1 0 54 54 54 0 1 1 0-54Z",
    pebble:"M-10-44C24-50 58-26 56 4 54 34 24 48-4 46-36 44-60 26-56-4-52-30-34-40-10-44Z",
    diamond:"M0-62L50 0 0 62-50 0Z", window:"M-44 52V-10A44 44 0 0 1 44-10V52Z",
    bulb:"M0-58A40 40 0 0 1 26 12C20 20 18 26 18 34V46Q18 54 10 54H-10Q-18 54-18 46V34C-18 26-20 20-26 12A40 40 0 0 1 0-58Z",
    peak:"M0-58Q6-58 10-50L56 34Q60 44 50 44H-50Q-60 44-56 34L-10-50Q-6-58 0-58Z",
    drop:"M0-64C14-40 50-12 50 16A50 50 0 0 1-50 16C-50-12-14-40 0-64Z",
    burst:rads([58,36,52,38,60,34,50,37,57,35,54,38,59,36,51,34]), octagon:ngon(8,58,Math.PI/8), hex:ngon(6,58),
    plate:"M-36-52H36L52-36V36L36 52H-36L-52 36V-36Z",
    tear:"M0-60C12-38 44-14 44 12A44 44 0 0 1-44 12C-44-14-12-38 0-60Z"
  };
  // tipo → [forma, símbolo]
  const T={
    LL:["sunDeep",`<circle r="15" ${F}/><path d="M-6-2v.1M6-2v.1" stroke="#b97f00" stroke-width="4" stroke-linecap="round"/><path d="M-6 5q6 5 12 0" stroke="#b97f00" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M-6 15l-3 9h-5M6 15l3 9h5" ${S} stroke-width="3"/>`],
    GL:["sunSoft",magnet+`<circle class="tw" cx="0" cy="-22" r="3" ${F}/>`],
    CL:["flower",`<path d="M0 22V-2" ${S}/><path d="M0 4C-2-8-12-12-18-10-16-2-8 4 0 4zM0-2C2-14 12-18 18-16 16-8 8-2 0-2z" ${F}/>`],
    LR:["blobA",`<path d="M2 2c0-4-6-4-6 1 0 6 9 8 13 1 5-8-3-18-13-16C-14-10-18 2-14 10" ${S} stroke-width="3"/><path class="tw" d="M18-20l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" ${F}/><path class="tw" style="animation-delay:-1s" d="M-18 14l1.5 3.5 3.5 1.5-3.5 1.5-1.5 3.5-1.5-3.5-3.5-1.5 3.5-1.5z" ${F}/>`],
    LT:["battery",`<path d="M4-24-10 4h9l-5 20L12-6H3z" ${F}/>`],
    FL:["octoStar",heart(0,-2,1.9)+`<path class="tw" d="M0-30c3 4 6 6 5 10-1 3-3 4-5 4s-5-1-5-4c0-2 2-3 3-5 0 2 1 2 2 2 0-3-1-5 0-7z" ${F}/>`],
    LN:["rainbow",`<g transform="translate(0,12)"><path d="M-30 14A30 30 0 0 1 30 14" ${S} stroke-width="3"/><path d="M-22 14A22 22 0 0 1 22 14" ${S} stroke-width="3" opacity=".7"/>${heart(0,4,1.1)}</g>`],
    GG:["heart",magnet+heart(-22,-12,.75,'class="tw"')+heart(22,-12,.75,'class="tw" style="animation-delay:-1.2s"')],
    CG:["house",`<g transform="translate(0,8)"><rect x="-12" y="-4" width="24" height="26" rx="12" fill="none" stroke="${K}" stroke-width="3.4"/>${heart(0,6,.85)}</g>`],
    GR:["ladybug",`<path d="M0-30v60M-8-30l-6-10M8-30l6-10" ${S} stroke-width="3"/><circle cx="-14" cy="-6" r="5" ${F}/><circle cx="14" cy="-6" r="5" ${F}/><circle cx="-12" cy="14" r="4" ${F}/><circle cx="12" cy="14" r="4" ${F}/>`],
    GT:["squircle",heart(0,0,1.6)+`<g class="spin"><circle cx="0" cy="-30" r="3.5" ${F}/><circle cx="26" cy="15" r="3.5" ${F}/><circle cx="-26" cy="15" r="3.5" ${F}/></g>`],
    FG:["shield",`<ellipse cx="0" cy="8" rx="11" ry="9" ${F}/><ellipse cx="-14" cy="-6" rx="4.5" ry="6" ${F}/><ellipse cx="-5" cy="-15" rx="4.5" ry="6" ${F}/><ellipse cx="5" cy="-15" rx="4.5" ry="6" ${F}/><ellipse cx="14" cy="-6" rx="4.5" ry="6" ${F}/>`],
    GN:["circle",heart(-4,-2,1.6)+`<path d="M16 6c3 5 5 7 5 10a5 5 0 0 1-10 0c0-3 2-5 5-10z" ${F}/>`],
    CC:["pebble",`<ellipse cx="0" cy="18" rx="20" ry="6" ${F}/><ellipse cx="0" cy="5" rx="15" ry="5.5" ${F} opacity=".92"/><ellipse cx="0" cy="-6" rx="10" ry="4.5" ${F} opacity=".85"/><ellipse cx="0" cy="-15" rx="6" ry="3.5" ${F} opacity=".8"/>`],
    CR:["circle",`<circle r="14" ${F}/><ellipse rx="27" ry="8" fill="none" stroke="${K}" stroke-width="3" transform="rotate(-18)"/><circle class="tw" cx="-22" cy="-20" r="2" ${F}/><circle class="tw" style="animation-delay:-1.2s" cx="22" cy="20" r="1.6" ${F}/>`],
    CT:["cloud",`<path d="M-16 12q16 11 32 0" ${S}/><path d="M-12 17l-3 4M0 21v5M12 17l3 4" ${S} stroke-width="2.6"/><path d="M0-2c4 0 6-3 6-6s-3-6-7-6-9 4-9 9 5 11 12 11 13-6 13-13-6-14-15-14" ${S} stroke-width="2.8"/>`],
    CF:["diamond",`<path d="M-24 16-6-12 2 0 8-8 24 16z" ${F}/><path d="M-6-12l4 6 3-2" stroke="#0004" stroke-width="2" fill="none"/>`],
    CN:["window",`<g transform="translate(0,8)"><path d="M-6-20a14 14 0 1 0 12 22 11 11 0 1 1-12-22z" ${F}/><circle class="tw" cx="14" cy="-14" r="2" ${F}/><circle class="tw" style="animation-delay:-1s" cx="18" cy="4" r="1.5" ${F}/></g>`],
    RR:["blobB",`<path d="M-9-10a9 9 0 1 1 13 8c-3 2-4 4-4 8" ${S} stroke-width="4.5"/><circle cx="0" cy="17" r="3" ${F}/>`],
    RT:["bulb",`<g transform="translate(0,-8)"><path d="M-8 14-4-4 0 8 4-4 8 14" ${S} stroke-width="3"/><path class="tw" d="M-20-16l-5-5M20-16l5-5M0-24v-7" ${S} stroke-width="2.6"/></g>`],
    FR:["peak",`<g transform="translate(0,10)"><path d="M-26 6c6-8 12-8 18 0s12 8 18 0 12-8 16-2" ${S}/><path d="M-26-6c6-8 12-8 18 0s12 8 18 0 12-8 16-2" ${S} opacity=".6"/></g>`],
    NR:["drop",`<g transform="translate(0,12)"><path d="M-4 20C-2 7 6-8 20-20 18-5 10 8-4 20z" ${F}/><path d="M-4 20 13-11" stroke="#0005" stroke-width="1.6"/><path d="M-6 22l-4 4" ${S} stroke-width="2.4"/><path d="M-13-20a10 10 0 1 0 8 15 8 8 0 1 1-8-15z" ${F}/></g>`],
    TT:["boil",`<path d="M-18 4h36v8a12 12 0 0 1-12 12H-6A12 12 0 0 1-18 12z" ${F}/><path d="M-22 4h44" ${S}/><path class="tw" d="M-8-6c-3-4 3-6 0-10M0-6c-3-4 3-6 0-10M8-6c-3-4 3-6 0-10" ${S} stroke-width="2.6"/>`],
    FT:["burst",`<circle cx="-3" cy="6" r="15" ${F}/><rect x="-1" y="-15" width="9" height="7" rx="2" transform="rotate(30 3 -11)" fill="#d9d2c0"/><path d="M7-14q6-5 3-11" ${S} stroke-width="2.4"/><g class="tw"><path d="M10-26l2-5M13-24l5-3M8-28l-3-4" ${S} stroke-width="2.4"/></g>`],
    NT:["octagon",`<path d="M0 0a3 3 0 0 1 3 3 6 6 0 0 1-6 6 9 9 0 0 1-9-9 12 12 0 0 1 12-12 15 15 0 0 1 15 15 18 18 0 0 1-18 18" ${S} stroke-width="3"/>`],
    FF:["tear",`<path d="M0-24C8-12 16-6 14 6 12 16 6 20 0 20s-14-4-14-14c0-6 5-10 7-14 1 6 4 7 6 7 0-8-4-12 1-23z" ${F}/>`],
    FN:["plate",heart(0,0,1.8)+`<g transform="rotate(-35 4 -4)"><rect x="-3" y="-14" width="14" height="7" rx="2" fill="#d9d2c0"/></g><circle cx="-40" cy="-40" r="2.5" fill="#d9d2c0"/><circle cx="40" cy="-40" r="2.5" fill="#d9d2c0"/><circle cx="-40" cy="40" r="2.5" fill="#d9d2c0"/><circle cx="40" cy="40" r="2.5" fill="#d9d2c0"/>`],
    NN:["hex",`<g ${S} stroke-width="3">${[0,1,2,3,4,5].map(k=>`<g transform="rotate(${k*60})"><path d="M0 0V-22M0-13l-5-5M0-13l5-5M0-6l-4-3M0-6l4-3"/></g>`).join("")}</g><circle r="3.5" ${F}/>`]
  };
  let uid=0;
  // SVG del amuleto colgando de su cadena. anim=false para dibujarlo en la tarjeta (imagen fija).
  function svg(key,c1,c2,anim=true){
    const t=T[key]||T.GG, d=SH[t[0]], id="am"+(uid++), cy=100;
    let top=-70; d.replace(/-?\d+(\.\d+)?\s+(-?\d+(\.\d+)?)/g,(m,a,y)=>{ top=Math.min(top,+y); return m; });
    return `<svg class="amulet${anim?"":" still"}" viewBox="-75 -8 150 185" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
 <defs><radialGradient id="${id}" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="${c1}"/><stop offset=".55" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient>
 <linearGradient id="${id}r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3e7c4"/><stop offset=".5" stop-color="#b89552"/><stop offset="1" stop-color="#f3e7c4"/></linearGradient>
 <path id="${id}s" d="${d}"/><clipPath id="${id}c"><use href="#${id}s" transform="translate(0,${cy}) scale(.8)"/></clipPath></defs>
 <path d="M0 0V${cy+top-14}" stroke="#cfc7b4" stroke-width="2" stroke-dasharray="3 3"/>
 <circle cy="${cy+top-8}" r="7" fill="none" stroke="url(#${id}r)" stroke-width="4"/>
 <use href="#${id}s" transform="translate(0,${cy})" fill="url(#${id}r)" stroke="url(#${id}r)" stroke-width="6" stroke-linejoin="round"/>
 <use href="#${id}s" transform="translate(0,${cy}) scale(.9)" fill="none" stroke="#fff6dc" stroke-width="1.5" stroke-dasharray="1 5" stroke-linecap="round" opacity=".8"/>
 <use href="#${id}s" transform="translate(0,${cy}) scale(.8)" fill="url(#${id})"/>
 <g clip-path="url(#${id}c)"><circle cx="-14" cy="${cy+14}" r="34" fill="${c2}" opacity=".45"/>${anim?`<rect class="shine" x="-20" y="30" width="14" height="140" fill="#fff" opacity=".22" transform="rotate(20)"/>`:""}</g>
 <use href="#${id}s" transform="translate(0,${cy}) scale(.8)" fill="none" stroke="#0003" stroke-width="2"/>
 <g transform="translate(0,${cy+2})">${t[1].replace(/stroke-width="3\.6"([^>]*?stroke-width=)/g,"$1")}</g>
 <ellipse cx="-18" cy="${cy-24}" rx="11" ry="5" fill="#fff" opacity=".3" transform="rotate(-30 -18 ${cy-24})"/>
</svg>`;
  }
  return {svg};
})();
// nombre, frase corta y frase larga de un tipo, con el género de quien lo tiene
function archInfo(key,gen){ const g=GEN; if(gen) GEN=gen; try{ const t=TYPES[key]||TYPES.GG; return [gx(t[0]),gx(t[1]),gx(t[2]||"")]; } finally{ GEN=g; } }
// Moody pone la cara de cada emoción
const POSE={genial:"estrellas",feliz:"fiesta",orgullosa:"estrellas",querida:"carino",tranquila:"calma",normal:"hola",aburrida:"dormido",rara:"guino",ansiosa:"triste",estresada:"enfado",frustrada:"enfado",enfadada:"enfado",triste:"triste",mierda:"triste"};
const poseOf=id=>POSE[id]||"hola";
// El tiempo que hizo en un mes según lo bueno o malo que fue (media de -1 a 1)
// nombre del mes; si es de otro año que el del recap, se dice (p. ej. «diciembre de 2025»)
const mY=m=>MESES[m.m]+(Math.floor(m.k/12)!==R.year?" de "+Math.floor(m.k/12):"");
// puntuación del mes de 0 a 100 (la media va de -1 a 1) y su tiempo: del sol a la tormenta
const wxScore=a=>Math.round((Math.max(-1,Math.min(1,a))+1)*50);
const wx=a=>{ const p=wxScore(a); return p>=85?"☀️":p>=70?"🌤️":p>=58?"⛅":p>=46?"🌥️":p>=34?"☁️":p>=20?"🌧️":"🌩️"; };
function computeRecap(){
  const RG=recapRange(), from=RG.from, to=RG.to;
  const entries = Object.entries(db.days).filter(([k,r])=>{ const d=parse(k); return d>=from && d<=to && Object.keys(r.emos).length; }).sort((a,b)=>a[0]<b[0]?-1:1);
  const tot={}, month={}, wday={}, ppl={}, combos={}; let allW=0, posW=0, tired=0, quedadas=0, streak=0, best=0, prev=null;
  entries.forEach(([k,r])=>{
    const d=parse(k);
    streak = prev && Math.round((d-prev)/864e5)===1 ? streak+1 : 1; best=Math.max(best,streak); prev=d;
    let dp=0, dw=0;
    Object.entries(r.emos).forEach(([id,v])=>{ tot[id]=(tot[id]||0)+v; allW+=v; dw+=v; if(emo(id).pos>0){posW+=v;dp+=v;} if(emo(id).pos<0) dp-=v; });
    const score=dp/dw, mk=d.getFullYear()*12+d.getMonth();
    month[mk]=month[mk]||{s:0,n:0,m:d.getMonth(),k:mk}; month[mk].s+=score; month[mk].n++;
    wday[d.getDay()]=wday[d.getDay()]||{s:0,n:0}; wday[d.getDay()].s+=score; wday[d.getDay()].n++;
    r.people.filter(p=>p!=="Otros").forEach(p=>{ ppl[p]=ppl[p]||{n:0,s:0,emos:{}}; ppl[p].n++; ppl[p].s+=score; Object.entries(r.emos).forEach(([id,v])=>ppl[p].emos[id]=(ppl[p].emos[id]||0)+v); });
    quedadas+=r.people.length;
    if(Object.keys(r.emos).length>1){ const c=Object.keys(r.emos).sort().join("+"); combos[c]=(combos[c]||0)+1; }
    if(r.phys.includes("cansada")) tired++;
  });
  // ---- extra: cuerpo, rachas, compañía, punto de inflexión
  const win=Object.entries(db.days).filter(([k])=>{const d=parse(k);return d>=from&&d<=to;}).sort((a,b)=>a[0]<b[0]?-1:1);
  let sick=0,tiredAll=0,sr=0,sickBest={len:0},ps=null;
  win.forEach(([k,r])=>{ const d=parse(k); if(r.phys.includes("cansada")) tiredAll++; if(r.phys.includes("enferma")){ sick++; sr=ps&&Math.round((d-ps)/864e5)===1?sr+1:1; ps=d; if(sr>sickBest.len) sickBest={len:sr,end:d}; } });
  const dom=r=>Object.entries(r.emos).sort((a,b)=>b[1]-a[1])[0][0];
  const sc=r=>{let p=0,w=0;Object.entries(r.emos).forEach(([id,v])=>{w+=v;p+=emoVal(id)*v});return p/w;};
  const emoDays={}; let er=0,estreak={len:0},prevE=null,prevD=null,nr=0,storm={len:0},wP=0,wN=0,aP=0,aN=0;
  entries.forEach(([k,r],i)=>{ const d=parse(k), id=dom(r), s=sc(r), cons=prevD&&Math.round((d-prevD)/864e5)===1;
    Object.keys(r.emos).forEach(e=>emoDays[e]=(emoDays[e]||0)+1);
    er=cons&&id===prevE?er+1:1; if(er>estreak.len) estreak={len:er,id,end:d};
    nr=s<0?(cons&&nr>0?nr+1:1):0; if(nr>storm.len) storm={len:nr,end:d,i};
    if(r.people.length){ wN++; if(s>0) wP++; } else { aN++; if(s>0) aP++; }
    prevE=id; prevD=d; });
  if(estreak.len) estreak.start=addDays(estreak.end,-(estreak.len-1));
  if(storm.len){ storm.start=addDays(storm.end,-(storm.len-1)); const nx=entries[storm.i+1]; if(nx&&Math.round((parse(nx[0])-storm.end)/864e5)===1) storm.after=dom(nx[1]); }
  const posPctOf=arr=>arr.length?Math.round(arr.filter(([,r])=>sc(r)>0).length/arr.length*100):0;
  let turn=null; const pn0=Object.entries(ppl).sort((a,b)=>b[1].n-a[1].n)[0]?.[0];
  if(pn0){ const ix=entries.findIndex(([,r])=>r.people.includes(pn0)); if(ix>=10 && entries.length-ix>=10) turn={who:pn0,date:parse(entries[ix][0]),before:posPctOf(entries.slice(0,ix)),after:posPctOf(entries.slice(ix))}; }
  let memory=null; entries.forEach(([k,r])=>{ if(sc(r)<=0) return; const v=r.people.length+(dom(r)==="genial"?.5:0)+(r.note?.3:0); if(!memory||v>memory.v) memory={k,r,v}; });
  const rarest=Object.keys(emoDays).length>=4?Object.entries(emoDays).sort((a,b)=>a[1]-b[1])[0]:null;
  const ranked=Object.entries(tot).sort((a,b)=>b[1]-a[1]);
  const chrono=Object.values(month).sort((a,b)=>a.k-b.k).map(m=>({...m,avg:m.s/m.n}));
  const fullM=m=>{ const y=Math.floor(m.k/12), a=new Date(y,m.m,1), z=new Date(y,m.m+1,0); return a>=from && z<=to; };   // mes entero dentro del recap y ya terminado
  let months=chrono.filter(m=>m.n>=5&&fullM(m)); if(months.length<2) months=chrono.filter(m=>m.n>=5); months=months.slice().sort((a,b)=>b.avg-a.avg);
  const wds=[1,2,3,4,5,6,0].map(d=>({d,avg:wday[d]?wday[d].s/wday[d].n:0}));
  const pr=Object.entries(ppl).sort((a,b)=>b[1].n-a[1].n);
  const sunny=Object.entries(ppl).filter(([,o])=>o.n>=4).sort((a,b)=>b[1].s/b[1].n-a[1].s/a[1].n)[0];
  const combo=Object.entries(combos).sort((a,b)=>b[1]-a[1])[0];
  return {n:entries.length, entries, best, ranked, allW, posPct:allW?Math.round(posW/allW*100):0, chrono, months, wds, pr, sunny, combo, tired:tiredAll, quedadas, sick, sickBest, memory, estreak, storm, turn, rarest, withN:wN, aloneN:aN, withPct:wN?Math.round(wP/wN*100):0, alonePct:aN?Math.round(aP/aN*100):0, year:RG.Y, from, end:RG.end, span:Math.round((RG.end-from)/864e5)+1};
}

// letras que entran una a una
// Golpe de revelación: el color inunda la pantalla desde el centro, ondas expansivas, temblor, vibración y sonido
// Revelación suave: un brillo del color que se abre y se apaga, y unas campanitas (sin golpe, temblor ni vibración)
function revealFX(col,at){ const id=si; setTimeout(()=>{ if(si!==id) return;
  const fl=document.getElementById("flood"); if(!fl) return;
  fl.style.setProperty("--fc",col); fl.classList.add("soft"); fl.classList.remove("go"); void fl.offsetWidth; fl.classList.add("go");
  sfxReveal(); },at); }
// Letras que se estampan una a una
const slam=(t,d0=0,step=85)=>[...t].map((c,i)=>c===" "?" ":`<span class="sl" style="animation-delay:${d0+i*step}ms">${c}</span>`).join("");
const kin=(t,d0=0,step=70)=>[...t].map((c,i)=>c===" "?" ":`<span class="ch" style="animation-delay:${d0+i*step}ms">${c}</span>`).join("");

const fmt=d=>d.getDate()+" de "+MESES[d.getMonth()];
const shuffle=a=>a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(v=>v[1]);
let quizDone=false, maxSeen=0;
let R, slides, si=0, timer, t0, rouletteT;
// Iconos de los controles del recap (mismo trazo que la barra de la app)
const RICON={
  pause:`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6.5v11M15 6.5v11"/></svg>`,
  play:`<svg viewBox="0 0 24 24" aria-hidden="true"><path class="f" d="M8.5 6.3v11.4c0 .8.9 1.3 1.6.9l8.6-5.7c.6-.4.6-1.4 0-1.8l-8.6-5.7c-.7-.4-1.6.1-1.6.9z"/></svg>`,
  on:`<svg viewBox="0 0 24 24" aria-hidden="true"><path class="f" d="M4.5 9.6v4.8c0 .6.4 1 1 1h2.6l3.9 3.3c.6.5 1.5.1 1.5-.7V6c0-.8-.9-1.2-1.5-.7L8.1 8.6H5.5c-.6 0-1 .4-1 1z"/><path d="M16.3 9.2a4 4 0 0 1 0 5.6M18.8 6.8a7.4 7.4 0 0 1 0 10.4"/></svg>`,
  off:`<svg viewBox="0 0 24 24" aria-hidden="true"><path class="f" d="M4.5 9.6v4.8c0 .6.4 1 1 1h2.6l3.9 3.3c.6.5 1.5.1 1.5-.7V6c0-.8-.9-1.2-1.5-.7L8.1 8.6H5.5c-.6 0-1 .4-1 1z"/><path d="M16.5 9.5l5 5M21.5 9.5l-5 5"/></svg>`,
  close:`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>`
};
function openRecapReal(){
  if(!IS_DEV && !recapWindow().open){ toast("Tu MoodRecap llega el 7 de diciembre a las 11:00"); return; }
  paused=false;
  R=computeRecap();
  if(R.n<10){ toast("Necesitas al menos 10 días registrados para tu recap"); return; }
  // guarda tu amuleto del año en tu colección (y para que lo vean tus amigos)
  try{ const ar=archOf(R); if(sb&&USER) sb.from("amulets").upsert({user_id:USER.id,year:R.year,key:ar[4],c1:ar[2],c2:ar[3],updated_at:new Date().toISOString()}).then(()=>{}); }catch(e){}
  slides=buildSlides(); si=0; maxSeen=0;
  const el=document.getElementById("recap"); el.hidden=false;
  el.innerHTML=`<div class="story" id="story"><div class="mesh"><i></i><i></i><i></i><i></i><i></i></div><div class="vign"></div><div class="grain"></div><div class="grain grain2"></div><div class="grain grain3"></div><canvas id="fx"></canvas>
    <div class="rbrand">MOODRECAP ${R.year}</div>
    <div class="rtop"><button id="rpause" aria-label="Pausar">${RICON.pause}</button><button id="rmute" aria-label="${muted?"Activar música":"Silenciar música"}">${muted?RICON.off:RICON.on}</button><button id="rclose" aria-label="Cerrar recap">${RICON.close}</button></div>
    <div class="tapzone"></div><div class="slide" id="slide"></div><div class="flash" id="flash"></div><div class="flood" id="flood"></div><div class="waves" id="waves"><i></i><i></i><i></i></div><div class="nextwrap" id="nextwrap"><button class="nextbtn" id="nextBtn"><span id="nextTxt">Siguiente</span><span class="arr">→</span></button><div class="swipe">o desliza ←</div></div></div>`;
  document.getElementById("rclose").onclick=closeRecap;
  document.getElementById("rmute").onclick=e=>{ const m=toggleMute(), b=e.currentTarget; b.innerHTML=m?RICON.off:RICON.on; b.setAttribute("aria-label",m?"Activar música":"Silenciar música"); b.classList.toggle("off",m); };
  document.getElementById("rpause").onclick=()=>setPause(!paused);
  // Deslizar como en Instagram: la story sigue al dedo y asoma la siguiente.
  // Hay que arrastrar bastante (40 % del ancho, o un gesto rápido) para cambiar. Sin taps laterales.
  const tz=document.querySelector(".tapzone"), story=document.getElementById("story"); let holdT, held=false;
  const makePeek=i=>{ const s=slides[i]; if(!s) return null;
    const el=document.createElement("div"); el.className="slide peek"; el.style.setProperty("--ink",s.ink||"#fff");
    el.style.background=`radial-gradient(circle at 15% 20%,${s.bg[1]}cc,transparent 55%),radial-gradient(circle at 85% 60%,${s.bg[2]}cc,transparent 55%),radial-gradient(circle at 30% 95%,${s.bg[3]}aa,transparent 50%),${s.bg[0]}`;
    el.innerHTML=gx(s.html); el.querySelectorAll("[data-count]").forEach(e=>e.textContent=e.dataset.count+(e.dataset.suf||""));
    story.insertBefore(el,document.getElementById("flash")); return el; };
  attachSwipe(tz,{
    stage:()=>document.getElementById("slide"), width:()=>story.clientWidth, fade:true,
    canGo:dir=> dir>0 ? (ready&&!slides[si].last&&si+1<slides.length) : si>0,
    peek:dir=>makePeek(si+dir),
    commit:dir=>go(si+dir),
    down:()=>{ held=false; clearTimeout(holdT); holdT=setTimeout(()=>{ held=true; setPause(true,true); },350); },
    start:()=>{ clearTimeout(holdT); if(held){ held=false; setPause(false,true); } },
    up:()=>{ clearTimeout(holdT); if(held){ held=false; setPause(false,true); } }
  });
  document.getElementById("nextBtn").onclick=()=>go(si+1);
  document.addEventListener("keydown",recapKeys);
  startAudio(); fxStart();
  go(0);
}
let paused=false;
function setPause(v,quiet){
  paused=v; const b=document.getElementById("rpause"); if(b){ b.innerHTML=v?RICON.play:RICON.pause; b.setAttribute("aria-label",v?"Continuar":"Pausar"); b.classList.toggle("off",v); }
  const st=document.getElementById("story"); if(st) st.classList.toggle("paused",v);
  if(AC){ v?AC.suspend():AC.resume(); }
  if(!quiet && v) toast("Recap en pausa");
}
// Al bloquear el móvil o cambiar de pestaña: el recap se pausa y la música se corta del todo
// (en segundo plano el navegador frena los temporizadores y la música petardeaba)
function recapHidden(){ const el=document.getElementById("recap"); if(!el||el.hidden) { if(AC&&AC.state==="running"&&!cur) AC.suspend(); return; }
  if(!paused) setPause(true,true); else if(AC) AC.suspend(); }
document.addEventListener("visibilitychange",()=>{ if(document.hidden) recapHidden(); });
window.addEventListener("pagehide",recapHidden);
window.addEventListener("blur",()=>{ if(document.hidden) recapHidden(); });
function recapKeys(e){ if(e.key===" "){ e.preventDefault(); setPause(!paused); } if(e.key==="ArrowRight") tryNext(); if(e.key==="ArrowLeft") go(si-1); if(e.key==="Escape") closeRecap(); }
function closeRecap(){ paused=false; if(AC) AC.resume(); stopMusic(); fxStop(); clearInterval(rouletteT); cancelAnimationFrame(timer); const el=document.getElementById("recap"); el.hidden=true; el.innerHTML=""; document.removeEventListener("keydown",recapKeys); }
function go(i){
  if(i<0) i=0; if(i>=slides.length){ closeRecap(); return; }
  const old=document.getElementById("slide");
  si=i; const s=slides[i];
  clearInterval(rouletteT);
  const st=document.getElementById("story");
  st.style.setProperty("--b0",s.bg[0]); st.style.setProperty("--c1",s.bg[1]); st.style.setProperty("--c2",s.bg[2]); st.style.setProperty("--c3",s.bg[3]);
  old.style.setProperty("--ink",s.ink||"#fff");
  // la story anterior se va (se desenfoca y crece) mientras entra la nueva
  document.getElementById("story").classList.toggle("lmode",!!s.letter);
  const ms=document.querySelector("#story .mesh"); if(ms){ ms.classList.remove("beat"); void ms.offsetWidth; ms.classList.add("beat"); }
  old.classList.remove("qdone"); old.innerHTML=gx(s.html);
  fxMode(s.fx||"stars", s.fxColors||[s.bg[1],s.bg[2],s.bg[3],"#ffffff"]);
  playTrack(s.track||"dream");
  if(s.reveal) revealFX(s.revealColor||s.bg[1], s.revealAt||0);
  if(s.after) s.after();
  old.querySelectorAll("[data-count]").forEach(countUp);
  cancelAnimationFrame(timer); ready=false; const seen=i<maxSeen; maxSeen=Math.max(maxSeen,i); quizDone=seen;
  const nw=document.getElementById("nextwrap"); nw.style.transition="none"; nw.classList.remove("show"); void nw.offsetWidth; nw.style.transition="";
  document.getElementById("nextTxt").textContent=gx(s.tease||"Siguiente");
  if(s.last){ nw.hidden=true; return; } nw.hidden=false;
  // tiempo mínimo antes de poder pasar (se congela si está en pausa)
  // el botón de seguir no aparece hasta que la story ha terminado de construirse
  let animEnd=0; old.querySelectorAll("*").forEach(e=>{ const cs=getComputedStyle(e); if(cs.animationName&&cs.animationName!=="none"&&!/infinite/.test(cs.animationIterationCount)){
    const dl=cs.animationDelay.split(",").map(parseFloat), du=cs.animationDuration.split(",").map(parseFloat); dl.forEach((d,i)=>{ animEnd=Math.max(animEnd,((d||0)+(du[i]||du[0]||0))*1000); }); } });
  let elapsed=0, last=performance.now(); const min=seen?0:Math.max((s.dur||6500)*.8, Math.min(9000,animEnd+400));
  const tick=now=>{ if(!paused) elapsed+=now-last; last=now; if(elapsed>=min && (!s.quiz||quizDone)){ ready=true; nw.classList.add("show"); } else timer=requestAnimationFrame(tick); };
  timer=requestAnimationFrame(tick);
}
let ready=false;
function tryNext(){ if(ready) go(si+1); }
function countUp(el){
  const end=+el.dataset.count, st=performance.now(), d=+(el.dataset.dur||2600), delay=+(el.dataset.delay||0);
  const f=now=>{ const p=Math.max(0,Math.min(1,(now-st-delay)/d)); el.textContent=Math.round(end*(1-Math.pow(1-p,4)))+(el.dataset.suf||""); if(p<1) requestAnimationFrame(f); };
  requestAnimationFrame(f);
}

function buildSlides(){
  const S=[]; const top=R.ranked[0][0], T=emo(top), sec=R.ranked[1]?emo(R.ranked[1][0]):T, third=R.ranked[2]?emo(R.ranked[2][0]):sec;
  const pal=R.ranked.slice(0,5).map(([id])=>emo(id).c);
  const scR=r=>{ let p=0,w=0; Object.entries(r.emos).forEach(([id,v])=>{ if(emo(id)){ w+=v; p+=emoVal(id)*v; } }); return w?p/w:0; };
  const goodPct=f=>{ const a=R.entries.filter(([k,r])=>f(r,parse(k))); return a.length?Math.round(a.filter(([,r])=>scR(r)>0).length/a.length*100):0; };

  // 1 · Intro
  S.push({bg:["#12062a","#ff4d8d","#6b3cff","#19c3ff"], track:"dream", fx:"stars", dur:6000, tease:"Empezamos",
    html:`<div class="mega zoom" style="font-size:clamp(6.5rem,38vw,12rem);text-shadow:0 20px 60px #0008">${R.year}</div>
      <div class="big" style="font-size:clamp(3rem,14vw,5rem)">${kin("Tu año,",500)}<br><span class="ser a d3">en emociones</span></div>
      <p class="a d5">Ponte cómod{a}. Vamos a ver qué ha pasado ahí dentro.</p>
`});

  // 2 · Constancia (anillo)
  const ringLen=2*Math.PI*120;
  S.push({bg:["#0b1030","#2b5cff","#00d4ff","#6b3cff"], track:"dream", fx:"bubbles", dur:6500, tease:"Ahora viene lo bueno…",
    html:`<div class="k a">Constancia</div><p class="a d1">Has registrado cómo te sentías</p>
      <div class="ring a d1"><svg viewBox="0 0 280 280"><circle cx="140" cy="140" r="120" stroke="#ffffff22"/><circle id="ringC" cx="140" cy="140" r="120" stroke="url(#rg)" stroke-dasharray="${ringLen}" stroke-dashoffset="${ringLen}" style="transition:stroke-dashoffset 2s cubic-bezier(.2,.9,.3,1)"/><defs><linearGradient id="rg"><stop offset="0" stop-color="#00d4ff"/><stop offset="1" stop-color="#ff4d8d"/></linearGradient></defs></svg>
      <div class="rc"><div><div class="mega" style="font-size:clamp(4rem,20vw,6.5rem)" data-count="${R.n}">0</div><div style="font-weight:900">de ${R.span} días</div></div></div></div>
      <p class="a d4">Tu racha más larga: <b>${R.best} días seguidos</b>. ${R.best>=30?"Nivel leyenda.":"Nada mal."}</p>`,
    after:()=>setTimeout(()=>{ const c=document.getElementById("ringC"); if(c) c.style.strokeDashoffset=ringLen*(1-R.n/R.span); },300)});

  // 3 · Suspense emoción
  S.push({bg:["#050208","#3a0f55","#14051f","#5a1440"], track:"tension", fx:"dust", dur:4200, tease:"Revélalo",
    html:`<div class="k a" style="text-align:center">Redoble, por favor…</div><div class="roul" id="roul"><img src="mascot/hola.webp" alt="" style="width:min(46vw,190px);filter:drop-shadow(0 14px 30px #0008)"></div>
      <p class="a d2" style="text-align:center">Una emoción ha llevado los mandos casi todo el año.</p><p class="a d4" style="text-align:center;color:color-mix(in srgb,currentColor 80%,transparent)">¿Adivinas cuál?</p>`,
    after:()=>{ let i=0, sp=60; const el=document.getElementById("roul"); const spin=()=>{ if(!el.isConnected) return; const P=["hola","fiesta","calma","guino","carino","dormido","estrellas","triste","enfado"]; el.firstChild.src="mascot/"+P[i++%P.length]+".webp"; sp*=1.07; rouletteT=setTimeout(spin,sp); }; spin(); }});

  // 4 · Revelación emoción
  S.push({bg:["#0d0716",T.c,sec.c,T.c], track:"euphoric", fx:"none", reveal:true, revealAt:2050, revealColor:T.c, dur:7000, tease:"Hay una frase para ti",
    html:`<div class="k a" style="text-align:center">Tu emoción al mando</div>
      <div class="gstage" style="--c:${T.c};--c2:${sec.c}">
        <div class="rays"></div>
        <div class="gift"><div class="glid"><i class="bow l"></i><i class="bow r"></i></div><div class="gbody"></div></div>
        <div class="gout"><div class="bigorb" style="--glow:${T.c}">${orbHTML({[top]:5,[sec.id]:2})}<div class="em"><img src="mascot/${poseOf(top)}.webp" alt="" style="width:92%;filter:drop-shadow(0 10px 24px #0007)"></div></div></div>
      </div>
      <div class="big" style="text-align:center;color:#fff;text-shadow:0 4px 40px ${T.c}">${slam(T.n,2500,90)}</div>
      <p class="a" style="--dl:${2.9+T.n.length*.09}s;text-align:center">${TAGLINE[top]}</p>`});

  // 5 · Cita (máquina de escribir)
  const q=QUOTES[top];
  S.push({bg:["#0e0a14",T.c,"#1b1030",sec.c], track:"lofi", fx:"dust", dur:8500, tease:"¿Y quién más subió al podio?",
    html:`<div class="k a">Alguien lo dijo mejor</div><div class="glass a d1"><blockquote><span id="tw"></span><span class="cur"></span></blockquote></div><cite class="a d6">— ${q[1]}</cite>`,
    after:()=>{ const txt="«"+gx(q[0])+"»"; let i=0; const el=document.getElementById("tw"); const w=()=>{ if(!el.isConnected) return; el.textContent=txt.slice(0,++i); if(i<txt.length) setTimeout(w,38); }; setTimeout(w,700); }});

  // 6 · Cuántos días de cada tipo (una barra con todo el año + lista)
  { const dd={}; R.entries.forEach(([,r])=>{ const id=Object.entries(r.emos).sort((a,b)=>b[1]-a[1])[0][0]; if(emo(id)) dd[id]=(dd[id]||0)+1; });
    const rk=Object.entries(dd).sort((a,b)=>b[1]-a[1]), shown=rk.slice(0,6), rest=R.n-shown.reduce((a,[,v])=>a+v,0);
    S.push({bg:["#06141c","#00b39b","#0057ff","#00e0ff"], track:"pop", fx:"bubbles", dur:7500, tease:"Sigue, que hay curvas",
      html:`<div class="k a">Ranking oficial</div><div class="big a d1" style="font-size:clamp(2.1rem,9vw,3.2rem)">Así se reparten tus días</div>
        <div class="dstack a d2">${shown.map(([id,v],i)=>`<i style="flex:${v};background:${emo(id).c};animation-delay:${.6+i*.15}s"></i>`).join("")}${rest>0?`<i style="flex:${rest};background:#ffffff33;animation-delay:1.5s"></i>`:""}</div>
        <div class="dlist a d3">${shown.map(([id,v])=>`<div><i style="background:${emo(id).c}"></i><span>${emo(id).n}</span><b>${v} ${v===1?"día":"días"}</b></div>`).join("")}</div>`}); }

  // 6b · Racha de una emoción
  if(R.estreak.len>=3){ const E=emo(R.estreak.id);
    S.push({bg:["#0a0614",E.c,"#1a0f30",E.c], track:"pop", fx:"float", fxColors:[E.c,"#fff"], dur:6000, tease:"Ahora, una rareza",
      html:`<div class="k a">Récord personal</div><div class="mega zoom" style="color:#fff;text-shadow:0 0 50px ${E.c}" data-count="${R.estreak.len}">0</div>
        <div class="big a d2" style="font-size:clamp(2rem,9vw,3rem)">días seguidos sintiéndote ${E.n.toLowerCase()} ${E.f}</div>
        <p class="a d4">Del ${fmt(R.estreak.start)} al ${fmt(R.estreak.end)}. Ninguna otra emoción aguantó tanto sin soltar el mando.</p>`});
  }
  // 6c · Edición limitada
  if(R.rarest){ const E=emo(R.rarest[0]), n=R.rarest[1];
    S.push({bg:["#0c0818","#ff9ad5","#4b2c8a","#9ad0ff"], track:"pop", fx:"stars", dur:5500, tease:"Te toca adivinar",
      html:`<div class="k a" style="text-align:center">Edición limitada</div><div class="holo zoom"><div class="em"><img src="mascot/${poseOf(R.rarest[0])}.webp" alt="" style="width:82%;filter:drop-shadow(0 8px 18px #0006)"></div><b>${E.n}</b><small>${n} DE ${R.n}</small></div>
        <p class="a d3" style="text-align:center">Solo ${n} ${n===1?"día":"días"} en todo el año te sentiste ${E.n.toLowerCase()}. Una emoción de coleccionista.</p>`});
  }
  // 6d · Pregunta: mejor mes
  { const uniq=[...new Map(R.months.map(m=>[m.m,m])).values()];
    if(uniq.length>=3){ const ok=uniq[0].m, opts=shuffle([ok,...shuffle(uniq.slice(1).map(m=>m.m)).slice(0,2)]);
      S.push({bg:["#100626","#7b2ff7","#f107a3","#2b0a5c"], track:"tension", fx:"none", dur:2500, quiz:true, tease:"Mira tu mejor mes",
        html:`<div class="k a">Pregunta rápida</div><div class="big a d1" style="font-size:clamp(2rem,9vw,3rem)">¿Cuál crees que fue tu mejor mes?</div>
          <div class="quiz a d2" id="quiz">${opts.map(m=>`<button data-m="${m}">${cap(MESES[m])}</button>`).join("")}</div><div class="qfb" id="qfb"></div>`,
        after:()=>{ const q=document.getElementById("quiz"), myI=si; q.querySelectorAll("button").forEach(b=>b.onclick=()=>{ if(quizDone) return; quizDone=true; q.classList.add("done");
          const right=+b.dataset.m===ok; q.querySelector(`[data-m="${ok}"]`).classList.add("ok"); if(!right) b.classList.add("no");
          const fb=document.getElementById("qfb");
          fb.innerHTML=right?`<div class="qbig">${slam("¡Bingo!",0,70)}</div><p class="a" style="--dl:.5s">Te conoces de memoria.</p>`
                            :`<div class="qbig soft">${slam("Casi…",0,90)}</div><p class="a" style="--dl:.5s">Fue ${MESES[ok]}. Ahora verás por qué.</p>`;
          fb.classList.add("on"); document.getElementById("slide").classList.add("qdone");
          if(right) revealFX("#3ddc97",0); else { const sl=document.getElementById("slide"); sl.classList.remove("shake"); void sl.offsetWidth; sl.classList.add("shake"); try{ navigator.vibrate&&navigator.vibrate(40); }catch(e){} }
          setTimeout(()=>{ if(si===myI) go(si+1); },2300); }); }});
    }
  }

  // 6e · Tu mejor mes y tu mes más difícil (con su calendario llenándose día a día)
  const monthSlide=(mm,best)=>{ const y=Math.floor(mm.k/12), m=mm.m;
    const days=R.entries.filter(([k])=>{ const d=parse(k); return d.getFullYear()===y&&d.getMonth()===m; });
    const sc=r=>{ let p=0,w=0; Object.entries(r.emos).forEach(([id,v])=>{ w+=v; p+=emoVal(id)*v; }); return w?p/w:0; };
    const good=days.filter(([,r])=>sc(r)>0).length, bad=days.filter(([,r])=>sc(r)<0).length, tot={};
    days.forEach(([,r])=>Object.entries(r.emos).forEach(([id,v])=>{ if(emo(id)) tot[id]=(tot[id]||0)+v; }));
    const dom=Object.entries(tot).sort((a,b)=>b[1]-a[1])[0], D=dom?emo(dom[0]):T, map=Object.fromEntries(days);
    const off=(new Date(y,m,1).getDay()+6)%7, n=new Date(y,m+1,0).getDate(); let cells="";
    for(let i=0;i<off;i++) cells+=`<i class="e"></i>`;
    for(let d=1;d<=n;d++){ const r=map[iso(new Date(y,m,d))]; cells+=`<i style="${r?`background:${gradient(r.emos,135)};`:""}animation-delay:${1100+d*55}ms"></i>`; }
    const line=best?`<b>${good} de ${days.length}</b> días buenos. Sobre todo te sentiste <b>${D.n.toLowerCase()}</b> ${D.f}.`
                   :`<b>${bad}</b> ${bad===1?"día difícil":"días difíciles"} de ${days.length}. Lo que más sentiste: <b>${D.n.toLowerCase()}</b> ${D.f}.`;
    return {bg:best?["#0d0716",D.c,"#ffb13d",D.c]:["#06070f","#3a4a7a","#141a33","#5a5e90"], track:"groove", fx:"none",
      reveal:false, revealAt:500, revealColor:D.c, dur:7200, tease:"Mira tu año en curvas",
      html:`<div class="k a">${best?"Tu mejor mes":"Tu mes más difícil"}</div>
        <div class="mega${best?"":" quiet"}" style="font-size:clamp(3.4rem,17vw,5.6rem)">${best?slam(cap(MESES[m]),300,80):kin(cap(MESES[m]),300,90)}</div>
        <div class="mgrid">${["L","M","X","J","V","S","D"].map(x=>`<b>${x}</b>`).join("")}${cells}</div>
        <p class="a" style="--dl:${(1100+n*55)/1000+.3}s">${line}</p>`}; };
  { const ms=R.months; if(ms.length>=2){ S.push(monthSlide(ms[0],true)); } }

  // 7 · Curva del año
  if(R.chrono.length>=3){
    const W=320,H=170, pts=R.chrono.map((m,i)=>[i/(R.chrono.length-1)*W, H-((Math.max(-1,Math.min(1,m.avg))+1)/2)*H]);
    const d=pts.map((p,i)=>(i?"L":"M")+p[0].toFixed(1)+" "+p[1].toFixed(1)).join(" ");
    // la cima, solo entre meses completos; el valle, entre cualquier mes con 10 días o más (se ve en la curva aunque no esté entero)
    const bi=R.chrono.indexOf(R.months[0]), lows=R.chrono.filter(m=>m.n>=10), low=lows.length?lows.reduce((a,b)=>b.avg<a.avg?b:a):R.months[R.months.length-1], wi=R.chrono.indexOf(low);
    S.push({bg:["#1a0b05","#ff7a18","#ff2e63","#ffb800"], track:"groove", fx:"stars", dur:8000, tease:(R.storm.len>=2||R.sick>=3)?"Ahora, lo difícil":"Esto se pone personal…",
      html:`<div class="k a">Montaña rusa</div><div class="big a d1" style="font-size:clamp(2.1rem,9vw,3.2rem)">Tu año ha tenido curvas</div>
        <div class="chart a d1"><svg viewBox="-10 -30 340 230"><defs><linearGradient id="cf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
          <path class="f" d="${d} L${W} ${H} L0 ${H} Z" fill="url(#cf)"/><path class="l" d="${d}"/>
          ${bi>=0?`<g class="mk" style="animation-delay:2.4s"><circle cx="${pts[bi][0]}" cy="${pts[bi][1]}" r="9" fill="#fff"/><text x="${pts[bi][0]}" y="${pts[bi][1]-16}" text-anchor="middle" style="opacity:1;font-size:15px">${wx(R.chrono[bi].avg)} ${MESES[R.chrono[bi].m].slice(0,3)}</text></g>`:""}
          ${wi>=0?`<g class="mk" style="animation-delay:2.8s"><circle cx="${pts[wi][0]}" cy="${pts[wi][1]}" r="9" fill="#2a0f00" stroke="#fff" stroke-width="3"/><text x="${pts[wi][0]}" y="${pts[wi][1]+28}" text-anchor="middle" style="opacity:1;font-size:15px">${wx(R.chrono[wi].avg)} ${MESES[R.chrono[wi].m].slice(0,3)}</text></g>`:""}
          ${R.chrono.map((m,i)=>`<text x="${pts[i][0]}" y="${H+22}" text-anchor="middle">${MESES[m.m][0].toUpperCase()}</text>`).join("")}</svg></div>
        <p class="a d5">Tu cima fue <b>${mY(R.chrono[bi])}</b>. ${wxScore(R.chrono[wi].avg)>=70?`Tu mes más flojo, <b>${mY(R.chrono[wi])}</b>, y aun así fue bueno.`:wxScore(R.chrono[wi].avg)>=46?`El más flojo, <b>${mY(R.chrono[wi])}</b>: ni bueno ni malo.`:`Tu valle, <b>${mY(R.chrono[wi])}</b>. Sobreviviste a los dos.`}</p>`});
  }

  // 7b · Tormenta y arcoíris
  if(R.storm.len>=2){ const myI=S.length, A=R.storm.after?emo(R.storm.after):null;
    S.push({bg:["#05070f","#3a4a7a","#141a33","#5a5e90"], track:"lluvia", fx:"rain", fxColors:["#9fb4ff"], dur:7000, tease:R.sick>=3?"Y tu cuerpo también…":"Esto se pone personal…",
      html:`<img class="rmascot rain" src="mascot/triste.webp" alt=""><div class="k a">La tormenta</div><div class="mega a d1" data-count="${R.storm.len}" data-delay="300">0</div>
        <div class="big a d2" style="font-size:clamp(2rem,9vw,3rem)">días seguidos de nubes 🌧️</div><p class="a d3">Del ${fmt(R.storm.start)} al ${fmt(R.storm.end)}. Tu racha más gris del año.</p>
        ${A?`<div class="glass a d6"><p>¿Y al día siguiente? ${A.f} <b>${A.n}</b>. Siempre escampa. 🌈</p></div>`:`<p class="a d6">Pero pasó. Siempre pasa. 🌈</p>`}`,
      });
  }

  // 10b · El cuerpo
  if(R.sick>=3){
    S.push({bg:["#071a1a","#2ec4b6","#0b3d3a","#cbf3f0"], track:"lluvia", fx:"bubbles", dur:6500, tease:"Esto se pone personal…",
      html:`<div class="k a">Tu cuerpo también habla</div><div class="mega zoom" data-count="${R.sick}">0</div><div class="big a d2" style="font-size:clamp(2rem,9vw,3rem)">días enferm{a} 🤒</div>
        <p class="a d3">La peor tanda: <b>${R.sickBest.len} días seguidos</b>, hasta el ${fmt(R.sickBest.end)}.${R.tired?` Y <b>${R.tired} días</b> de cansancio. 😴`:""}</p>
        <p class="a d5">Para el año que viene: más mantita, más caldo y más cuidarte. Te lo has ganado.</p>`});
  }

  // 8 · Suspense persona
  if(R.pr.length){
    const [pn,po]=R.pr[0]; const pe=emo(Object.entries(po.emos).sort((a,b)=>b[1]-a[1])[0][0]);
    S.push({bg:["#050208","#40124a","#120320","#2a0b3f"], track:"tension", fx:"dust", dur:4200, tease:"¿Quién es?",
      html:`<div class="silh a"><img src="mascot/carino.webp" alt="" style="width:min(42vw,170px);filter:drop-shadow(0 14px 30px #0008)"></div><div class="big a d1" style="text-align:center;font-size:clamp(2rem,9vw,3rem)">Hay alguien que ha estado ahí más que nadie…</div><p class="a d3" style="text-align:center;color:color-mix(in srgb,currentColor 80%,transparent)">¿Sabes quién es?</p>`});
    S.push({bg:["#1a0520","#ff4d8d","#b14dff","#ff9a3c"], track:"euphoric", fx:"none", reveal:true, revealAt:500, revealColor:"#ff4d8d", dur:7500, tease:"Aún queda un dato que no esperas",
      html:`
        <div class="k a">Tu persona del año</div><div class="mega" style="font-size:clamp(3.6rem,18vw,6.5rem)">${slam(pn,350,110)}</div>
        <div class="glass a d3"><p><b data-count="${po.n}" data-delay="900">0</b> días juntos. Con ${pn} te sentías sobre todo <b>${pe.n.toLowerCase()}</b> ${pe.f}</p></div>
        <p class="a d5">En total: <b>${R.quedadas} quedadas</b> con <b>${R.pr.length} ${R.pr.length===1?"persona":"personas"}</b>.</p><img class="rmascot hug" src="mascot/carino.webp" alt="">`});
  }

  // 9c · El día que todo cambió
  if(R.turn){ const t=R.turn, up=t.after>t.before;
    S.push({bg:["#12051c","#ff4d8d","#ffb347","#7a2cff"], track:"euphoric", fx:"hearts", fxColors:["#ff4d8d","#ffb347","#fff"], dur:7000, tease:"¿{Sola} o {acompañada}?",
      html:`<div class="k a">El día que todo cambió</div><div class="big a d1" style="font-size:clamp(2.2rem,10vw,3.4rem)">${kin(cap(fmt(t.date)),400,40)}</div>
        <p class="a d2">La primera vez que apuntaste a <b>${t.who}</b> este año. Mira tus días buenos:</p>
        <div class="cmp a d3"><div><div class="lb">Antes</div><div class="mega" data-count="${t.before}" data-suf="%" data-delay="1100">0%</div></div><div class="ar">→</div><div><div class="lb">Después</div><div class="mega" data-count="${t.after}" data-suf="%" data-delay="1700">0%</div></div></div>
        <p class="a d6">${up?"Algo (o alguien) encendió la luz. ✨":"Pasara lo que pasara, ha estado ahí."}</p>`});
  }
  // 9d · Sola vs acompañada
  if(R.withN>=10 && R.aloneN>=10){ const diff=R.withPct-R.alonePct;
    S.push({bg:["#061018","#ff6b6b","#4ecdc4","#1a2a6c"], track:"pop", fx:"bubbles", dur:6500, tease:"Un dato que no esperas",
      html:`<div class="k a">{Sola} o {acompañada}</div><div class="big a d1" style="font-size:clamp(2rem,9vw,3rem)">¿Cuándo tienes mejores días?</div>
        <div class="race">${[["👯","Con gente",R.withPct,"#ff6b6b",R.withN],["🧘‍♀️","Tú {sola}",R.alonePct,"#4ecdc4",R.aloneN]].map(([e,l,p,c,n],i)=>`<div class="rrow a" style="animation-delay:${.6+i*.25}s;--c:${c}"><span class="em2">${e}</span><div class="rbar" style="width:${30+p*.7}%;animation-delay:${.9+i*.25}s"><span>${l}</span><span class="pc">${p}%</span></div></div>`).join("")}</div>
        <p class="a d5">${Math.abs(diff)<5?"Te va igual de bien con gente que contigo mism{a}. Equilibrio total.":diff>0?`Con gente tienes <b>${diff} puntos</b> más de días buenos. Lo tuyo es compartir.`:`{Sola} tienes <b>${-diff} puntos</b> más de días buenos. Tu propia compañía mola.`}</p>`});
  }

  // 9 · Persona-sol: primero la intriga, luego quién es
  if(R.sunny && (!R.pr.length || R.sunny[0]!==R.pr[0][0])){
    const sn=R.sunny[0], withP=goodPct(r=>r.people.includes(sn)), allP=goodPct(()=>true);
    S.push({bg:["#1a0f02","#7a4a00","#2a1600","#ffb300"], track:"tension", fx:"dust", dur:5200, tease:"¿Quién es?",
      html:`<div class="k a">Dato que no esperabas</div><div class="big a d1" style="font-size:clamp(2.1rem,9.5vw,3.2rem)">Hay una persona que, sin hacer ruido, te arregla los días</div>
        <p class="a d3">No es con quien más quedas. Pero los días que aparece, algo cambia:</p>
        <div class="cmp a d4" style="--ms:clamp(2.2rem,11vw,3.4rem)"><div><div class="lb">Tu media</div><div class="mega" style="font-size:clamp(2.2rem,11vw,3.4rem)" data-count="${allP}" data-suf="%" data-delay="1900">0%</div></div><div class="ar">→</div><div><div class="lb">Con esa persona</div><div class="mega" style="color:#ffd23f;font-size:clamp(2.2rem,11vw,3.4rem)" data-count="${withP}" data-suf="%" data-delay="2500">0%</div></div></div>
        <p class="a d6" style="color:color-mix(in srgb,currentColor 80%,transparent)">de días buenos. ¿Se te ocurre quién es?</p>`});
    S.push({bg:["#ffb300","#ffe066","#ff8a00","#fff3b0"], ink:"#2a1500", track:"pop", fx:"none", reveal:true, revealAt:450, revealColor:"#fff3b0", dur:6500, tease:"¿Qué día te sienta mejor?",
      html:`<div class="sun"></div><div class="k a">Tu persona-sol</div><div class="mega" style="font-size:clamp(3.4rem,17vw,6rem)">${slam(sn,300,110)}</div><div class="big a d3" style="font-size:clamp(1.8rem,8vw,2.6rem)">es tu persona-sol 🌞</div><p class="a d5">${R.sunny[1].n} días juntos este año, y casi todos de los buenos. Díselo algún día.</p>`});
  }

  // 10 · Semana: primero el día que más cuesta, luego el que mejor te sienta
  const wk=R.wds.map(w=>({...w,g:goodPct((r,d)=>d.getDay()===w.d),n:R.entries.filter(([k])=>parse(k).getDay()===w.d).length})).filter(w=>w.n);
  if(wk.length>=5){
    const byG=wk.slice().sort((a,b)=>b.g-a.g||b.avg-a.avg), bw=byG[0], ww=byG.at(-1), mn=Math.min(...wk.map(w=>w.g)), mxw=Math.max(...wk.map(w=>w.g));
    const dn=d=>DIAS[d].replace(/s$/,"")+"s", bars=hl=>`<div class="week a d2">${R.wds.map((w,i)=>{ const x=wk.find(z=>z.d===w.d); return `<div class="${hl(w.d)}"><b style="height:${x?20+(x.g-mn)/((mxw-mn)||1)*80:6}%;animation-delay:${.9+i*.1}s"></b>${"LMXJVSD"[i]}</div>`; }).join("")}</div>`;
    S.push({bg:["#15101f","#8f5bff","#4aa8ff","#8f5bff"], track:"lofi", fx:"none", dur:7000, tease:"Sigue mirando",
      html:`<div class="k a">Tu semana</div><div class="big a d1" style="font-size:clamp(2rem,9vw,3rem)">Los ${dn(bw.d).toLowerCase()} te sientan mejor</div>
        ${bars(d=>d===bw.d?"best":d===ww.d?"worst":"")}
        <p class="a d5"><b><span data-count="${bw.g}" data-suf="%" data-delay="2000">0%</span></b> de tus ${dn(bw.d).toLowerCase()} fueron buenos. Los ${dn(ww.d).toLowerCase()} se te hacen más cuesta arriba: <b>${ww.g}%</b>.</p>
        ${R.tired&&R.sick<3?`<p class="a d6">Y estuviste cansad{a} <b>${R.tired} días</b>. Tu cama lo sabe. 😴</p>`:""}`});
  }

  // 11 · Mezcla
  if(R.combo){
    const [a,b]=R.combo[0].split("+").map(emo);
    S.push({bg:["#0b0718",a.c,b.c,"#2b1650"], track:"groove", fx:"float", fxColors:[a.c,b.c,"#fff"], dur:6500, tease:"Mira tu año entero",
      html:`<div class="k a">Emociones mixtas</div><div class="fuse" style="--fa:${a.c};--fb:${b.c}"><svg width="0" height="0" style="position:absolute"><filter id="goo"><feGaussianBlur stdDeviation="12"/><feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"/></filter></svg><div class="goo"><i class="fa"></i><i class="fb"></i></div><div class="mix"><i></i><i></i></div></div>
        <div class="big a d3" style="font-size:clamp(2rem,9vw,3rem)">${a.n} + ${b.n}</div><p class="a d4">Tu mezcla más repetida: <b>${R.combo[1]} días</b>.</p>`});
  }

  // 12 · Píxeles
  S.push({bg:["#07050d","#2a1a55","#0a0614","#3a1036"], track:"lofi", fx:"stars", dur:7500, tease:"Sigue mirando",
    html:`<div class="k a">Tu año en píxeles</div><div class="big a d1" style="font-size:clamp(2rem,9vw,3rem)">Cada cuadrado, un día tuyo</div><p class="a d1" style="margin:-6px 0 0;font-size:.95rem">Del 7 de diciembre de ${R.year-1} al 7 de diciembre de ${R.year}</p><div class="pix pixbig a d2" id="pix"></div><div class="glass a d4" style="display:flex;align-items:center;gap:14px"><div class="mega" style="font-size:3.4rem" data-count="${R.posPct}" data-suf="%" data-delay="1400">0%</div><p>de lo que sentiste fueron emociones buenas.</p></div>`,
    after:()=>{ const map=Object.fromEntries(R.entries); let h=""; for(let i=365;i>=0;i--){ const k=iso(addDays(R.end,-i)), r=map[k], idx=365-i; h+=`<span style="${r?`background:${gradient(r.emos)};`:""}animation-delay:${idx*5}ms"></span>`; } document.getElementById("pix").innerHTML=h; }});

  // 12b · Un recuerdo
  if(R.memory){ const {k,r}=R.memory, d=parse(k), E=emo(Object.entries(r.emos).sort((a,b)=>b[1]-a[1])[0][0]);
    const named=r.people.filter(x=>x!=="Otros"), more=r.people.includes("Otros");
    const who=named.length?(named.length>1?named.slice(0,-1).join(", ")+(more?", ":" y ")+named.at(-1):named[0])+(more?" y más gente":""):(more?"buena gente":"");
    S.push({bg:["#1a1208",E.c,"#3a2410","#ffcf8a"], track:"piano", fx:"dust", dur:9000, tease:"Falta lo más importante",
      html:`<div class="k a" style="text-align:center">Un recuerdo</div>
        <div class="polaroid"><div class="ph" style="background:radial-gradient(circle at 35% 30%,#fff9,${E.c} 60%)"><img src="mascot/${poseOf(Object.entries(r.emos).sort((a,b)=>b[1]-a[1])[0][0])}.webp" alt="" style="width:78%"></div><div class="cap">${cap(fmt(d))}</div></div>
        <div class="big a d4" style="text-align:center;font-size:clamp(2.6rem,12vw,3.6rem)"><span class="ser">¿Te acuerdas?</span></div>
        <p class="a d5" style="text-align:center">Era ${DIAS[d.getDay()]}. Te sentiste ${E.n.toLowerCase()} ${E.f}${who?` y estabas con ${who}`:""}.${r.note?` Escribiste: «${r.note.replace(/</g,"&lt;")}».`:""}</p>
        <p class="a d6" style="text-align:center;color:color-mix(in srgb,currentColor 80%,transparent)">De todo el año, este día brilla un poco más.</p>`});
  }

  // 13 · Suspense personalidad
  S.push({bg:["#050208","#1f0f40","#0a0418","#3d0f3a"], track:"tension", fx:"dust", dur:4000, tease:"Descúbrelo",
    html:`<div class="qmark a" style="text-align:center">?</div><div class="big a d2" style="text-align:center;font-size:clamp(2rem,9vw,3rem)">Con todo esto, ya sabemos qué tipo de persona emocional eres…</div>`});

  // 14 · Personalidad
  const ar=archOf(R);
  // 1/2: el amuleto, protagonista: cae, se balancea y al asentarse aparece tu tipo
  S.push({bg:["#0d0716",T.c,third.c,sec.c], track:"euphoric", fx:"none", reveal:true, revealAt:1250, revealColor:ar[2], dur:5200, tease:"¿Qué dice de ti?",
    html:`<div class="k a">Tu personalidad emocional</div><div class="amwrap big">${AMU.svg(ar[4],ar[2],ar[3])}</div>
      <div class="arch archbig" style="--c1:${ar[2]};--c2:${ar[3]}">${slam(ar[0],1350,70)}</div>`});
  // 2/2: qué significa
  S.push({bg:["#0d0716",ar[2],third.c,ar[3]], track:"euphoric", fx:"none", dur:7000, tease:"Antes de irte…",
    html:`<div class="amside a">${AMU.svg(ar[4],ar[2],ar[3])}</div><div class="k a d1">Eres</div><div class="arch a d1" style="--c1:${ar[2]};--c2:${ar[3]};font-size:clamp(2.2rem,10vw,3.4rem)">${ar[0]}</div>
      <p class="a d2" style="font-size:1.3rem">${ar[1]}</p><p class="a d4 archlong">${ar[5]}</p>
      <div class="a d5" style="display:flex;gap:8px;flex-wrap:wrap">${R.ranked.slice(0,3).map(([id])=>`<span class="glass" style="padding:8px 14px;border-radius:999px;font-weight:900">${emo(id).f} ${emo(id).n}</span>`).join("")}</div>`});

  // 14b · Carta
  { // aquí cuentan los días apuntados desde el 1 de enero hasta hoy (también después del 7 de diciembre)
    const nHoy=Object.entries(db.days).filter(([k,r])=>{ const d=parse(k); return d>=new Date(R.year,0,1)&&d<=today&&Object.keys(r.emos||{}).length; }).length;
    const L=[`Este año te has parado <b>${nHoy} ${nHoy===1?"vez":"veces"}</b> a preguntarte cómo estabas. Eso ya dice mucho de ti.`];
    if(R.storm.len>=2) L.push(`Hubo ${R.storm.len} días seguidos en los que todo pesaba. Y saliste de ahí.`);
    if(R.sick>=3) L.push(`Estuviste enferm{a} ${R.sick} días. Espero que te cuidaras mucho en cada uno de ellos.`);
    if(R.pr.length) L.push(`${R.pr[0][0]} estuvo a tu lado ${R.pr[0][1].n} días. Quizá hoy sea buen día para decírselo.`);
    if(R.months[0]) L.push(`Y en ${MESES[R.months[0].m]} fuiste feliz de una forma que merece no olvidarse.`);
    L.push(`No sabemos cómo será el año que viene. Pero ya sabes algo: lo que sientes importa. Y tú también.`);
    const plain=t=>t.replace(/<[^>]+>/g,""), chars=L.reduce((a,t)=>a+plain(t).length,0);
    const typeMs=1300+[...L.map(plain),"x".repeat(12)].join("").split("").reduce((a,c)=>a+(".,:".includes(c)?320:c===" "?30:42),0)+(L.length+1)*650+1500;
    S.push({bg:["#140c1c","#ffb38a","#6b3c7a","#ff8db0"], track:"piano", fx:"none", dur:Math.round(typeMs/.8), tease:"Llévatelo contigo", letter:true, quiz:true,
      html:`<div class="lglow"></div><div class="k a">Una carta para ti</div><div class="letter typing" id="letter"><div class="ln hi" data-t="Querid{a} ${NAME||"tú"}:"></div>
        ${L.map(t=>`<div class="ln" data-h="${t.replace(/"/g,"&quot;")}"></div>`).join("")}
        <div class="sig" id="sig">— Tu yo de ${R.year} <span class="hb">🤍</span></div></div>`,
      after:()=>{ const box=document.getElementById("letter"); if(!box) return; const myI=si;
        const ls=[...box.querySelectorAll(".ln")], caret=document.createElement("span"); caret.className="caret";
        const wait=ms=>new Promise(r=>setTimeout(r,ms)), alive=()=>si===myI&&box.isConnected;
        const waitPlay=async ms=>{ let t=0; while(t<ms){ await wait(60); if(!paused) t+=60; if(!alive()) return false; } return true; };
        (async()=>{ if(!await waitPlay(1300)) return;
          for(const ln of ls){ const html=ln.dataset.h||gx(ln.dataset.t), txt=html.replace(/<[^>]+>/g,"");
            ln.classList.add("on"); ln.textContent=""; ln.appendChild(caret);
            for(let i=0;i<txt.length;i++){ caret.before(txt[i]); const c=txt[i];
              if(!await waitPlay(".,:".includes(c)?320:c===" "?30:42)) return; }
            ln.innerHTML=html; if(!await waitPlay(650)) return; }
          box.appendChild(caret); caret.remove(); box.classList.add("done");
          document.getElementById("sig").classList.add("on"); await waitPlay(1800); quizDone=true; })(); } });
  }

  // Dedicatoria: un mensaje personal que el desarrollador deja a una cuenta concreta (solo lo ve esa persona)
  { const note=(typeof PROFILE!=="undefined"&&PROFILE&&PROFILE.recap_note||"").trim();
    if(note){ const lines=note.split(/\n+/).map(t=>t.trim()).filter(Boolean);
      // se escribe sola, letra a letra, igual que la carta de Moody
      const typeMs=1200+lines.join("").split("").reduce((a,c)=>a+(".,:".includes(c)?320:c===" "?30:42),0)+lines.length*650+1500;
      S.push({bg:["#1c120e","#ffb38a","#6b3c7a","#ffd6a8"], track:"piano", fx:"dust", dur:Math.round(typeMs/.8), tease:"Llévatelo contigo", letter:true, quiz:true,
        html:`<div class="lglow"></div><div class="k a" style="text-align:center">Una nota para ti</div><div class="dedic a d1" id="dedic">${lines.map(t=>`<p data-t="${esc(t)}"><span class="dv"></span><span class="dr">${esc(t)}</span></p>`).join("")}</div>`,
        after:()=>{ const box=document.getElementById("dedic"); if(!box) return; const myI=si;
          const ps=[...box.querySelectorAll("p")], caret=document.createElement("span"); caret.className="caret";
          const wait=ms=>new Promise(r=>setTimeout(r,ms)), alive=()=>si===myI&&box.isConnected;
          const waitPlay=async ms=>{ let t=0; while(t<ms){ await wait(60); if(!paused) t+=60; if(!alive()) return false; } return true; };
          (async()=>{ if(!await waitPlay(1200)) return;
            // el texto ya ocupa su sitio (invisible) desde el principio: el papel no crece mientras se escribe
            for(const p of ps){ const txt=p.dataset.t, dv=p.querySelector(".dv"), dr=p.querySelector(".dr"); dv.after(caret);
              for(let i=0;i<txt.length;i++){ dv.textContent=txt.slice(0,i+1); dr.textContent=txt.slice(i+1); const c=txt[i]; if(!await waitPlay(".,:".includes(c)?320:c===" "?30:42)) return; }
              if(!await waitPlay(650)) return; }
            caret.remove(); await waitPlay(1200); quizDone=true; })(); } }); } }

  // 15 · Para llevar: tarjetas para compartir
  const defs=[{id:"resumen",lbl:"Mi año",fn:drawCard},{id:"top5",lbl:"Top 5",fn:drawTopCard}];
  if(R.pr.length) defs.push({id:"persona",lbl:"Persona del año",fn:drawPersonCard});
  defs.push({id:"pixeles",lbl:"Año en píxeles",fn:drawPixCard});
  S.push({bg:["#0b0616",T.c,"#6b3cff",sec.c], track:"lofi", fx:"float", fxColors:pal, last:true,
    html:`<div class="big a d1" style="text-align:center;font-size:clamp(1.9rem,8.5vw,2.8rem)">Tu recap, <span class="ser">para llevar</span></div>
      <div class="cards a d2" id="cards">${defs.map(d=>`<figure><img alt="Tarjeta ${d.lbl}" draggable="false"><figcaption>${d.lbl}</figcaption></figure>`).join("")}</div><div class="cdots a d2" id="cdots"><button class="ar" data-d="-1" aria-label="Anterior">‹</button>${defs.map((d,k)=>`<button data-k="${k}" aria-label="${d.lbl}"></button>`).join("")}<button class="ar" data-d="1" aria-label="Siguiente">›</button></div>
      <div class="a d3" style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><button class="rbtn" id="shareBtn">↗ Compartir esta</button><button class="rbtn g" id="dlAll">⬇ Descargar todas</button></div>
      <button class="again" id="again" hidden>↺ Volver a verlo</button>`,
    after:()=>{ const urls=[]; const box=document.getElementById("cards"), imgs=box.querySelectorAll("img");
      // Las tarjetas se generan poco a poco (dejando respirar a la pantalla) y «Volver a verlo» sólo aparece
      // cuando ya están todas y ha pasado un rato, para no pulsarlo sin querer mientras la pantalla está ocupada
      const t0=performance.now(), wait=ms=>new Promise(r=>setTimeout(r,ms));
      (async()=>{ await wait(700);
        for(let k=0;k<defs.length;k++){ urls[k]=await defs[k].fn(); if(imgs[k]) imgs[k].src=urls[k]; await wait(80); }
        await wait(Math.max(1500, 3500-(performance.now()-t0)));
        const ag=document.getElementById("again"); if(ag){ ag.hidden=false; ag.classList.add("show"); } })();
      // carrusel propio: arrastrar con el dedo o el ratón, puntos y flechas
      const figs=[...box.querySelectorAll("figure")], dots=document.getElementById("cdots"); let idx=0;
      const goCard=(k,smooth=true)=>{ idx=Math.max(0,Math.min(figs.length-1,k)); const f=figs[idx];
        box.scrollTo({left:f.offsetLeft-(box.clientWidth-f.offsetWidth)/2,behavior:smooth?"smooth":"auto"});
        figs.forEach((g,j)=>g.classList.toggle("on",j===idx)); dots.querySelectorAll("[data-k]").forEach(b=>b.classList.toggle("on",+b.dataset.k===idx)); };
      let x0=null, sl0=0, moved=false;
      box.onpointerdown=e=>{ x0=e.clientX; sl0=box.scrollLeft; moved=false; try{box.setPointerCapture(e.pointerId);}catch(_){} };
      box.onpointermove=e=>{ if(x0===null) return; const dx=e.clientX-x0; if(Math.abs(dx)>6) moved=true; box.scrollLeft=sl0-dx; };
      box.onpointerup=box.onpointercancel=e=>{ if(x0===null) return; const dx=e.clientX-x0; x0=null;
        if(!moved){ const hit=figs.findIndex(f=>{ const r=f.getBoundingClientRect(); return e.clientX>=r.left&&e.clientX<=r.right; }); goCard(hit>=0?hit:idx); return; }
        goCard(dx<-40?idx+1:dx>40?idx-1:idx); };
      dots.onclick=e=>{ const b=e.target.closest("button"); if(!b) return; if(b.dataset.d) goCard(idx+ +b.dataset.d); else goCard(+b.dataset.k); };
      setTimeout(()=>goCard(0,false),50);
      const cur=()=>idx;
      const file=k=>`moodrecap-${R.year}-${defs[k].id}.png`;
      const dl=k=>{ if(!urls[k]) return; const a=document.createElement("a"); a.href=urls[k]; a.download=file(k); document.body.appendChild(a); a.click(); a.remove(); };
      document.getElementById("shareBtn").onclick=async()=>{ const k=cur(); if(!urls[k]) return;
        try{ const bl=await (await fetch(urls[k])).blob(), f=new File([bl],file(k),{type:"image/png"});
          if(navigator.canShare&&navigator.canShare({files:[f]})){ await navigator.share({files:[f],title:"Mi MoodRecap "+R.year}); return; } }catch(e){ if(e.name==="AbortError") return; }
        dl(k); toast("Imagen descargada"); };
      document.getElementById("dlAll").onclick=()=>{ defs.forEach((_,k)=>setTimeout(()=>dl(k),k*400)); toast("Descargando tus tarjetas"); };
      document.getElementById("again").onclick=()=>{ const ag=document.getElementById("again"); if(ag.hidden) return; go(0); }; fxBurst(pal); }});
  return S;
}

// ---------- efectos con canvas ----------
let fxCtx, fxRAF, fxParts=[], fxM="stars", fxCols=["#fff"];
function fxStart(){
  const c=document.getElementById("fx"); const r=c.getBoundingClientRect(); const dpr=Math.min(2,devicePixelRatio||1);
  c.width=r.width*dpr; c.height=r.height*dpr; fxCtx=c.getContext("2d"); fxCtx.scale(dpr,dpr); fxCtx.W=r.width; fxCtx.H=r.height;
  const loop=()=>{ fxStep(); fxRAF=requestAnimationFrame(loop); }; loop();
}
function fxStop(){ cancelAnimationFrame(fxRAF); fxParts=[]; }
function fxMode(m,cols){ fxM=(m==="rain")?m:"none"; fxCols=cols; fxParts=[]; }  // sin burbujas ni estrellas: solo lluvia en la story triste
function rc(){ const c=fxCols[Math.floor(Math.random()*fxCols.length)]; return c.length===4?"#"+c[1]+c[1]+c[2]+c[2]+c[3]+c[3]:c; }
function spawn(){
  const W=fxCtx.W,H=fxCtx.H, R0=Math.random;
  if(fxM==="stars" && fxParts.length<90) fxParts.push({t:"star",x:R0()*W,y:R0()*H,r:R0()*1.6+.3,ph:R0()*6,vy:-.05-R0()*.1,c:"#fff"});
  if(fxM==="dust" && fxParts.length<70) fxParts.push({t:"star",x:R0()*W,y:H+5,r:R0()*1.2+.3,ph:R0()*6,vy:-.2-R0()*.4,c:"#fff"});
  if(fxM==="bubbles" && fxParts.length<28) fxParts.push({t:"bub",x:R0()*W,y:H+40,r:8+R0()*28,vy:-.4-R0()*.8,ph:R0()*6,c:rc()});
  if(fxM==="float" && fxParts.length<40) fxParts.push({t:"orb",x:R0()*W,y:H+30,r:3+R0()*7,vy:-.5-R0()*1,ph:R0()*6,c:rc()});
  if(fxM==="rain" && fxParts.length<120) fxParts.push({t:"rain",x:R0()*W,y:-20,r:8+R0()*14,vy:7+R0()*6,ph:0,c:rc()});
  if(fxM==="hearts" && fxParts.length<26) fxParts.push({t:"heart",x:R0()*W,y:H+30,r:8+R0()*12,vy:-.7-R0()*1,ph:R0()*6,c:rc()});
}
function fxBurst(cols){ return; // sin confeti

  const W=fxCtx?.W||400,H=fxCtx?.H||800;
  for(let i=0;i<140;i++){ const a=Math.random()*Math.PI*2, s=3+Math.random()*9;
    fxParts.push({burst:1,t:Math.random()<.5?"conf":"orb",x:W/2,y:H*.42,vx:Math.cos(a)*s,vy:Math.sin(a)*s-3,r:3+Math.random()*5,rot:Math.random()*6,life:1,c:cols[i%cols.length]}); }
}
function fxStep(){
  const x=fxCtx; if(!x) return; const W=x.W,H=x.H; x.clearRect(0,0,W,H); spawn();
  const tm=performance.now()/1000;
  fxParts=fxParts.filter(p=>{
    if(p.burst){ p.vy+=.18; p.vx*=.985; p.x+=p.vx; p.y+=p.vy; p.rot+=.15; p.life-=.006; if(p.life<=0||p.y>H+20) return false;
      x.globalAlpha=Math.min(1,p.life*1.5); x.fillStyle=p.c;
      if(p.t==="conf"){ x.save(); x.translate(p.x,p.y); x.rotate(p.rot); x.fillRect(-p.r,-p.r*1.6,p.r*2,p.r*3.2*Math.abs(Math.cos(p.rot))); x.restore(); }
      else { x.beginPath(); x.arc(p.x,p.y,p.r,0,7); x.fill(); }
      return true; }
    if(p.t==="rain"){ p.y+=p.vy; p.x-=1.2; if(p.y>H+20) return false; x.globalAlpha=.45; x.strokeStyle=p.c; x.lineWidth=1.5; x.beginPath(); x.moveTo(p.x,p.y); x.lineTo(p.x+p.r*.15,p.y-p.r); x.stroke(); return true; }
    p.y+=p.vy; p.x+=Math.sin(tm+p.ph)*.3; if(p.y<-50) return false;
    if(p.t==="star"){ x.globalAlpha=.4+.6*Math.abs(Math.sin(tm*1.5+p.ph)); x.fillStyle=p.c; x.beginPath(); x.arc(p.x,p.y,p.r,0,7); x.fill(); }
    else if(p.t==="bub"){ x.globalAlpha=.35; x.strokeStyle=p.c; x.lineWidth=2; x.beginPath(); x.arc(p.x,p.y,p.r,0,7); x.stroke(); x.globalAlpha=.12; x.fillStyle=p.c; x.fill(); x.globalAlpha=.6; x.fillStyle="#fff"; x.beginPath(); x.arc(p.x-p.r*.35,p.y-p.r*.35,p.r*.15,0,7); x.fill(); }
    else if(p.t==="orb"){ const g=x.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r*3); g.addColorStop(0,p.c); g.addColorStop(1,p.c+"00"); x.globalAlpha=.8; x.fillStyle=g; x.beginPath(); x.arc(p.x,p.y,p.r*3,0,7); x.fill(); }
    else if(p.t==="heart"){ x.globalAlpha=.7; x.fillStyle=p.c; x.save(); x.translate(p.x,p.y); x.scale(p.r/16,p.r/16); x.beginPath(); x.moveTo(0,6); x.bezierCurveTo(-16,-6,-8,-18,0,-8); x.bezierCurveTo(8,-18,16,-6,0,6); x.fill(); x.restore(); }
    return true;
  });
  x.globalAlpha=1;
}

// Imagen 1080x1920 para guardar/compartir
async function drawCard(){
  try{ await document.fonts.ready; }catch(e){}
  const W=1080,H=1920, c=document.createElement("canvas"); c.width=W; c.height=H; const x=c.getContext("2d");
  const top=R.ranked[0][0], T=emo(top), ar=archOf(R);
  x.fillStyle="#100a1a"; x.fillRect(0,0,W,H);
  [[180,260,T.c,620],[950,760,(emo(R.ranked[1]?.[0]||top)).c,560],[260,1560,(emo(R.ranked[2]?.[0]||top)).c,600]].forEach(([bx,by,col,r])=>{ const g=x.createRadialGradient(bx,by,0,bx,by,r); g.addColorStop(0,col+"bb"); g.addColorStop(1,col+"00"); x.fillStyle=g; x.fillRect(0,0,W,H); });
  for(let i=0;i<9000;i++){ x.fillStyle=`rgba(255,255,255,${Math.random()*.05})`; x.fillRect(Math.random()*W,Math.random()*H,2,2); }
  const disp='"Anton", Impact, sans-serif', body='"Manrope", system-ui, sans-serif';
  x.fillStyle="#fff"; x.textAlign="left";
  x.font=`900 40px ${body}`; x.globalAlpha=.85; x.fillText("MOODRECAP "+R.year, 90, 150); x.globalAlpha=1;
  if(NAME){ x.font=`400 116px ${disp}`; x.fillText("El año de", 90, 290); let fs=116; x.font=`400 ${fs}px ${disp}`; while(x.measureText(NAME).width>W-180&&fs>60){ fs-=6; x.font=`400 ${fs}px ${disp}`; } x.fillText(NAME, 90, 410); }
  else { x.font=`400 116px ${disp}`; x.fillText("Mi año en", 90, 290); x.fillText("emociones", 90, 410); }
  const ox=W/2, oy=700, or=210;
  // el amuleto de tu tipo de persona
  { const g=x.createRadialGradient(ox,oy+40,0,ox,oy+40,360); g.addColorStop(0,ar[2]+"66"); g.addColorStop(1,ar[2]+"00"); x.fillStyle=g; x.fillRect(0,oy-400,W,800);
    const im=new Image(); im.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(AMU.svg(ar[4],ar[2],ar[3],false));
    try{ await im.decode(); x.drawImage(im, ox-230, oy-300, 460, 567); }catch(e){ console.warn('amuleto',e); } }
  x.textAlign="center"; x.fillStyle="#fff";
  x.font=`900 40px ${body}`; x.globalAlpha=.8; x.fillText("SOY", ox, 1010); x.globalAlpha=1;
  x.font=`400 ${ar[0].length>20?72:90}px ${disp}`; x.fillStyle="#fff"; x.fillText(ar[0], ox, 1110);
  x.font=`800 44px ${body}`; x.fillStyle=T.c; x.fillText(T.f+"  "+T.n+" al mando", ox, 1185);
  x.fillStyle="#fff"; x.textAlign="left";
  const stats=[[R.n,"días registrados"],[R.posPct+"%","emociones buenas"],[R.pr[0]?R.pr[0][0]:"—","persona del año"],[R.months[0]?cap(MESES[R.months[0].m]):"—","mejor mes"]];
  stats.forEach(([v,l],i)=>{ const cx=90+(i%2)*470, cy=1320+Math.floor(i/2)*170; x.font=`400 76px ${disp}`; x.fillText(String(v),cx,cy); x.font=`700 34px ${body}`; x.globalAlpha=.8; x.fillText(l,cx,cy+50); x.globalAlpha=1; });
  const map=Object.fromEntries(R.entries), sx=90, sy=1680, cw=(W-180)/53;
  for(let i=365;i>=0;i--){ const r=map[iso(addDays(R.end,-i))], idx=365-i; x.fillStyle=r?emo(Object.entries(r.emos).sort((a,b)=>b[1]-a[1])[0][0]).c:"#ffffff18"; x.beginPath(); x.roundRect?x.roundRect(sx+Math.floor(idx/7)*cw, sy+(idx%7)*cw, cw-3, cw-3, 3):x.rect(sx+Math.floor(idx/7)*cw, sy+(idx%7)*cw, cw-3, cw-3); x.fill(); }
  return c.toDataURL("image/png");
}

const DISP='"Anton", Impact, sans-serif', BODY='"Manrope", system-ui, sans-serif';
function rr(x,X,Y,w,h,r){ x.beginPath(); x.roundRect?x.roundRect(X,Y,w,h,r):x.rect(X,Y,w,h); }
async function cardBase(cols){
  try{ await document.fonts.ready; }catch(e){}
  const W=1080,H=1920,c=document.createElement("canvas"); c.width=W; c.height=H; const x=c.getContext("2d");
  x.fillStyle="#100a1a"; x.fillRect(0,0,W,H);
  [[180,260,cols[0],640],[950,900,cols[1]||cols[0],600],[260,1600,cols[2]||cols[0],640]].forEach(([bx,by,col,r])=>{ const g=x.createRadialGradient(bx,by,0,bx,by,r); g.addColorStop(0,col+"bb"); g.addColorStop(1,col+"00"); x.fillStyle=g; x.fillRect(0,0,W,H); });
  for(let i=0;i<9000;i++){ x.fillStyle=`rgba(255,255,255,${Math.random()*.05})`; x.fillRect(Math.random()*W,Math.random()*H,2,2); }
  x.fillStyle="#fff"; x.textAlign="left"; x.font=`900 40px ${BODY}`; x.globalAlpha=.85; x.fillText("MOODRECAP "+R.year,90,150); x.globalAlpha=1;
  return {c,x,W,H};
}
async function drawTopCard(){
  const top=R.ranked.slice(0,5), {c,x,W}=await cardBase(top.map(([id])=>emo(id).c));
  x.font=`400 116px ${DISP}`; x.fillText("Mi top 5",90,300); x.fillText("emociones",90,420);
  const mx=top[0][1];
  top.forEach(([id,v],i)=>{ const E=emo(id), y=560+i*240, w=(W-540)*(.55+.45*v/mx);
    x.font=`110px ${BODY}`; x.textAlign="left"; x.fillText(E.f,90,y+125);
    x.fillStyle=E.c; x.shadowColor=E.c; x.shadowBlur=50; rr(x,240,y+20,w,150,40); x.fill(); x.shadowBlur=0;
    x.fillStyle="#160f22"; x.font=`900 50px ${BODY}`; x.fillText((i+1)+". "+E.n,280,y+112);
    x.fillStyle="#fff"; x.textAlign="right"; x.font=`400 64px ${DISP}`; x.fillText(Math.round(v/R.allW*100)+"%",W-90,y+118); });
  x.textAlign="center"; x.font=`800 44px ${BODY}`; x.globalAlpha=.85; x.fillText(`${R.n} días contados con el corazón`,W/2,1840); x.globalAlpha=1;
  return c.toDataURL("image/png");
}
async function drawPersonCard(){
  const [pn,po]=R.pr[0], pe=emo(Object.entries(po.emos).sort((a,b)=>b[1]-a[1])[0][0]);
  const {c,x,W}=await cardBase(["#ff4d8d","#b14dff","#ff9a3c"]);
  x.textAlign="center"; x.font=`80px ${BODY}`;
  for(let i=0;i<26;i++){ x.globalAlpha=.12+Math.random()*.2; x.fillText("💗",Math.random()*W,250+Math.random()*1600); } x.globalAlpha=1;
  x.font=`900 46px ${BODY}`; x.fillText("MI PERSONA DEL AÑO",W/2,520);
  const fs=Math.min(230,Math.floor(1700/Math.max(4,pn.length))); x.font=`400 ${fs}px ${DISP}`; x.shadowColor="#ff4d8d"; x.shadowBlur=80; x.fillText(pn,W/2,520+fs*1.15); x.shadowBlur=0;
  x.font=`400 280px ${DISP}`; x.fillText(String(po.n),W/2,1240); x.font=`800 56px ${BODY}`; x.fillText("días juntos",W/2,1320);
  x.globalAlpha=.85; x.font=`700 48px ${BODY}`; x.fillText(`Con ${pn} me sentía`,W/2,1520); x.globalAlpha=1;
  x.font=`400 90px ${DISP}`; x.fillStyle=pe.c; x.fillText(pe.f+" "+pe.n.toLowerCase(),W/2,1640);
  return c.toDataURL("image/png");
}
async function drawPixCard(){
  const {c,x,W}=await cardBase(R.ranked.slice(0,3).map(([id])=>emo(id).c));
  x.font=`400 116px ${DISP}`; x.fillText("Mi año en",90,300); x.fillText("píxeles",90,420);
  const map=Object.fromEntries(R.entries), cols=19, cw=(W-180)/cols, y0=520;
  for(let i=365;i>=0;i--){ const r=map[iso(addDays(R.end,-i))], idx=365-i;
    x.fillStyle=r?emo(Object.entries(r.emos).sort((a,b)=>b[1]-a[1])[0][0]).c:"#ffffff18"; rr(x,90+(idx%cols)*cw,y0+Math.floor(idx/cols)*cw,cw-6,cw-6,8); x.fill(); }
  x.fillStyle="#fff"; x.font=`400 150px ${DISP}`; x.fillText(R.posPct+"%",90,1690); x.font=`800 46px ${BODY}`; x.globalAlpha=.85; x.fillText("de mis emociones fueron buenas",90,1770); x.globalAlpha=1;
  return c.toDataURL("image/png");
}

// ================= MÚSICA DEL RECAP (sintetizada en directo, sin copyright) =================
// Cadena: instrumentos → (duck: bombeo con el bombo) → bus de pista (fundido) → master (compresor + limitador)
// Envíos globales: reverb de sala (con pre-delay) y eco a corchea con puntillo.
let AC=null, out=null, rev=null, dly=null, dlNode=null, NB=null, B=null, sched=null, nextT=0, step=0, muted=false, cur=null;
const hz=n=>440*Math.pow(2,(n-69)/12);
const hv=v=>v*(.86+Math.random()*.28);
function startAudio(){
  try{
    if(!AC){ const C=window.AudioContext||window.webkitAudioContext; try{ AC=new C({latencyHint:LOWAUDIO?"playback":"interactive"}); }catch(e){ AC=new C(); } }
    AC.resume();
    out=AC.createGain(); out.gain.value=muted?0:1;
    const comp=AC.createDynamicsCompressor(); comp.threshold.value=-18; comp.ratio.value=3; comp.attack.value=.012; comp.release.value=.25;
    const lim=AC.createDynamicsCompressor(); lim.threshold.value=-3; lim.knee.value=0; lim.ratio.value=20; lim.attack.value=.002; lim.release.value=.08;
    out.connect(comp); comp.connect(lim); lim.connect(AC.destination);
    const sr=AC.sampleRate, len=Math.floor(sr*(LOWAUDIO?1.6:3.2)), ir=AC.createBuffer(2,len,sr);
    for(let ch=0;ch<2;ch++){ const d=ir.getChannelData(ch); for(let i=0;i<len;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.8)*Math.min(1,i/(sr*.008)); }
    const conv=AC.createConvolver(); conv.buffer=ir;
    rev=AC.createGain(); const hp=AC.createBiquadFilter(); hp.type="highpass"; hp.frequency.value=300;
    const pre=AC.createDelay(); pre.delayTime.value=.03; const rg=AC.createGain(); rg.gain.value=.6;
    rev.connect(hp); hp.connect(pre); pre.connect(conv); conv.connect(rg); rg.connect(out);
    dly=AC.createGain(); dlNode=AC.createDelay(2); dlNode.delayTime.value=.36; const fb=AC.createGain(); fb.gain.value=.34;
    const dlp=AC.createBiquadFilter(); dlp.type="lowpass"; dlp.frequency.value=2600; const dhp=AC.createBiquadFilter(); dhp.type="highpass"; dhp.frequency.value=350;
    dly.connect(dlNode); dlNode.connect(dlp); dlp.connect(dhp); dhp.connect(fb); fb.connect(dlNode); const dg=AC.createGain(); dg.gain.value=.45; dhp.connect(dg); dg.connect(out); dg.connect(rev);
    NB=AC.createBuffer(1,sr*2,sr); const nd=NB.getChannelData(0); for(let i=0;i<nd.length;i++) nd[i]=Math.random()*2-1;
    cur=null; B=null; clearInterval(sched); sched=setInterval(schedule,25);
  }catch(e){}
}
// ---------- utilidades de voz ----------
// Límite de voces: en móviles, demasiadas notas a la vez saturan el procesador y el audio petardea
const LOWAUDIO = matchMedia("(pointer:coarse)").matches || (navigator.hardwareConcurrency||8)<=4;
const MAXV = LOWAUDIO ? 22 : 48; let VE=[];
function full(t){ const now=AC.currentTime; VE=VE.filter(e=>e>now); return VE.length>=MAXV; }
function voice(t,dur,v,{a=.005,dec=0,sus=1,rel=.15,pan=0,send=0,dsend=0,duck=false}={}){
  VE.push(t+Math.max(a,dur)+rel*1.5);
  if(LOWAUDIO) pan=0;
  const g=AC.createGain(); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v,t+a);
  if(dec) g.gain.setTargetAtTime(v*sus,t+a,dec);
  g.gain.setTargetAtTime(0,t+Math.max(a,dur),Math.max(.003,rel/3));
  let n=g; if(pan&&AC.createStereoPanner){ const p=AC.createStereoPanner(); p.pan.value=pan; g.connect(p); n=p; }
  n.connect(duck&&B.duck?B.duck:B.bus);
  if(send){ const s=AC.createGain(); s.gain.value=send; n.connect(s); s.connect(rev); }
  if(dsend){ const s=AC.createGain(); s.gain.value=dsend; n.connect(s); s.connect(dly); }
  return g;
}
function o(type,f,t,end,dest,det=0){ const x=AC.createOscillator(); x.type=type; x.frequency.value=f; x.detune.value=det; x.connect(dest); x.start(t); x.stop(end); return x; }
function nz(t,d,dest){ const s=AC.createBufferSource(); s.buffer=NB; s.connect(dest); s.start(t,Math.random()*1.4,Math.min(.55,d+.05)); }
function lpf(f,q=.7,dest){ const x=AC.createBiquadFilter(); x.type="lowpass"; x.frequency.value=f; x.Q.value=q; if(dest) x.connect(dest); return x; }
// ---------- instrumentos ----------
// Piano eléctrico FM (tipo Rhodes)
function EP(n,t,d,v,pan=0,send=.25){ if(full(t)) return; const f=hz(n), end=t+d+1.5;
  const g=voice(t,d,v,{a:.004,dec:.55,sus:.32,rel:.7,pan,send,duck:true});
  const c=o("sine",f,t,end,g); const m=AC.createOscillator(); m.frequency.value=f; const mg=AC.createGain();
  mg.gain.setValueAtTime(f*2,t); mg.gain.setTargetAtTime(f*.2,t,.15); m.connect(mg); mg.connect(c.frequency); m.start(t); m.stop(end);
  const tg=AC.createGain(); tg.gain.setValueAtTime(.12,t); tg.gain.setTargetAtTime(0,t,.04); tg.connect(g); o("sine",f*4.02,t,t+.4,tg); }
// Pad / supersaw con filtro que se abre
function PAD(ns,t,d,v,bright=1600,a=.9){ if(full(t)) return; ns.forEach((n,i)=>{ const f=hz(n);
  const g=voice(t,d,v,{a,rel:1.4,pan:(i%2?1:-1)*(.2+.15*i),send:.45,duck:true});
  const lp=lpf(bright*.4,.6,g); lp.frequency.setValueAtTime(bright*.4,t); lp.frequency.linearRampToValueAtTime(bright,t+Math.max(.2,a*1.4));
  [-11,-4,4,11].forEach(dt=>o("sawtooth",f,t,t+d+2,lp,dt)); }); }
// Pluck con filtro rápido
function PLUCK(n,t,v,pan=0,dsend=.3,bright=5000){ if(full(t)) return; const f=hz(n);
  const g=voice(t,.04,v,{a:.002,dec:.1,sus:.2,rel:.35,pan,send:.15,dsend,duck:true});
  const lp=lpf(bright,3,g); lp.frequency.setValueAtTime(bright,t); lp.frequency.setTargetAtTime(450,t,.07);
  o("sawtooth",f,t,t+.7,lp,-7); o("square",f,t,t+.7,lp,7); }
// Lead con vibrato que entra tarde
function LEAD(n,t,d,v){ if(full(t)) return; const f=hz(n), end=t+d+.8;
  const g=voice(t,d,v,{a:.012,dec:.4,sus:.75,rel:.3,send:.3,dsend:.28,duck:true});
  const lp=lpf(2800,1.2,g); const vib=AC.createOscillator(); vib.frequency.value=5.6; const vg=AC.createGain();
  vg.gain.setValueAtTime(0,t); vg.gain.linearRampToValueAtTime(14,t+.4); vib.connect(vg); vib.start(t); vib.stop(end);
  [-9,9].forEach(dt=>vg.connect(o("sawtooth",f,t,end,lp,dt).detune)); const sub=AC.createGain(); sub.gain.value=.5; sub.connect(lp); o("square",f/2,t,end,sub); }
// Campana FM
function BELL(n,t,v,pan=0){ if(full(t)) return; const f=hz(n), end=t+3.5;
  const g=voice(t,.01,v,{a:.002,rel:2.6,pan,send:.5,dsend:.2}); const c=o("sine",f,t,end,g);
  const m=AC.createOscillator(); m.frequency.value=f*3.5; const mg=AC.createGain(); mg.gain.setValueAtTime(f*1.4,t); mg.gain.setTargetAtTime(0,t,.35); m.connect(mg); mg.connect(c.frequency); m.start(t); m.stop(end); }
// Bajo: sub limpio + armónicos filtrados
function BASS(n,t,d,v,bright=500){ const f=hz(n), end=t+d+.4;
  const g=voice(t,d,v,{a:.006,dec:.3,sus:.75,rel:.09,duck:true}); o("sine",f,t,end,g);
  const lp=lpf(bright*2.2,2,null); lp.frequency.setValueAtTime(bright*2.2,t); lp.frequency.setTargetAtTime(bright,t,.06);
  const sg=AC.createGain(); sg.gain.value=.4; lp.connect(sg); sg.connect(g); o("sawtooth",f,t,end,lp); }
// Cuerdas con trémolo (suspense)
function STR(n,t,d,v){ if(full(t)) return; const f=hz(n), end=t+d+1.5;
  const g=voice(t,d,v,{a:.6,rel:.9,send:.5,pan:.2}); const tr=AC.createGain(); tr.gain.value=.65; tr.connect(g);
  const l=AC.createOscillator(); l.frequency.value=9; const lg=AC.createGain(); lg.gain.value=.35; l.connect(lg); lg.connect(tr.gain); l.start(t); l.stop(end);
  const lp=lpf(2200,.8,tr); [-6,6].forEach(dt=>o("sawtooth",f,t,end,lp,dt)); }
// ---------- batería ----------
function KICK(t,v){ const g=voice(t,.03,v,{a:.001,rel:.42});
  const x=AC.createOscillator(); x.frequency.setValueAtTime(165,t); x.frequency.exponentialRampToValueAtTime(46,t+.09); x.connect(g); x.start(t); x.stop(t+.7);
  const cg=voice(t,.004,v*.35,{a:.0005,rel:.012}); const hp=AC.createBiquadFilter(); hp.type="highpass"; hp.frequency.value=1800; hp.connect(cg); nz(t,.02,hp);
  if(B.duck){ B.duck.gain.setTargetAtTime(.28,t,.004); B.duck.gain.setTargetAtTime(1,t+.04,.1); } }
function SNARE(t,v,send=.22){ const g=voice(t,.01,v,{a:.001,rel:.24,send}); const bp=AC.createBiquadFilter(); bp.type="bandpass"; bp.frequency.value=2300; bp.Q.value=.6; bp.connect(g); nz(t,.3,bp);
  const b=voice(t,.01,v*.8,{a:.001,rel:.12}); const x=AC.createOscillator(); x.type="triangle"; x.frequency.setValueAtTime(230,t); x.frequency.exponentialRampToValueAtTime(170,t+.07); x.connect(b); x.start(t); x.stop(t+.3); }
function CLAP(t,v){ [0,.011,.023].forEach((d0,i)=>{ const e=voice(t+d0,.004,v,{a:.0005,rel:i===2?.3:.025,send:i===2?.3:0,pan:(i-1)*.15});
  const f=AC.createBiquadFilter(); f.type="bandpass"; f.frequency.value=1250; f.Q.value=1.3; f.connect(e); nz(t+d0,.35,f); }); }
function HAT(t,v,open=false,pan=.22){ const g=voice(t,.002,v,{a:.0005,rel:open?.38:.05,pan,send:open?.12:0});
  const f=AC.createBiquadFilter(); f.type="highpass"; f.frequency.value=open?6500:8000; f.connect(g); nz(t,open?.5:.1,f); }
function TOM(t,v,f0=100){ const g=voice(t,.01,v,{a:.001,rel:.55,send:.4}); const x=AC.createOscillator(); x.frequency.setValueAtTime(f0*1.7,t); x.frequency.exponentialRampToValueAtTime(f0,t+.14); x.connect(g); x.start(t); x.stop(t+1); }
function CRACKLE(t){ return; const g=voice(t,.001,.04+Math.random()*.07,{a:.0002,rel:.006,pan:Math.random()*1.4-.7}); const f=AC.createBiquadFilter(); f.type="highpass"; f.frequency.value=2500; f.connect(g); nz(t,.01,f); }
function RISER(t,d,v){ const g=voice(t,d,v,{a:d,rel:.25,send:.45}); const f=AC.createBiquadFilter(); f.type="bandpass"; f.Q.value=2.5;
  f.frequency.setValueAtTime(250,t); f.frequency.exponentialRampToValueAtTime(7000,t+d); f.connect(g);
  const s=AC.createBufferSource(); s.buffer=NB; s.loop=true; s.connect(f); s.start(t); s.stop(t+d+.5); }
// ---------- pistas ----------
const M=a=>{ const m={}; a.forEach(([b,s,n,l])=>(m[b*16+s]=m[b*16+s]||[]).push([n,l])); return m; };
const TRACKS={
  // Lluvia (del recap v2): sin batería, piano lento y pad oscuro. Para los días grises y el cuerpo
  lluvia:{gain:2.5, bpm:58, melFrom:1, ch:[{r:33,v:[57,60,64,67]},{r:41,v:[53,57,60,64]},{r:38,v:[53,57,60,62]},{r:40,v:[52,56,59,62]}],
    mel:M([[0,0,72,6],[0,8,71,4],[1,0,69,8],[2,0,67,6],[2,8,69,4],[3,0,64,10]]),
    lead:(n,t,d)=>{ EP(n,t,d,.06,.1,.55); },
    play:(t,s,c,S)=>{
      if(s===0){ PAD(c.v,t,S*16,.006,800,1.3); BASS(c.r,t,S*15,.1,200); }
      if([0,6,10].includes(s)) EP(c.v[[0,2,1][[0,6,10].indexOf(s)]]+12,t,S*5,hv(.04),s===6?.3:-.3,.5);
    }},

  // Ensoñación: pads amplios + Rhodes arpegiado + campanas
  dream:{gain:2.4, bpm:76, ch:[{r:38,v:[62,66,69,73]},{r:35,v:[62,66,69,74]},{r:31,v:[59,62,66,71]},{r:33,v:[61,64,69,73]}],
    play:(t,s,c,S,bar)=>{
      if(s===0){ PAD(c.v,t,S*16,.009,1500); BASS(c.r,t,S*15,.15,260); }
      if(s%2===0) EP(c.v[[0,1,2,3,2,1,3,2][s/2]]+12,t,S*3,hv(.05),s%4?.35:-.35,.4);
      if(s%4===2) HAT(t,hv(.018),false,.3);
      if(bar%2===1&&s===8) BELL(c.v[3]+24,t,.03,-.2);
    }},
  // Pop alegre: bombo sincopado, palmas, bajo con groove y melodía pegadiza
  pop:{bpm:108, ch:[{r:36,v:[60,64,67,72]},{r:43,v:[59,62,67,71]},{r:45,v:[60,64,69,72]},{r:41,v:[60,65,69,72]}],
    mel:M([[0,0,76,2],[0,3,79,1],[0,6,76,2],[0,8,74,2],[0,10,72,4],[1,0,74,2],[1,3,79,1],[1,6,74,2],[1,8,71,2],[1,10,74,4],[2,0,72,2],[2,3,76,1],[2,6,81,2],[2,8,79,2],[2,10,76,4],[3,0,77,2],[3,3,81,1],[3,6,84,2],[3,8,81,2],[3,10,79,4]]),
    lead:(n,t,d)=>{ PLUCK(n,t,hv(.075),.1,.32,6000); PLUCK(n-12,t,hv(.03),-.25,0,2500); },
    play:(t,s,c,S)=>{
      if(s===0||s===8||s===10) KICK(t,s===10?.6:.85); if(s===4||s===12) CLAP(t,.32);
      if(s%2===0) HAT(t,hv(s%4===2?.06:.035)); if(s===14) HAT(t,.05,true);
      if([0,3,6,8,11,14].includes(s)) BASS(c.r+(s===14?12:0),t,S*1.5,.24,600);
      if(s===0) PAD(c.v,t,S*15,.006,2400,.04);
    }},
  // Suspense: latido, ostinato que se abre, cuerdas, toms y subida de ruido
  tension:{gain:1.35, bpm:100, ch:[{r:33,v:[57,60,64]},{r:33,v:[57,60,64]},{r:29,v:[57,60,65]},{r:28,v:[56,59,64]}],
    play:(t,s,c,S,bar,total)=>{
      if(total===0) RISER(t,S*64,.07);
      if(s===0) KICK(t,.9); if(s===3) KICK(t,.5);
      BASS(c.r+12+[0,12,7,12][s%4],t,S*.7,hv(.11),180+Math.min(2400,total*22));
      if(s===0&&bar>=1) STR(c.v[2]+12,t,S*16,.035);
      if(bar%2===1&&(s===12||s===14)) TOM(t,.4,s===12?95:72);
      if(s%4===2) HAT(t,.02+Math.min(.05,total*.0008));
    }},
  // Eufórica: four-on-the-floor con bombeo, bajo house, arpegios y un hook
  euphoric:{bpm:124, melFrom:1, ch:[{r:41,v:[53,60,65,69]},{r:36,v:[52,55,60,67]},{r:38,v:[50,57,62,65]},{r:34,v:[50,53,58,65]}],
    mel:M([[0,0,81,3],[0,3,79,3],[0,6,77,2],[0,8,79,2],[0,10,81,2],[0,12,84,4],[1,0,79,3],[1,3,76,3],[1,6,72,2],[1,8,76,2],[1,10,79,6],[2,0,77,3],[2,3,76,3],[2,6,74,2],[2,8,76,2],[2,10,77,2],[2,12,81,4],[3,0,77,3],[3,3,74,3],[3,6,70,2],[3,8,72,2],[3,10,74,2],[3,12,72,4]]),
    lead:(n,t,d)=>LEAD(n,t,d*.95,.045),
    play:(t,s,c,S)=>{
      if(s%4===0) KICK(t,.9); if(s===4||s===12) CLAP(t,.28);
      if(s%4===2){ HAT(t,hv(.055),true); BASS(c.r+12,t,S*1.7,.25,750); } else if(s%2===1) HAT(t,hv(.025));
      if(s===0) PAD(c.v.map(n=>n+12),t,S*16,.007,3400,.03);
      PLUCK(c.v[s%4]+24,t,hv(.022),s%2?.45:-.45,.18,3500);
    }},
  // Groove nu-disco: swing, bajo funky y acordes de Rhodes a contratiempo
  groove:{bpm:98, ch:[{r:33,v:[60,64,67,71]},{r:38,v:[60,64,66,69]},{r:31,v:[59,62,66,71]},{r:36,v:[59,64,67,72]}],
    play:(t,s,c,S)=>{ const sw=s%2?S*.16:0;
      if(s===0||s===7||s===10) KICK(t+sw,.8); if(s===4||s===12) SNARE(t,.3); if(s===15) SNARE(t+sw,.06,0);
      HAT(t+sw,hv(s%2?.05:.028));
      const bl={0:0,3:12,6:0,8:7,10:10,13:12}; if(s in bl) BASS(c.r+bl[s],t+sw,S*1.2,.24,650);
      if(s===3||s===6||s===11) c.v.forEach((n,i)=>EP(n,t+sw+i*.006,S*1.1,.03,(i-1.5)*.2,.2));
    }},
  // Lo-fi: swing perezoso, Rhodes, vinilo y filtro apagado
  lofi:{gain:1.5, bpm:80, lp:3000, ch:[{r:41,v:[57,60,64,69]},{r:40,v:[55,59,62,67]},{r:38,v:[53,57,60,65]},{r:36,v:[52,55,59,64]}],
    play:(t,s,c,S)=>{ const sw=s%2?S*.22:0;
      if(s===0||s===10) KICK(t,.6); if(s===4||s===12) SNARE(t,.13,.3); if(s%2) HAT(t+sw,hv(.03)); else if(s%4===2) HAT(t,.015);
      if(s===0) c.v.forEach((n,i)=>EP(n,t+i*.03,S*13,.04,(i-1.5)*.25,.35));
      if(s===0) BASS(c.r,t,S*6,.2,300); if(s===7) BASS(c.r+7,t+sw,S*.9,.15,300); if(s===8) BASS(c.r,t,S*6,.18,300);
      if((s===6||s===12)&&Math.random()<.55) EP(c.v[1+Math.floor(Math.random()*3)]+12,t+sw,S*3,hv(.04),.3,.45);
      if(Math.random()<.3) CRACKLE(t+Math.random()*S);
    }},
  // Piano emocional: arpegio, cuerdas y melodía
  piano:{gain:2.8, bpm:66, melFrom:1, ch:[{r:36,v:[60,64,67]},{r:35,v:[59,62,67]},{r:33,v:[57,60,64]},{r:29,v:[57,60,65]}],
    mel:M([[0,0,76,6],[0,6,74,2],[0,8,72,8],[1,0,74,6],[1,6,71,2],[1,8,67,8],[2,0,72,4],[2,4,76,4],[2,8,81,6],[2,14,79,2],[3,0,77,6],[3,6,76,2],[3,8,72,8]]),
    lead:(n,t,d)=>{ EP(n,t,d,.07,.1,.5); BELL(n+12,t,.012,-.2); },
    play:(t,s,c,S)=>{
      if(s===0){ PAD(c.v,t,S*16,.005,1100); BASS(c.r,t,S*15,.11,220); }
      const A=[c.r+12,c.v[0],c.v[1],c.v[2]]; if(s%2===0) EP(A[[0,1,2,3,2,1,2,3][s/2]],t,S*4,hv(.04),s%4?.3:-.3,.45);
    }}
};
function playTrack(name){
  if(!AC||cur===name) return; const T=TRACKS[name], now=AC.currentTime;
  if(B){ const b=B.bus; b.gain.setTargetAtTime(0,now,.3); setTimeout(()=>{ try{b.disconnect();}catch(e){} },3000); }
  const bus=AC.createGain(); bus.gain.setValueAtTime(0,now); bus.gain.linearRampToValueAtTime(.32*(T.gain||1),now+.5);
  if(T.lp){ const f=lpf(T.lp,.5,out); bus.connect(f); } else bus.connect(out);
  const duck=AC.createGain(); duck.connect(bus); B={bus,duck};
  if(dlNode) dlNode.delayTime.setValueAtTime(60/T.bpm*.75,now);
  cur=name; step=0; nextT=now+.08;
}
function stopMusic(){ clearInterval(sched); if(out&&AC){ out.gain.setTargetAtTime(0,AC.currentTime,.2); const o2=out; setTimeout(()=>{ try{o2.disconnect();}catch(e){} },1500); } B=null; cur=null; }
function toggleMute(){ muted=!muted; if(out&&AC) out.gain.setTargetAtTime(muted?0:1,AC.currentTime,.08); return muted; }
function schedule(){
  if(!cur||!AC||!B) return; const T=TRACKS[cur], S=60/T.bpm/4;
  if(nextT<AC.currentTime-.05){ while(nextT<AC.currentTime){ nextT+=S; step++; } }
  while(nextT<AC.currentTime+(LOWAUDIO?.4:.25)){
    const bar=Math.floor(step/16), s=step%16, c=T.ch[bar%T.ch.length];
    try{ T.play(nextT,s,c,S,bar,step); if(T.mel&&bar>=(T.melFrom||0)){ const ev=T.mel[(bar%4)*16+s]; if(ev) ev.forEach(([n,l])=>T.lead(n,nextT,S*l)); } }catch(e){}
    nextT+=S; step++;
  }
}
function sfxReveal(){
  if(!AC||!B) return; const t=AC.currentTime+.02;
  [72,76,79,84].forEach((n,i)=>BELL(n,t+i*.09,.045-i*.006,(i%2?.25:-.25)));
  PAD([60,67,72],t,1.6,.004,1800,.5); }
function sfxImpact(){
  if(!AC||!B) return; const t=AC.currentTime+.02; KICK(t,1.1);
  const g=voice(t,.01,.22,{a:.001,rel:1.8,send:.5}); const f=AC.createBiquadFilter(); f.type="highpass"; f.frequency.value=3500; f.connect(g); nz(t,.5,f);
  const sg=voice(t,.05,.45,{a:.005,rel:1.1}); const x=AC.createOscillator(); x.frequency.setValueAtTime(72,t); x.frequency.exponentialRampToValueAtTime(32,t+1.2); x.connect(sg); x.start(t); x.stop(t+1.5);
}

// ================= MINI RECAP DEL MES (2 stories, solo los días 1 y 2 del mes siguiente) =================
function monthData(y,m){
  const ks=Object.keys(db.days).filter(k=>{ const d=parse(k); return d.getFullYear()===y&&d.getMonth()===m&&Object.keys(db.days[k].emos||{}).length; }).sort();
  const sc=r=>{ let p=0,w=0; Object.entries(r.emos).forEach(([id,v])=>{ if(emo(id)){ w+=v; p+=emoVal(id)*v; } }); return w?p/w:0; };
  return {ks, sc, good:k=>sc(db.days[k])>0};
}
function monthRecapSlides(y,m){
  const {ks,sc,good}=monthData(y,m), n=ks.length, dim=new Date(y,m+1,0).getDate();
  const MES=cap(MESES[m]), next=MESES[(m+1)%12], prevD=new Date(y,m-1,1), prevMes=MESES[prevD.getMonth()];
  const count={}; ks.forEach(k=>{ const t=emoSorted(db.days[k].emos)[0][0]; count[t]=(count[t]||0)+1; });
  const top=Object.entries(count).sort((a,b)=>b[1]-a[1])[0], T=emo(top[0]);
  // «Normal» no es un día malo: un mes duro es el que tiene muchos días negativos
  const gp=ks.filter(good).length/n, badp=ks.filter(k=>sc(db.days[k])<0).length/n;
  const mode=badp>=.35?"hard":gp>=.5&&badp<.2?"good":badp<.2?"calm":"mixed";
  const best=ks.slice().sort((a,b)=>sc(db.days[b])-sc(db.days[a])||Object.keys(db.days[b].emos).length-Object.keys(db.days[a].emos).length);
  const day=k=>parse(k).getDate(), enames=k=>emoSorted(db.days[k].emos).slice(0,2).map(([id])=>gx(emo(id).n).toLowerCase());
  const withP=k=>{ const p=(db.days[k].people||[]).filter(x=>x!=="Otros"); return p.length?` y con ${esc(p[0])}`:""; };
  // calendario del mes en acuarela
  const off=(new Date(y,m,1).getDay()+6)%7;
  const grid=`<div class="mrgrid">${"<i class=\"o\"></i>".repeat(off)}${[...Array(dim)].map((_,d)=>{ const k=iso(new Date(y,m,d+1)), r=db.days[k]; return `<i style="${r&&Object.keys(r.emos||{}).length?`background:${watercolor(r.emos)}`:""}"></i>`; }).join("")}</div>`;
  const say=(pose,t)=>`<div class="mrsay a d4"><img src="mascot/${pose}.webp" alt=""><div class="mrbub">${t}</div></div>`;
  const s1 = mode==="hard"
    ? say("triste",`Ha sido un mes pesado, lo sé. Pero ${best.length>1&&sc(db.days[best[1]])>0?`el <b>${day(best[0])}</b> y el <b>${day(best[1])}</b> hubo luz`:`el <b>${day(best[0])}</b> hubo luz`}, y eso también cuenta 🤍`)
    : say("carino",`¿Te acuerdas del <b>${day(best[0])}</b>? ${cap(enames(best[0]).join(" y "))}${withP(best[0])}. Fue tu mejor día del mes ✨`);
  // datos curiosos (o, si fue duro, lo que te sostuvo)
  const facts=[], pct=a=>Math.round(a*100);
  const pd=monthData(prevD.getFullYear(),prevD.getMonth());
  if(pd.ks.length>=5){ const diff=pct(gp)-pct(pd.ks.filter(pd.good).length/pd.ks.length); if(diff>=5) facts.push(`📈 <span class="up">+${diff} %</span> días buenos que en ${prevMes}.`); }
  const wd={}; ks.forEach(k=>{ const w=parse(k).getDay(); (wd[w]=wd[w]||[]).push(good(k)); });
  const bw=Object.entries(wd).filter(([,a])=>a.length>=3).map(([w,a])=>[w,a.filter(Boolean).length,a.length]).sort((a,b)=>b[1]/b[2]-a[1]/a[2])[0];
  if(bw&&bw[1]/bw[2]>=.75&&mode!=="hard") facts.push(`📅 <b>Los ${DIAS[bw[0]].replace(/s$/,"")}s</b> te sentaron de lujo: ${bw[1]} de ${bw[2]} fueron buenos.`);
  const pp={}; ks.forEach(k=>(db.days[k].people||[]).filter(x=>x!=="Otros").forEach(p=>{ (pp[p]=pp[p]||[]).push(good(k)); }));
  const bp=Object.entries(pp).filter(([,a])=>a.length>=3).map(([p,a])=>[p,a.filter(Boolean).length/a.length]).sort((a,b)=>b[1]-a[1])[0];
  if(bp&&bp[1]>=.6) facts.push(mode==="hard"?`🫂 Los días con <b>${esc(bp[0])}</b> fueron los más bonitos del mes.`:(bp[1]>=.99?`🫂 Todos los días con <b>${esc(bp[0])}</b> fueron buenos.`:`🫂 Con <b>${esc(bp[0])}</b>, ${Math.round(bp[1]*10)} de cada 10 días fueron buenos.`));
  const seen=new Set(); [1,2].forEach(b=>{ const d=new Date(y,m-b,1); monthData(d.getFullYear(),d.getMonth()).ks.forEach(k=>Object.keys(db.days[k].emos).forEach(id=>seen.add(id))); });
  const sur=ks.find(k=>Object.keys(db.days[k].emos).some(id=>!seen.has(id)&&emo(id)&&emo(id).pos>=0));
  if(sur&&mode!=="hard"){ const id=Object.keys(db.days[sur].emos).find(x=>!seen.has(x)&&emo(x)&&emo(x).pos>=0); facts.push(`🦄 <b>Emoción sorpresa:</b> el ${day(sur)} te sentiste ${gx(emo(id).n).toLowerCase()}.`); }
  if(mode==="hard"){ const lp=ks.slice().reverse().find(k=>sc(db.days[k])>0); if(lp) facts.push(`🌱 El <b>${day(lp)}</b> volvió a asomar el sol: te sentiste ${enames(lp)[0]}.`);
    facts.push(`📝 Apuntaste <b>${n} de ${dim} días</b>, incluso los malos. Eso es cuidarse.`); }
  let run=0,br=0,prev=null; ks.forEach(k=>{ const d=parse(k); run=prev&&Math.round((d-prev)/864e5)===1?run+1:1; br=Math.max(br,run); prev=d; });
  if(facts.length<4&&br>=5) facts.push(`🔥 <b>${br} días seguidos</b> apuntando sin fallar.`);
  const aa={}; ks.forEach(k=>(db.days[k].acts||[]).forEach(a=>{ (aa[a]=aa[a]||[]).push(good(k)); }));
  const ba=Object.entries(aa).filter(([,a])=>a.length>=3).sort((a,b)=>b[1].filter(Boolean).length/b[1].length-a[1].filter(Boolean).length/a[1].length)[0];
  if(facts.length<4&&ba&&mode!=="hard"){ const A=ACTS.find(x=>x.id===ba[0]); if(A) facts.push(`${A.i} <b>${A.n}</b> fue lo que mejor te sentó este mes.`); }
  // mejor semana (7 días seguidos con más días buenos) y días geniales
  let bwk=null; for(let s=1;s+6<=dim;s++){ let g=0,c=0; for(let d=s;d<s+7;d++){ const k=iso(new Date(y,m,d)); if(ks.includes(k)){ c++; if(good(k)) g++; } } if(c>=4&&(!bwk||g>bwk.g)) bwk={s,g}; }
  if(facts.length<4&&bwk&&bwk.g>=4&&mode!=="hard") facts.push(`🗓️ Tu mejor semana: <b>del ${bwk.s} al ${bwk.s+6}</b>, con ${bwk.g} de 7 días buenos.`);
  const gen=ks.filter(k=>"genial" in db.days[k].emos).length;
  if(facts.length<4&&gen>=2) facts.push(`🤩 <b>${gen} días geniales</b> este mes. De los que se recuerdan.`);
  if(!facts.length) facts.push(`📝 Apuntaste <b>${n} de ${dim} días</b>. ¡Bien hecho!`);
  // números grandes arriba de la segunda story
  const withPeople=ks.filter(k=>(db.days[k].people||[]).length).length, distinct=new Set(ks.flatMap(k=>Object.keys(db.days[k].emos).filter(id=>emo(id)))).size;
  const stats=`<div class="mrstats a">${[[Math.round(gp*100)+"%","días buenos"],[withPeople,withPeople===1?"día con gente":"días con gente"],[distinct,distinct===1?"emoción":"emociones distintas"]].map(([v,l])=>`<div><b>${v}</b><small>${l}</small></div>`).join("")}</div>`;
  const closing = mode==="good" ? (top[0]==="querida"?`Un mes con mucho cariño alrededor. Que ${next} siga así 💛`:`¡Qué mes más bonito! Que ${next} siga por este camino 💛`)
    : mode==="hard" ? `No hace falta que ${next} sea perfecto. Un día bueno detrás de otro. Aquí estaré para apuntarlos contigo 💛`
    : mode==="calm" ? `Un mes tranquilo, de los que recargan pilas. A por ${next} 🌿`
    : `Un mes de altibajos, como la vida misma. Quédate con lo bueno y a por ${next} 🌱`;
  return [
    {bg:[T.c,emoSorted(Object.fromEntries(Object.entries(count)))[1]?emo(emoSorted(Object.fromEntries(Object.entries(count)))[1][0]).c:T.c],
     html:`<span class="k a">Tu ${MESES[m]}</span><div class="big a d1">${gx(T.n)}</div><p class="a d2">Tu color del mes: <b>${top[1]} de ${n} días</b>.</p><div class="a d2">${grid}</div>${s1}`},
    {bg:mode==="hard"?["#5a5e90","#86e0b0"]:[T.c,"#86e0b0"],
     html:`<span class="k a">${mode==="hard"?"Lo que te sostuvo":"Lo curioso del mes"}</span>${stats}${facts.slice(0,3).map((f,i)=>`<div class="mrfact a d${i+1}">${f}</div>`).join("")}${say(mode==="mixed"?"guino":"calma",closing)}`}
  ];
}
function openMonthRecap(y,m){
  if(monthData(y,m).ks.length<1){ toast("Ese mes no tiene días apuntados"); return; }
  const S=monthRecapSlides(y,m); let i=0;
  const host=document.createElement("div"); host.className="mrecap"; document.body.appendChild(host);
  const close=()=>{ host.classList.add("out"); setTimeout(()=>host.remove(),300); document.removeEventListener("keydown",key); };
  const key=e=>{ if(e.key==="Escape") close(); if(e.key==="ArrowRight") go(i+1); if(e.key==="ArrowLeft") go(i-1); };
  const go=k=>{ if(k<0) return; if(k>=S.length) return close(); i=k; const s=S[i];
    host.innerHTML=`<div class="mrbg"><i style="background:${s.bg[0]}"></i><i style="background:${s.bg[1]}"></i></div><div class="grain"></div>
      <div class="mrbar">${S.map((_,j)=>`<i class="${j<=i?"on":""}"></i>`).join("")}</div><button class="mrx" aria-label="Cerrar">✕</button>
      <div class="mrslide">${s.html}</div><button class="mrnext">${i<S.length-1?"Sigue →":"Cerrar"}</button>`;
    host.querySelector(".mrx").onclick=close; host.querySelector(".mrnext").onclick=()=>go(i+1);
    host.querySelector(".mrslide").onclick=e=>{ const x=e.clientX/innerWidth; go(x<.3?i-1:i+1); }; };
  document.addEventListener("keydown",key); go(0);
}
