# Validación con 5 Compradores — CotizaIQ (`HT-06`)

- **Issue relacionado:** `#7` (`HT-06 · Mockups de las 5 pantallas y validación con 5 compradores`)
- **Responsables:** `@KevinLise` y `@CAMC2901`
- **Apoyo / Aprobación de alcance:** `@DSergioTobias` (Product Owner)
- **Prototipo validado:** [docs/mockups/cotizaiq-prototipo.html](../mockups/cotizaiq-prototipo.html)
- **Estado:** Guion y prototipo listos · Sesiones de validación pendientes de diligenciar

---

## 1. Objetivo de la validación

Comprobar con 5 compradores reales (hogares y estudiantes en Barranquilla) si el flujo de las 5 pantallas responde con claridad la pregunta central del producto antes de programar las vistas en Sprint 2:

> *¿Vale la pena ir a dos supermercados para ahorrar $1.700 si el segundo trayecto cuesta $5.000?*

---

## 2. Guion de tareas para cada sesión (coordinado con PO)

Duración estimada por persona: **10 a 15 minutos** (sin guiar las respuestas; observar dudas y fricciones).

1. **Tarea 1 — Armar lista (`Mi lista`):** Buscar un producto por nombre o EAN, verificar su presentación exacta y ajustar la cantidad de un ítem existente.
2. **Tarea 2 — Configurar transporte (`Preferencias`):** Seleccionar las 3 sucursales y probar cómo cambia el resultado al poner la visita adicional en `$1.000`, `$1.700` y `$5.000`.
3. **Tarea 3 — Entender el comparador (`Comparador`):** Identificar qué tienda tiene el arroz más barato (*menor precio unitario*) frente a cuál opción ofrece el *menor gasto total*, y reconocer la fecha de observación.
4. **Tarea 4 — Leer el recorrido (`Mi recorrido`):** Explicar qué debe comprar en cada tienda cuando gana la pareja `Tienda B + Tienda C`, cuánto paga de transporte y cuánto ahorra.
5. **Tarea 5 — Faltantes e historial (`Comparador` / `Historial`):** Activar el escenario *"Sin combinación completa (Faltan huevos)"* y verificar si entiende por qué no hay ganador y que su lista no se borró; luego abrir una comparación en `Historial` y probar **Recalcular ahora**.

---

## 3. Registro de sesiones con los 5 compradores

| # | Fecha | Perfil del comprador | Dispositivo probado | Tareas completadas | Observaciones clave y fricciones | Decisiones tomadas |
|---|---|---|---|---|---|---|
| 1 | *Por diligenciar* | *Ej: Estudiante universitario, compra semanal* | Móvil / Escritorio | 1–5 | *Pendiente* | *Pendiente* |
| 2 | *Por diligenciar* | *Ej: Hogar de 3 personas, Barranquilla* | Móvil / Escritorio | 1–5 | *Pendiente* | *Pendiente* |
| 3 | *Por diligenciar* | *Ej: Comprador frecuente en 2 tiendas* | Móvil / Escritorio | 1–5 | *Pendiente* | *Pendiente* |
| 4 | *Por diligenciar* | *Ej: Profesional independiente* | Móvil / Escritorio | 1–5 | *Pendiente* | *Pendiente* |
| 5 | *Por diligenciar* | *Ej: Jefe de hogar* | Móvil / Escritorio | 1–5 | *Pendiente* | *Pendiente* |

---

## 4. Conclusiones y decisiones de diseño

### Cambios aceptados para Sprint 2 (`HU-07`, `HU-08`, `HU-09`, `HU-10`)
- *(Registrar aquí los ajustes aprobados junto con `@DSergioTobias` tras completar las 5 sesiones.)*

### Cambios descartados (fuera de alcance del MVP)
- *(Registrar aquí sugerencias que salen del MVP — por ejemplo: pagos en app, escáner de cámara, sustituciones automáticas de marca — con su justificación.)*

---

## 5. Checklist de cierre de `HT-06`

- [x] Prototipo navegable creado para las 5 pantallas (`Mi lista`, `Preferencias`, `Comparador`, `Mi recorrido`, `Historial`).
- [x] Estados incluidos: vacío, carga, error, faltantes y precio pendiente de confirmación; precios en COP y fechas legibles.
- [x] Diseño responsive verificado en escritorio (`1280px+`) y móvil (`375px`).
- [ ] Validar guion con `@DSergioTobias` (PO) y ejecutar las 5 sesiones con compradores.
- [ ] Completar la tabla de la sección 3 y las conclusiones de la sección 4 antes de cerrar el PR de `#7`.
