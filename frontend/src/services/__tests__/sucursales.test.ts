import { describe, expect, it } from 'vitest';
import { SUCURSALES_SEED_DEMO, listarSucursales } from '../sucursales';

describe('listarSucursales (HU-05 / contrato GET /api/sucursales)', () => {
  it('devuelve las 3 sucursales activas del seed HT-05 con la forma del contrato', async () => {
    const respuesta = await listarSucursales();

    expect(respuesta.items).toHaveLength(3);
    expect(respuesta.items.map((sucursal) => sucursal.id)).toEqual([
      'sucursal-a',
      'sucursal-b',
      'sucursal-c',
    ]);
    expect(respuesta.items.every((sucursal) => sucursal.activa)).toBe(true);
    for (const sucursal of respuesta.items) {
      expect(sucursal.cadena).toMatch(/^Cadena [ABC]$/);
      expect(sucursal.nombre).toMatch(/^Tienda [ABC]$/);
      expect(sucursal.ciudad).toBe('Barranquilla');
      expect(sucursal.direccion.trim()).not.toBe('');
    }
  });

  it('devuelve copias para que la pantalla no modifique el seed', async () => {
    const respuesta = await listarSucursales();
    respuesta.items[0].nombre = 'Tienda modificada';
    respuesta.items.pop();

    const siguiente = await listarSucursales();
    expect(siguiente.items).toHaveLength(3);
    expect(siguiente.items[0].nombre).toBe('Tienda A');
    expect(SUCURSALES_SEED_DEMO.every((sucursal) => sucursal.activa)).toBe(
      true,
    );
  });
});
