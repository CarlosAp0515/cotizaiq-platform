# Backend - CotizaIQ (NestJS + TypeScript)

API y lógica de negocio para la plataforma CotizaIQ, desarrollada con NestJS y estructurada bajo los principios de **Clean Architecture** (Arquitectura Limpia).

---

## 🏛 Arquitectura del Proyecto

El backend está desacoplado en capas concéntricas con estricto control de dependencias:

```text
backend/src/
├── domain/               # Capa de Dominio (Entidades e interfaces de negocio puras)
│   │                     # ⚠️ Regla: Sin imports de @nestjs, Prisma, Express ni validadores HTTP
│   ├── health/
│   │   └── health.entity.ts
│   ├── productos/
│   │   └── producto.entity.ts  # Producto, UnidadMedida y búsqueda activa por nombre/EAN
│   └── index.ts
│
├── application/          # Capa de Aplicación (Casos de uso y contratos de puertos/servicios)
│   │                     # ⚠️ Regla: Depende solo del dominio y contratos
│   ├── health/
│   │   └── health-service.interface.ts
│   ├── productos/
│   │   └── productos-service.interface.ts  # Puerto IProductosService + token PRODUCTOS_SERVICE
│   └── index.ts
│
├── infrastructure/       # Capa de Infraestructura (Implementaciones, DB, adaptadores externos)
│   ├── config/           # Validación de variables de entorno con class-validator
│   │   └── env.validation.ts
│   ├── health/           # Implementación del servicio de Health
│   │   ├── health.service.ts
│   │   └── health.service.spec.ts
│   └── productos/        # Catálogo semilla HT-05 y búsqueda de productos activos
│       ├── productos.seed.ts
│       ├── productos.service.ts
│       └── productos.service.spec.ts
│
├── presentation/         # Capa de Presentación (Controladores HTTP, DTOs, Filtros)
│   ├── filters/          # Filtro global de excepciones con formato estándar
│   │   └── http-exception.filter.ts
│   ├── health/           # Controlador y DTOs de OpenAPI/Swagger
│   │   ├── health-response.dto.ts
│   │   ├── health.controller.ts
│   │   └── health.controller.spec.ts
│   └── productos/        # GET /api/productos?q= (público, Swagger)
│       ├── productos.dto.ts
│       ├── productos.controller.ts
│       └── productos.controller.spec.ts
│
├── health.module.ts      # Módulo de Health que orquesta dependencias
├── productos.module.ts   # Módulo de Productos que orquesta dependencias
├── app.module.ts         # Módulo raíz de la aplicación
└── main.ts               # Punto de entrada (Prefijo /api, Swagger en /docs, ValidationPipe)
```

---

## 🚀 Requisitos Previos

- **Node.js** v20 o superior
- **npm** v10 o superior
- **PostgreSQL** v16 (opcional para el esqueleto inicial, obligatorio a partir de HT-04)

---

## 🛠 Instalación y Configuración

1. **Instalar dependencias:**
   ```bash
   npm install
   ```

2. **Configurar variables de entorno:**
   Copiar el archivo `.env.example` a `.env`:
   ```bash
   cp .env.example .env
   ```

   Variables disponibles:
   * `PORT`: Puerto donde corre el servidor (por defecto: `3000`).
   * `NODE_ENV`: Entorno (`development`, `production`, `test`).
   * `DATABASE_URL`: Cadena de conexión PostgreSQL.
   * `JWT_SECRET`: Clave secreta para firma y verificación de tokens.
   * `FRONTEND_URL`: URL del cliente web para configuración CORS.

---

## 💻 Ejecución

```bash
# Modo desarrollo con recarga en caliente (watch mode)
npm run start:dev

# Modo producción compilado
npm run build
npm run start:prod
```

Una vez en ejecución:
* **API base:** [http://localhost:3000/api](http://localhost:3000/api)
* **Health Check:** [http://localhost:3000/api/health](http://localhost:3000/api/health)
* **Productos (HU-02):** [http://localhost:3000/api/productos](http://localhost:3000/api/productos) — busca productos activos por nombre o EAN con `?q=`, por ejemplo `/api/productos?q=arroz` o `/api/productos?q=7700000000011`; `q` admite máximo 100 caracteres.
* **Documentación Swagger / OpenAPI:** [http://localhost:3000/docs](http://localhost:3000/docs)

---

## 🧪 Pruebas y Calidad de Código

```bash
# Auditoría de límites de Clean Architecture (desde la raíz del repositorio)
bash scripts/check-clean-architecture.sh

# Verificación de tipos TypeScript
npm run typecheck

# Linter de código (ESLint)
npm run lint

# Verificación de formato (Prettier)
npx prettier --check "src/**/*.ts" "test/**/*.ts"

# Pruebas unitarias
npm test

# Pruebas End-to-End (e2e)
npm run test:e2e

# Auditoría de dependencias
npm audit --audit-level=high
```
