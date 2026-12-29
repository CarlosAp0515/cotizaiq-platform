import { describe, expect, it } from 'vitest';
import { buscarProductos } from '../catalogo';

describe('buscarProductos (HU-02 / contrato GET /productos)', () => {
  it('sin término devuelve los 5 productos activos del seed ordenados por nombre', async () => {
    const respuesta = await buscarProductos();

    expect(respuesta.total).toBe(5);
    expect(respuesta.items.map((producto) => producto.id)).toEqual([
      'prod-aceite',
      'prod-arroz',
      'prod-azucar',
      'prod-huevos',
      'prod-leche',
    ]);
    expect(respuesta.items.every((producto) => producto.activo)).toBe(true);
    expect(
      respuesta.items.every(
        (producto) =>
          producto.marca !== '' &&
          producto.presentacion !== '' &&
          producto.unidad !== undefined,
      ),
    ).toBe(true);
  });

  it('busca por nombre sin distinguir mayúsculas ni acentos', async () => {
    expect(
      (await buscarProductos('ARROZ')).items.map((producto) => producto.id),
    ).toEqual(['prod-arroz']);
    expect(
      (await buscarProductos('azucar')).items.map((producto) => producto.id),
    ).toEqual(['prod-azucar']);
  });

  it('busca por EAN', async () => {
    const respuesta = await buscarProductos('7700000000035');

    expect(respuesta.total).toBe(1);
    expect(respuesta.items.map((producto) => producto.id)).toEqual([
      'prod-leche',
    ]);
  });

  it('devuelve vacío sin sustitutos cuando no hay coincidencias', async () => {
    expect(await buscarProductos('arroz diana')).toEqual({
      items: [],
      total: 0,
    });
  });

  it('no busca por marca ni por presentación', async () => {
    expect((await buscarProductos('Marca Sol')).items).toEqual([]);
    expect((await buscarProductos('1 kg')).items).toEqual([]);
  });

  it('ignora espacios externos en el término de búsqueda', async () => {
    expect((await buscarProductos('  leche  ')).total).toBe(1);
  });
});
