# Validación de clon limpio

Fecha: 2026-08-05.

## Alcance

Se creó un clon nuevo desde GitHub en `<CLEAN_CLONE_ROOT>` usando la rama canónica publicada. La comprobación no dependió del árbol de trabajo original ni del archivo privado local.

## Identidad

- Commit comprobado: `9782f4b`.
- Tag presente en el commit: `canonical-pre-cleanup-2026-08-05`.
- Estado Git después de las pruebas: limpio.

## Integridad

- Archivos versionados: 125.
- Tamaño agregado: 117,28 MiB.
- Archivos mayores de 50 MiB: 0.
- Markdown: 32 archivos, 0 enlaces relativos rotos.
- JavaScript: 11 archivos, 0 errores de sintaxis.
- Python: 4 archivos, 0 errores de sintaxis.
- JSON: 4 archivos, 0 errores de formato.

## Ejecución

- Entrada pública, CSS, JavaScript y catálogo público: disponibles.
- Streaming de video completo: disponible.
- Solicitudes parciales de video: respuesta HTTP `206`.
- Sitio CMS, CMS UGC y endpoint de salud: disponibles.
- Registros reconocidos por el CMS: 116.

## Seguridad del runtime

El servidor público y el CMS rechazaron:

- archivos de entorno;
- metadatos de Git;
- código fuente del backend servido como contenido;
- documentación interna;
- datos privados del CMS;
- listados de directorios.

## Conclusión

El repositorio publicado permite reconstruir y ejecutar el sitio público y el CMS local. La videoteca privada no publicada y las fuentes maestras históricas siguen dependiendo de almacenamiento privado externo a Git.
