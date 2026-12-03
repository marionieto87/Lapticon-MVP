# Lapticon

Encargos entre viajeros, ruta piloto Bogotá → Montreal. MVP en Next.js + Supabase, en español e inglés.

## Puesta en marcha

1. **Supabase**: crea un proyecto, abre *SQL Editor*, pega `supabase/schema.sql` y ejecútalo.
2. En *Authentication > URL Configuration*, pon la URL del sitio (por ejemplo `https://lapticon.vercel.app`) y agrega `https://lapticon.vercel.app/auth/callback` a las URLs de redirección.
3. Copia `.env.example` a `.env.local` y llena los valores de *Project Settings > API*.
4. `npm install` y `npm run dev`.

## Vercel

Importa el repositorio en Vercel y agrega las mismas tres variables de `.env.example`.

## Qué incluye

- Página pública bilingüe (`/`), registro (`/registro`) e inicio de sesión (`/login`).
- `/app`: explorar encargos abiertos con filtros por peso, categoría, fecha y nivel de quien encarga.
- Publicar encargos con foto, medidas, peso, términos obligatorios y reglas para medicinas.
- Publicar viajes, aceptar encargos, seguimiento del estado y calificación de ambos lados.
- El WhatsApp de cada persona solo se comparte cuando un encargo es aceptado.

El nivel de quien encarga depende de cuántos encargos ha completado: Nuevo (0), Bronce (1+), Plata (3+), Oro (10+).

## App en el celular (PWA)

Lapticon se puede instalar como app desde el navegador, sin tiendas:

- `src/app/manifest.ts` genera `/manifest.webmanifest` (nombre, íconos, modo `standalone`, color `#053D57`). Abre en `/app`.
- `public/icons/` tiene los íconos de la L oficial (normales y *maskable* para Android).
- `public/sw.js` es el service worker: guarda en caché solo archivos de la build e íconos, y muestra `public/offline.html` sin conexión. Las páginas siempre vienen de la red porque dependen de la sesión. Si cambias su lógica, sube `VERSION`.
- `src/components/RegisterServiceWorker.tsx` lo registra solo en producción.

Para instalarla: en **Android (Chrome)** abre el sitio y toca *Instalar app* (o menú ⋮ > *Agregar a pantalla principal*). En **iPhone (Safari)** toca Compartir > *Agregar a inicio*.

### Más adelante: App Store y Google Play

La idea es empaquetar esta misma web con [Capacitor](https://capacitorjs.com) apuntando al dominio en producción (`server.url: "https://lapticon.com"`), así el diseño y el código siguen siendo uno solo. El service worker no se registra dentro de Capacitor (detecta `window.Capacitor`). Las tiendas, sobre todo Apple, piden algo de valor nativo además de la web (por ejemplo notificaciones push o cámara), así que conviene sumarlo al empaquetar.
