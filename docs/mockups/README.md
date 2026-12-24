# Mockups y Sistema de Diseño — CotizaIQ (`HT-06`)

- **Issue relacionado:** `#7` (`HT-06 · Mockups de las 5 pantallas y validación con 5 compradores`)
- **Responsables:** `@CAMC2901` (Comparador, Mi recorrido, Historial y sistema visual base) y `@KevinLise` (Mi lista y Preferencias)
- **Revisor sugerido:** `@DSergioTobias` (Product Owner)
- **Fecha:** 2026-12-24

---

## Prototipo interactivo navegable

Abre directamente en cualquier navegador moderno (no requiere instalación ni servidor):

- **[cotizaiq-prototipo.html](cotizaiq-prototipo.html)**

### Qué incluye el prototipo

1. **Flujo completo de las 5 pantallas:** `Mi lista`, `Preferencias`, `Comparador`, `Mi recorrido` e `Historial`.
2. **Responsive real:**
   - **Escritorio (`1280px+`):** sidebar fija, KPIs de resumen, tabla comparativa con números tabulares y barras horizontales de resumen económico.
   - **Móvil (`375px`):** navegación inferior fija, encabezado compacto y tarjetas comparativas por producto sin scroll horizontal innecesario.
3. **Escenarios reales de la guía (canasta de 5 productos, primera salida `$0`):**
   - Visita adicional `$1.000` → `Tienda B + Tienda C` (`$44.600`, ahorra `$700`).
   - Visita adicional `$1.700` → Empate (`$45.300`), prioriza 1 visita (`Tienda B`).
   - Visita adicional `$5.000` → `Tienda B` (`$45.300`, evita gastar `$3.300` más).
4. **Panel de escenarios y estados QA** (botón *Simular estados* / *Estados QA*): permite activar con un clic los estados de **vacío**, **carga (skeleton)**, **error con reintento**, **faltante total (huevos)**, **tienda individual incompleta** y **precio pendiente de confirmación (`HU-12`)**.
5. **Persistencia local (`localStorage`):** conserva lista, preferencias e historial de snapshots inmutables con botón **Recalcular ahora** (crea nuevas versiones `v2`, `v3` sin sobrescribir la anterior).

> **Nota técnica:** Los cálculos dentro del prototipo HTML existen únicamente para validar UX/UI con los 5 compradores en Sprint 1. En el código de producción (`frontend/`), la lógica del motor vive exclusivamente en el backend (`#10` `HU-06`) y el frontend consumirá los contratos y fixtures de `#6` (`HT-05`, `shared/contracts/`).

---

## Sistema de Diseño y Design Tokens (referencia para `HT-03` y Sprint 2)

Estos tokens sirven de base común para que `@KevinLise` (`#4` `HT-03`, `features/lista`, `features/preferencias`) y `@CAMC2901` (`features/comparador`, `features/recorrido`, `features/historial`) mantengan una identidad visual única en `frontend/`.

### Paleta cromática

| Token | Hex | Uso principal |
|---|---|---|
| `--color-forest` | `#102F28` | Color protagonista de marca, sidebar activa, tarjeta ganadora y botones primarios |
| `--color-brand` | `#087F5B` | Verde principal de interacción, iconos destacados, barras y estado activo |
| `--color-lime` | `#C8F36A` | Acento estratégico sobre verde bosque (`#102F28`), nunca como texto pequeño sobre blanco |
| `--color-canvas` | `#F8F8F2` | Fondo general cálido de la aplicación |
| `--color-mist` | `#DCECE4` | Superficies suaves de acento y bordes destacados |
| `--color-ink` | `#172B27` | Texto principal de alto contraste |
| `--color-ink-secondary` | `#61736D` | Metadatos, subtítulos y fechas de observación |
| `--color-line` | `#E3E9E5` | Bordes sutiles de tarjetas, tablas e inputs |

### Colores semánticos (accesibilidad WCAG AA)

- **Éxito / Menor precio:** `#087F5B` sobre `#EEF6F2` + ícono `trending-down` / `badge-check` + etiqueta textual.
- **Advertencia / Precio pendiente de confirmación:** `#92400E` sobre `#FEF3C7` + ícono `clock` + etiqueta textual.
- **Error / Faltante:** `#991B1B` sobre `#FEF2F2` + ícono `circle-alert` + etiqueta textual.

### Tipografía

- **Interfaz, títulos y textos:** `Plus Jakarta Sans` (pesos `400`, `500`, `600`, `700`, `800`).
- **Precios, totales, cantidades y porcentajes:** `Manrope` con `font-variant-numeric: tabular-nums` y formato `Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 })`.

### Iconografía y logo

- **Iconos:** exclusivamente **Lucide React** (grosor `1.75px–2px`, sin emojis en navegación ni acciones).
- **Logo:** isotipo vectorial SVG propio (canasta geométrica + trazo de ahorro en lima sobre fondo `#102F28`), reutilizable en fondos claros y oscuros sin depender de imágenes externas.
