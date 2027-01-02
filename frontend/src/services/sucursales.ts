import type { Sucursal, SucursalesResponse } from './contracts';

/**
 * Sucursales de ejemplo alineadas con `sucursalesMock` de shared/contracts
 * (HT-05) y el seed del piloto. Mientras HT-04 (#5) no tenga la tabla y el
 * endpoint `GET /api/sucursales`, la pantalla de Preferencias usa estos datos
 * marcados como ejemplo; cuando exista el backend solo cambia esta función,
 * manteniendo la misma firma.
 */
export const SUCURSALES_SEED_DEMO: readonly Sucursal[] = [
  {
    id: 'sucursal-a',
    cadena: 'Cadena A',
    nombre: 'Tienda A',
    ciudad: 'Barranquilla',
    direccion: 'Dirección de ejemplo (fixture)',
    activa: true,
  },
  {
    id: 'sucursal-b',
    cadena: 'Cadena B',
    nombre: 'Tienda B',
    ciudad: 'Barranquilla',
    direccion: 'Dirección de ejemplo (fixture)',
    activa: true,
  },
  {
    id: 'sucursal-c',
    cadena: 'Cadena C',
    nombre: 'Tienda C',
    ciudad: 'Barranquilla',
    direccion: 'Dirección de ejemplo (fixture)',
    activa: true,
  },
];

/**
 * Contrato de GET /api/sucursales (HU-05 / HT-05): devuelve solo las
 * sucursales activas del piloto. El orden es el del seed para que la
 * selección por defecto y el desempate del motor sean deterministas.
 */
export async function listarSucursales(): Promise<SucursalesResponse> {
  return {
    items: SUCURSALES_SEED_DEMO.filter((sucursal) => sucursal.activa).map(
      (sucursal) => ({ ...sucursal }),
    ),
  };
}
