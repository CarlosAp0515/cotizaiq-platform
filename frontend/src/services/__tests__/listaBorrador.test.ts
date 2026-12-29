import { describe, expect, it } from 'vitest';
import type { Producto } from '../contracts';
import {
  MENSAJE_CANTIDAD_INVALIDA,
  actualizarCantidadItem,
  agregarOAcumularProducto,
  eliminarItemLista,
  resumirLista,
  validarCantidad,
} from '../listaBorrador';

const ARROZ: Producto = {
  id: 'prod-arroz',
  ean: '7700000000011',
  nombre: 'Arroz',
  marca: 'Marca Sol',
  presentacion: '1 kg',
  unidad: 'KG',
  activo: true,
};

const LECHE: Producto = {
  id: 'prod-leche',
  ean: '7700000000035',
  nombre: 'Leche',
  marca: 'Marca Luna',
  presentacion: '1 L',
  unidad: 'L',
  activo: true,
};

describe('validarCantidad (HU-03)', () => {
  it.each([
    ['1', 1],
    ['2', 2],
    [' 15 ', 15],
    [1, 1],
    [25, 25],
  ] as const)('acepta la cantidad válida %j', (entrada, esperada) => {
    expect(validarCantidad(entrada)).toEqual({
      valida: true,
      cantidad: esperada,
    });
  });

  it.each([
    '0',
    '00',
    '-1',
    '-10',
    '1.5',
    '2,5',
    '1.0',
    'abc',
    '',
    '   ',
    '1e3',
    '+2',
    '2 unidades',
    0,
    -1,
    -25,
    1.5,
    Number.NaN,
    Number.POSITIVE_INFINITY,
    Number.MAX_SAFE_INTEGER + 1,
  ])('rechaza la cantidad inválida %j', (entrada) => {
    expect(validarCantidad(entrada)).toEqual({
      valida: false,
      error: MENSAJE_CANTIDAD_INVALIDA,
    });
  });

  it('rechaza una cadena de dígitos que excede el entero seguro', () => {
    expect(validarCantidad('9007199254740993').valida).toBe(false);
  });
});

describe('borrador de lista (HU-03)', () => {
  it('agrega un producto nuevo con la cantidad indicada', () => {
    const items = agregarOAcumularProducto([], ARROZ, 2);

    expect(items).toEqual([
      {
        id: 'item-prod-arroz',
        productoId: 'prod-arroz',
        producto: ARROZ,
        cantidad: 2,
      },
    ]);
  });

  it('acumula la cantidad en un solo ítem cuando el mismo producto se agrega dos veces', () => {
    const primera = agregarOAcumularProducto([], ARROZ, 2);
    const segunda = agregarOAcumularProducto(primera, ARROZ, 3);

    expect(segunda).toHaveLength(1);
    expect(segunda[0].productoId).toBe('prod-arroz');
    expect(segunda[0].cantidad).toBe(5);
    expect(primera[0].cantidad).toBe(2);
  });

  it('mantiene productos distintos como ítems separados', () => {
    let items = agregarOAcumularProducto([], ARROZ, 1);
    items = agregarOAcumularProducto(items, LECHE, 2);

    expect(items.map((item) => [item.productoId, item.cantidad])).toEqual([
      ['prod-arroz', 1],
      ['prod-leche', 2],
    ]);
  });

  it('ignora una cantidad inválida al agregar', () => {
    expect(agregarOAcumularProducto([], ARROZ, 0)).toEqual([]);
    expect(agregarOAcumularProducto([], ARROZ, 1.5)).toEqual([]);
    expect(agregarOAcumularProducto([], ARROZ, -2)).toEqual([]);
  });

  it('actualiza la cantidad de un ítem y rechaza valores inválidos', () => {
    const items = agregarOAcumularProducto([], ARROZ, 1);
    const actualizada = actualizarCantidadItem(items, 'item-prod-arroz', 4);

    expect(actualizada[0].cantidad).toBe(4);
    expect(
      actualizarCantidadItem(actualizada, 'item-prod-arroz', 0)[0].cantidad,
    ).toBe(4);
    expect(
      actualizarCantidadItem(actualizada, 'item-prod-arroz', 2.5)[0].cantidad,
    ).toBe(4);
    expect(
      actualizarCantidadItem(actualizada, 'inexistente', 7)[0].cantidad,
    ).toBe(4);
  });

  it('elimina un ítem por id sin mutar la lista original', () => {
    const items = agregarOAcumularProducto(
      agregarOAcumularProducto([], ARROZ, 1),
      LECHE,
      2,
    );

    const restantes = eliminarItemLista(items, 'item-prod-arroz');

    expect(restantes.map((item) => item.productoId)).toEqual(['prod-leche']);
    expect(items).toHaveLength(2);
  });

  it('resume la cantidad de ítems y el total de unidades', () => {
    const items = agregarOAcumularProducto(
      agregarOAcumularProducto([], ARROZ, 2),
      LECHE,
      3,
    );

    expect(resumirLista(items)).toEqual({
      cantidadItems: 2,
      totalUnidades: 5,
    });
    expect(resumirLista([])).toEqual({ cantidadItems: 0, totalUnidades: 0 });
  });
});
