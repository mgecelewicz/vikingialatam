# Estrategia pública para GitHub y archivos grandes

## Repositorio público

Git contiene:

- código y documentación operativa;
- assets necesarios para la web publicada;
- videos publicados que permanecen por debajo de los límites normales;
- JSON sin secretos.

Git no contiene:

- fuentes maestras;
- videos privados o crudos;
- backups;
- archivos de auditoría exhaustiva;
- secretos locales.

## Política de tamaño

- No agregar archivos individuales mayores de 100 MiB al Git normal.
- Revisar y optimizar medios mayores de 50 MiB antes de publicarlos.
- Usar almacenamiento externo o una política LFS explícita para colecciones privadas grandes.
- No migrar el historial a LFS ni reescribirlo sin una decisión separada y documentada.

## CMS

El CMS puede administrar contenido nuevo desde un clon, pero los medios privados históricos requieren almacenamiento independiente. El JSON no debe utilizarse como sustituto de un backup de los archivos de video.
