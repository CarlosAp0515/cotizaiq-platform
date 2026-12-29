# Documentación de CotizaIQ

Esta carpeta concentra la documentación funcional, técnica y de proceso del Proyecto Integrador **CotizaIQ | Mercado inteligente** (RIWI — CODEUP: Beyond Limits, Ruta Avanzada 2026 C5 BQA).

> **Estado:** documentación en construcción durante el **Sprint 1**. Este índice se actualiza a medida que se crean los documentos; las rutas marcadas como *planificadas* todavía no existen en el repositorio.

## Enlaces del proyecto

- **Repositorio:** [CarlosAp0515/cotizaiq-platform](https://github.com/CarlosAp0515/cotizaiq-platform)
- **README principal:** [../README.md](../README.md)
- **Tablero Scrum:** [CotizaIQ — Tablero Scrum](https://github.com/users/DSergioTobias/projects/1)
- **Backlog e issues:** [Issues del repositorio](https://github.com/CarlosAp0515/cotizaiq-platform/issues)
- **Guía de trabajo del equipo:** documento interno *CotizaIQ | Mercado inteligente — Guía de trabajo* (RIWI, 2026)
- **Enunciado:** *CODEUP RIWI: Beyond Limits — Proyecto Integrador Ruta Avanzada 2026 C5 BQA*

## Cómo está organizada la documentación

| Sección | Ubicación | Qué debe contener | Estado |
|---|---|---|---|
| Producto y alcance | `docs/01-producto/` | Alcance del MVP, catálogo piloto, validación con 5 compradores, mockups y decisiones de producto | Planificado (Sprint 1) |
| Arquitectura | `docs/02-arquitectura.md` | Clean Architecture del backend, responsabilidades frontend/backend, diagramas, decisiones técnicas y justificación del stack | Planificado (Sprint 1) |
| Modelo de datos | `docs/03-modelo-de-datos.md` | DER, normalización 3FN, entidades, relaciones, restricciones, historial de ofertas y snapshots de comparación | Planificado (Sprint 1, HT-04) |
| Contrato de API | [`docs/contratos-api.md`](contratos-api.md) | Endpoints, DTOs, respuestas de error, ejemplos y escenarios de la página 3 | Disponible (Sprint 1, HT-05) |
| Scrum | `docs/04-scrum/` | Actas de planning, review y retrospectiva, acuerdos, impedimentos, evidencias y decisiones por sprint | En curso |
| Pruebas | `docs/05-pruebas/` | Plan de pruebas, casos y escenarios, registro de defectos, correcciones y evidencias de aceptación | Planificado (Sprint 2–3) |
| Uso de IA | `docs/06-uso-de-ia.md` | Registro transparente de herramientas de IA/automatización usadas en el desarrollo, propósito, validación humana y responsable | Planificado (Sprint 1–3) |
| Entregables | `docs/07-entregables/` | Documentos técnicos en español e inglés, guiones de los pitches y enlaces a evidencias de sustentación | Planificado (Sprint 3) |
| Mockups | `docs/mockups/` | Enlaces o exportaciones de los prototipos de las cinco pantallas | Planificado (Sprint 1, HT-06) |

## Documentación existente en el repositorio

| Documento | Descripción |
|---|---|
| [README.md](../README.md) | README principal: problema, alcance, stack, estructura, equipo, Scrum, Git y primeros pasos. |
| [docs/contratos-api.md](contratos-api.md) | Contrato de API v0.1: endpoints, DTOs, errores, mocks y escenarios de la página 3 (HT-05). |
| [shared/contracts/README.md](../shared/contracts/README.md) | Tipos TypeScript compartidos y fixtures/mocks del contrato de API. |
| [docs/README.md](README.md) | Este índice de documentación. |
| [backend/README.md](../backend/README.md) | Punto de partida del carril backend (NestJS + TypeScript). |
| [frontend/README.md](../frontend/README.md) | Punto de partida del carril frontend (React + TypeScript). |
| [data-ai/README.md](../data-ai/README.md) | Punto de partida del carril de datos e IA. |
| [.github/pull_request_template.md](../.github/pull_request_template.md) | Checklist obligatorio para Pull Requests. |
| [.github/ISSUE_TEMPLATE/user_story.md](../.github/ISSUE_TEMPLATE/user_story.md) | Plantilla de historia de usuario para issues. |
| [.github/workflows/ci-checks.yml](../.github/workflows/ci-checks.yml) | Workflow de CI para build de frontend/backend y sintaxis Python. |

## Fuentes de verdad

1. **Alcance y prioridades:** el Product Backlog en GitHub Issues y las decisiones registradas por el Product Owner.
2. **Reglas de negocio:** la guía de trabajo de CotizaIQ y los criterios de aceptación de cada issue; si hay conflicto, se resuelve con el Product Owner y se documenta en el issue/PR.
3. **Contrato técnico:** `docs/contratos-api.md`, `docs/02-arquitectura.md` y `docs/03-modelo-de-datos.md` cuando estén disponibles.
4. **Proceso:** tablero Scrum, milestones `Sprint 1/2/3`, actas y registro de impedimentos en `docs/04-scrum/`.
5. **Evidencias:** Pull Requests, issues cerrados, CI en verde, capturas y pruebas en `docs/05-pruebas/`.

## Reglas para documentar

- Escribir en **español** y en **Markdown**; los documentos técnicos finales de RIWI se entregarán también en inglés.
- Usar enlaces relativos dentro del repositorio y nombrar los archivos en minúsculas con guiones.
- Cada cambio de código que afecte alcance, arquitectura, modelo de datos, endpoints o reglas de negocio debe actualizar la documentación en el **mismo Pull Request**.
- Incluir fecha, responsable e issue relacionado cuando se registren decisiones, actas o cambios relevantes.
- No incluir credenciales, tokens, archivos `.env`, datos personales reales ni facturas sin anonimizar. Para pruebas de IA usar facturas sintéticas o anonimizadas.
- Todo uso relevante de IA o automatización durante el desarrollo debe quedar registrado en `docs/06-uso-de-ia.md`, indicando herramienta, propósito, quién la usó y cómo se validó el resultado.
- Las actas y evidencias Scrum deben ser breves, verificables y con acuerdos, responsables y fechas; no se trata de llenar plantillas, sino de dejar trazabilidad del trabajo.

## Convención de nombres sugerida

- `docs/01-producto/alcance-mvp.md`
- `docs/01-producto/catalogo-piloto.md`
- `docs/01-producto/validacion-5-compradores.md`
- `docs/02-arquitectura.md`
- `docs/03-modelo-de-datos.md`
- `docs/contratos-api.md`
- `docs/04-scrum/sprint-1/planning.md`, `review.md`, `retrospectiva.md`, `actas.md`, `impedimentos.md`
- `docs/05-pruebas/casos-de-prueba.md`, `defectos.md`, `evidencias.md`
- `docs/06-uso-de-ia.md`

## Relación con los sprints

| Sprint | Documentación esperada |
|---|---|
| **Sprint 1** | Alcance y MVP, catálogo piloto, mockups/validación, arquitectura inicial, modelo de datos, contrato de API, acta de planning y retrospectiva, registro inicial de uso de IA. |
| **Sprint 2** | Actualización de arquitectura y modelo de datos, casos de prueba y evidencias del flujo principal, registro de defectos y correcciones, actas de seguimiento. |
| **Sprint 3** | Documento técnico final en español e inglés, evidencias de validación con usuarios, guiones de pitch, cierre de actas y retrospectiva final. |
