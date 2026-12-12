# angelafarfane.com · v2

Sitio estático (HTML, CSS y JavaScript sin dependencias) para GitHub + Vercel.
Informe completo: `docs/INFORME-REESTRUCTURACION.md`.

## Publicar

1. En tu repositorio, crea una rama: `git checkout -b rediseno-2026`
2. Copia el contenido de esta carpeta en la raíz del repositorio.
3. Elimina los archivos retirados (ya respaldados en `_archivo/`):
   `git rm mas-alla-del-aula.html index.html.zip README-reservas.md _config.js _google.js _slots.js availability.js book.js`
4. `git add -A && git commit -m "Rediseño v2" && git push -u origin rediseno-2026`
5. Revisa la vista previa que crea Vercel. Si está bien, une la rama con `main`.
6. En Google Search Console, vuelve a enviar `sitemap.xml`.

`.vercelignore` evita publicar `_src/`, `_archivo/` y `docs/`.
`vercel.json` incluye redirecciones (`mas-alla-del-aula.html` → `sobre-mi.html#multidisciplinario`, `/desencanto/` → `desencanto.html`, landing del taller → Academia) y cabeceras de seguridad y caché.

## Editar

- **Textos:** cada texto en español tiene su versión en inglés en `data-en="…"` del mismo elemento. Cambia ambos.
- **Con el generador (recomendado):** edita `_src/pages/<página>.html` y ejecuta `python3 _src/build.py` desde la raíz. El menú, el pie, el asistente y la analítica viven en `_src/build.py`.
- **Sin el generador:** puedes editar los `.html` de la raíz directamente, pero el próximo `build.py` los sobrescribe.
- **Estilos:** `assets/css/site.css`. **Comportamiento:** `assets/js/site.js`. Tras cambiar CSS o JS, sube `VERSION` en `_src/build.py` para renovar la caché.

## Agregar contenido

| Qué | Dónde |
|---|---|
| Trabajo de portafolio | `_src/pages/portafolio.html`: copia un `<article class="pf">` y su `<template id="ficha-…">`. Categorías en `data-cats` |
| Proyecto o caso de estudio | `_src/pages/proyectos.html`: copia una sección como `#sienna`; agrégalo al slider del inicio |
| Taller o curso | `_src/pages/academia.html`: copia un `<article class="card" data-cats="…">` |
| Recurso o artículo | `_src/pages/blog.html` (instrucciones en el comentario de la sección) |
| Publicación literaria | `_src/pages/escritura.html` → `#lista-reflexiones` |
| Pregunta al asistente | `assets/js/site.js` → objeto `BOT` (es y en) |
| Nueva página | Crea `_src/pages/nueva.html` con el bloque `<!--meta … -->`, agrégala a `NAV` en `build.py` y a `sitemap.xml` |

## Integraciones

- **Google Analytics 4** `G-8DDNW112SW`: se carga solo en angelafarfane.com, con Consent Mode; respeta Global Privacy Control y el botón «Desactivar analítica» del pie.
- **Reunión gratuita:** calendario de citas de Google. Si cambias la cita, actualiza `GCAL_URL` en `assets/js/reservas.js` y el `data-src` del iframe en `_src/pages/contacto.html`.
- **WhatsApp:** +51 953 867 652 (constante `WA` en `site.js` y `build.py`).
- **Search Console:** `googlee79b7174b6d47e29.html` (no borrar).
