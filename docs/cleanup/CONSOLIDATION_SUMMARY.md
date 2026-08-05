# Resumen público de consolidación

Fecha de referencia: 2026-08-05.

## Resultado

- Se definió una única raíz canónica del proyecto, representada en esta documentación como `<PROJECT_ROOT>`.
- El sitio público, el CMS local, los datos públicos, los seis servicios y los seis videos publicados quedaron reunidos en el repositorio.
- Las fuentes maestras, medios privados, backups y auditorías exhaustivas quedaron fuera de Git.
- Se preservó un archivo local ignorado para material histórico y de auditoría.
- No se eliminó ninguna copia durante la consolidación.

## Decisiones técnicas

- Frontend público en HTML, CSS y JavaScript vanilla.
- CMS local en Python, separado del servidor público.
- Servidor público con lista de rutas permitidas, sin listado de directorios.
- `.env`, datos privados del CMS, fuentes y archivos históricos excluidos del servidor público y de Git.
- Material UGC publicado versionado de forma selectiva; videoteca privada no publicada conservada fuera de Git.

## Magnitudes agregadas

- 229 archivos históricos únicos fueron preservados localmente durante la consolidación.
- El archivo histórico local representa aproximadamente 9,57 GiB.
- El paquete versionado no contiene archivos superiores a 50 MiB.
- No se detectaron secretos en el contenido preparado para publicación.

Los detalles por archivo, rutas originales y hashes de materiales excluidos permanecen en la auditoría local privada.
