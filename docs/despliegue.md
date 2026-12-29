# Despliegue — CotizaIQ (HU-14)

> **Issue:** [#8 HU-14](https://github.com/CarlosAp0515/cotizaiq-platform/issues/8) · **Sprint:** 1  
> **Estado:** preparación técnica inicial. El despliegue real y la URL pública siguen pendientes de los prerrequisitos listados abajo.

Este documento describe cómo desplegar CotizaIQ en una plataforma cloud con URL pública, sin túneles ni servidores locales. La guía de trabajo de RIWI exige que la aplicación esté operativa en la nube y que la primera consulta funcional exista desde la Semana 1.

## 1. Arquitectura de despliegue prevista

```text
Navegador / móvil
       │ HTTPS
       ▼
Frontend estático (React + Vite)  ──►  Backend NestJS (contenedor)  ──►  PostgreSQL gestionado
       URL pública frontend                 URL pública backend                instancia cloud
                                             /api/health (público)
```

- **Frontend:** build estático servido por plataforma cloud (por definir con Kevin en HT-03).
- **Backend:** contenedor definido en [`backend/Dockerfile`](../backend/Dockerfile), expuesto por HTTPS; health check público `GET /api/health`.
- **Base de datos:** PostgreSQL gestionado (proveedor por definir); la conexión llega al backend por variable de entorno `DATABASE_URL`. El esquema y migraciones se incorporan con HT-04 (#5).
- **CORS:** el backend lee `FRONTEND_URL` y solo permite el origen público del frontend.
- **Secretos:** todos se configuran en el panel de la plataforma cloud; nunca en el repositorio ni en capturas.

## 2. Variables de entorno

### Backend

| Variable                 | Obligatoria para HU-14 | Uso                                                                                                        |
| ------------------------ | ---------------------- | ---------------------------------------------------------------------------------------------------------- |
| `NODE_ENV`               | Sí                     | `production` en cloud                                                                                      |
| `PORT`                   | Sí                     | La asigna la plataforma o se configura (por defecto `3000`); el contenedor escucha en todas las interfaces |
| `FRONTEND_URL`           | Sí                     | Origen HTTPS exacto del frontend para CORS, sin barra final                                                |
| `DATABASE_URL`           | Cuando exista HT-04    | Conexión PostgreSQL gestionada; guardar como secreto de la plataforma                                      |
| `JWT_SECRET`             | Sí en `production`      | Secreto aleatorio largo para firmar tokens; el backend ahora **rechaza arrancar** en `production` sin él (mínimo 32 caracteres y distinto del valor de desarrollo commiteado) |
| Variables de IA (`AI_PROVIDER`, `AI_API_KEY`, `AI_MODEL`) | No en esta historia | Solo cuando se apruebe HU-13 (#22); permanecen deshabilitadas; el adaptador implementado espera `AI_PROVIDER=gemini` |

`backend/.env.example` es la referencia de nombres; no contiene valores reales.

### Frontend

| Variable       | Uso                                                                                                  |
| -------------- | ---------------------------------------------------------------------------------------------------- |
| `VITE_API_URL` | URL base pública del backend (incluyendo `/api`, por definir en HT-03) para las llamadas del cliente |

> Las variables `VITE_*` se resuelven en tiempo de build en Vite: si cambia la URL del backend, hay que volver a construir/desplegar el frontend.

## 3. Procedimiento general de despliegue

1. **Elegir plataforma y cuenta:** el equipo acuerda proveedor para frontend, backend/PostgreSQL y responsable de la cuenta (ver sección 4). Revisar cuotas, costos y si el plan gratuito duerme el servicio.
2. **Aprovisionar PostgreSQL gestionado:** crear instancia, base y usuario de aplicación; guardar la cadena de conexión como secreto `DATABASE_URL` de la plataforma. No publicar la cadena en issues, PRs ni capturas.
3. **Desplegar backend:** crear un servicio desde el repositorio usando `backend/` como contexto de build y `backend/Dockerfile`. Configurar `NODE_ENV=production`, `FRONTEND_URL`, `PORT` y secretos. Verificar HTTPS y `GET https://<backend>/api/health`.
4. **Desplegar frontend:** cuando HT-03 esté disponible, configurar build `npm ci && npm run build` con salida `frontend/dist` y variable `VITE_API_URL` apuntando al backend público. Anotar la URL pública resultante.
5. **Cerrar CORS y verificar:** actualizar `FRONTEND_URL` del backend con el dominio exacto del frontend; redeploy si aplica. Probar desde otro dispositivo (móvil/datos móviles) que la pantalla inicial consulta `/api/health` y muestra el estado del backend.
6. **Aplicar base de datos:** cuando HT-04 esté mergeado, ejecutar migraciones y seed contra PostgreSQL gestionado desde un entorno seguro; nunca desde el frontend.
7. **Evidenciar:** pegar en el issue #8 la URL pública del frontend, la URL de `/api/health`, captura desde móvil/otro dispositivo, plataforma usada y fecha. Actualizar README principal con enlaces y pasos (cuando no haya conflicto con PRs abiertos).
8. **Evitar que se duerma:** revisar política de suspensión del plan gratuito; si aplica, configurar monitoreo/ping periódico o plan que mantenga el servicio activo el día de la sustentación.
9. **Actualizaciones:** el backend se actualiza desde `develop`/`main` según integración de la plataforma; ninguna rama de feature se despliega directo a producción sin PR mergeado.

## 4. Pendientes y responsables

| Pendiente                                                                                                                                                      | Responsable                                              | Por qué bloquea HU-14                                                                                                           |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Inicializar frontend React + TS + Tailwind con `npm run build`, URL base configurable por `VITE_API_URL` y pantalla/consulta inicial que consuma `/api/health` | **Kevin** (HT-03 #4)                                     | Sin frontend construible no hay aplicación pública que consultar desde el navegador                                             |
| Confirmar que el backend corre con `node dist/main.js` en producción, CORS desde `FRONTEND_URL` y variables de entorno documentadas                            | **Saúl** (revisión HT-02 y support)                      | El contenedor ya usa el build NestJS; se requiere confirmación del dueño backend y revisar el Dockerfile                        |
| Aprovisionar PostgreSQL gestionado y entregar `DATABASE_URL` por el gestor de secretos de la plataforma; cargar esquema/migraciones cuando HT-04 exista        | **Carlos** (HT-04 #5 y datos)                            | La arquitectura de aceptación pide PostgreSQL desplegado; el CRUD y datos reales dependen de HT-04                              |
| Cuenta/plan en la plataforma cloud (o autorización para crearla) y acceso del equipo para configurar variables y dominios                                      | **Equipo / Carlos como admin del repo**                  | No hay cuenta ni credenciales cloud en el entorno; se necesita decisión de proveedor y presupuesto (tope guía: $60.000 COP/mes) |
| Aprobar o revisar el PR de preparación de despliegue (Dockerfile + guía)                                                                                       | **Carlos** (revisor sugerido en #8) y **Saúl** (backend) | Deja listo el backend para el primer deploy mientras llega el frontend                                                          |
| Coordinación final, configuración de secretos, deploy, smoke test y evidencia de URL                                                                           | **Sergio** (responsable HU-14)                           | Ejecuta el despliegue cuando existan los prerrequisitos anteriores                                                              |

## 5. Lo que ya está listo en esta rama

- [`backend/Dockerfile`](../backend/Dockerfile): build multi-etapa con Node 20 Alpine, instala dependencias, compila NestJS, deja runtime de producción sin devDependencies, ejecuta como usuario `node`, expone `PORT` y define healthcheck contra `/api/health`.
- [`backend/.dockerignore`](../backend/.dockerignore): excluye `node_modules`, `dist`, `coverage`, `.env*` y archivos de entorno local para no filtrar secretos al contexto de build.
- Esta guía de despliegue y lista de prerrequisitos.
- **Validación de secretos al arrancar** (`backend/src/infrastructure/config/env.validation.ts`): en `NODE_ENV=production` el backend exige un `JWT_SECRET` presente, de al menos 32 caracteres y distinto del valor de desarrollo commiteado; además valida `ADMIN_*` y `AI_*` opcionales. Cubierto por pruebas en `env.validation.spec.ts`.
- [`docker-compose.yml`](../docker-compose.yml): levanta PostgreSQL 16 y la imagen del backend con `NODE_ENV=production`, exigiendo `JWT_SECRET` exportado para arrancar; permite ensayar localmente el mismo flujo de secretos que exigirá la plataforma cloud.

## 6. Evidencia esperada para cerrar HU-14

- [ ] URL pública del frontend accesible desde otro dispositivo sin VPN/túnel.
- [ ] `GET https://<backend>/api/health` responde `200` con estado `ok`.
- [ ] El frontend consulta el backend público y muestra el estado de conexión.
- [ ] PostgreSQL gestionado creado y conectado (cuando HT-04 esté disponible).
- [ ] Variables de entorno configuradas en la plataforma; ningún secreto en GitHub.
- [ ] `JWT_SECRET` único por entorno, generado con `openssl rand -hex 32` (la validación de arranque lo exige en `production`).
- [ ] Captura de pantalla desde móvil/otro dispositivo y enlaces pegados en el issue #8.
- [ ] README principal actualizado con URLs, plataforma y pasos de despliegue.
- [ ] Revisión de cuotas/plan gratuito y estrategia para que el servicio no se duerma durante la sustentación.

## 7. Verificación local antes de desplegar

Desde `backend/`:

```bash
npm ci
npm run build
node dist/main.js
# En otra terminal:
curl http://localhost:3000/api/health
```

La construcción local ya fue validada en CI (`Backend checks`). La construcción de la imagen Docker y el despliegue en cloud se verifican cuando el equipo elija proveedor y proporcione la cuenta correspondiente.

Verificación con la imagen de producción (Compose):

```bash
# Desde la raíz del repositorio; JWT_SECRET es obligatorio para que arranque.
JWT_SECRET=$(openssl rand -hex 32) docker compose up --build
curl http://localhost:3000/api/health
# Sin JWT_SECRET se espera un error explícito del backend o de Compose,
# nunca un arranque silencioso con el secreto de desarrollo.
docker compose down
```
