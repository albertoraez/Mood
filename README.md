# Mood

Diario emocional: cada día eliges cómo te has sentido, con quién has estado y cómo iba tu cuerpo. El calendario se pinta con el color de cada emoción y en diciembre se abre tu **MoodRecap** anual, al estilo Wrapped.

- Inicio de sesión con Google y datos en Supabase, para usar la app desde cualquier dispositivo.
- Se puede instalar como app (PWA) desde Chrome y Safari.
- Recordatorio diario por notificación push, con frases que cambian cada día.
- 7 temas de color (Automático, Claro, Oscuro, Melocotón, Menta, Lavanda y Noche).
- La música del recap se sintetiza en directo con Web Audio, sin archivos de audio.

## Archivos
| Archivo | Qué es |
|---|---|
| `index.html` | La estructura de la app (pantallas) |
| `css/app.css` | Los estilos |
| `js/core.js` | Base: datos, almacenamiento, utilidades, navegación y gestos |
| `js/calendario.js` | Calendario (mes y año) y racha |
| `js/hoy.js` | Rellenar el día y autoguardado |
| `js/ajustes.js` | Ajustes |
| `js/dev.js` | Herramientas de desarrollador (el servidor solo las deja usar a la cuenta de desarrollador) |
| `js/avisos.js` | Recordatorio por notificación y carga del MoodRecap |
| `js/social.js` | Social, Tu gente y la campana de actividad |
| `js/arranque.js` | Instalar, tutorial, tus datos y arranque |
| `recap.js` | El MoodRecap (se carga solo cuando hace falta) |
| `manifest.webmanifest`, `sw.js` | Lo necesario para poder instalarla |
| `mascot/` | Las poses de Moody |
| `icon-*.png`, `apple-touch-icon.png` | Iconos |
| `supabase/functions/send-reminders` | Función que envía los recordatorios (se ejecuta cada 5 minutos con pg_cron) |
| `tools/bump.sh` | Sube la versión antes de cada publicación |
| `tests/` | Prueba automática que se ejecuta en GitHub en cada cambio |

Los archivos de `js/` son scripts normales que se cargan en orden y comparten variables: si una línea suelta (fuera de una función) usa algo de un archivo posterior, falla al arrancar. La prueba automática lo detecta.

## Configuración
- Proyecto de Supabase: `semeltyrkxbhjcgivtas`. Tablas `profiles` y `days`, con RLS: cada usuario solo ve sus datos.
- En Supabase → Authentication → Providers hay que activar **Google**.
- En Supabase → Authentication → URL Configuration hay que añadir la URL de GitHub Pages.
