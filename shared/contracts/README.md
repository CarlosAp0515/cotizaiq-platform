# Contratos compartidos — CotizaIQ

Tipos TypeScript y fixtures/mocks del contrato de API acordado en **HT-05 (#6)**.

- **Tipos:** [`api.types.ts`](./api.types.ts)
- **Fixtures/mocks:** [`api.fixtures.ts`](./api.fixtures.ts)
- **Documentación completa:** [`docs/contratos-api.md`](../../docs/contratos-api.md)
- **DTOs backend:** [`backend/src/presentation/contracts/`](../../backend/src/presentation/contracts/)

## Reglas

- Este directorio no contiene lógica de negocio ni el motor de compra; solo formas JSON y datos de ejemplo tipados.
- Los datos de los fixtures son sintéticos y reproducibles. No representan direcciones reales, facturas reales ni precios verificados en campo.
- Cualquier cambio de campo debe actualizar en el mismo PR: `docs/contratos-api.md`, estos tipos, los fixtures, los DTOs backend y las pruebas de contrato.
- El frontend puede importar tipos y mocks desde `shared/contracts`; el backend mantiene DTOs espejo con validación y Swagger.

## Ejemplo de uso

```ts
import type {
  ComparacionResponse,
  CrearComparacionRequest,
  ListaDetalle,
} from '../../../shared/contracts';
import {
  comparacionGanadoraParejaBCMock,
  comparacionEmpate1700Mock,
  listaVaciaMock,
  listaConItemsMock,
  preferenciasMock,
} from '../../../shared/contracts';
```

## Verificación

Desde `backend/` (que ya tiene TypeScript instalado):

```bash
./node_modules/.bin/tsc -p ../shared/contracts/tsconfig.json --noEmit
```

Las pruebas de alineación con DTOs y escenarios de la página 3 están en `backend/src/presentation/contracts/contracts.spec.ts`.
