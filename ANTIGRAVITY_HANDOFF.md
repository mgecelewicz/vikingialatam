# Pedido para Antigravity - VikingIA Latam

Necesito que continues este proyecto y lo lleves a una primera version publicable, sin rehacer el hero ni tocar la logica pesada de videos/animaciones salvo que sea imprescindible para arreglar navegacion.

## Contexto

- Sitio que estoy viendo: http://localhost:8000/index.html
- Carpeta real servida por el server local:
  `C:\Users\mgece\Documents\VikingIALatam-Gemini-Site`
- Importante: hay otro repo React/Vite en:
  `C:\Users\mgece\.gemini\antigravity\scratch\vikinglatam-hero\portfolio-vikinglatam-ia`
  Pero la web actual de `localhost:8000` sale de `VikingIALatam-Gemini-Site`. Trabaja sobre esa carpeta salvo que te pida migracion.

## Objetivo

Terminar lo que NO depende de nuevas animaciones ni nuevos videos:

1. Portfolio usable y real.
2. Secciones estaticas: Servicios, Sobre mi, Contacto.
3. Navegacion funcional.
4. Modal de portfolio sin placeholders.
5. Responsive mobile basico.
6. Limpieza de errores obvios, imagenes rotas y textos corruptos.

## No tocar por ahora

- No redisenar desde cero el hero.
- No cambiar los videos `FINAL_scrub.mp4` ni `TRANS_scrub.mp4`.
- No rehacer el motor de scroll/video salvo para que los anchors funcionen.
- No migrar a React/Vite todavia.
- No borrar assets grandes ni backups sin confirmar.

## Estado actual

Archivos principales:

- `index.html`
- `portfolio-section.css`
- `portfolio-section.js`

Hay cambios recientes hechos por Codex que agregan una primera version de:

- anchors reales en la nav
- secciones `#servicios`, `#sobre-mi`, `#contacto`
- reemplazo de dos imagenes rotas en cards
- datos de modal por cada card
- ajustes mobile basicos para el portfolio

Revisalos, corregilos si hace falta, y dejalos bien integrados.

## Problemas detectados

- Algunas cards usaban imagenes inexistentes:
  - `assets/viking_ship_sea_1781971283131.png`
  - `assets/viking_warrior_shield_1781971346707.png`
- El modal tenia texto placeholder:
  - "Titulo del Proyecto"
  - "Descripcion detallada..."
- El JS del modal buscaba `.card-hologram`, pero las cards no tienen ese elemento.
- La nav tenia links a `#` para Servicios/Sobre mi/Contacto.
- En mobile, el portfolio queda demasiado inclinado y ancho.
- Tailwind entra por CDN. Para esta etapa puede quedar, pero dejarlo marcado como deuda para produccion.
- Hay textos que pueden aparecer corruptos si se abre el archivo con encoding incorrecto. Mantener UTF-8.

## Tareas concretas

### 1. Navegacion

- `Inicio` debe ir a `#inicio`.
- `Portfolio` debe llevar al tramo donde aparecen las cards, no a un punto invisible.
- `Servicios`, `Sobre mi`, `Contacto` deben ir a secciones reales debajo del hero.
- La nav debe estar visible y clickeable cuando el usuario llega al contenido estatico.

### 2. Portfolio

Mantener las 6 categorias actuales, pero hacerlas presentables:

- Marca & Estrategia
- Desarrollo Web
- Experiencias Interactivas
- Motion & Animacion
- Tecnologia & Innovacion
- Content & Campaigns

Para cada card:

- imagen existente
- titulo claro
- subtitulo corto
- modal con:
  - categoria
  - descripcion real
  - 3 bullets de entregables/resultados
  - CTA hacia `#contacto`

No inventar casos con nombres de clientes si no hay datos. Presentarlo como servicios/casos tipo.

### 3. Servicios

Crear/ajustar una seccion clara con 4 servicios:

- Direccion creativa con IA
- Motion & contenido
- Sitios y experiencias web
- Automatizacion liviana

Debe sentirse premium, oscuro, coherente con VikingIA, pero legible.

### 4. Sobre mi

Seccion breve para Mariano Gecelewicz:

- Que es VikingIA Latam.
- Que combina criterio creativo, IA, contenido visual y web.
- Que tipo de proyectos busca resolver.

No hacerlo demasiado largo.

### 5. Contacto

CTA final claro:

- Email
- WhatsApp
- LinkedIn

Si no hay URLs reales, usar placeholders limpios y faciles de reemplazar. No dejar botones muertos.

### 6. Mobile

En mobile:

- Cards legibles.
- No overflow horizontal.
- No texto cortado.
- Menos inclinacion 3D en portfolio.
- Secciones estaticas en una columna.

### 7. Verificacion

Antes de terminar:

- Abrir http://localhost:8000/index.html
- Probar anchors de nav.
- Hacer scroll hasta Portfolio, Servicios, Sobre mi y Contacto.
- Abrir al menos un modal de portfolio.
- Revisar consola.
- Confirmar que no hay imagenes 404.
- Probar un viewport mobile aproximado 390x844.

## Criterios de terminado

La web no necesita estar perfecta, pero debe quedar asi:

- Se entiende que es un portfolio/estudio VikingIA Latam.
- Hay contenido real despues del hero.
- El portfolio ya no parece placeholder.
- El usuario puede contactar.
- Mobile no se rompe.
- No se tocan las animaciones/video salvo ajustes minimos de navegacion.

