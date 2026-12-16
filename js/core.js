// Base: trato, datos, almacenamiento, utilidades, navegación y gestos
// Se cargan en orden desde index.html y comparten variables globales (scripts clásicos).
const APPV="155";   // no lo cambies a mano: usa tools/bump.sh (sube a la vez APPV, el CACHE de sw.js y los ?v= de index.html)
const esc=t=>String(t??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
// ================= TRATO (femenino / masculino / neutro) =================
let GEN="f", NAME="", IS_DEV=false, USER=null, PROFILE=null, REMIND_ON=false, LINKS={};
const GT={"{a}":["a","o","e"],"{Sola}":["Sola","Solo","A solas"],"{sola}":["sola","solo","a solas"],"{acompañada}":["acompañada","acompañado","con gente"]};
const gx=t=>typeof t!=="string"?t:t.replace(/\{a\}|\{Sola\}|\{sola\}|\{acompañada\}/g,m=>GT[m]["fmn".indexOf(GEN)]).replace(/\{([^{}|<>]*)\|([^{}|<>]*)\|([^{}|<>]*)\}/g,(m,f,ma,n)=>[f,ma,n]["fmn".indexOf(GEN)]);
// ================= DATOS BASE =================
const EMOS = [
  {id:"genial",n:"Genial",c:"#ffc53d",f:"🤩",pos:1,w:1.5},   // Genial pesa más que Feliz en recaps y resúmenes
  {id:"feliz",n:"Feliz",c:"#2f9e63",f:"😊",pos:1},
  {id:"orgullosa",n:"Orgullos{a}",c:"#ffa24c",f:"😎",pos:1},
  {id:"querida",n:"Querid{a}",c:"#ff8db0",f:"🥰",pos:1},
  {id:"tranquila",n:"Tranquil{a}",c:"#86e0b0",f:"😌",pos:1},
  {id:"normal",n:"Normal",c:"#a4bd6e",f:"🙂",pos:0},
  {id:"aburrida",n:"Aburrid{a}",c:"#b9b2a6",f:"🥱",pos:0},
  {id:"rara",n:"Rar{a}",c:"#c3a2ff",f:"🤨",pos:0},
  {id:"ansiosa",n:"Ansios{a}",c:"#ff955a",f:"😬",pos:-1},
  {id:"estresada",n:"Estresad{a}",c:"#b4503f",f:"😵‍💫",pos:-1},
  {id:"frustrada",n:"Frustrad{a}",c:"#9c2f63",f:"😤",pos:-1},
  {id:"enfadada",n:"Enfadad{a}",c:"#e03b3b",f:"😠",pos:-1},
  {id:"triste",n:"Triste",c:"#6aa2f0",f:"😢",pos:-1},
  {id:"mierda",n:"En la mierda",c:"#5a5e90",f:"💩",pos:-1}
];
const PHYS = [{id:"enferma",n:"Enferm{a}",i:"🤒"},{id:"cansada",n:"Cansad{a}",i:"😴"},{id:"energia",n:"Con energía",i:"⚡"},{id:"dolor",n:"Con dolor",i:"🤕"},{id:"regla",n:"Con la regla",i:"🩸",opt:true}];
// Actividades opcionales del día
const ACTS=[{id:"deporte",n:"Deporte",i:"🏃"},{id:"trabajo",n:"Trabajo",i:"💼"},{id:"estudio",n:"Estudio",i:"📚"},{id:"naturaleza",n:"Naturaleza",i:"🌿"},{id:"fiesta",n:"Fiesta",i:"🍻"},{id:"descanso",n:"Descanso",i:"🛋️"},{id:"viaje",n:"Viaje",i:"✈️"},{id:"creativo",n:"Creativo",i:"🎨"},{id:"series",n:"Series",i:"🎬"},{id:"lectura",n:"Lectura",i:"📖"},{id:"musica",n:"Música",i:"🎧"},{id:"concierto",n:"Concierto",i:"🎤"},{id:"cocinar",n:"Cocinar",i:"🍳"},{id:"comerfuera",n:"Comer fuera",i:"🍽️"},{id:"juegos",n:"Videojuegos",i:"🎮"},{id:"compras",n:"Compras",i:"🛍️"},{id:"cita",n:"Cita",i:"💘"},{id:"familia",n:"Familia",i:"🏡"},{id:"playa",n:"Playa",i:"🏖️"},{id:"medico",n:"Médico",i:"🩺"},{id:"casa",n:"Tareas de casa",i:"🧹"},{id:"pantallas",n:"Mucho móvil",i:"📱"}];
const ACTS_BASE=ACTS.length; ACTS.push({id:"gimnasio",n:"Gimnasio",i:"🏋️"},{id:"correr",n:"Correr",i:"🏃‍♀️"},{id:"yoga",n:"Yoga",i:"🧘"},{id:"bici",n:"Bici",i:"🚴"},{id:"nadar",n:"Nadar",i:"🏊"},{id:"futbol",n:"Fútbol",i:"⚽"},{id:"baloncesto",n:"Baloncesto",i:"🏀"},{id:"padel",n:"Pádel",i:"🎾"},{id:"tenis",n:"Tenis",i:"🎾"},{id:"escalada",n:"Escalada",i:"🧗"},{id:"senderismo",n:"Senderismo",i:"🥾"},{id:"pasear",n:"Pasear",i:"🚶"},{id:"bailar",n:"Bailar",i:"💃"},{id:"patinar",n:"Patinar",i:"🛼"},{id:"esqui",n:"Esquí",i:"🎿"},{id:"surf",n:"Surf",i:"🏄"},{id:"pesca",n:"Pesca",i:"🎣"},{id:"golf",n:"Golf",i:"⛳"},{id:"boxeo",n:"Boxeo",i:"🥊"},{id:"artesmarciales",n:"Artes marciales",i:"🥋"},{id:"pilates",n:"Pilates",i:"🤸"},{id:"estiramientos",n:"Estiramientos",i:"🙆"},{id:"meditar",n:"Meditar",i:"🕯️"},{id:"siesta",n:"Siesta",i:"😴"},{id:"dormirmucho",n:"Dormir mucho",i:"🛌"},{id:"madrugar",n:"Madrugar",i:"🌅"},{id:"trasnochar",n:"Trasnochar",i:"🌙"},{id:"spa",n:"Spa",i:"💆"},{id:"peluqueria",n:"Peluquería",i:"💇"},{id:"cuidado",n:"Cuidarme",i:"🧴"},{id:"terapia",n:"Terapia",i:"🗣️"},{id:"dentista",n:"Dentista",i:"🦷"},{id:"farmacia",n:"Farmacia",i:"💊"},{id:"hospital",n:"Hospital",i:"🏥"},{id:"examen",n:"Examen",i:"📝"},{id:"clase",n:"Clase",i:"🏫"},{id:"universidad",n:"Universidad",i:"🎓"},{id:"idiomas",n:"Idiomas",i:"🗺️"},{id:"curso",n:"Curso",i:"💻"},{id:"entrevista",n:"Entrevista",i:"🤝"},{id:"reunion",n:"Reuniones",i:"📊"},{id:"teletrabajo",n:"Teletrabajo",i:"🏠"},{id:"horasextra",n:"Horas extra",i:"⏰"},{id:"proyecto",n:"Proyecto personal",i:"🚀"},{id:"programar",n:"Programar",i:"👨‍💻"},{id:"escribir",n:"Escribir",i:"✍️"},{id:"dibujar",n:"Dibujar",i:"✏️"},{id:"pintar",n:"Pintar",i:"🖌️"},{id:"fotografia",n:"Fotografía",i:"📷"},{id:"manualidades",n:"Manualidades",i:"✂️"},{id:"tocar",n:"Tocar un instrumento",i:"🎸"},{id:"cantar",n:"Cantar",i:"🎙️"},{id:"karaoke",n:"Karaoke",i:"🎤"},{id:"podcast",n:"Podcast",i:"🎧"},{id:"teatro",n:"Teatro",i:"🎭"},{id:"cine",n:"Cine",i:"🍿"},{id:"museo",n:"Museo",i:"🖼️"},{id:"exposicion",n:"Exposición",i:"🏛️"},{id:"festival",n:"Festival",i:"🎪"},{id:"partido",n:"Ver un partido",i:"🏟️"},{id:"juegosmesa",n:"Juegos de mesa",i:"🎲"},{id:"cartas",n:"Cartas",i:"🃏"},{id:"puzzle",n:"Puzle",i:"🧩"},{id:"anime",n:"Anime",i:"📺"},{id:"youtube",n:"YouTube",i:"▶️"},{id:"redes",n:"Redes sociales",i:"💬"},{id:"llamada",n:"Llamada larga",i:"📞"},{id:"videollamada",n:"Videollamada",i:"📹"},{id:"quedada",n:"Quedar con amigos",i:"👯"},{id:"cena",n:"Cena",i:"🥘"},{id:"comida",n:"Comida familiar",i:"🍲"},{id:"brunch",n:"Brunch",i:"🥞"},{id:"cafe",n:"Café",i:"☕"},{id:"cervezas",n:"Cervezas",i:"🍺"},{id:"vino",n:"Vino",i:"🍷"},{id:"copas",n:"Copas",i:"🍸"},{id:"discoteca",n:"Discoteca",i:"🪩"},{id:"cumpleanos",n:"Cumpleaños",i:"🎂"},{id:"boda",n:"Boda",i:"💒"},{id:"celebracion",n:"Celebración",i:"🎉"},{id:"barbacoa",n:"Barbacoa",i:"🍖"},{id:"picnic",n:"Pícnic",i:"🧺"},{id:"hornear",n:"Hornear",i:"🧁"},{id:"dieta",n:"Comer sano",i:"🥗"},{id:"comidabasura",n:"Comida basura",i:"🍔"},{id:"pedir",n:"Pedir comida",i:"🥡"},{id:"supermercado",n:"Supermercado",i:"🛒"},{id:"recados",n:"Recados",i:"📦"},{id:"banco",n:"Papeleo",i:"🗂️"},{id:"mudanza",n:"Mudanza",i:"🚚"},{id:"bricolaje",n:"Bricolaje",i:"🔨"},{id:"jardineria",n:"Jardinería",i:"🪴"},{id:"limpieza",n:"Limpieza a fondo",i:"🧽"},{id:"colada",n:"Lavadora",i:"🧺"},{id:"ordenar",n:"Ordenar",i:"🗃️"},{id:"mascota",n:"Mascota",i:"🐶"},{id:"paseoperro",n:"Pasear al perro",i:"🦮"},{id:"ninos",n:"Cuidar niños",i:"🧸"},{id:"abuelos",n:"Abuelos",i:"👵"},{id:"pareja",n:"Pareja",i:"❤️"},{id:"sexo",n:"Intimidad",i:"🔥"},{id:"discusion",n:"Discusión",i:"💢"},{id:"soledad",n:"Tiempo a solas",i:"🌧️"},{id:"voluntariado",n:"Voluntariado",i:"🤲"},{id:"iglesia",n:"Religión",i:"🙏"},{id:"conducir",n:"Conducir",i:"🚗"},{id:"transporte",n:"Transporte público",i:"🚇"},{id:"atasco",n:"Atasco",i:"🚦"},{id:"excursion",n:"Excursión",i:"🗻"},{id:"escapada",n:"Escapada",i:"🧳"},{id:"camping",n:"Camping",i:"⛺"},{id:"montana",n:"Montaña",i:"🏔️"},{id:"nieve",n:"Nieve",i:"❄️"},{id:"lluvia",n:"Día de lluvia",i:"☔"},{id:"sol",n:"Tomar el sol",i:"☀️"},{id:"aeropuerto",n:"Aeropuerto",i:"🛫"},{id:"hotel",n:"Hotel",i:"🏨"},{id:"turismo",n:"Turismo",i:"🗽"},{id:"enfermo",n:"Estar malo",i:"🤒"},{id:"resaca",n:"Resaca",i:"🥴"},{id:"nada",n:"No hacer nada",i:"🫠"},{id:"karting",n:"Karts",i:"🏎️"},{id:"bolos",n:"Bolos",i:"🎳"},{id:"billar",n:"Billar",i:"🎱"},{id:"dardos",n:"Dardos",i:"🎯"},{id:"pingpong",n:"Ping-pong",i:"🏓"},{id:"voley",n:"Vóley",i:"🏐"},{id:"rugby",n:"Rugby",i:"🏉"},{id:"beisbol",n:"Béisbol",i:"⚾"},{id:"hockey",n:"Hockey",i:"🏒"},{id:"badminton",n:"Bádminton",i:"🏸"},{id:"esgrima",n:"Esgrima",i:"🤺"},{id:"equitacion",n:"Montar a caballo",i:"🏇"},{id:"remo",n:"Remo",i:"🚣"},{id:"vela",n:"Vela",i:"⛵"},{id:"buceo",n:"Buceo",i:"🤿"},{id:"skate",n:"Skate",i:"🛹"},{id:"patinete",n:"Patinete",i:"🛴"},{id:"moto",n:"Moto",i:"🏍️"},{id:"crossfit",n:"Crossfit",i:"💪"},{id:"calistenia",n:"Calistenia",i:"🤸‍♂️"},{id:"maraton",n:"Carrera popular",i:"🏅"},{id:"competicion",n:"Competición",i:"🏆"},{id:"ajedrez",n:"Ajedrez",i:"♟️"},{id:"escaperoom",n:"Escape room",i:"🔐"},{id:"laser",n:"Láser tag",i:"🔫"},{id:"parque",n:"Parque de atracciones",i:"🎢"},{id:"feria",n:"Feria",i:"🎡"},{id:"circo",n:"Circo",i:"🎪"},{id:"zoo",n:"Zoo",i:"🦁"},{id:"magia",n:"Magia",i:"🪄"},{id:"videojuegosonline",n:"Jugar online",i:"🕹️"},{id:"streaming",n:"Directos",i:"📡"},{id:"tiktok",n:"Hacer vídeos",i:"🎬"},{id:"blog",n:"Blog",i:"📓"},{id:"poesia",n:"Poesía",i:"🪶"},{id:"leercomic",n:"Cómics",i:"💭"},{id:"audiolibro",n:"Audiolibro",i:"🔊"},{id:"biblioteca",n:"Biblioteca",i:"🏛"},{id:"investigar",n:"Investigar",i:"🔬"},{id:"matematicas",n:"Estudiar mates",i:"🧮"},{id:"ciencia",n:"Ciencia",i:"🧪"},{id:"astronomia",n:"Mirar las estrellas",i:"🔭"},{id:"tejer",n:"Tejer",i:"🧶"},{id:"coser",n:"Coser",i:"🪡"},{id:"ceramica",n:"Cerámica",i:"🏺"},{id:"maquetas",n:"Maquetas",i:"🧱"},{id:"origami",n:"Origami",i:"📄"},{id:"piano",n:"Piano",i:"🎹"},{id:"bateria",n:"Batería",i:"🥁"},{id:"violin",n:"Violín",i:"🎻"},{id:"trompeta",n:"Trompeta",i:"🎺"},{id:"dj",n:"Pinchar música",i:"🎛️"},{id:"opera",n:"Ópera",i:"🎼"},{id:"monologo",n:"Monólogos",i:"😂"},{id:"tapas",n:"Tapas",i:"🍢"},{id:"sushi",n:"Sushi",i:"🍣"},{id:"pizza",n:"Pizza",i:"🍕"},{id:"ramen",n:"Ramen",i:"🍜"},{id:"tacos",n:"Tacos",i:"🌮"},{id:"helado",n:"Helado",i:"🍦"},{id:"dulces",n:"Dulces",i:"🍰"},{id:"chocolate",n:"Chocolate",i:"🍫"},{id:"cocteles",n:"Cócteles",i:"🍹"},{id:"te",n:"Té",i:"🍵"},{id:"mercado",n:"Mercado",i:"🧺"},{id:"vermut",n:"Vermut",i:"🫒"},{id:"paella",n:"Paella",i:"🥘"},{id:"desayuno",n:"Desayuno rico",i:"🥐"},{id:"ayuno",n:"Ayuno",i:"⏳"},{id:"huerto",n:"Huerto",i:"🥕"},{id:"flores",n:"Flores",i:"💐"},{id:"playa2",n:"Paseo por la playa",i:"🐚"},{id:"rio",n:"Río",i:"🏞️"},{id:"lago",n:"Lago",i:"🛶"},{id:"bosque",n:"Bosque",i:"🌲"},{id:"desierto",n:"Desierto",i:"🏜️"},{id:"isla",n:"Isla",i:"🏝️"},{id:"volcan",n:"Volcán",i:"🌋"},{id:"ciudad",n:"Ciudad",i:"🏙️"},{id:"pueblo",n:"Pueblo",i:"🏘️"},{id:"castillo",n:"Castillo",i:"🏰"},{id:"tren",n:"Tren",i:"🚆"},{id:"avion",n:"Avión",i:"✈"},{id:"barco",n:"Barco",i:"🛳️"},{id:"autobus",n:"Autobús",i:"🚌"},{id:"taxi",n:"Taxi",i:"🚕"},{id:"roadtrip",n:"Viaje en coche",i:"🛣️"},{id:"mochilero",n:"Mochila",i:"🎒"},{id:"caravana",n:"Autocaravana",i:"🚐"},{id:"crucero",n:"Crucero",i:"🚢"},{id:"mapa",n:"Explorar",i:"🧭"},{id:"fotos",n:"Ver fotos",i:"🖼"},{id:"compras2",n:"Ropa",i:"👗"},{id:"zapatos",n:"Zapatillas",i:"👟"},{id:"joyeria",n:"Joyas",i:"💍"},{id:"maquillaje",n:"Maquillaje",i:"💄"},{id:"manicura",n:"Manicura",i:"💅"},{id:"tatuaje",n:"Tatuaje",i:"🖋️"},{id:"gafas",n:"Óptica",i:"👓"},{id:"regalo",n:"Regalos",i:"🎁"},{id:"navidad",n:"Navidad",i:"🎄"},{id:"halloween",n:"Halloween",i:"🎃"},{id:"nochevieja",n:"Nochevieja",i:"🎆"},{id:"reyes",n:"Reyes",i:"👑"},{id:"carnaval",n:"Carnaval",i:"🎭"},{id:"sanvalentin",n:"San Valentín",i:"💝"},{id:"pascua",n:"Semana Santa",i:"🐣"},{id:"vacaciones",n:"Vacaciones",i:"🌴"},{id:"puente",n:"Puente",i:"🌉"},{id:"aniversario",n:"Aniversario",i:"🥂"},{id:"graduacion",n:"Graduación",i:"🎓"},{id:"bebe",n:"Bebé",i:"👶"},{id:"embarazo",n:"Embarazo",i:"🤰"},{id:"funeral",n:"Funeral",i:"🕊️"},{id:"despedida",n:"Despedida",i:"👋"},{id:"visita",n:"Visita",i:"🚪"},{id:"invitados",n:"Invitados en casa",i:"🛎️"},{id:"vecinos",n:"Vecinos",i:"🏢"},{id:"gato",n:"Gato",i:"🐱"},{id:"veterinario",n:"Veterinario",i:"🐾"},{id:"caballo",n:"Animales",i:"🐴"},{id:"pajaros",n:"Pájaros",i:"🐦"},{id:"coche",n:"Taller del coche",i:"🔧"},{id:"gasolina",n:"Gasolinera",i:"⛽"},{id:"mecanica",n:"Arreglar cosas",i:"🛠️"},{id:"pintarcasa",n:"Pintar la casa",i:"🪣"},{id:"muebles",n:"Montar muebles",i:"🪑"},{id:"decorar",n:"Decorar",i:"🛋"},{id:"plantas",n:"Regar plantas",i:"🌱"},{id:"reciclar",n:"Reciclar",i:"♻️"},{id:"planchar",n:"Planchar",i:"👔"},{id:"cocinarlote",n:"Batch cooking",i:"🥡"},{id:"finanzas",n:"Finanzas",i:"💰"},{id:"ahorro",n:"Ahorrar",i:"🐷"},{id:"invertir",n:"Invertir",i:"📈"},{id:"facturas",n:"Facturas",i:"🧾"},{id:"correo",n:"Correos",i:"✉️"},{id:"emails",n:"Emails",i:"📧"},{id:"llamadas",n:"Llamadas de trabajo",i:"☎️"},{id:"viajetrabajo",n:"Viaje de trabajo",i:"💼"},{id:"congreso",n:"Congreso",i:"🎤"},{id:"formacion",n:"Formación",i:"📚"},{id:"oposiciones",n:"Oposiciones",i:"📖"},{id:"tfg",n:"TFG",i:"📑"},{id:"deberes",n:"Deberes",i:"📒"},{id:"practicas",n:"Prácticas",i:"🧑‍💼"},{id:"nuevoempleo",n:"Trabajo nuevo",i:"🆕"},{id:"despido",n:"Mal día en el curro",i:"📉"},{id:"ascenso",n:"Buenas noticias",i:"🌟"},{id:"voluntario2",n:"Ayudar a alguien",i:"🤗"},{id:"donar",n:"Donar sangre",i:"🩸"},{id:"vacuna",n:"Vacuna",i:"💉"},{id:"analisis",n:"Análisis",i:"🧫"},{id:"fisio",n:"Fisio",i:"🦴"},{id:"psicologo",n:"Psicólogo",i:"🛋️"},{id:"rehabilitacion",n:"Rehabilitación",i:"🦿"},{id:"dormirmal",n:"Dormir mal",i:"🥱"},{id:"insomnio",n:"Insomnio",i:"🌃"},{id:"bano",n:"Baño relajante",i:"🛁"},{id:"sauna",n:"Sauna",i:"♨️"},{id:"respirar",n:"Respirar",i:"🌬️"},{id:"rezar",n:"Rezar",i:"📿"},{id:"diario",n:"Escribir diario",i:"📔"},{id:"gratitud",n:"Gratitud",i:"🙌"},{id:"llorar",n:"Llorar",i:"😢"},{id:"reir",n:"Reírme mucho",i:"🤣"},{id:"abrazos",n:"Abrazos",i:"🫂"},{id:"mimos",n:"Mimos",i:"🥰"},{id:"ligar",n:"Ligar",i:"😏"},{id:"apps",n:"Apps de citas",i:"📲"},{id:"ruptura",n:"Ruptura",i:"💔"},{id:"reconciliacion",n:"Reconciliación",i:"🤝"},{id:"amigonuevo",n:"Conocer gente",i:"👋🏻"},{id:"politica",n:"Política",i:"🗳️"},{id:"noticias",n:"Noticias",i:"📰"},{id:"manifestacion",n:"Manifestación",i:"📣"},{id:"gaming",n:"Torneo",i:"🎮"},{id:"lol",n:"Partida con amigos",i:"👾"},{id:"rol",n:"Rol",i:"🐉"},{id:"cosplay",n:"Cosplay",i:"🦸"},{id:"anime2",n:"Manga",i:"📚"},{id:"kpop",n:"K-pop",i:"🫰"},{id:"futbolver",n:"Ver fútbol",i:"📺"},{id:"apuestas",n:"Apuestas",i:"🎰"},{id:"loteria",n:"Lotería",i:"🎟️"},{id:"mudarse",n:"Buscar piso",i:"🔑"});
ACTS.push({id:"pelis",n:"Películas",i:"🎞️"},{id:"piscina",n:"Piscina",i:"🏊‍♀️"},{id:"snowboard",n:"Snowboard",i:"🏂"},{id:"masaje",n:"Masaje",i:"💆‍♂️"},{id:"acuario",n:"Acuario",i:"🐠"},{id:"lego",n:"Lego",i:"🧱"},{id:"clasica",n:"Música clásica",i:"🎻"},{id:"kayak",n:"Kayak",i:"🛶"},{id:"tfm",n:"TFM",i:"📑"},{id:"paintball",n:"Paintball",i:"🎨"},{id:"balneario",n:"Balneario",i:"♨️"},{id:"termas",n:"Aguas termales",i:"♨️"},{id:"banarse",n:"Bañarme",i:"💦"},{id:"poza",n:"Poza",i:"🏞️"},{id:"charca",n:"Charca",i:"🐸"},{id:"cascada",n:"Cascada",i:"🏞️"},{id:"abandonado",n:"Lugar abandonado",i:"🏚️"},{id:"ruinas",n:"Ruinas",i:"🏛️"},{id:"cueva",n:"Cueva",i:"🕳️"},{id:"mirador",n:"Mirador",i:"🌄"},{id:"atardecer",n:"Ver el atardecer",i:"🌇"},{id:"amanecer",n:"Ver el amanecer",i:"🌅"},{id:"roadtrip2",n:"Ruta en furgo",i:"🚐"},{id:"acampada",n:"Acampada libre",i:"🏕️"},{id:"ermita",n:"Ermita",i:"⛪"},{id:"iglesia2",n:"Iglesia",i:"⛪"},{id:"monumento",n:"Monumento",i:"🗿"},{id:"catedral",n:"Catedral",i:"⛪"},{id:"playanudista",n:"Cala",i:"🏖️"},{id:"snorkel",n:"Snorkel",i:"🤿"},{id:"paddle",n:"Paddle surf",i:"🏄‍♀️"},{id:"windsurf",n:"Windsurf",i:"🏄"},{id:"kitesurf",n:"Kitesurf",i:"🪁"},{id:"parapente",n:"Parapente",i:"🪂"},{id:"paracaidas",n:"Paracaídas",i:"🪂"},{id:"puenting",n:"Puenting",i:"🪢"},{id:"tirolina",n:"Tirolina",i:"🧗‍♀️"},{id:"barranquismo",n:"Barranquismo",i:"🏞️"},{id:"via",n:"Vía ferrata",i:"🧗"},{id:"rafting",n:"Rafting",i:"🚣‍♀️"},{id:"quads",n:"Quads",i:"🏍️"},{id:"ciclismomtb",n:"Bici de montaña",i:"🚵"},{id:"spinning",n:"Spinning",i:"🚴‍♀️"},{id:"zumba",n:"Zumba",i:"💃"},{id:"aquagym",n:"Aquagym",i:"🏊"},{id:"natacion",n:"Clase de natación",i:"🏊‍♂️"},{id:"trail",n:"Trail running",i:"🏃"},{id:"caminar",n:"Caminar mucho",i:"👣"},{id:"hiit",n:"HIIT",i:"⏱️"},{id:"pesas",n:"Pesas",i:"🏋️‍♀️"},{id:"abdominales",n:"Abdominales",i:"💪"},{id:"balonmano",n:"Balonmano",i:"🤾"},{id:"waterpolo",n:"Waterpolo",i:"🤽"},{id:"fronton",n:"Frontón",i:"🎾"},{id:"petanca",n:"Petanca",i:"⚪"},{id:"minigolf",n:"Minigolf",i:"⛳"},{id:"trampolin",n:"Trampolines",i:"🤸"},{id:"barro",n:"Carrera de obstáculos",i:"🏃‍♂️"},{id:"patinaje",n:"Patinaje sobre hielo",i:"⛸️"},{id:"trineo",n:"Trineo",i:"🛷"},{id:"munecos",n:"Muñeco de nieve",i:"☃️"},{id:"caza",n:"Caza",i:"🦌"},{id:"setas",n:"Coger setas",i:"🍄"},{id:"frutas",n:"Coger fruta",i:"🍒"},{id:"vendimia",n:"Vendimia",i:"🍇"},{id:"granja",n:"Granja",i:"🐄"},{id:"campo",n:"Campo",i:"🌾"},{id:"hipica",n:"Hípica",i:"🐎"},{id:"feriaabril",n:"Romería",i:"💃"},{id:"fiestaspueblo",n:"Fiestas del pueblo",i:"🎊"},{id:"verbena",n:"Verbena",i:"🎶"},{id:"fuegos",n:"Fuegos artificiales",i:"🎇"},{id:"procesion",n:"Procesión",i:"🕯️"},{id:"cabalgata",n:"Cabalgata",i:"🐫"},{id:"mercadillo",n:"Mercadillo",i:"🛍️"},{id:"rastro",n:"Rastro",i:"🧺"},{id:"anticuario",n:"Segunda mano",i:"🏷️"},{id:"centrocomercial",n:"Centro comercial",i:"🏬"},{id:"outlet",n:"Rebajas",i:"🏷️"},{id:"ikea",n:"Tienda de muebles",i:"🛋️"},{id:"libreria",n:"Librería",i:"📚"},{id:"floristeria",n:"Floristería",i:"💐"},{id:"peluche",n:"Peluches",i:"🧸"},{id:"coleccion",n:"Coleccionar",i:"🗃️"},{id:"cartas2",n:"Escribir cartas",i:"💌"},{id:"postales",n:"Postales",i:"📮"},{id:"llamarfamilia",n:"Llamar a la familia",i:"📞"},{id:"mama",n:"Mamá",i:"👩"},{id:"papa",n:"Papá",i:"👨"},{id:"hermanos",n:"Hermanos",i:"👫"},{id:"primos",n:"Primos",i:"👪"},{id:"sobrinos",n:"Sobrinos",i:"🧒"},{id:"suegros",n:"Suegros",i:"🏡"},{id:"cenaempresa",n:"Cena de empresa",i:"🍽️"},{id:"afterwork",n:"Afterwork",i:"🍻"},{id:"terraceo",n:"Terraceo",i:"☀️"},{id:"chiringuito",n:"Chiringuito",i:"🍹"},{id:"botellon",n:"Botellón",i:"🍾"},{id:"fiestacasa",n:"Fiesta en casa",i:"🏠"},{id:"pijamada",n:"Pijamada",i:"🛏️"},{id:"tardeconcierto",n:"Tardeo",i:"🎶"},{id:"jam",n:"Jam session",i:"🎷"},{id:"ensayo",n:"Ensayo",i:"🎼"},{id:"coro",n:"Coro",i:"🎶"},{id:"musical",n:"Musical",i:"🎭"},{id:"danza",n:"Clase de baile",i:"🩰"},{id:"salsa",n:"Salsa",i:"💃"},{id:"bachata",n:"Bachata",i:"🕺"},{id:"flamenco",n:"Flamenco",i:"💃"},{id:"ballet",n:"Ballet",i:"🩰"},{id:"cine2",n:"Maratón de pelis",i:"🍿"},{id:"documental",n:"Documental",i:"🎥"},{id:"serieentera",n:"Maratón de series",i:"📺"},{id:"reality",n:"Reality",i:"📺"},{id:"radio",n:"Radio",i:"📻"},{id:"vinilos",n:"Vinilos",i:"💿"},{id:"componer",n:"Componer",i:"🎼"},{id:"grabar",n:"Grabar música",i:"🎙️"},{id:"editarvideo",n:"Editar vídeo",i:"🎞️"},{id:"diseno",n:"Diseño",i:"🖍️"},{id:"caligrafia",n:"Caligrafía",i:"🖋️"},{id:"scrapbook",n:"Álbum de fotos",i:"📒"},{id:"acuarela",n:"Acuarela",i:"🎨"},{id:"bordar",n:"Bordar",i:"🪡"},{id:"crochet",n:"Ganchillo",i:"🧶"},{id:"velas",n:"Hacer velas",i:"🕯️"},{id:"jabon",n:"Hacer jabón",i:"🧼"},{id:"pulseras",n:"Pulseras",i:"📿"},{id:"carpinteria",n:"Carpintería",i:"🪚"},{id:"impresion3d",n:"Impresión 3D",i:"🖨️"},{id:"electronica",n:"Electrónica",i:"🔌"},{id:"coches",n:"Coches",i:"🚘"},{id:"motor",n:"Ver motor",i:"🏁"},{id:"tenisver",n:"Ver tenis",i:"🎾"},{id:"baloncestover",n:"Ver baloncesto",i:"🏀"},{id:"esports",n:"eSports",i:"🖥️"},{id:"pokemon",n:"Cartas coleccionables",i:"🃏"},{id:"sudoku",n:"Sudoku",i:"🔢"},{id:"crucigrama",n:"Crucigrama",i:"📰"},{id:"trivial",n:"Trivial",i:"❓"},{id:"quiz",n:"Concurso",i:"🎤"},{id:"casino",n:"Casino",i:"🎰"},{id:"bingo",n:"Bingo",i:"🔢"},{id:"mus",n:"Mus",i:"🂡"},{id:"parchis",n:"Parchís",i:"🎲"},{id:"domino",n:"Dominó",i:"🀄"},{id:"paseomar",n:"Paseo marítimo",i:"🌊"},{id:"barca",n:"Barca",i:"🚣"},{id:"moto2",n:"Moto de agua",i:"🌊"},{id:"puerto",n:"Puerto",i:"⚓"},{id:"faro",n:"Faro",i:"🗼"},{id:"bicicleta2",n:"Bici por la ciudad",i:"🚲"},{id:"patinarcalle",n:"Patines",i:"⛸️"},{id:"coche2",n:"Paseo en coche",i:"🚗"},{id:"madrugon",n:"Madrugón",i:"⏰"},{id:"noches",n:"Noche en vela",i:"🌙"},{id:"estudiarnoche",n:"Estudiar de noche",i:"🌃"},{id:"selectividad",n:"Selectividad",i:"📝"},{id:"notas",n:"Notas",i:"📊"},{id:"matricula",n:"Matrícula",i:"🏫"},{id:"erasmus",n:"Erasmus",i:"🌍"},{id:"intercambio",n:"Intercambio",i:"🔄"},{id:"mentoria",n:"Mentoría",i:"🧑‍🏫"},{id:"dar",n:"Dar clase",i:"👩‍🏫"},{id:"guardia",n:"Guardia",i:"🚨"},{id:"turnonoche",n:"Turno de noche",i:"🌙"},{id:"cierre",n:"Entrega",i:"📆"},{id:"presentacion",n:"Presentación",i:"📽️"},{id:"evaluacion",n:"Evaluación",i:"📋"},{id:"viajecurro",n:"Comida de trabajo",i:"🍱"},{id:"cliente",n:"Cliente",i:"🤝"},{id:"vender",n:"Vender algo",i:"💸"},{id:"negocio",n:"Mi negocio",i:"🏪"},{id:"freelance",n:"Freelance",i:"🧑‍💻"},{id:"paro",n:"Buscar trabajo",i:"🔍"},{id:"oficina",n:"Oficina",i:"🏢"},{id:"cafeteria",n:"Cafetería",i:"🧋"},{id:"estudiarcafe",n:"Estudiar fuera",i:"📚"},{id:"coworking",n:"Coworking",i:"💻"},{id:"cocinarnuevo",n:"Receta nueva",i:"📖"},{id:"mermelada",n:"Conservas",i:"🫙"},{id:"pan",n:"Hacer pan",i:"🍞"},{id:"asado",n:"Asado",i:"🥩"},{id:"marisco",n:"Marisco",i:"🦐"},{id:"cocido",n:"Cocido",i:"🍲"},{id:"hamburguesa",n:"Hamburguesa",i:"🍔"},{id:"kebab",n:"Kebab",i:"🌯"},{id:"churros",n:"Churros",i:"🍩"},{id:"tarta",n:"Tarta",i:"🎂"},{id:"cafecito",n:"Merienda",i:"🧁"},{id:"aperitivo",n:"Aperitivo",i:"🫒"},{id:"fruta",n:"Fruta",i:"🍎"},{id:"batido",n:"Batido",i:"🥤"},{id:"cervezaartesana",n:"Cata",i:"🍷"},{id:"bodega",n:"Bodega",i:"🍇"},{id:"sidra",n:"Sidrería",i:"🍏"},{id:"restaurantenuevo",n:"Restaurante nuevo",i:"🍴"},{id:"estrellamichelin",n:"Cena especial",i:"🕯️"},{id:"domicilio",n:"Comida a domicilio",i:"🛵"},{id:"ayudarcasa",n:"Ayudar en casa",i:"🏠"},{id:"cuidarfamiliar",n:"Cuidar a alguien",i:"🫶"},{id:"hospitalvisita",n:"Visitar a alguien",i:"🏥"},{id:"cementerio",n:"Cementerio",i:"🪦"},{id:"boda2",n:"Despedida de soltero",i:"🎉"},{id:"bautizo",n:"Bautizo",i:"👼"},{id:"comunion",n:"Comunión",i:"🕊️"},{id:"pedida",n:"Pedida",i:"💍"},{id:"mudanzaayuda",n:"Ayudar a alguien a mudarse",i:"📦"},{id:"fianza",n:"Firmar contrato",i:"🖊️"},{id:"casanueva",n:"Casa nueva",i:"🏡"},{id:"llaves",n:"Perder algo",i:"🔍"},{id:"robo",n:"Mala suerte",i:"🍀"},{id:"multa",n:"Multa",i:"🧾"},{id:"carnet",n:"Autoescuela",i:"🚙"},{id:"examenconducir",n:"Examen de conducir",i:"🚦"},{id:"itv",n:"ITV",i:"🔧"},{id:"lavarcoche",n:"Lavar el coche",i:"🧽"},{id:"mascotanueva",n:"Adoptar",i:"🐕"},{id:"bano2",n:"Bañar al perro",i:"🛁"},{id:"acuariocasa",n:"Peces",i:"🐟"},{id:"tortuga",n:"Tortuga",i:"🐢"},{id:"conejo",n:"Conejo",i:"🐰"},{id:"pajaros2",n:"Ver aves",i:"🦅"},{id:"safari",n:"Safari",i:"🦒"},{id:"avistamiento",n:"Avistar animales",i:"🐋"},{id:"museociencia",n:"Planetario",i:"🪐"},{id:"biblio",n:"Leer en la biblioteca",i:"📖"},{id:"cuentos",n:"Leer cuentos",i:"📕"},{id:"leerpareja",n:"Leer en voz alta",i:"🗣️"},{id:"idiomaclase",n:"Clase de idiomas",i:"🔤"},{id:"duolingo",n:"Practicar idiomas",i:"🦉"},{id:"podcastgrabar",n:"Grabar podcast",i:"🎙️"},{id:"voluntariadoanimales",n:"Protectora",i:"🐾"},{id:"limpiezaplaya",n:"Limpiar la naturaleza",i:"🌍"},{id:"huelga",n:"Huelga",i:"✊"},{id:"votar",n:"Votar",i:"🗳️"},{id:"juicio",n:"Juzgado",i:"⚖️"},{id:"tramites",n:"Trámites",i:"🏛️"},{id:"hacienda",n:"Hacienda",i:"💶"},{id:"cita2",n:"Primera cita",i:"🌹"},{id:"aniversario2",n:"Regalo especial",i:"🎀"},{id:"sorpresa",n:"Sorpresa",i:"🎉"},{id:"fotos2",n:"Sesión de fotos",i:"📸"},{id:"selfie",n:"Fotos con amigos",i:"🤳"},{id:"recuerdos",n:"Recordar viejos tiempos",i:"💭"},{id:"ordenarfotos",n:"Ordenar fotos",i:"🗂️"},{id:"nadacasa",n:"Día de peli y manta",i:"🛋️"},{id:"manta",n:"Día de sofá",i:"🛋️"},{id:"pijama",n:"Día en pijama",i:"🩳"},{id:"meditacion2",n:"Mindfulness",i:"🧘‍♀️"},{id:"autocuidado",n:"Rutina de skincare",i:"🧴"},{id:"depilacion",n:"Depilación",i:"🪒"},{id:"barberia",n:"Barbería",i:"💈"},{id:"dietista",n:"Nutricionista",i:"🥦"},{id:"oculista",n:"Oculista",i:"👁️"},{id:"ginecologo",n:"Ginecólogo",i:"🩺"},{id:"urgencias",n:"Urgencias",i:"🚑"},{id:"operacion",n:"Operación",i:"🏥"},{id:"pruebas",n:"Pruebas médicas",i:"🩻"},{id:"regla2",n:"Dolor",i:"🤕"},{id:"alergia",n:"Alergia",i:"🤧"},{id:"gripe",n:"Resfriado",i:"🤧"},{id:"vacunagripe",n:"Medicación",i:"💊"},{id:"nadar2",n:"Nadar en el mar",i:"🌊"},{id:"lluvia2",n:"Caminar bajo la lluvia",i:"🌧️"},{id:"tormenta",n:"Tormenta",i:"⛈️"},{id:"calor",n:"Mucho calor",i:"🥵"},{id:"frio",n:"Mucho frío",i:"🥶"},{id:"viento",n:"Viento",i:"🌬️"},{id:"niebla",n:"Niebla",i:"🌫️"},{id:"arcoiris",n:"Arcoíris",i:"🌈"},{id:"luna",n:"Luna llena",i:"🌕"},{id:"eclipse",n:"Eclipse",i:"🌘"},{id:"estrellasfugaces",n:"Estrellas fugaces",i:"🌠"});
const ACT_K={"deporte": "ejercicio entrenar", "naturaleza": "campo monte aire libre", "descanso": "relax tranquilo", "viaje": "viajar", "series": "tele netflix", "playa": "mar bañarse", "spa": "balneario relax", "nadar": "bañarse agua piscina", "fiesta": "salir", "cita": "amor", "laser": "lasertag laser", "excursion": "ruta", "senderismo": "ruta monte caminar", "pasear": "andar caminar paseo", "quedada": "amigos quedar", "sol": "tomar el sol broncear", "sauna": "baño de vapor", "bano": "bañera", "mapa": "aventura explorar", "pelis": "peli cine casa", "piscina": "bañarse nadar agua", "snowboard": "snow nieve", "acuario": "peces", "lego": "construir", "clasica": "orquesta concierto", "kayak": "piragua canoa", "tfm": "máster", "balneario": "termas aguas termales baño spa", "termas": "balneario termas baño", "banarse": "baño agua bañarse remojo", "poza": "bañarse río agua natural", "cascada": "agua salto", "abandonado": "urbex explorar ruinas", "ruinas": "historia yacimiento", "cueva": "espeleología gruta", "mirador": "vistas", "atardecer": "puesta de sol", "amanecer": "salida del sol", "roadtrip2": "furgoneta camper", "acampada": "vivac", "ermita": "templo", "playanudista": "playa calita", "paddle": "sup", "windsurf": "kitesurf", "parapente": "volar", "paracaidas": "salto", "tirolina": "aventura", "ciclismomtb": "mtb", "spinning": "ciclo indoor", "zumba": "baile", "trail": "correr montaña", "caminar": "andar pasos", "hiit": "entreno", "pesas": "gimnasio", "abdominales": "core", "fronton": "pelota", "patinaje": "hielo", "trineo": "nieve", "munecos": "nieve", "setas": "bosque", "frutas": "recolectar", "granja": "animales campo", "campo": "pueblo", "hipica": "caballo", "feriaabril": "fiesta", "fiestaspueblo": "verbena", "mercadillo": "rastro", "anticuario": "vintage wallapop", "ikea": "ikea", "cartas2": "postal", "mama": "madre", "papa": "padre", "hermanos": "hermana hermano", "terraceo": "terraza", "chiringuito": "playa", "pijamada": "dormir en casa de", "ensayo": "banda grupo", "coro": "cantar", "danza": "ballet salsa bachata", "serieentera": "binge", "vinilos": "discos", "caligrafia": "lettering", "scrapbook": "scrapbooking", "crochet": "crochet", "pulseras": "abalorios", "carpinteria": "madera", "electronica": "arduino", "motor": "fórmula 1 motogp", "trivial": "preguntas", "mus": "cartas", "notas": "resultados", "dar": "profesor", "guardia": "turno", "cierre": "deadline", "presentacion": "exponer", "negocio": "emprender", "paro": "paro cv", "cervezaartesana": "vino cerveza degustación", "boda2": "soltera", "carnet": "carnet conducir", "avistamiento": "ballenas delfines", "idiomaclase": "inglés", "hacienda": "impuestos renta", "recuerdos": "nostalgia", "nadar2": "bañarse"};   // palabras extra para el buscador
let SHOW_PERIOD=false;
const QUOTES = {
  genial:["Siempre parece imposible hasta que se hace.","Nelson Mandela"],
  feliz:["La felicidad no es algo hecho. Viene de tus propias acciones.","Dalái Lama"],
  orgullosa:["Siempre parece imposible hasta que se hace.","Nelson Mandela"],
  querida:["Ser profundamente amado te da fuerza; amar profundamente te da valor.","Lao Tse"],
  tranquila:["La paz viene de dentro. No la busques fuera.","Atribuida a Buda"],
  normal:["Disfruta de las pequeñas cosas, porque un día mirarás atrás y verás que eran las grandes.","Robert Brault"],
  aburrida:["Disfruta de las pequeñas cosas, porque un día mirarás atrás y verás que eran las grandes.","Robert Brault"],
  rara:["Sé tú mism{a}; los demás papeles ya están cogidos.","Atribuida a Oscar Wilde"],
  ansiosa:["Casi todo vuelve a funcionar si lo desenchufas unos minutos. Incluid{a} tú.","Anne Lamott"],
  estresada:["Casi todo vuelve a funcionar si lo desenchufas unos minutos. Incluid{a} tú.","Anne Lamott"],
  frustrada:["Aferrarse a la ira es como agarrar una brasa para lanzarla: quien se quema eres tú.","Atribuida a Buda"],
  enfadada:["Aferrarse a la ira es como agarrar una brasa para lanzarla: quien se quema eres tú.","Atribuida a Buda"],
  triste:["Las lágrimas vienen del corazón, no del cerebro.","Atribuida a Leonardo da Vinci"],
  mierda:["Si estás atravesando un infierno, sigue caminando.","Atribuida a Winston Churchill"]
};
const TAGLINE = {
  genial:"Has ido a tope. Tu año ha tenido brillo propio.",feliz:"La alegría llevó los mandos casi todo el año.",
  orgullosa:"Este año te has sentido orgullos{a} de ti. Con razón.",querida:"Te has sentido muy querid{a}. Tu gente ha estado ahí.",
  tranquila:"Has encontrado calma. No es poco.",normal:"Un año estable, sin dramas. Eso también es un lujo.",
  aburrida:"Un año tranquilo… quizá demasiado. ¿Plan para el próximo?",rara:"Un año raro, imposible de etiquetar. Muy tú.",
  ansiosa:"La ansiedad ha intentado coger los mandos. Y aun así has seguido adelante.",estresada:"Ha sido un año intenso. Te mereces un descanso de verdad.",
  frustrada:"Muchas cosas no han salido como querías. Y aun así aquí estás.",enfadada:"Ha habido mucho fuego este año. Úsalo a tu favor.",
  triste:"Ha sido un año con días grises. Sentirlos también cuenta.",mierda:"Ha sido un año duro de narices. Lo has atravesado."
};
const MESES = ["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
const DIAS = ["domingo","lunes","martes","miércoles","jueves","viernes","sábado"];
// emociones que ya no existen (p. ej. «De cumple») se muestran como su equivalente, para que nada se rompa
const EMO_ALIAS={cumple:"genial",cansada:"normal",enferma:"normal"};
const emoVal=id=>{ const e=emo(id); return e?e.pos*(e.w||1):0; };
const EMO_OTHER={id:"otra",n:"Otra",c:"#a4bd6e",f:"🙂",pos:0};
const emo = id => EMOS.find(e=>e.id===id) || (EMO_ALIAS[id] && EMOS.find(e=>e.id===EMO_ALIAS[id])) || (id?EMO_OTHER:undefined);
const iso = d => d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const parse = k => { const [y,m,d]=k.split("-").map(Number); return new Date(y,m-1,d); };
const cap = s => s[0].toUpperCase()+s.slice(1);
const norm = s => s.normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase();
const today = new Date(); today.setHours(0,0,0,0);
// Si la app se queda abierta y pasa la medianoche, «hoy» se actualiza solo (cada minuto y al volver a la app)
function checkNewDay(){ const n=new Date(); n.setHours(0,0,0,0); if(n.getTime()===today.getTime()) return;
  const wasToday=typeof editDate!=="undefined"&&editDate&&editDate.getTime()===today.getTime(), oldT=new Date(today);
  if(typeof flushSave==="function") flushSave();
  today.setTime(n.getTime());   // misma variable: todo lo que la usa ve el día nuevo
  if(wasToday) setEditDate(today);   // si estabas en «Hoy», pasas al día nuevo
  try{ if(typeof calMonth!=="undefined"&&calMonth.getMonth()===oldT.getMonth()&&calMonth.getFullYear()===oldT.getFullYear()) calMonth=new Date(today.getFullYear(),today.getMonth(),1); }catch(e){}
  try{ if(view==="hoy") renderHoy(); else if(view==="cal") renderCal(); else if(view==="social") paintSocialLive(); renderStreak(); renderRecapSlot(); paintHoyNudge(); }catch(e){} }
setInterval(checkNewDay,60000);
document.addEventListener("visibilitychange",()=>{ if(!document.hidden) checkNewDay(); });
window.addEventListener("focus",checkNewDay);
const addDays = (d,n)=>{ const x=new Date(d); x.setDate(x.getDate()+n); return x; };

// ================= ALMACENAMIENTO (local en el prototipo) =================
const SB_URL="https://semeltyrkxbhjcgivtas.supabase.co", SB_KEY="sb_publishable_sXUZhnjStuw7c3bdSgvn0w_vn7QKzUs";
const DEV_EMAIL="albertoraez1998@gmail.com";
const sb=(window.supabase&&window.supabase.createClient)?window.supabase.createClient(SB_URL,SB_KEY):null;
let db={people:[],days:{},remindAt:"22:00"};
const cacheKey=()=>"mood-cache-"+(USER?USER.id:"");
function persist(){ try{ localStorage.setItem(cacheKey(),JSON.stringify({db,PROFILE})); }catch(e){} }
function applyProfile(){ if(PROFILE){ if(PROFILE.theme) setTheme(PROFILE.theme,false); db.people=PROFILE.people||[]; db.remindAt=PROFILE.remind_at||"22:00"; GEN=PROFILE.gender||"f"; NAME=PROFILE.name||""; REMIND_ON=!!PROFILE.remind_on; LINKS=PROFILE.people_links||{}; SHOW_PERIOD=!!PROFILE.show_period; } applyGender(); }
function applyGender(){ [...EMOS,...PHYS].forEach(e=>{ if(!e.base) e.base=e.n; e.n=gx(e.base); }); }
let LAST_LOAD=0;
async function loadAll(){
  LAST_LOAD=Date.now();
  const [{data:prof,error:pe}]=await Promise.all([sb.from("profiles").select("*").eq("id",USER.id).maybeSingle(),loadRecapCfg().catch(()=>{})]); if(pe) throw pe;
  PROFILE=prof||null;
  let all=[],from=0;
  while(true){ const {data,error}=await sb.rpc("my_days").range(from,from+999); /* las notas llegan descifradas solo para ti */ if(error) throw error; all=all.concat(data); if(data.length<1000) break; from+=1000; }
  db.days={}; all.forEach(r=>db.days[r.day]={emos:r.emos||{},phys:r.phys||[],people:r.people||[],note:r.note||"",demo:r.demo,acts:r.acts||[],filled_at:r.filled_at||null});
  applyProfile(); persist();
  await flushPending(); restoreDraft(); ensurePush();
}
// Cola de días pendientes de subir: si la app se cierra o no hay conexión, se suben la próxima vez que se abra
const PEND=()=>{ try{ return JSON.parse(localStorage.getItem("mood-pending")||"{}"); }catch(e){ return {}; } };
const setPend=o=>{ try{ localStorage.setItem("mood-pending",JSON.stringify(o)); }catch(e){} };
async function saveDayRemote(k,quiet){ persist(); const r=db.days[k]; if(!sb||!USER||!r) return;
  const p=PEND(); p[k]={...r,at:Date.now()}; setPend(p);
  const {error}=await sb.from("days").upsert({user_id:USER.id,day:k,emos:r.emos,phys:r.phys,people:r.people,note:r.note,acts:r.acts||[],demo:!!r.demo,updated_at:new Date().toISOString(),...(r.filled_at?{filled_at:r.filled_at}:{})});
  if(error){ if(!quiet) toast("Sin conexión: lo guardo en cuanto vuelva","triste"); return; }
  const q=PEND(); if(q[k]&&q[k].at<=p[k].at){ delete q[k]; setPend(q); } }
async function deleteDayRemote(k){ delete db.days[k]; persist();
  const p=PEND(); p[k]={del:true,at:Date.now()}; setPend(p); if(!sb||!USER) return;
  const {error}=await sb.from("days").delete().eq("user_id",USER.id).eq("day",k);
  if(!error){ const q=PEND(); if(q[k]&&q[k].del) { delete q[k]; setPend(q); } } }
async function flushPending(){ const p=PEND(); for(const k of Object.keys(p)){ if(p[k].del){ await deleteDayRemote(k); continue; } const {at,...r}=p[k]; db.days[k]=r; await saveDayRemote(k,true); } }
// Borrador sin guardar (por si la app se cierra de golpe antes del autoguardado)
function stashDraft(k){ try{ localStorage.setItem("mood-draft",JSON.stringify({k,d:DRAFTS[k]})); }catch(e){} }
function restoreDraft(){ try{ const s=JSON.parse(localStorage.getItem("mood-draft")||"null"); localStorage.removeItem("mood-draft"); if(!s||!s.d) return;
  DRAFTS[s.k]=s.d; if(draftDirty(s.k)&&Object.keys(s.d.emos||{}).length){ db.days[s.k]=JSON.parse(JSON.stringify(s.d)); saveDayRemote(s.k,true); } else delete DRAFTS[s.k]; }catch(e){} }
function setTheme(t,save=true){ const r=document.documentElement; if(t==="auto") delete r.dataset.theme; else r.dataset.theme=t;
  try{ localStorage.setItem("mood-theme",t); }catch(e){}
  const m=document.querySelector('meta[name="theme-color"]'); if(m) m.content=getComputedStyle(r).getPropertyValue("--bg").trim()||"#f7f6f3";
  if(save&&USER){ PROFILE={...(PROFILE||{}),theme:t}; saveProfile(); } }
// Guarda solo los campos que han cambiado, para que otra copia abierta de la app (otro móvil, el PC) no pise lo nuevo con lo viejo
async function patchProfile(fields){ PROFILE={...(PROFILE||{}),...fields}; persist(); if(!sb||!USER) return;
  const {error}=await sb.from("profiles").update({...fields,updated_at:new Date().toISOString()}).eq("id",USER.id);
  if(error) toast("No se ha podido guardar tu perfil"); }
async function saveProfile(){ PROFILE={...(PROFILE||{}),id:USER.id,name:NAME,gender:GEN,people:db.people,remind_at:db.remindAt,remind_on:REMIND_ON,people_links:LINKS,show_period:SHOW_PERIOD}; persist(); if(!sb) return;
  const {error}=await sb.from("profiles").upsert({id:USER.id,name:NAME,gender:GEN,people:db.people,remind_at:db.remindAt,theme:(PROFILE&&PROFILE.theme)||localStorage.getItem("mood-theme")||"auto",remind_on:REMIND_ON,people_links:LINKS,show_period:SHOW_PERIOD,tz:Intl.DateTimeFormat().resolvedOptions().timeZone||"Europe/Madrid",updated_at:new Date().toISOString()});
  if(error) toast("No se ha podido guardar tu perfil"); }

// Los datos de Paula viven en una tabla privada de Supabase (solo el desarrollador puede usarlos)
const PAULA_PPL=["Pablo","Dina","Franki","Garbanzorras","Otros","Alberto"];

// ================= UTILIDADES VISUALES =================
// Calendario: el día es su emoción principal y las demás salen como puntitos
const emoSorted=emos=>Object.entries(emos||{}).filter(([id])=>emo(id)).sort((a,b)=>b[1]-a[1]);
const mainColor=emos=>{ const l=emoSorted(emos); return l.length?emo(l[0][0]).c:""; };
// Acuarela: cada emoción es una mancha difuminada sobre el color principal (sin líneas rectas)
const WCPOS=[[28,30],[78,72],[70,18],[22,88]];
const watercolor=emos=>{ const l=emoSorted(emos); if(!l.length) return ""; if(l.length===1) return emo(l[0][0]).c;
  const tot=l.reduce((s,[,v])=>s+v,0);
  return l.slice(0,4).map(([id,v],k)=>{ const c=emo(id).c, r=Math.round(k===0?95:45+Math.sqrt(v/tot)*55); const [x,y]=WCPOS[k];
    return `radial-gradient(circle at ${x}% ${y}%,${c} 0,${c}cc ${Math.round(r*.35)}%,${c}00 ${r}%)`; }).join(",")+`,${emo(l[0][0]).c}`; };
const extraDots=emos=>{ const l=emoSorted(emos).slice(1,4); return l.length?`<span class="edots">${l.map(([id])=>`<i style="background:${emo(id).c}"></i>`).join("")}</span>`:""; };
function gradient(emos, angle=135){
  const list = Object.entries(emos||{}).filter(([id])=>emo(id));
  if(!list.length) return "";
  if(list.length===1) return emo(list[0][0]).c;
  const total = list.reduce((s,[,v])=>s+v,0); let pos=0;
  return `linear-gradient(${angle}deg, ${list.map(([id,v])=>{ const mid=(pos+v/2)/total*100; pos+=v; return `${emo(id).c} ${Math.round(mid)}%`; }).join(",")})`;
}
function orbHTML(emos, blobSize=70){
  const list = Object.entries(emos||{}).filter(([id])=>emo(id)).sort((a,b)=>b[1]-a[1]);
  if(!list.length) return "";
  const total = list.reduce((s,[,v])=>s+v,0);
  const spots=[[20,15],[55,45],[10,55],[50,5],[30,40]];
  return `<div class="blob" style="inset:0;background:${emo(list[0][0]).c};filter:none;animation:none"></div>` +
    list.map(([id,v],i)=>{ const sz=blobSize*(.6+v/total); const [x,y]=spots[i%5];
      return `<div class="blob" style="width:${sz}%;height:${sz}%;left:${x-10}%;top:${y-10}%;background:${emo(id).c};animation-delay:-${i*1.7}s"></div>`; }).join("");
}
function mixName(emos){
  const list = Object.entries(emos||{}).sort((a,b)=>b[1]-a[1]);
  if(!list.length) return "";
  if(list.length===1) return emo(list[0][0]).n;
  return list.slice(0,3).map(([id])=>emo(id).n).join(" + ");
}
let tt; function toast(m,pose){ const t=document.getElementById("toast"); t.classList.toggle("withm",!!pose);
  if(pose){ t.innerHTML=`<img src="mascot/${pose}.webp" alt=""><span></span>`; t.querySelector("span").textContent=m; } else t.textContent=m;
  t.hidden=false; clearTimeout(tt); tt=setTimeout(()=>t.hidden=true,pose?3200:1900); }

// ================= NAVEGACIÓN =================
let view="cal";
function show(v){
  view=v;
  ["cal","hoy","social","ajustes"].forEach(x=>document.getElementById("v-"+x).hidden = x!==v);
  document.querySelectorAll("nav button").forEach(b=>b.setAttribute("aria-current", b.dataset.v===v));
  if(v==="cal") renderCal(); if(v==="hoy") renderHoy(); if(v==="ajustes") renderAjustes(); if(v==="social") renderSocial();
  const ap=document.getElementById("app"); if(ap) ap.scrollTop=0; scrollTo(0,0);
}
document.querySelectorAll("nav button").forEach(b=>b.onclick=()=>{ if(view==="hoy"&&typeof flushSave==="function") flushSave(); if(b.dataset.v==="hoy" && view!=="hoy"){ const k=editDate&&iso(editDate); setEditDate(k&&draftDirty(k)?editDate:defaultDate()); } if(b.dataset.v==="ajustes"&&typeof closeSub==="function") closeSub(); show(b.dataset.v); });


// ================= DESLIZAR CON EL DEDO (calendario y recap) =================
// El contenido sigue al dedo y asoma el siguiente. Se ignoran los toques a menos de 24 px del borde
// para no chocar con el gesto «atrás» del móvil. Si el gesto es más vertical que horizontal, se deja hacer scroll.
function attachSwipe(el,o){
  let d=null, peek=null, busy=false;
  const reset=(st)=>{ st.style.transition="none"; st.style.transform=""; st.style.opacity=""; };
  const clearPeek=()=>{ if(peek){ peek.remove(); peek=null; } };
  el.addEventListener("pointerdown",e=>{
    if(busy||(e.pointerType==="mouse"&&e.button!==0)) return;
    const edge=24; if(e.clientX<edge||e.clientX>innerWidth-edge) return;
    d={x:e.clientX,y:e.clientY,t:performance.now(),dx:0,on:false,dir:0,ok:false,id:e.pointerId};
    o.down&&o.down(d);
  });
  el.addEventListener("pointermove",e=>{
    if(!d||e.pointerId!==d.id) return;
    const dx=e.clientX-d.x, dy=e.clientY-d.y;
    if(!d.on){
      if(Math.abs(dx)<8&&Math.abs(dy)<8) return;
      if(Math.abs(dy)>Math.abs(dx)){ const dd=d; d=null; o.up&&o.up(dd); return; }
      d.on=true; try{ el.setPointerCapture(e.pointerId); }catch(_){}
      o.start&&o.start(d);
    }
    const dir=dx<0?1:-1, w=o.width(), st=o.stage();
    if(dir!==d.dir){ d.dir=dir; clearPeek(); d.ok=o.canGo(dir); if(d.ok){ peek=o.peek(dir); } }
    d.dx=dx; const eff=d.ok?dx:dx*.2;
    st.style.transition="none"; st.style.transform=`translateX(${eff}px)`;
    if(o.fade) st.style.opacity=d.ok?1-Math.min(.5,Math.abs(dx)/w):1;
    if(peek){ peek.style.transition="none"; peek.style.transform=`translateX(${(dir>0?w:-w)+eff}px)`; }
  });
  const end=e=>{
    if(!d||(e&&e.pointerId!==d.id)) return;
    const dd=d; d=null; o.up&&o.up(dd); if(!dd.on) return;
    const st=o.stage(), w=o.width(), v=Math.abs(dd.dx)/Math.max(1,performance.now()-dd.t);
    const commit=dd.ok && (Math.abs(dd.dx)>w*.28 || (Math.abs(dd.dx)>w*.1 && v>.45));
    const tr="transform .3s cubic-bezier(.2,.8,.2,1), opacity .3s";
    st.style.transition=tr; if(peek) peek.style.transition=tr;
    if(commit){
      busy=true; st.style.transform=`translateX(${dd.dir>0?-w:w}px)`; if(o.fade) st.style.opacity=0; if(peek) peek.style.transform="translateX(0)";
      setTimeout(()=>{ reset(st); clearPeek(); busy=false; o.commit(dd.dir); },300);
    } else {
      st.style.transform=""; st.style.opacity="";
      if(peek){ const pe=peek; peek=null; pe.style.transform=`translateX(${dd.dir>0?w:-w}px)`; setTimeout(()=>pe.remove(),320); }
    }
  };
  el.addEventListener("pointerup",end); el.addEventListener("pointercancel",end);
}


// ===== Novedades en prueba =====
// Lo nuevo sale primero solo para la cuenta de desarrollador; desde Ajustes → Modo desarrollador se publica para todos.
const FEATURES=[{id:"quesito",n:"Quesito del año",d:"Gráfica de tus emociones del año en Calendario → Año"},{id:"estadisticas",n:"Estadísticas",d:"Apartado nuevo en Ajustes con tus números de cada año"},{id:"flechasdia",n:"Pasar de día",d:"Deslizar o usar las flechas en el resumen de un día del calendario para ir al anterior o al siguiente"},{id:"compartir",n:"Actividades y cuerpo",d:"Ver tus actividades al pulsar un día, compartirlas con tus amigos y sin el aviso de volver a ver el MoodRecap en Calendario"}];
let FEAT={}; try{ FEAT=JSON.parse(localStorage.getItem("mood-feat")||"{}"); }catch(e){}
const feat=id=>!!(FEAT[id]||(typeof IS_DEV!=="undefined"&&IS_DEV));
async function loadFeatures(){ if(!sb) return; try{ const {data}=await sb.from("app_config").select("value").eq("key","features").maybeSingle();
  if(data&&data.value){ FEAT=data.value; try{ localStorage.setItem("mood-feat",JSON.stringify(FEAT)); }catch(e){} } }catch(e){} }
