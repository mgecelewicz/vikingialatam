# Índice documental de VikingIALatam

Este índice es el mapa operativo de la documentación. La fuente técnica definitiva continúa siendo el repositorio ejecutado.

## Inicio rápido

- Reglas operativas: [`../AGENTS.md`](../AGENTS.md)
- Inicio de una sesión: [`../START_HERE.md`](../START_HERE.md)
- Síntesis histórica consolidada: [`MANUAL_COMPLETO.md`](MANUAL_COMPLETO.md)

## Documentos de fundamento

| Documento | Función | Cuándo leerlo |
|---|---|---|
| [`00_MANIFIESTO.md`](00_MANIFIESTO.md) | Principios creativos y pregunta de control. | Siempre. |
| [`01_VISION_Y_OBJETIVOS.md`](01_VISION_Y_OBJETIVOS.md) | Visión, objetivos y señales de fracaso. | Estrategia y evaluación. |
| [`02_ESTADO_ACTUAL.md`](02_ESTADO_ACTUAL.md) | Baseline narrativo documentado que debe contrastarse con el sitio. | Auditoría. Puede quedar desactualizado frente al código. |
| [`03_NARRATIVA_Y_RECORRIDO.md`](03_NARRATIVA_Y_RECORRIDO.md) | Actos narrativos y reglas de continuidad. | Dirección creativa y storyboard. |
| [`04_SISTEMA_VISUAL_VIVO.md`](04_SISTEMA_VISUAL_VIVO.md) | Función, límites y uso responsable del fondo vivo. | Cambios de WebGL, audio o capas. |
| [`05_CONTINUIDAD_CARDS_PORTFOLIO.md`](05_CONTINUIDAD_CARDS_PORTFOLIO.md) | Problema, condiciones e hipótesis para la continuidad. | Portfolio y navegación narrativa. |
| [`06_REGLAS_Y_RESTRICCIONES.md`](06_REGLAS_Y_RESTRICCIONES.md) | Protección de lo existente, claridad, accesibilidad y rendimiento. | Antes de proponer o implementar. |
| [`07_METODO_DE_TRABAJO.md`](07_METODO_DE_TRABAJO.md) | Fases, entregables y regla de avance. | Para organizar cualquier intervención. |

## Prompts operativos por fase

| Documento | Fase |
|---|---|
| [`08_PROMPT_AUDITORIA.md`](08_PROMPT_AUDITORIA.md) | Inspección del repositorio y contraste documental. |
| [`09_PROMPT_DIRECCION_CREATIVA.md`](09_PROMPT_DIRECCION_CREATIVA.md) | Exploración conceptual sin código. |
| [`10_PROMPT_STORYBOARD.md`](10_PROMPT_STORYBOARD.md) | Secuencias temporales y fotogramas clave. |
| [`11_PROMPT_CRITICA_Y_SELECCION.md`](11_PROMPT_CRITICA_Y_SELECCION.md) | Evaluación comparativa y selección. |
| [`12_PROMPT_PROTOTIPO.md`](12_PROMPT_PROTOTIPO.md) | Prototipo aislado, reversible y medible. |
| [`13_PROMPT_IMPLEMENTACION.md`](13_PROMPT_IMPLEMENTACION.md) | Integración de un prototipo previamente aprobado. |

## Evaluación y memoria

| Documento | Función |
|---|---|
| [`14_RUBRICA_100_PUNTOS.md`](14_RUBRICA_100_PUNTOS.md) | Criterios y umbrales para comparar alternativas. |
| [`15_BITACORA_DECISIONES.md`](15_BITACORA_DECISIONES.md) | Registro de decisiones, descartes y experimentos. Incluye las plantillas oficiales. |

## Jerarquía documental

1. El repositorio real y la experiencia ejecutada determinan el estado técnico.
2. [`../AGENTS.md`](../AGENTS.md) determina la conducta operativa.
3. Este índice determina dónde buscar cada tema.
4. Los documentos `00` a `15` contienen el detalle conceptual y metodológico.
5. [`MANUAL_COMPLETO.md`](MANUAL_COMPLETO.md) es una síntesis histórica de respaldo, no la fuente operativa principal.

## Estado de la migración

- Los documentos `00` a `15` fueron incorporados desde el paquete documental externo sin eliminar el origen.
- `MANUAL_COMPLETO.md` se conserva una sola vez dentro de `docs/`.
- El README instalador del paquete externo no se copió porque solo contenía instrucciones para instalar este mismo paquete.
- No existían plantillas independientes: las plantillas de decisión y experimento están dentro de [`15_BITACORA_DECISIONES.md`](15_BITACORA_DECISIONES.md).
- [Las reglas locales heredadas](../.agents/AGENTS.md) no fueron reemplazadas. Sus dos instrucciones específicas fueron integradas y explicadas en [`../AGENTS.md`](../AGENTS.md).

## Ejecucion y recuperacion

- [`LOCAL_RUNTIME.md`](LOCAL_RUNTIME.md): servidor publico seguro y lanzadores locales.
- [`cleanup/README.md`](cleanup/README.md): mapa de los informes públicos de consolidación, publicación y restauración.
- [`cleanup/UNTRACKED_FINAL_REVIEW.md`](cleanup/UNTRACKED_FINAL_REVIEW.md): clasificacion final de archivos no versionados.
- [`cleanup/RESTORE_INSTRUCTIONS.md`](cleanup/RESTORE_INSTRUCTIONS.md): restauracion desde GitHub y limites del respaldo.

## Mantenimiento

- Actualizá [`02_ESTADO_ACTUAL.md`](02_ESTADO_ACTUAL.md) después de una auditoría aprobada, no por suposición.
- Toda decisión aceptada, descartada o reemplazada debe registrarse en [`15_BITACORA_DECISIONES.md`](15_BITACORA_DECISIONES.md).
- Si se agrega o elimina documentación, actualizá este índice y verificá todos los enlaces relativos.
