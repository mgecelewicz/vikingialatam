# VikingIA QA Gate

> [!IMPORTANT]
> Este archivo define los pasos obligatorios de verificación que Antigravity debe completar
> ANTES de declarar cualquier cambio como "listo" o "resuelto".

## Pre-requisitos

1. **Syntax check**:
   ```bash
   node --check portfolio-section.js
   ```
   Debe pasar sin errores. Sin excepciones.

2. **Cache bust**:
   Verificar que `index.html` carga `portfolio-section.js?v=finalXX` con versión nueva.
   Cada corrección debe subir el número.

## Verificación en navegador

3. **Abrir** `http://localhost:8000/index.html` (servidor real, no preview).

4. **Ingresar clave**: `VIKINGIA-V1` en el lock screen.

5. **Llegar a sección 2** haciendo scroll natural.

6. **Consola sin errores**: No debe haber `SyntaxError`, `ReferenceError`, ni errores JS.

## Estado del hover (sección 2)

7. **Verificar en consola**:
   ```js
   document.body.classList.contains("portfolio-active")
   // Debe dar: true
   ```

8. **Verificar coordenadas cacheadas**:
   ```js
   window.cachedHoverCoords
   // Debe existir con { lx, ly, rx, ry } numéricos
   ```

9. **Probar hover**:
   - Ojo izquierdo → debe activar `body.eyes-closed-mode`
   - Ojo derecho → debe activar `body.eyes-closed-mode`
   - Puente de nariz → debe activar `body.eyes-closed-mode`
   - Frente / mejilla / cuello / pecho / cards / fondo → **NO debe activar nada**

10. **Verificar en consola durante hover**:
    ```js
    document.body.classList.contains("eyes-closed-mode")
    // Sobre ojos/nariz: true
    // Fuera de ojos/nariz: false
    ```

## Performance

11. Partículas DOM (`.portfolio-gold-particle`, `.portfolio-particle`) desactivadas.
12. No hay `console.log` dentro de `mousemove` ni `handlePortfolioHover`.
13. `mousemove` throttleado con `requestAnimationFrame`.
14. No hay loops `requestAnimationFrame` nuevos innecesarios.

## Entrega obligatoria

Antes de decir "listo", pegar evidencia de:

1. Resultado de `node --check portfolio-section.js`
2. Versión actual (`?v=finalXX`)
3. Consola navegador sin errores
4. `document.body.classList.contains("portfolio-active")` → true
5. `window.cachedHoverCoords` → objeto válido
6. `document.body.classList.contains("eyes-closed-mode")` → true al pasar por ojos
7. Confirmación: ojo izq activa, ojo der activa, nariz activa, fuera NO activa
