# Rumi — contexto para Claude Code

Marketplace de **habitaciones, anexos y estudios** para vivir a mediano y largo plazo en Venezuela.
Más adelante: apartamentos y casas en alquiler en la misma web (no otra marca). Ventas, si llega, se decide aparte.

En vivo: https://www.rumivenezuela.com · Repo: jmuchaty-propia/rumi · Deploy automático en Vercel al hacer push a `main`.

## Reglas de producto
- Todo en **español** (UI, textos, mensajes de error). Tono cercano, claro, venezolano neutro.
- **Mobile-first**. Simplicidad antes que funcionalidades: nada de sobreingeniería.
- Propuesta de valor: **saber con quién vas a vivir**. Perfiles completos de los dos lados (quien alquila y quien busca) para que encajen las condiciones del inmueble y la convivencia.
- Nunca decir "el dueño" en textos de cara al usuario: es **"quien publica"** (puede ser particular, inmobiliaria, residencia o coliving). No prometer "sin intermediarios" ni "sin comisiones" (Rumi cobrará en algún momento).
- Si un anuncio no pide depósito ni adelanto, se muestra "Sin depósito ni adelanto", nunca "Para mudarte: $0".
- Ubicación = estado (los 23, Distrito Capital y Dependencias Federales: `STATES` en types.ts) + ciudad + zona.
- No hay habitaciones compartidas (descartado). Tipos: `privada` (Habitación), `anexo`, `estudio`.
- Estancia mínima: 3, 6 o 12 meses (no existe 1 mes).
- Contacto privado: los teléfonos nunca son públicos. Quien busca se **postula** con su perfil; quien publica ve el perfil y escribe por WhatsApp.
- Anuncios nuevos entran **en revisión** (`approved = false`) y se aprueban en el panel `/admin`.
- 5 anuncios gratis por cuenta (trigger `private.enforce_free_listings`); más → plan profesional (`private.listing_plans`, alta manual).
- Monetización prevista (manual por ahora): plan profesional y promoción en Instagram vía formulario de contacto.

## Stack
- Next.js 14 (App Router, páginas cliente), TypeScript estricto, Tailwind (sin librerías de componentes), lucide-react, Leaflet con teselas de OpenStreetMap (búsqueda/publicar) y Google Maps incrustado sin clave en la ficha, @vercel/analytics.
- Supabase (proyecto `tukspnosednulwcbqcph`, solo Rumi; lo de Propia está archivado en el esquema `propia_archive`).
  - Auth: correo + contraseña (con confirmación por correo) y Google. Site URL = la web de Rumi.
  - Env en Vercel: `NEXT_SUPABASE_URL`, `NEXT_SUPABASE_ANON_KEY` (next.config.mjs las mapea a `NEXT_PUBLIC_*`).
- IA: botón "Escribir con IA" en `/publicar` → `src/app/api/redactar/route.ts` (Claude Haiku 5.5, solo con sesión iniciada). Necesita `ANTHROPIC_API_KEY` en Vercel (y en `.env.local` para probar en local); sin ella el botón muestra "no está activada".
- Seguridad: RLS + permisos por columna. `rooms.phone`/`owner_token` no se exponen; perfiles solo los ve su dueño y quien recibe su postulación (funciones en el esquema `private`).

## Estructura
- `src/lib/types.ts` — tipos, etiquetas (ROOM_TYPE_LABELS, FEATURES, BUILDING_AMENITIES…) y reglas (`conditionMismatches`, `missingProfileFields`).
- `src/lib/queries.ts` — todas las llamadas a Supabase. Si añades columnas a `rooms`, súmalas a `ROOM_COLS` y concede `GRANT SELECT (col)` a anon/authenticated.
- `src/lib/auth.tsx` — sesión y perfil (`useAuth`). `RequireAuth` protege páginas.
- Páginas: `/` portada, `/habitaciones` búsqueda con filtros, `/habitacion/[id]` ficha (estilo Idealista), `/habitacion/[id]/postular`, `/publicar`, `/cuenta` (perfil, postulaciones, anuncios), `/cuenta/anuncio/[id]` (postulaciones recibidas), `/admin` (panel privado), `/entrar`, legales y `/contacto`.
- `supabase/migrations/` — numeradas; cada cambio de esquema = un archivo nuevo. `supabase/demo_v2.sql` — anuncios de ejemplo (`is_demo = true`).

## Revisión (panel /admin)
- `/admin` (solo cuentas en `private.admins`; alta a mano con `INSERT INTO private.admins (user_id, note) …`): aprobar o rechazar anuncios (el motivo va a `rooms.rejected_reason` y lo ve quien publica en `/cuenta`), denuncias (`room_reports`, "Retirar anuncio") y mensajes de `contact_messages`.
- Las acciones pasan por funciones `public.admin_review_room` / `public.admin_mark_done`, que comprueban `private.is_admin()` (migración 0010).

## Pendiente
- Dominio rumivenezuela.com comprado en Vercel (dic 2026; la dirección .vercel.app redirige). Correo en Zoho Mail Lite (servidores EU): buzón josephmuchaty@rumivenezuela.com con alias hola@; MX, SPF, DKIM (selector zmail) y DMARC en los DNS de Vercel. Correos de Auth salen por Resend (dominio verificado, región eu-west-1) como SMTP de Supabase: remitente no-reply@rumivenezuela.com, límite 100/h; plantillas de confirmar registro y recuperar contraseña en español. Instagram: @rumi.venezuela.
- Verificación de la app en Google (para que no muestre el dominio de Supabase).
- Aviso al anunciante cuando recibe una postulación: en la web ya sale un contador rojo en la barra. El correo (migración 0009 + Edge Function `supabase/functions/notify-application`) está escrito pero apagado: falta desplegar la función, poner `NOTIFY_SECRET`/`RESEND_API_KEY`/`MAIL_FROM` y los dos secretos en Vault (ver comentarios de ambos archivos). Depende del dominio.
- Fotos reales en los anuncios de ejemplo.
- Inventario real: 25+ habitaciones en Caracas antes del lanzamiento público.

## Comprobar antes de subir
`npx next build` debe compilar sin errores de tipos.
