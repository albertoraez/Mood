# Mood

Diario emocional: cada día eliges cómo te has sentido, con quién has estado y cómo iba tu cuerpo. El calendario se pinta con el color de cada emoción y, del 7 al 21 de diciembre, se abre tu **MoodRecap** anual, al estilo Wrapped.

- Inicio de sesión con Google y datos en Supabase, para usar la app desde cualquier dispositivo.
- Se puede instalar como app (PWA) desde Chrome y Safari.
- Recordatorio diario por notificación push, con frases que cambian cada día.
- 7 temas de color (Automático, Claro, Oscuro, Melocotón, Menta, Lavanda y Noche).
- La música del recap se sintetiza en directo con Web Audio, sin archivos de audio.

## Archivos
| Archivo | Qué es |
|---|---|
| `index.html` | La app completa |
| `manifest.webmanifest`, `sw.js` | Lo necesario para poder instalarla |
| `icon-*.png`, `apple-touch-icon.png` | Iconos |
| `supabase/functions/send-reminders` | Función que envía los recordatorios (se ejecuta cada 5 minutos con pg_cron) |

## Configuración
- Proyecto de Supabase: `semeltyrkxbhjcgivtas`. Tablas `profiles` y `days`, con RLS: cada usuario solo ve sus datos.
- En Supabase → Authentication → Providers hay que activar **Google**.
- En Supabase → Authentication → URL Configuration hay que añadir la URL de GitHub Pages.
