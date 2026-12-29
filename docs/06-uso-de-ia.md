# Uso de Inteligencia Artificial — CotizaIQ

> **Responsable de este registro:** Sergio Tobías (`@DSergioTobias`) · **Actualización:** 27 de diciembre de 2026  
> **Propósito:** cumplir el requisito de RIWI de usar la IA de forma consciente, responsable, transparente y verificable, tanto en el proceso de desarrollo como en la funcionalidad opcional del producto.

La IA en el desarrollo es **obligatoria** según RIWI; la IA como funcionalidad del producto es **opcional**. En CotizaIQ la lectura asistida de facturas (HU-13 / #22) es una historia `Could` y condicional: solo se integra cuando el flujo principal esté estable.

## 1. Registro de uso de IA en el desarrollo

Cada integrante debe registrar aquí el uso relevante de asistentes de IA o automatización durante el desarrollo. La validación humana y las pruebas son obligatorias antes de mergear.

| Fecha      | Responsable   | Herramienta / asistente     | Propósito                                                                                                           | Entregables relacionados                                                                     | Validación humana                                              |
| ---------- | ------------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| 2026-12-17 | Sergio Tobías | Asistente de IA en OpenCode | Redacción de README principal e índice de documentación                                                             | PR #24 (`README.md`, `docs/README.md`)                                                       | Revisado antes del merge; CI en verde                          |
| 2026-12-19 | Sergio Tobías | Asistente de IA en OpenCode | Borrador del contrato de API, tipos compartidos, fixtures, DTOs y pruebas de contrato                               | PR #26 (`docs/contratos-api.md`, `shared/contracts/`, `backend/src/presentation/contracts/`) | Pendiente de aprobación de pares; CI en verde                  |
| 2026-12-20 | Sergio Tobías | Asistente de IA en OpenCode | Preparación de Dockerfile multi-etapa y guía de despliegue                                                          | PR #27 (`backend/Dockerfile`, `backend/.dockerignore`, `docs/despliegue.md`)                 | Pendiente de revisión de pares; CI y smoke test local en verde |
| 2026-12-23 | Sergio Tobías | Asistente de IA en OpenCode | Implementación aislada del adaptador de factura (puerto, caso de uso, adaptador Gemini con pruebas) y este registro | Rama `feature/22-hu-13-factura-ia` (PR pendiente)                                            | Pendiente de revisión humana/CI antes de integrar              |
| 2026-12-27 | Sergio Tobías | Asistente de IA en Kiro      | Integración del endpoint `POST /api/facturas/extraer`: módulo NestJS con selección de adaptador por configuración, DTOs validados, controlador con mapeo de errores y pruebas nuevas | PR #28 (`backend/src/factura-ia.module.ts`, `backend/src/presentation/factura-ia/`)           | Typecheck/lint/build y 22/22 tests en verde; smoke test local 200/400 sin clave de IA |
| 2026-12-29 | Sergio Tobías | Asistente de IA en Kiro      | Endurecimiento de secretos del despliegue: `JWT_SECRET` obligatorio, largo y distinto del valor commiteado; compose local de verificación | PR #27 (`backend/src/infrastructure/config/env.validation.ts`, `docker-compose.yml`, `docs/despliegue.md`) | 10/10 tests en verde; smoke test production sin secreto falla al arrancar y con secreto único responde `/api/health` 200 |

> Los demás integrantes (Kevin, Carlos, Camilo, Saúl) deben agregar sus propios registros cuando usen IA para código, documentación, diseño o pruebas. No se deben incluir claves, tokens, capturas con datos personales ni contenido de facturas reales.

Reglas del registro:

- Indicar **qué** se pidió o generó, **quién** lo usó, **dónde** quedó y **cómo** se verificó.
- Ningún fragmento generado por IA se acepta sin revisión humana: el integrante que lo sube debe entenderlo, probarlo y poder explicarlo en la sustentación.
- Las decisiones técnicas y funcionales relevantes se justifican en el issue/PR correspondiente, no solo por “lo generó la IA”.
- No pegar en prompts datos personales, credenciales, tokens ni facturas reales sin anonimizar.

## 2. Uso de IA en el producto: HU-13 (#22)

### 2.1 Alcance previsto

Como comprador, quiero subir una factura **sintética o anonimizada** y que la IA proponga los productos y cantidades, revisando y corrigiendo antes de guardar, para armar mi lista más rápido.

Flujo previsto:

1. El usuario selecciona una imagen (JPG/PNG/WEBP) o PDF de ejemplo anonimizado, de hasta 5 MiB.
2. El backend valida tipo y tamaño en memoria y llama al proveedor de IA mediante un adaptador aislado.
3. La IA devuelve renglones propuestos: descripción, cantidad, precio unitario si aparece y confianza.
4. El usuario **debe** revisar, corregir y confirmar cada renglón antes de agregarlo a la lista. Nada se guarda automáticamente.
5. Si la IA falla, tarda demasiado, responde mal o no da renglones válidos, se muestra un mensaje y se ofrece la entrada manual ya existente sin perder lo digitado.

### 2.2 Reglas de privacidad y seguridad

- Solo se usan facturas **sintéticas o anonimizadas** durante el piloto; no se suben facturas reales con datos personales.
- El backend **no persiste** la imagen/PDF ni el contenido extraído sin confirmación; el archivo se procesa en memoria y no se registra en logs.
- La API key del proveedor vive en variables de entorno del servidor (`AI_API_KEY`), nunca en el frontend ni en el repositorio.
- Los prompts no deben incluir datos personales innecesarios; la respuesta debe limitarse a renglones de productos.
- Antes de aceptar documentos reales en una etapa futura se debe definir: consentimiento informado, acceso, plazo de borrado, condiciones del servicio de IA y responsable del tratamiento.
- No se usa IA para calcular el motor de compra ni para decidir la recomendación; el motor es determinista y auditable (HU-06).

### 2.3 Diseño técnico y archivos

La implementación aislada vive en:

- **Dominio:** `backend/src/domain/factura-ia/factura-ia.entity.ts` — tipos puros del archivo, renglón propuesto, propuesta y resultado (propuesta lista o revisión manual).
- **Aplicación:** `backend/src/application/factura-ia/` — puerto `ProveedorExtraccionFactura` y caso de uso `ExtraerFacturaUseCase` (valida archivo, orquesta, filtra renglones inválidos y garantiza fallback manual).
- **Infraestructura:** `backend/src/infrastructure/ia/gemini-factura.adapter.ts` — adaptador a Gemini con timeout, API key solo en el encabezado del servidor y parseo seguro de la respuesta; `fetch` inyectable para pruebas.
- **Pruebas:** specs junto al caso de uso y al adaptador, usando proveedor simulado; no requieren red ni API key real.
- **Módulo y endpoint:** `backend/src/factura-ia.module.ts` elige el adaptador por configuración (`AI_PROVIDER`/`AI_API_KEY`/`AI_MODEL`) con un proveedor no configurado que degrada a revisión manual en lugar de romper el arranque; `backend/src/presentation/factura-ia/` expone `POST /api/facturas/extraer` con DTO validado (`nombre`, `mimeType`, `contenidoBase64`) y respuesta documentada en OpenAPI (`PROPUESTA_LISTA` o `REVISION_MANUAL` con motivo y mensaje; `422` para archivo inválido).

La autorización del endpoint (rol `ADMIN` con los guards JWT de HU-01) y la pantalla de carga/revisión se habilitan al integrar los PRs #32 y el frontend; el endpoint ya queda cableado y probado sin secretos.

### 2.4 Variables de entorno previstas

En `backend/.env.example` quedan comentadas (sin valores reales):

- `AI_PROVIDER`: `gemini` para el adaptador implementado.
- `AI_API_KEY`: clave del proveedor, configurada solo en la plataforma/entorno seguro.
- `AI_MODEL`: identificador del modelo Gemini habilitado para el proyecto (a confirmar por el equipo según disponibilidad y presupuesto).

### 2.5 Pendientes antes de habilitar HU-13 en producción

- [ ] Decidir proveedor definitivo, modelo y presupuesto (la guía reserva hasta $15.000 COP/mes para IA).
- [ ] Configurar `AI_API_KEY` como secreto en la plataforma cloud; nunca en Git.
- [ ] Definir y documentar consentimiento, plazo de borrado y condiciones del servicio antes de aceptar facturas reales.
- [x] Implementar el endpoint/módulo NestJS `POST /api/facturas/extraer` (hecho en esta rama, con degradación controlada sin clave de IA).
- [ ] Activar `@Roles('ADMIN')` y el guard JWT del endpoint al integrar HU-01 (PR #32).
- [ ] Agregar la sección del endpoint al contrato de API en HT-05 (PR #26).
- [ ] Implementar la UI de carga y revisión (Camilo como apoyo) cuando el frontend esté inicializado.
- [ ] Ejecutar pruebas con facturas sintéticas y registrar evidencia en el issue #22.
- [ ] Confirmar que el flujo principal (auth, listas, motor, comparador, recorrido y faltantes) esté estable antes de desplegar la funcionalidad.

## 3. Declaración de responsabilidad

El equipo es responsable de la solución entregada. La IA se usa como apoyo para redactar, generar borradores, escribir pruebas o acelerar tareas repetitivas; las decisiones finales, la validación de datos y la explicación en la sustentación corresponden a las personas del equipo.
