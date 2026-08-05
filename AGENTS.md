# Instrucciones operativas de VikingIALatam

## Alcance y fuente de verdad

Este archivo contiene las reglas operativas esenciales del proyecto. El mapa completo de la documentación está en [`docs/PROJECT_INDEX.md`](docs/PROJECT_INDEX.md).

Antes de trabajar, leé en este orden:

1. [`docs/00_MANIFIESTO.md`](docs/00_MANIFIESTO.md)
2. [`docs/02_ESTADO_ACTUAL.md`](docs/02_ESTADO_ACTUAL.md)
3. [`docs/05_CONTINUIDAD_CARDS_PORTFOLIO.md`](docs/05_CONTINUIDAD_CARDS_PORTFOLIO.md)
4. [`docs/06_REGLAS_Y_RESTRICCIONES.md`](docs/06_REGLAS_Y_RESTRICCIONES.md)
5. [`docs/07_METODO_DE_TRABAJO.md`](docs/07_METODO_DE_TRABAJO.md)

El repositorio real y la experiencia ejecutada mandan sobre cualquier descripción histórica. Informá toda diferencia antes de proponer o ejecutar cambios.

## Repositorio y arquitectura vigentes

- Repositorio activo: la raíz del clon actual (`<PROJECT_ROOT>`).
- No usar prototipos externos ni copias de trabajo como fuente de verdad.
- Sitio público: HTML, CSS y JavaScript vanilla. Entrada principal: `index.html`.
- Escena y animaciones principales: `portfolio-section.js` y `portfolio-section.css`.
- Fondo vivo WebGL y audio: `js/quantum-field.js`.
- Continuidad editorial: `js/portfolio-continuity.js` y `css/portfolio-continuity.css`.
- Contenido administrable: `assets/data/site-content.json`.
- Videos publicados: `assets/data/portfolio-videos.json`.
- CMS local: `curation_server.py`, `site-cms.html` y `ugc-curator.html`.
- El sitio público suele ejecutarse en el puerto `8000` y el CMS en `8001`.
- No migrar a React/Vite ni reemplazar la arquitectura sin una decisión explícita registrada.

## División de roles

- Codex acompaña como estratega, auditor, revisor de diseño/producto y redactor de briefs.
- Codex no modifica componentes, animaciones, estilos, assets ni código funcional de producción.
- Antigravity realiza la implementación de producción a partir de un brief aprobado.
- Codex puede mantener esta documentación cuando el usuario lo solicita expresamente.
- Ninguna herramienta debe interpretar una exploración o una opinión como autorización para implementar.

## Conducta obligatoria

1. Inspeccioná código, recursos, datos y comportamiento real antes de proponer cambios.
2. Separá auditoría, exploración, selección, storyboard, prototipo e implementación.
3. Durante exploración no programes: presentá secuencias, cuadros o prototipos visuales.
4. Conservá la secuencia existente hasta las seis cards salvo autorización explícita.
5. No resuelvas el portfolio con páginas separadas, modales, tabs, sliders o carruseles clásicos.
6. Mantené claros los seis servicios y su relación con los trabajos mostrados.
7. Diseñá estados continuos del mismo organismo visual; cada transformación debe nacer de algo que ya estaba en pantalla.
8. Hacé propuestas pequeñas, reversibles y verificables. No reemplaces una secuencia completa para probar un gesto.
9. Indicá hechos, inferencias, supuestos y decisiones pendientes por separado.
10. Informá antes de implementar los archivos y escenas que se verían afectados.
11. Registrá decisiones y experimentos aceptados o descartados en [`docs/15_BITACORA_DECISIONES.md`](docs/15_BITACORA_DECISIONES.md).

## Control de calidad visual

- No asumas que una fórmula, un `z-index` o una interpolación se verá bien por estar lógicamente correcta.
- Toda modificación visual debe verificarse en la experiencia ejecutada y en el estado anterior y posterior de la animación.
- Revisá composición, simetría, capas, legibilidad, continuidad, interacción y efectos colaterales.
- Verificá escritorio y mobile; cuando corresponda, también teclado, toque y `prefers-reduced-motion`.
- No declares terminado un cambio sin comprobar que la ruta de entrada, avance y regreso funciona.

## Rendimiento y accesibilidad

- Evitá duplicar videos, canvases, escenas, listeners o render loops.
- Pausá trabajo visual fuera de pantalla o con la pestaña oculta cuando sea viable.
- Medí antes y después de cambios con impacto en scroll, video, WebGL o audio.
- Toda acción debe tener alternativa de teclado y toque.
- El foco debe conservar el contexto del elemento transformado.
- Mantené una estructura legible si JavaScript falla.
- Sin audio y con movimiento reducido, la experiencia debe conservar sentido.

## Sistema visual vivo y lenguaje público

- El fondo vivo debe permanecer detrás del contenido legible y bajar intensidad durante lectura extensa.
- Música, líneas, nodos, numerología y frecuencias son lenguaje artístico, simbólico y sensorial.
- No atribuyas efectos médicos, psicológicos, físicos, terapéuticos o subconscientes comprobados.
- La estética energética nunca debe ocultar qué ofrece VikingIALatam.

## Formato de propuestas

Cada concepto debe incluir intención, secuencia temporal, interacción, claridad del servicio, riesgos técnicos, alternativa mobile y comportamiento con movimiento reducido.

## Origen de estas reglas

Este archivo fusiona el paquete documental completo con las reglas específicas que estaban en `.agents/AGENTS.md`. Se incorporaron de ese archivo local:

- la obligación de realizar control de calidad visual y no confiar solo en la lógica del código;
- la división de roles entre Codex y Antigravity.

`.agents/AGENTS.md` se conserva sin reemplazar como antecedente local. Este `AGENTS.md` raíz es la referencia operativa consolidada.
