# CotizaIQ | Mercado inteligente

> Proyecto Integrador RIWI — CODEUP: Beyond Limits · Ruta Avanzada 2026 C5 BQA · Piloto en Barranquilla.

**Repositorio:** [CarlosAp0515/cotizaiq-platform](https://github.com/CarlosAp0515/cotizaiq-platform)  
**Tablero Scrum:** [CotizaIQ — Tablero Scrum](https://github.com/users/DSergioTobias/projects/1)  
**Issues y Backlog:** [Issues del repositorio](https://github.com/CarlosAp0515/cotizaiq-platform/issues)  
**Documentación:** [docs/README.md](docs/README.md)

---

## Descripción

CotizaIQ es una aplicación web que ayuda a hogares y estudiantes de Barranquilla a decidir si conviene dividir la compra entre dos supermercados o quedarse en uno solo, teniendo en cuenta el costo real de desplazamiento.

La pregunta que resuelve el producto es:

> ¿Vale la pena ir a dos supermercados para ahorrar $1.700 si el segundo trayecto cuesta $5.000?

El usuario arma su lista, indica cuánto le cuesta la primera salida y una visita adicional, y recibe una recomendación con el total, los productos que debe comprar en cada tienda y la fecha de observación de cada precio.

## Problema y propuesta de valor

- Comparar precios de una lista completa entre supermercados no es inmediato: los precios cambian, faltan productos y el costo de visitar dos tiendas puede eliminar el ahorro.
- CotizaIQ compara referencias idénticas, calcula el total incluyendo transporte y explica qué comprar en cada lugar.
- La decisión se basa en datos verificables y recientes, no en promociones condicionadas ni sustituciones de marca.

## Alcance del piloto (MVP)

- **3 sucursales** cercanas en Barranquilla.
- Catálogo inicial de hasta **50 productos**.
- Máximo **2 visitas** por compra.
- Solo se comparan **referencias idénticas** (misma marca, presentación y unidad).

### Flujo principal

1. **Mi lista:** buscar productos por nombre o EAN, elegir la presentación exacta, cambiar cantidades y guardar la lista en la cuenta.
2. **Preferencias:** elegir una o dos sucursales, indicar el costo de la primera salida y el costo de una visita adicional.
3. **Comparador:** ver precios por producto, fecha de observación, faltantes y total por tienda; distinguir el menor precio unitario del menor gasto total.
4. **Mi recorrido:** ver qué comprar en cada tienda, subtotal, transporte, total y diferencia frente a la mejor tienda individual.
5. **Historial:** reabrir una comparación con sus precios originales; al recalcular se guarda una nueva versión con fecha y hora.

### Reglas del motor de compra

- Evaluar las 3 tiendas individuales y las 3 parejas.
- Para cada combinación, asignar cada producto a la oferta válida más barata y multiplicar por la cantidad.
- Sumar transporte por visita usada, sin cobrar dos veces por productos repetidos.
- Descartar combinaciones incompletas.
- Ordenar por menor total y desempatar por menor número de visitas.

Ejemplo de referencia de la guía (canasta de 5 productos, primera salida $0):

| Visita adicional | Total en B + C | Recomendación |
|---|---|---|
| $1.000 | $44.600 | Dividir la compra ahorra $700. |
| $1.700 | $45.300 | Empate: preferir una visita. |
| $5.000 | $48.600 | Ir a B o C evita gastar $3.300 más. |

### Fuera de alcance de la primera versión

- Reservas de inventario, pagos, pedidos o entregas.
- Sustituciones automáticas de marca o presentación.
- Descuentos por volumen, mínimos de compra y promociones condicionadas.
- Alertas, planes de pago y funcionalidades para negocios (etapas posteriores).
- Extracción web de precios sin autorización.

## Stack tecnológico

| Capa | Tecnología |
|---|---|
| Frontend | React + TypeScript + Tailwind CSS |
| Backend | NestJS + TypeScript con Clean Architecture |
| Base de datos | PostgreSQL (modelo relacional en 3FN) |
| ORM | Prisma (propuesto; se confirma en la historia HT-04) |
| Documentación de API | OpenAPI / Swagger |
| CI/CD | GitHub Actions |
| Despliegue | Plataforma cloud con URL pública (por definir en HU-14) |
| IA | Adaptador aislado para lectura asistida de facturas (condicional, HU-13) |

## Estructura del repositorio

```text
cotizaiq-platform/
├── README.md                 # Este archivo
├── docs/                     # Documentación funcional, técnica y de proceso
│   └── README.md             # Índice y reglas de la documentación
├── backend/                  # API NestJS + TypeScript (Clean Architecture)
├── frontend/                 # Aplicación React + TypeScript + Tailwind
├── data-ai/                  # Datos, ETL, análisis y scripts de IA
├── shared/
│   └── contracts/            # Tipos TS y fixtures/mocks del contrato de API
└── .github/
    ├── ISSUE_TEMPLATE/       # Plantilla de historia de usuario
    ├── workflows/            # CI de build frontend/backend y sintaxis Python
    └── pull_request_template.md
```

> **Estado del código:** el repositorio está en el Sprint 1 (planeación y habilitadores). Los esqueletos de backend y frontend se están construyendo en los issues HT-02 y HT-03; las carpetas aún contienen READMEs base. Las instrucciones de instalación y ejecución se actualizarán cuando esos esqueletos estén mergeados.

## Equipo y carriles

| Persona | GitHub | Rol | Carril principal |
|---|---|---|---|
| Sergio Tobías | [@DSergioTobias](https://github.com/DSergioTobias) | IA / Product Owner | Contrato de API, adaptador de IA, despliegue, priorización del backlog |
| Kevin Escorcia | [@KevinLise](https://github.com/KevinLise) | Frontend | Mi lista, preferencias, UI kit y componentes compartidos |
| Carlos Aponte | [@CarlosAp0515](https://github.com/CarlosAp0515) | Scrum Master / Analista de datos | Tablero y ceremonias, modelo de datos, catálogo, importación CSV y vigencia |
| Camilo Coronado | [@CAMC2901](https://github.com/CAMC2901) | Frontend / IA | Comparador, mi recorrido, faltantes, historial y apoyo UI de factura |
| Saúl | [@Sauhul](https://github.com/Sauhul) | Backend | NestJS, autenticación, permisos, motor de comparación y APIs |

Los roles son una guía de organización, no silos: todos los integrantes deben conocer el flujo completo, revisar PRs de otros carriles y poder explicar las decisiones del proyecto.

### Regla de carriles para evitar conflictos

- Cada persona trabaja principalmente en sus carpetas de feature y avisa en el issue antes de tocar archivos compartidos.
- Los archivos compartidos (`package.json`, lockfiles, router, `schema.prisma`, `tailwind.config`, `.env.example`, configuración de CI) se cambian en un PR pequeño e independiente, avisando al equipo.
- El modelo de datos, el contrato de API y los componentes base se congelan en Sprint 1 antes de abrir funcionalidades dependientes.

## Metodología de trabajo: Scrum y Git

### Scrum

- **Product Backlog:** issues de GitHub con historia, criterios de aceptación, responsable, revisor sugerido, prioridad, complejidad, sprint y dependencias.
- **Tablero:** [CotizaIQ — Tablero Scrum](https://github.com/users/DSergioTobias/projects/1), columnas `Backlog`, `Ready`, `En progreso`, `En revisión`, `Probando` y `Done`.
- **Milestones:** `Sprint 1` (planeación y habilitadores), `Sprint 2` (desarrollo e integración) y `Sprint 3` (cierre y sustentación).
- **Labels:** prioridad (`must`, `should`, `could`), sprint (`sprint-1/2/3`), frente (`backend`, `frontend`, `datos`, `ia`, `domain`, `infra`, `scrum`, `tests`, `ux`, `documentacion`) y complejidad.
- **Ceremonias:** planning, seguimiento diario, review y retrospectiva; las actas, acuerdos e impedimentos se guardan en `docs/04-scrum/`.
- El Scrum Master registra bloqueos y acuerdos. Cada tarea tiene responsable, revisor y criterio de aceptación.

### Ramas y Pull Requests

- `main`: versión estable y desplegable.
- `develop`: rama de integración del equipo.
- Ramas de trabajo: `feature/<nº issue>-hu-XX-slug`, `fix/`, `docs/`, `chore/` o `test/`; se crean desde `develop`.
- Todo cambio entra a `develop` mediante Pull Request; no se hace push directo a `main` ni a `develop`.
- Cada PR debe enlazar su issue, tener al menos **1 aprobación** de una persona distinta al autor, CI en verde y el checklist de la plantilla de PR completo.
- El merge se hace con **squash** y se elimina la rama después de integrar.
- Los commits deben ser pequeños y con mensajes claros (por ejemplo `feat:`, `fix:`, `docs:`, `test:`).

### Definición de Done (DoD)

Un issue se considera terminado cuando:

- [ ] Se cumplen todos los criterios de aceptación y están marcados en el issue.
- [ ] El PR fue revisado y aprobado por una persona distinta al autor.
- [ ] El CI está en verde (lint, typecheck, tests y build según aplique).
- [ ] Se adjuntó evidencia: salida de pruebas, capturas escritorio/móvil o enlaces.
- [ ] El contrato OpenAPI se actualizó si cambió un endpoint.
- [ ] No hay secretos, credenciales reales ni facturas con datos personales en el repositorio.
- [ ] La documentación relacionada se actualizó en el mismo PR.
- [ ] El tablero refleja el estado final y la rama fue eliminada tras el merge.

## Documentación

El índice completo, el estado de cada documento y las reglas para documentar están en **[docs/README.md](docs/README.md)**.

Se organiza en:

- **Producto y alcance:** problema, usuarios, MVP, catálogo piloto, validación con compradores y mockups.
- **Arquitectura:** Clean Architecture del backend, componentes de frontend, datos y despliegue.
- **Modelo de datos:** DER, normalización 3FN, restricciones, historial inmutable de ofertas y snapshots de comparación.
- **Contrato de API:** [`docs/contratos-api.md`](docs/contratos-api.md) (endpoints, DTOs, errores y escenarios de la página 3) y [`shared/contracts/`](shared/contracts/README.md) (tipos TS y fixtures compartidos).
- **Scrum:** actas de planning/review/retrospectiva, acuerdos, impedimentos y evidencias por sprint.
- **Pruebas:** plan, casos, defectos, correcciones y evidencias de aceptación.
- **Uso de IA:** registro transparente de herramientas de IA y automatización usadas durante el desarrollo y quién las validó.
- **Entregables:** documentos técnicos en español e inglés, guiones de pitch y evidencias de sustentación.

## Primeros pasos para contribuir

```bash
# 1. Clonar el repositorio y entrar a develop
git clone https://github.com/CarlosAp0515/cotizaiq-platform.git
cd cotizaiq-platform
git checkout develop
git pull origin develop

# 2. Crear tu rama desde el issue asignado
git checkout -b feature/<nº issue>-hu-XX-slug

# 3. Desarrollar, probar y hacer commit
git add .
git commit -m "feat: descripción corta del cambio"

# 4. Publicar la rama y abrir un Pull Request hacia develop
git push -u origin feature/<nº issue>-hu-XX-slug
```

Antes de abrir el PR:

- Actualiza tu rama con `git pull origin develop`.
- Verifica que los checks locales y el CI pasen.
- Completa la plantilla de PR, enlaza el issue y adjunta evidencia.
- No subas archivos `.env`, claves privadas, tokens, facturas reales sin anonimizar ni datos personales.

## Enlaces útiles

- [Guía de documentación](docs/README.md)
- [Tablero Scrum](https://github.com/users/DSergioTobias/projects/1)
- [Issues del repositorio](https://github.com/CarlosAp0515/cotizaiq-platform/issues)
- [Pull requests](https://github.com/CarlosAp0515/cotizaiq-platform/pulls)
- [README del backend](backend/README.md)
- [README del frontend](frontend/README.md)
- [README de datos e IA](data-ai/README.md)

---

**Nota:** esta documentación se actualiza durante el desarrollo del proyecto. Si un documento y el código no coinciden, se debe abrir un issue o corregir la documentación en el mismo PR que introduce el cambio.
