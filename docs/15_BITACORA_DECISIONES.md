# Bitácora de decisiones y experimentos

Usar una entrada por decisión. No borrar descartes: explican por qué el proyecto tomó una dirección.

## Decisiones heredadas

### D-001: continuidad en una sola home

- Estado: aceptada.
- Decisión: el portfolio debe continuar dentro del mismo lienzo.
- Motivo: páginas independientes y ventanas cortan el recorrido.
- Evidencia: conversación de origen.

### D-002: conservar la secuencia hasta las cards

- Estado: aceptada por ahora.
- Decisión: no rehacer retrato, explosión, vikingo energético, agujero de gusano ni timeline durante la exploración del portfolio.
- Motivo: esa secuencia concentra trabajo previo y establece el relato.

### D-003: separar creatividad e implementación

- Estado: aceptada.
- Decisión: conceptos, storyboard y crítica preceden al código.
- Motivo: la dificultad actual es visual y narrativa; implementar ideas sin visualizar generó retrabajo.

### D-004: sistema energético como lenguaje artístico

- Estado: aceptada.
- Decisión: presentar líneas, nodos, numerología y frecuencia como inspiración estética y sensorial.
- Motivo: conservar intención sin atribuir efectos no verificados.

## Plantilla

### D-XXX: título

- Fecha:
- Estado: propuesta / aceptada / descartada / reemplazada.
- Responsable:
- Contexto:
- Decisión:
- Alternativas consideradas:
- Evidencia o prueba:
- Motivo:
- Archivos o escenas afectadas:
- Consecuencias y deuda:
- Próxima revisión:

## Plantilla de experimento

### E-XXX: título

- Hipótesis:
- Alcance:
- Criterio de éxito:
- Resultado observado:
- Capturas o enlaces:
- Rendimiento:
- Accesibilidad:
- Decisión asociada:

### D-005: inicio de consolidación definitiva

- Fecha: 2026-08-04.
- Estado: aceptada, fase de inventario.
- Responsable: Mariano Gecelewicz / Codex.
- Contexto: existían múltiples copias, respaldos, fuentes pesadas y assets duplicados fuera de la raíz canónica.
- Decisión: reconocer `<PROJECT_ROOT>` como única raíz canónica y realizar una verificación de integridad antes de cualquier limpieza.
- Evidencia o prueba: resumen público en `docs/cleanup/` y auditoría detallada conservada fuera de Git.
- Archivos o escenas afectadas: documentación únicamente.
- Consecuencias y deuda: todavía debe revisarse el material único de las copias externas y validar un clon limpio.
- Restricción vigente: no se autorizó borrar, mover, hacer commit, hacer push, migrar Git LFS ni reescribir historial.
- Próxima revisión: después de aprobar el plan de consolidación y el paquete operativo exacto.

### D-006: consolidación física conservadora

- Fecha: 2026-08-05.
- Estado: aceptada, fase física completada y Git pendiente de aprobación.
- Responsable: Mariano Gecelewicz / Codex.
- Contexto: la auditoría encontró fuentes maestras únicas, experimentos históricos recuperables y varios GiB de material local que no conviene incorporar a Git sin una estrategia de almacenamiento.
- Decisión: consolidar solamente fuentes y archivos históricos valiosos en un archivo privado local, verificar su integridad y mantenerlo fuera de Git.
- Archivos consolidados: 229 archivos, 9,57 GiB en total.
- Material histórico: clasificado y preservado localmente sin incorporar temporales ni resultados QA regenerables al repositorio público.
- Duplicados internos eliminados: ninguno. Se pospone la eliminación hasta validar referencias del sitio y del CMS.
- Git: corregir reglas que ignoraban por error Python y archivos operativos del CMS; preparar staging explícito, sin `git add .`.
- Restricción vigente: no borrar copias externas ni incorporar el archivo privado local a Git o LFS.
- Evidencia: resumen público en `docs/cleanup/CONSOLIDATION_SUMMARY.md`; el detalle permanece en la auditoría privada local.
- Próxima revisión: aprobar el paquete Git y resolver el almacenamiento de videos CMS mayores de 50 MiB.
