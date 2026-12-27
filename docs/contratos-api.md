# Contrato de API — CotizaIQ

> **Issue:** HT-05 (#6) · **Sprint:** 1 · **Estado:** contrato acordado inicial (v0.1)  
> **Fuente de verdad de tipos:** [`shared/contracts/api.types.ts`](../shared/contracts/api.types.ts)  
> **Mocks/fixtures tipados:** [`shared/contracts/api.fixtures.ts`](../shared/contracts/api.fixtures.ts)  
> **DTOs backend:** [`backend/src/presentation/contracts/`](../backend/src/presentation/contracts/)  
> **OpenAPI en ejecución:** `GET /docs` (Swagger UI) y `GET /docs-json` (JSON OpenAPI) del backend.

Este documento es el acuerdo entre frontend y backend para que ambas partes avancen en paralelo. Cualquier cambio de campos, estados o endpoints debe actualizar en el mismo PR: este documento, los tipos compartidos, los DTOs backend, los fixtures y el issue relacionado.

---

## 1. Convenciones generales

| Tema | Regla |
|---|---|
| Base URL | `/api` (el backend usa prefijo global `api`; Swagger queda en `/docs`) |
| Formato | JSON UTF-8, `Content-Type: application/json` salvo importación CSV |
| Nombres de campos | `camelCase` en JSON y TypeScript |
| Dinero | Enteros en pesos colombianos (COP), sin decimales; sufijo `Cop` cuando aplica (`precioUnitarioCop`, `totalCop`) |
| Fechas | ISO 8601 con zona horaria, por ejemplo `2026-12-15T14:30:00.000Z` |
| IDs | Strings opacos; el cliente no debe interpretar su contenido |
| Autenticación | `Authorization: Bearer <accessToken>` en endpoints protegidos |
| Roles | `COMPRADOR` (por defecto al registrarse), `ADMIN` (creado por seed, nunca por registro público) y `REVISOR` (pendiente de detalle para HU-20: aprueba o rechaza precios dudosos; endpoint `PATCH /api/ofertas/{id}/revision` por definir en esa historia) |
| Aislamiento | Un usuario no puede leer ni modificar listas, comparaciones o historial de otro; el backend responde `404` para no filtrar existencia |
| Precisión | El frontend no recalcula el motor de compra; muestra y formatea lo que devuelve el backend |
| Secretos | Nunca incluir tokens, contraseñas, `.env`, facturas reales ni datos personales en ejemplos o fixtures |

### 1.1 Formato estándar de error

El filtro global del backend (`GlobalExceptionFilter`) responde:

```json
{
  "statusCode": 400,
  "message": [
    "items should not be empty",
    "maxVisitas must be one of the following values: 1, 2"
  ],
  "error": "Bad Request",
  "timestamp": "2026-12-16T10:00:00.000Z",
  "path": "/api/comparaciones"
}
```

- `message`: string o arreglo de strings (errores de validación de DTO).
- `error`: etiqueta HTTP (`Bad Request`, `Unauthorized`, `Forbidden`, `Not Found`, `Conflict`, `Unprocessable Entity`, `Internal Server Error`).
- `path`: ruta solicitada.

### 1.2 Códigos HTTP usados en el contrato

| Código | Uso |
|---|---|
| `200 OK` | Consulta, actualización o comparación exitosa |
| `201 Created` | Recurso creado (registro, lista) |
| `204 No Content` | Eliminación exitosa sin cuerpo |
| `400 Bad Request` | JSON mal formado, validación de DTO, query inválida, parámetros faltantes |
| `401 Unauthorized` | Falta token, token inválido/expirado o credenciales incorrectas en login |
| `403 Forbidden` | Autenticado pero sin rol suficiente (por ejemplo, importar ofertas sin ser admin) |
| `404 Not Found` | Recurso inexistente o ajeno al usuario |
| `409 Conflict` | Email duplicado u otro conflicto de unicidad |
| `422 Unprocessable Entity` | Estructura semánticamente no procesable: CSV con cabecera inválida, archivo vacío o comparación con referencias inconsistentes no cubiertas por validación de campos |
| `500 Internal Server Error` | Error inesperado; no exponer trazas ni detalles internos |

### 1.3 Error de red en el frontend

Si `fetch` falla antes de recibir HTTP (sin conexión, CORS, timeout), el cliente frontend debe normalizar el error con la forma `ErrorRedApi`:

```json
{
  "statusCode": 0,
  "message": "No se pudo conectar con el servidor. Verifica tu conexión e inténtalo de nuevo.",
  "error": "Network Error",
  "timestamp": "2026-12-16T10:00:00.000Z",
  "path": "/api/comparaciones"
}
```

Fixture: `errorRedMock`.

---

## 2. Resumen de endpoints

| Método y ruta | Auth | Rol | Descripción | Issue relacionado |
|---|---|---|---|---|
| `POST /api/auth/registro` | Público | — | Registrar comprador | HU-01 |
| `POST /api/auth/login` | Público | — | Iniciar sesión y obtener token | HU-01 |
| `GET /api/sucursales` | Público | — | Listar sucursales activas del piloto | HU-05 / HT-04 |
| `GET /api/productos?q=` | Público | — | Buscar productos activos por nombre o EAN | HU-02 |
| `GET /api/listas` | Bearer | COMPRADOR | Listar mis listas | HU-04 |
| `POST /api/listas` | Bearer | COMPRADOR | Crear una lista | HU-03 / HU-04 |
| `GET /api/listas/{id}` | Bearer | COMPRADOR | Ver detalle de una lista propia | HU-04 |
| `PATCH /api/listas/{id}` | Bearer | COMPRADOR | Renombrar una lista propia | HU-04 |
| `DELETE /api/listas/{id}` | Bearer | COMPRADOR | Eliminar una lista propia | HU-04 |
| `POST /api/listas/{id}/items` | Bearer | COMPRADOR | Agregar producto o acumular cantidad | HU-03 |
| `PATCH /api/listas/{id}/items/{itemId}` | Bearer | COMPRADOR | Cambiar cantidad de un ítem | HU-03 |
| `DELETE /api/listas/{id}/items/{itemId}` | Bearer | COMPRADOR | Quitar un ítem de la lista | HU-03 |
| `POST /api/comparaciones` | Bearer | COMPRADOR | Calcular comparación y guardar snapshot | HU-06 / HU-07 / HU-08 / HU-09 / HU-10 |
| `GET /api/comparaciones` | Bearer | COMPRADOR | Listar mi historial de comparaciones | HU-10 |
| `GET /api/comparaciones/{id}` | Bearer | COMPRADOR | Reabrir una comparación guardada con precios originales | HU-10 |
| `POST /api/ofertas/importar` | Bearer | ADMIN | Importar ofertas por CSV con reporte por fila | HU-11 / HU-12 |
| `POST /api/facturas/extraer` | Bearer | ADMIN | Proponer renglones de una factura sintética con IA; siempre exige confirmación humana | HU-13 |

---

## 3. Autenticación y usuarios

### 3.1 `POST /api/auth/registro`

Público. Crea una cuenta con rol `COMPRADOR`.

**Request**

```json
{
  "email": "comprador@example.com",
  "password": "demo1234"
}
```

Validaciones: `email` con formato válido; `password` string de 8 a 72 caracteres. La contraseña se guarda con hash; nunca se devuelve.

**Respuesta `201 Created`** (`UsuarioPublico`)

```json
{
  "id": "usr_ejemplo_001",
  "email": "comprador@example.com",
  "rol": "COMPRADOR",
  "creadoEn": "2026-12-16T10:00:00.000Z"
}
```

**Errores:** `400` campos inválidos; `409` email ya registrado; `500` error inesperado.

### 3.2 `POST /api/auth/login`

Público. Valida credenciales y entrega token JWT.

**Request**

```json
{
  "email": "comprador@example.com",
  "password": "demo1234"
}
```

**Respuesta `200 OK`** (`LoginResponse`)

```json
{
  "accessToken": "token-de-ejemplo-no-produccion",
  "tokenType": "Bearer",
  "expiresInSegundos": 3600,
  "usuario": {
    "id": "usr_ejemplo_001",
    "email": "comprador@example.com",
    "rol": "COMPRADOR",
    "creadoEn": "2026-12-16T10:00:00.000Z"
  }
}
```

**Errores:** `400` campos inválidos; `401` credenciales incorrectas (mismo mensaje para email inexistente y contraseña incorrecta); `500`.

El frontend guarda el token de forma segura y lo envía como `Authorization: Bearer <accessToken>`. Al cerrar sesión limpia el token local. El backend no necesita endpoint de logout mientras use JWT sin estado.

---

## 4. Sucursales y productos

### 4.1 `GET /api/sucursales`

Público. Devuelve las sucursales activas del piloto (3 en la primera versión) para la pantalla de Preferencias.

**Respuesta `200 OK`** (`SucursalesResponse`)

```json
{
  "items": [
    {
      "id": "sucursal-a",
      "cadena": "Cadena A",
      "nombre": "Tienda A",
      "ciudad": "Barranquilla",
      "direccion": "Dirección de ejemplo",
      "activa": true
    }
  ]
}
```

### 4.2 `GET /api/productos?q=`

Público. Busca productos activos del catálogo.

**Query params**

| Parámetro | Tipo | Reglas |
|---|---|---|
| `q` | string, opcional | Máximo 100 caracteres; se recorta; busca por nombre o EAN. Vacío devuelve el catálogo activo (hasta el límite del piloto) |

**Respuesta `200 OK`** (`ProductosResponse`)

```json
{
  "items": [
    {
      "id": "prod-arroz",
      "ean": "7700000000011",
      "nombre": "Arroz",
      "marca": "Marca Sol",
      "presentacion": "1 kg",
      "unidad": "KG",
      "activo": true
    }
  ],
  "total": 1
}
```

- Orden estable por nombre ascendente y luego `id`.
- Si no hay coincidencias: `200` con `items: []` y `total: 0`.
- No existe sustitución automática de marca/presentación; el usuario elige la referencia exacta.
- `400` si `q` excede el largo permitido; `500`.

Fixture de catálogo: `catalogoProductosMock`.

---

## 5. Listas del comprador

Todos los endpoints requieren `Authorization: Bearer <token>` y rol `COMPRADOR`. Las listas ajenas responden `404`. Los ítems repetidos del mismo `productoId` se acumulan en un solo ítem.

### 5.1 `GET /api/listas`

**Respuesta `200 OK`** (`ListasResponse`)

```json
{
  "items": [
    {
      "id": "lista-ejemplo-001",
      "nombre": "Compra semanal",
      "cantidadItems": 5,
      "totalUnidades": 5,
      "actualizadaEn": "2026-12-16T10:00:00.000Z"
    }
  ]
}
```

### 5.2 `POST /api/listas`

**Request** (`CrearListaRequest`)

```json
{ "nombre": "Compra semanal" }
```

- `nombre`: string recortado, 1 a 80 caracteres.
- **Respuesta `201 Created`**: `ListaDetalle` con `items: []`.
- **Errores:** `400` nombre inválido; `401`; `500`.

### 5.3 `GET /api/listas/{id}`

**Respuesta `200 OK`** (`ListaDetalle`)

```json
{
  "id": "lista-ejemplo-001",
  "nombre": "Compra semanal",
  "items": [
    {
      "id": "item-001",
      "productoId": "prod-arroz",
      "producto": {
        "id": "prod-arroz",
        "ean": "7700000000011",
        "nombre": "Arroz",
        "marca": "Marca Sol",
        "presentacion": "1 kg",
        "unidad": "KG",
        "activo": true
      },
      "cantidad": 1
    }
  ],
  "creadaEn": "2026-12-16T10:00:00.000Z",
  "actualizadaEn": "2026-12-16T10:00:00.000Z"
}
```

**Errores:** `401`; `404` lista inexistente o de otro usuario; `500`.

### 5.4 `PATCH /api/listas/{id}`

**Request** (`ActualizarListaRequest`): `{ "nombre": "Mercado del sábado" }`.

- **Respuesta `200 OK`**: `ListaDetalle` actualizado.
- **Errores:** `400`; `401`; `404`; `500`.

### 5.5 `DELETE /api/listas/{id}`

- **Respuesta `204 No Content`** sin cuerpo.
- **Errores:** `401`; `404`; `500`.

### 5.6 `POST /api/listas/{id}/items`

Agrega un producto o acumula cantidad si ya existe en la lista. La operación es idempotente en el sentido de que no crea dos ítems con el mismo `productoId`.

**Request** (`AgregarItemListaRequest`)

```json
{
  "productoId": "prod-arroz",
  "cantidad": 2
}
```

- `productoId` debe existir y estar activo; `cantidad` entero >= 1.
- **Respuesta `200 OK`**: `ListaDetalle` actualizado.
- **Errores:** `400` validación; `401`; `404` lista o producto inexistente/ajeno; `422` producto inactivo o no comparable; `500`.

### 5.7 `PATCH /api/listas/{id}/items/{itemId}`

**Request** (`ActualizarCantidadItemRequest`): `{ "cantidad": 3 }`.

- **Respuesta `200 OK`**: `ListaDetalle` actualizado.
- **Errores:** `400`; `401`; `404`; `500`.

### 5.8 `DELETE /api/listas/{id}/items/{itemId}`

- **Respuesta `204 No Content`**.
- **Errores:** `401`; `404`; `500`.

Fixtures: `listaVaciaMock`, `listaConItemsMock`, `listasResumenMock`.

---

## 6. Comparaciones e historial

### 6.1 `POST /api/comparaciones`

Requiere Bearer. Calcula la mejor opción y guarda el snapshot de la comparación para el historial.

**Request** (`CrearComparacionRequest`)

```json
{
  "items": [
    { "productoId": "prod-arroz", "cantidad": 1 },
    { "productoId": "prod-aceite", "cantidad": 1 },
    { "productoId": "prod-leche", "cantidad": 1 },
    { "productoId": "prod-azucar", "cantidad": 1 },
    { "productoId": "prod-huevos", "cantidad": 1 }
  ],
  "sucursalIds": ["sucursal-a", "sucursal-b", "sucursal-c"],
  "maxVisitas": 2,
  "costoPrimeraSalidaCop": 0,
  "costoVisitaAdicionalCop": 1000,
  "comparacionOrigenId": null
}
```

**Validaciones de entrada (`400`):**

- `items`: arreglo no vacío, máximo 100 ítems; `productoId` string no vacío; `cantidad` entero >= 1; no se permiten `productoId` repetidos (la lista debe venir consolidada). Productos inexistentes/inactivos: `404` o `422`.
- `sucursalIds`: arreglo no vacío, máximo 3, sin repetidos; deben existir y estar activas (`404`/`422`).
- `maxVisitas`: `1` o `2`.
- `costoPrimeraSalidaCop` y `costoVisitaAdicionalCop`: enteros >= 0 en COP. Si `maxVisitas = 1`, el costo adicional se ignora y debe enviarse `0` por claridad.
- `comparacionOrigenId`: opcional; si se envía debe ser una comparación del mismo usuario (`404`/`422`); genera una nueva versión sin sobrescribir la anterior.

**Reglas del resultado (calculadas por el backend):**

- Evalúa las combinaciones individuales y parejas de `sucursalIds` que no superen `maxVisitas`.
- Transporte = `costoPrimeraSalidaCop` (si se usa al menos una tienda) + `costoVisitaAdicionalCop × (tiendas usadas − 1)`. No se cobra dos veces por productos repetidos.
- Cada producto se asigna a la oferta válida más barata dentro de la combinación; solo ofertas `VIGENTE` (o confirmadas) participan en totales.
- Se descartan combinaciones incompletas; se ordenan por `totalCop` ascendente y luego por menor número de visitas. Si persiste el empate se aplica orden de `sucursalIds` recibido y se reporta `criterioDesempateAplicado`.
- `faltantes` globales son productos sin oferta mostrable en ninguna sucursal candidata. Si no existe combinación completa: `estado = "SIN_COMBINACION_COMPLETA"`, `ganadora = null`, `combinacionesValidas = []`, `diferenciaVsMejorIndividualCop = null`.
- `diferenciaVsMejorIndividualCop = referenciaMejorIndividual.totalCop − ganadora.totalCop` cuando ambos existen: positivo = ahorro, negativo = costo extra, `0` = igual.
- El snapshot guarda ofertas aplicadas (precio, fecha, tienda, cantidad), parámetros y totales para que el historial no cambie con precios futuros.

**Respuesta `200 OK`** (`ComparacionResponse`): ver modelo completo en la sección 7 y ejemplos de la página 3 en la sección 8.

**Errores:** `400` validación; `401`; `403` si falta rol; `404` productos/sucursales/origen inexistentes o ajenos; `422` referencias inactivas o inconsistentes; `500`.

### 6.2 `GET /api/comparaciones`

Devuelve el historial del usuario autenticado, ordenado por `creadaEn` descendente.

**Respuesta `200 OK`** (`HistorialComparacionesResponse`)

```json
{
  "items": [
    {
      "comparacionId": "cmp-ejemplo-1000",
      "creadaEn": "2026-12-16T10:00:00.000Z",
      "version": 1,
      "origenId": null,
      "estado": "CON_GANADORA",
      "totalGanadorCop": 44600,
      "sucursalIdsGanadora": ["sucursal-b", "sucursal-c"],
      "cantidadProductos": 5
    }
  ]
}
```

**Errores:** `401`; `500`. Un usuario nunca recibe comparaciones de otro.

### 6.3 `GET /api/comparaciones/{id}`

Reabre una comparación guardada **con sus precios y fechas originales** (no recalcula con precios actuales).

- **Respuesta `200 OK`**: `ComparacionResponse` idéntica al snapshot guardado.
- **Errores:** `401`; `404` inexistente o de otro usuario; `500`.

### 6.4 Recalcular una comparación

No existe un endpoint separado de recálculo: se envía `POST /api/comparaciones` con los nuevos parámetros/items y `comparacionOrigenId` apuntando a la comparación anterior. El servidor crea un nuevo `comparacionId`, incrementa `version` respecto de la cadena y conserva intacta la versión anterior.

---

## 7. Modelo de respuesta de comparación

Los campos principales de `ComparacionResponse` son:

| Campo | Tipo | Descripción |
|---|---|---|
| `comparacionId` | string | ID de esta versión |
| `creadaEn` | string ISO | Fecha/hora de creación |
| `version` | number | Versión (1 inicial; incrementa si hay `origenId`) |
| `origenId` | string \| null | Comparación de la que deriva, si es recálculo |
| `estado` | `CON_GANADORA` \| `SIN_COMBINACION_COMPLETA` | Estado global |
| `criterioDesempateAplicado` | `MENOR_NUMERO_VISITAS` \| `ORDEN_SUCURSALES` \| null | Criterio de desempate usado, si hubo empate en el menor total |
| `parametros` | `ParametrosComparacion` | `sucursalIds`, `maxVisitas`, `costoPrimeraSalidaCop`, `costoVisitaAdicionalCop` |
| `productos` | `ProductoEnComparacion[]` | Matriz por producto con ofertas/precios por sucursal y faltantes por sucursal |
| `evaluacionesIndividuales` | `EvaluacionIndividual[]` | Total, transporte, completitud y faltantes de cada tienda individual |
| `combinacionesValidas` | `CombinacionValida[]` | Combinaciones completas ordenadas por total y visitas |
| `ganadora` | `CombinacionValida \| null` | Mejor combinación; `null` si no hay completa |
| `referenciaMejorIndividual` | `{ completa, totalCop, sucursalIds }` | Mejor tienda individual completa (puede haber empate) |
| `diferenciaVsMejorIndividualCop` | number \| null | Ahorro (+) o sobrecosto (−) frente a la mejor tienda individual |
| `faltantes` | `ProductoFaltante[]` | Productos sin oferta mostrable en ninguna sucursal candidata |

Cada `ProductoEnComparacion` incluye `preciosPorSucursal` con `sucursalId`, `ofertaId`, `precioUnitarioCop`, `fechaObservacion` y `estadoVigencia`; y `sucursalesFaltantes`. Las ofertas `PENDIENTE_CONFIRMACION` pueden aparecer en la matriz para advertencia visual, pero no participan en totales/ganadora; las `SOLO_HISTORIAL` no se incluyen en comparaciones nuevas.

Cada `CombinacionValida` incluye `sucursalIds`, `visitas`, `subtotalProductosCop`, `transporteCop`, `totalCop` y `productos` asignados (`productoId`, `nombre`, `marca`, `presentacion`, `unidad`, `cantidad`, `sucursalId`, `ofertaId`, `precioUnitarioCop`, `subtotalCop`, `fechaObservacion`, `estadoVigencia`).

Los tipos exactos y comentados están en [`shared/contracts/api.types.ts`](../shared/contracts/api.types.ts).

---

## 8. Escenarios de la página 3 (canasta de ejemplo)

Canasta base: 5 productos, cantidades 1, sucursales A/B/C habilitadas, `maxVisitas: 2`, `costoPrimeraSalidaCop: 0`. Precios de la guía:

| Producto | Tienda A | Tienda B | Tienda C |
|---|---:|---:|---:|
| Arroz 1 kg | 5200 | 4900 | 5100 |
| Aceite 1 L | 12500 | 13200 | 11900 |
| Leche 1 L | 4800 | 4500 | 4700 |
| Azúcar 1 kg | 4600 | 4800 | 4400 |
| Huevos AA 30 | 18500 | 17900 | 19200 |
| **Total individual** | **45600** | **45300** | **45300** |

### 8.1 Visita adicional `$1.000` — gana la pareja B + C

Request (`POST /api/comparaciones`):

```json
{
  "items": [
    { "productoId": "prod-arroz", "cantidad": 1 },
    { "productoId": "prod-aceite", "cantidad": 1 },
    { "productoId": "prod-leche", "cantidad": 1 },
    { "productoId": "prod-azucar", "cantidad": 1 },
    { "productoId": "prod-huevos", "cantidad": 1 }
  ],
  "sucursalIds": ["sucursal-a", "sucursal-b", "sucursal-c"],
  "maxVisitas": 2,
  "costoPrimeraSalidaCop": 0,
  "costoVisitaAdicionalCop": 1000
}
```

Respuesta esperada (extracto): `ganadora.sucursalIds = ["sucursal-b","sucursal-c"]`, `subtotalProductosCop = 43600`, `transporteCop = 1000`, `totalCop = 44600`; `referenciaMejorIndividual = { completa: true, totalCop: 45300, sucursalIds: ["sucursal-b","sucursal-c"] }`; `diferenciaVsMejorIndividualCop = 700`; `criterioDesempateAplicado = null`; `estado = "CON_GANADORA"`.

Fixture completo: `comparacionGanadoraParejaBCMock`.

### 8.2 Visita adicional `$1.700` — empate, gana una visita

Request: igual al anterior cambiando `"costoVisitaAdicionalCop": 1700`.

Respuesta esperada (extracto): B+C cuesta `45300`; las individuales B y C cuestan `45300`; por desempate a menor número de visitas, `ganadora` es una sola tienda (`visitas: 1`, `sucursalIds: ["sucursal-b"]`), `criterioDesempateAplicado = "MENOR_NUMERO_VISITAS"`, `totalCop = 45300`, `diferenciaVsMejorIndividualCop = 0`, `referenciaMejorIndividual = { completa: true, totalCop: 45300, sucursalIds: ["sucursal-b","sucursal-c"] }`.

Fixture completo: `comparacionEmpate1700Mock`.

### 8.3 Visita adicional `$5.000` — gana una tienda individual

Request: igual al anterior cambiando `"costoVisitaAdicionalCop": 5000`.

Respuesta esperada (extracto): B+C cuesta `48600`; gana una tienda individual B (empate de total con C resuelto por orden de sucursales), `totalCop = 45300`, `transporteCop = 0`, `criterioDesempateAplicado = "ORDEN_SUCURSALES"`, `diferenciaVsMejorIndividualCop = 0`, `referenciaMejorIndividual = { completa: true, totalCop: 45300, sucursalIds: ["sucursal-b","sucursal-c"] }`. La pantalla muestra que dividir la lista costaría `3300` más (`48600 − 45300`).

Fixture completo: `comparacionGanadoraIndividual5000Mock`.

### 8.4 Faltante total: sin huevos en ninguna tienda

Request de la canasta base con los 5 productos (los mismos parámetros de $1.000), pero el catálogo no tiene oferta válida de huevos en A, B ni C.

Respuesta esperada (extracto): `estado = "SIN_COMBINACION_COMPLETA"`, `ganadora = null`, `combinacionesValidas = []`, `faltantes = [{ productoId: "prod-huevos", nombre: "Huevos AA", sucursalIdsFaltantes: ["sucursal-a","sucursal-b","sucursal-c"] }]`, `referenciaMejorIndividual = { completa: false, totalCop: null, sucursalIds: [] }`, `diferenciaVsMejorIndividualCop = null`; las tres `evaluacionesIndividuales` tienen `completa: false` y listan huevos en `faltantes`; la lista y preferencias se conservan en el cliente para corregir o ampliar la búsqueda.

Fixture completo: `comparacionFaltanteHuevosMock`.

### 8.5 Otros fixtures de pantalla

| Fixture | Uso |
|---|---|
| `catalogoProductosMock` | `GET /productos` y búsqueda por nombre/EAN |
| `listaVaciaMock` | Estado vacío de Mi lista / primer uso |
| `listaConItemsMock` | Lista con los 5 productos de la canasta |
| `preferenciasMock` | Preferencias iniciales con las 3 sucursales y costos de visita |
| `historialComparacionesMock` | Lista cronológica del historial |
| `errorRedMock` | Estado de error de red en frontend |

---

## 9. Importación de ofertas por CSV (administrador)

### 9.1 `POST /api/ofertas/importar`

Requiere Bearer y rol `ADMIN` (`401` sin token, `403` para `COMPRADOR`).

**Content-Type:** `multipart/form-data` con campo `archivo` (CSV UTF-8 con cabecera). El backend valida el tamaño máximo configurado y rechaza archivos vacíos o con cabecera inválida con `400`/`422`.

**Columnas obligatorias de la cabecera** (mismo orden de `COLUMNAS_CSV_OFERTAS`; pueden venir en cualquier orden si se documenta; se recomienda esta plantilla):

```csv
codigo_sucursal,ean,marca,nombre,presentacion,unidad,precio_cop,fecha_observacion,fuente,canal_venta,promocion_fin,requiere_membresia
```

| Columna | Regla |
|---|---|
| `codigo_sucursal` | Código/ID de sucursal existente y activa |
| `ean` | Opcional si la referencia se identifica por marca/nombre/presentación; si existe debe ser consistente |
| `marca`, `nombre`, `presentacion` | Obligatorios; texto no vacío |
| `unidad` | `KG`, `G`, `L`, `ML` o `UNIDAD`; se convierte kg→g y L→ml sin cruzar volumen con peso |
| `precio_cop` | Entero positivo en pesos colombianos; obligatorio |
| `fecha_observacion` | Fecha/hora ISO 8601 con zona horaria; obligatoria |
| `fuente` | Obligatoria (por ejemplo `CSV_COMERCIO`, `VERIFICACION_MANUAL`) |
| `canal_venta` | `FISICO` o `DIGITAL`; obligatorio |
| `promocion_fin` | Opcional: fecha/hora ISO de fin de promoción; si ya venció, la oferta se excluye inmediatamente |
| `requiere_membresia` | `true/false`; por defecto `false`; si es verdadera o la oferta es condicionada, se excluye del cálculo |

**Reglas de procesamiento:**

- Cada fila es independiente: una fila inválida se reporta con `numeroFila` y `motivo`, y no impide guardar las filas válidas.
- Nunca se sobrescribe una observación anterior: cada fila válida crea una observación/oferta nueva con auditoría (`fuente`, `creadoPor`, fecha de importación).
- Duplicados contradictorios y cambios atípicos simples se dejan en `EN_REVISION` con motivo.
- La importación no aplica scraping ni fuentes no autorizadas; los datos de ejemplo del piloto son reproducibles y sin PII.

**Respuesta `200 OK`** (`ImportacionOfertasResponse`)

```json
{
  "importacionId": "imp-ejemplo-001",
  "totalFilas": 2,
  "guardadas": 1,
  "rechazadas": 1,
  "enRevision": 0,
  "filas": [
    {
      "numeroFila": 2,
      "estado": "RECHAZADA",
      "motivo": "precio_cop debe ser un entero positivo"
    },
    {
      "numeroFila": 3,
      "estado": "GUARDADA",
      "ofertaId": "oferta-ejemplo-001"
    }
  ]
}
```

- `numeroFila` cuenta la cabecera como fila 1; la primera fila de datos es la 2.
- Si el archivo no tiene cabecera válida o está vacío: `422`/`400` y no se procesa ninguna fila.
- Fixture: `importacionCsvConErroresMock`.

---

## 10. Facturas con IA (administrador, condicional)

### 10.1 `POST /api/facturas/extraer`

Requiere Bearer y rol `ADMIN` (`401` sin token, `403` para `COMPRADOR`). Historia `Could`/Sprint 3: solo se habilita cuando el flujo principal está estable.

**Content-Type:** `application/json`. La factura viaja en memoria, en Base64, y nunca se persiste ni se registra en logs. Solo se aceptan facturas sintéticas o anonimizadas.

**Cuerpo** (`ExtraerFacturaRequest`):

```json
{
  "nombre": "factura-demo.pdf",
  "mimeType": "application/pdf",
  "contenidoBase64": "<contenido Base64>"
}
```

| Campo | Regla |
|---|---|
| `nombre` | Obligatorio; 1 a 255 caracteres |
| `mimeType` | `image/jpeg`, `image/png`, `image/webp` o `application/pdf` |
| `contenidoBase64` | Base64 del archivo; tamaño decodificado máximo 5 MiB |

**Respuesta `200 OK`** (`ExtraccionFacturaResponse`) con dos formas:

```json
{
  "estado": "PROPUESTA_LISTA",
  "requiereConfirmacionManual": true,
  "propuesta": {
    "proveedor": "gemini",
    "modelo": "gemini-2.0-flash",
    "renglones": [
      {
        "descripcion": "Arroz 1 kg",
        "cantidad": 1,
        "precioUnitarioCop": 4900,
        "confianza": 0.9
      }
    ]
  }
}
```

```json
{
  "estado": "REVISION_MANUAL",
  "requiereConfirmacionManual": true,
  "motivo": "PROVEEDOR_NO_DISPONIBLE",
  "mensaje": "El servicio de IA no está disponible en este momento. Puedes continuar con la entrada manual."
}
```

- `estado`: `PROPUESTA_LISTA` cuando hay renglones que confirmar; `REVISION_MANUAL` cuando toca digitar a mano.
- `requiereConfirmacionManual` es siempre `true`: ningún renglón propuesto se persiste sin confirmación humana (la confirmación es un paso aparte de la UI).
- `motivo` solo aparece con `REVISION_MANUAL`: `ARCHIVO_INVALIDO`, `PROVEEDOR_NO_DISPONIBLE`, `RESPUESTA_INVALIDA` o `SIN_RENGLONES`.
- `precioUnitarioCop` puede ser `null` cuando la factura no lo muestra; `confianza` está entre 0 y 1.
- Errores: `400` cuerpo inválido (nombre, tipo MIME o Base64); `422` archivo vacío, demasiado grande o con tipo no permitido; la caída o timeout del proveedor **no** es error HTTP: responde `200` con `REVISION_MANUAL` y mensaje claro.
- Tipos compartidos y fixture (`extraccionFacturaPropuestaMock`) se agregan a `shared/contracts` junto con la UI de confirmación.

---

## 11. Mapeo con pantallas y estados de UI

| Pantalla / necesidad | Endpoints | Fixtures |
|---|---|---|
| Registro / login | `POST /auth/registro`, `POST /auth/login` | `loginResponseMock` (agregado en fixtures) |
| Mi lista | `GET /productos`, CRUD `/listas` e ítems | `catalogoProductosMock`, `listaVaciaMock`, `listaConItemsMock`, `errorRedMock` |
| Preferencias | `GET /sucursales` | `sucursalesMock`, `preferenciasMock` |
| Comparador | `POST /comparaciones` | `comparacionGanadoraParejaBCMock`, `comparacionEmpate1700Mock`, `comparacionGanadoraIndividual5000Mock`, `comparacionFaltanteHuevosMock` |
| Mi recorrido | resultado de `POST /comparaciones` | mismos fixtures de comparación |
| Faltantes | `estado`, `faltantes`, `combinacionesValidas` vacías | `comparacionFaltanteHuevosMock` |
| Historial | `GET /comparaciones`, `GET /comparaciones/{id}` | `historialComparacionesMock` |
| Importación admin | `POST /ofertas/importar` | `importacionCsvConErroresMock` |
| Factura IA (admin) | `POST /facturas/extraer` | pendiente: `extraccionFacturaPropuestaMock` |

Estados de UI cubiertos: carga, vacío, error de red, ganadora individual, ganadora pareja, empate, faltante total y CSV con fila inválida + fila válida. Pendiente con HU-13: propuesta IA lista para confirmar y revisión manual con mensaje.

---

## 12. Uso de los tipos y mocks

```ts
import type {
  ComparacionResponse,
  CrearComparacionRequest,
  ListaDetalle,
  Producto,
} from '../../../shared/contracts';
import {
  comparacionGanadoraParejaBCMock,
  listaVaciaMock,
  preferenciasMock,
} from '../../../shared/contracts';
```

- El frontend consume los tipos/fixtures desde `shared/contracts` (Kevin y Camilo los importan cuando inicialicen el esqueleto frontend de HT-03). Hasta entonces, los mocks permiten construir componentes sin backend.
- El backend mantiene sus DTOs de presentación en `backend/src/presentation/contracts/` (validación con `class-validator` y Swagger con `@ApiProperty`), espejando estos tipos. Las pruebas de contrato verifican que los fixtures y DTOs sigan alineados.
- Los cambios de contrato se anuncian en el issue correspondiente y se hacen en un PR pequeño y revisado por backend y frontend; no se modifica un campo silenciosamente.
- No agregar lógica de negocio en `shared/contracts`: el motor real vive en el dominio del backend (HU-06).

## 13. Validación del contrato

- `shared/contracts/tsconfig.json` permite verificar tipos con el TypeScript del backend (`npx tsc -p shared/contracts/tsconfig.json`).
- `backend/src/presentation/contracts/contracts.spec.ts` valida DTOs de entrada y comprueba los valores clave de los fixtures de la página 3, faltante total, error de red y CSV.
- Evidencia esperada en el PR de HT-05: salida de typecheck, Jest y CI en verde.
