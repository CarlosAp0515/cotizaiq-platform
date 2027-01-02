import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type {
  ListaItem,
  PreferenciasComparacion,
  Producto,
} from '../contracts';
import {
  MENSAJE_COSTO_INVALIDO,
  MENSAJE_COSTO_NEGATIVO,
  MENSAJE_COSTO_VACIO,
  MENSAJE_MAX_SUCURSALES,
  MENSAJE_SUCURSALES_REQUERIDAS,
  PREFERENCIAS_INICIALES,
  PREFERENCIAS_STORAGE_KEY,
  cargarPreferenciasLocales,
  construirSolicitudComparacion,
  esPreferenciasValidas,
  guardarPreferenciasLocales,
  normalizarPreferencias,
  permiteVisitaAdicional,
  preferenciasAFormulario,
  validarCostoCop,
  validarFormularioPreferencias,
  type ValoresFormularioPreferencias,
} from '../preferencias';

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

const ITEMS: ListaItem[] = [
  {
    id: 'item-prod-arroz',
    productoId: 'prod-arroz',
    producto: ARROZ,
    cantidad: 2,
  },
  {
    id: 'item-prod-leche',
    productoId: 'prod-leche',
    producto: LECHE,
    cantidad: 1,
  },
];

function valoresBase(
  cambios: Partial<ValoresFormularioPreferencias> = {},
): ValoresFormularioPreferencias {
  return {
    sucursalIds: ['sucursal-a', 'sucursal-b'],
    maxVisitas: 2,
    costoPrimeraSalida: '5000',
    costoVisitaAdicional: '1000',
    ...cambios,
  };
}

describe('validarCostoCop (HU-05)', () => {
  it.each([
    ['0', 0],
    ['1000', 1000],
    [' 2500 ', 2500],
    ['000500', 500],
    [0, 0],
    [4500, 4500],
    [Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER],
  ] as const)('acepta el costo válido %j', (entrada, esperado) => {
    expect(validarCostoCop(entrada)).toEqual({ valida: true, monto: esperado });
  });

  it.each(['', '   '])('rechaza el costo vacío %j', (entrada) => {
    expect(validarCostoCop(entrada)).toEqual({
      valida: false,
      error: MENSAJE_COSTO_VACIO,
    });
  });

  it.each(['-1', '-5000', ' -10 ', -1, -2500, -0.5])(
    'rechaza el costo negativo %j',
    (entrada) => {
      expect(validarCostoCop(entrada)).toEqual({
        valida: false,
        error: MENSAJE_COSTO_NEGATIVO,
      });
    },
  );

  it.each([
    '1.5',
    '1000.00',
    '1,5',
    '1000,00',
    'abc',
    '1000 pesos',
    '1e3',
    '+500',
    '$-500',
    '$1000',
    '9007199254740993',
    1.5,
    Number.NaN,
    Number.POSITIVE_INFINITY,
    Number.MAX_SAFE_INTEGER + 1,
  ])('rechaza el costo no entero o con texto %j', (entrada) => {
    expect(validarCostoCop(entrada)).toEqual({
      valida: false,
      error: MENSAJE_COSTO_INVALIDO,
    });
  });
});

describe('permiteVisitaAdicional (HU-05)', () => {
  it('solo aplica con 2 visitas y al menos 2 sucursales', () => {
    expect(
      permiteVisitaAdicional({
        sucursalIds: ['sucursal-a', 'sucursal-b'],
        maxVisitas: 2,
      }),
    ).toBe(true);
    expect(
      permiteVisitaAdicional({
        sucursalIds: ['sucursal-a', 'sucursal-b'],
        maxVisitas: 1,
      }),
    ).toBe(false);
    expect(
      permiteVisitaAdicional({
        sucursalIds: ['sucursal-a'],
        maxVisitas: 2,
      }),
    ).toBe(false);
    expect(permiteVisitaAdicional({ sucursalIds: [], maxVisitas: 2 })).toBe(
      false,
    );
  });
});

describe('validarFormularioPreferencias (HU-05)', () => {
  it('acepta preferencias completas y convierte los costos a enteros', () => {
    expect(
      validarFormularioPreferencias(
        valoresBase({
          costoPrimeraSalida: ' 5000 ',
          costoVisitaAdicional: '01000',
        }),
      ),
    ).toEqual({
      valida: true,
      preferencias: {
        sucursalIds: ['sucursal-a', 'sucursal-b'],
        maxVisitas: 2,
        costoPrimeraSalidaCop: 5000,
        costoVisitaAdicionalCop: 1000,
      },
    });
  });

  it('exige al menos una sucursal seleccionada', () => {
    const resultado = validarFormularioPreferencias(
      valoresBase({ sucursalIds: [] }),
    );

    expect(resultado).toEqual({
      valida: false,
      errores: { sucursales: MENSAJE_SUCURSALES_REQUERIDAS },
    });
  });

  it('rechaza más de 2 sucursales distintas y deduplica repetidas', () => {
    const excedido = validarFormularioPreferencias(
      valoresBase({
        sucursalIds: ['sucursal-a', 'sucursal-b', 'sucursal-c'],
      }),
    );
    expect(excedido).toEqual({
      valida: false,
      errores: { sucursales: MENSAJE_MAX_SUCURSALES },
    });

    const duplicadas = validarFormularioPreferencias(
      valoresBase({ sucursalIds: ['sucursal-a', 'sucursal-a'] }),
    );
    expect(duplicadas).toEqual({
      valida: true,
      preferencias: {
        sucursalIds: ['sucursal-a'],
        maxVisitas: 2,
        costoPrimeraSalidaCop: 5000,
        costoVisitaAdicionalCop: 0,
      },
    });
  });

  it('ignora y guarda en 0 el costo adicional con 1 visita aunque el campo tenga texto', () => {
    const resultado = validarFormularioPreferencias(
      valoresBase({
        maxVisitas: 1,
        costoVisitaAdicional: 'no aplica',
      }),
    );

    expect(resultado).toEqual({
      valida: true,
      preferencias: {
        sucursalIds: ['sucursal-a', 'sucursal-b'],
        maxVisitas: 1,
        costoPrimeraSalidaCop: 5000,
        costoVisitaAdicionalCop: 0,
      },
    });
  });

  it('ignora y guarda en 0 el costo adicional cuando solo hay una sucursal', () => {
    const resultado = validarFormularioPreferencias(
      valoresBase({
        sucursalIds: ['sucursal-a'],
        costoVisitaAdicional: '-10',
      }),
    );

    expect(resultado).toEqual({
      valida: true,
      preferencias: {
        sucursalIds: ['sucursal-a'],
        maxVisitas: 2,
        costoPrimeraSalidaCop: 5000,
        costoVisitaAdicionalCop: 0,
      },
    });
  });

  it('valida ambos costos cuando el adicional aplica', () => {
    const resultado = validarFormularioPreferencias(
      valoresBase({
        costoPrimeraSalida: '',
        costoVisitaAdicional: '-100',
      }),
    );

    expect(resultado).toEqual({
      valida: false,
      errores: {
        costoPrimeraSalida: MENSAJE_COSTO_VACIO,
        costoVisitaAdicional: MENSAJE_COSTO_NEGATIVO,
      },
    });
  });

  it.each([
    ['1.5', MENSAJE_COSTO_INVALIDO],
    ['abc', MENSAJE_COSTO_INVALIDO],
    ['', MENSAJE_COSTO_VACIO],
    ['-1', MENSAJE_COSTO_NEGATIVO],
  ])('rechaza el costo de visita adicional inválido %j', (entrada, error) => {
    const resultado = validarFormularioPreferencias(
      valoresBase({ costoVisitaAdicional: entrada }),
    );

    expect(resultado).toEqual({
      valida: false,
      errores: { costoVisitaAdicional: error },
    });
  });
});

describe('normalizarPreferencias y preferenciasAFormulario (HU-05)', () => {
  it('deduplica sucursales y pone en 0 el adicional cuando no aplica', () => {
    expect(
      normalizarPreferencias({
        sucursalIds: ['sucursal-a', 'sucursal-b', 'sucursal-a'],
        maxVisitas: 2,
        costoPrimeraSalidaCop: 500,
        costoVisitaAdicionalCop: 1000,
      }),
    ).toEqual({
      sucursalIds: ['sucursal-a', 'sucursal-b'],
      maxVisitas: 2,
      costoPrimeraSalidaCop: 500,
      costoVisitaAdicionalCop: 1000,
    });

    expect(
      normalizarPreferencias({
        sucursalIds: ['sucursal-a'],
        maxVisitas: 2,
        costoPrimeraSalidaCop: 500,
        costoVisitaAdicionalCop: 1000,
      }),
    ).toEqual({
      sucursalIds: ['sucursal-a'],
      maxVisitas: 2,
      costoPrimeraSalidaCop: 500,
      costoVisitaAdicionalCop: 0,
    });
  });

  it('convierte preferencias guardadas en valores de formulario sin mutarlas', () => {
    const preferencias: PreferenciasComparacion = {
      sucursalIds: ['sucursal-b'],
      maxVisitas: 1,
      costoPrimeraSalidaCop: 0,
      costoVisitaAdicionalCop: 0,
    };
    const formulario = preferenciasAFormulario(preferencias);

    expect(formulario).toEqual({
      sucursalIds: ['sucursal-b'],
      maxVisitas: 1,
      costoPrimeraSalida: '0',
      costoVisitaAdicional: '0',
    });
    formulario.sucursalIds.push('sucursal-c');
    expect(preferencias.sucursalIds).toEqual(['sucursal-b']);
  });
});

describe('persistencia local de preferencias (HU-05)', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('devuelve la configuración inicial sugerida si no hay datos guardados', () => {
    expect(cargarPreferenciasLocales()).toEqual(PREFERENCIAS_INICIALES);
  });

  it('devuelve una copia de la configuración inicial sin compartir el arreglo', () => {
    const primera = cargarPreferenciasLocales();
    primera.sucursalIds.push('sucursal-x');

    expect(cargarPreferenciasLocales().sucursalIds).toEqual(
      PREFERENCIAS_INICIALES.sucursalIds,
    );
  });

  it('guarda y recupera preferencias normalizadas', () => {
    const guardado = guardarPreferenciasLocales({
      sucursalIds: ['sucursal-b', 'sucursal-c'],
      maxVisitas: 1,
      costoPrimeraSalidaCop: 4500,
      costoVisitaAdicionalCop: 900,
    });

    expect(guardado).toBe(true);
    expect(
      JSON.parse(window.localStorage.getItem(PREFERENCIAS_STORAGE_KEY) ?? ''),
    ).toEqual({
      sucursalIds: ['sucursal-b', 'sucursal-c'],
      maxVisitas: 1,
      costoPrimeraSalidaCop: 4500,
      costoVisitaAdicionalCop: 0,
    });
    expect(cargarPreferenciasLocales()).toEqual({
      sucursalIds: ['sucursal-b', 'sucursal-c'],
      maxVisitas: 1,
      costoPrimeraSalidaCop: 4500,
      costoVisitaAdicionalCop: 0,
    });
  });

  it.each([
    'no es json',
    'null',
    '[]',
    '{}',
    JSON.stringify({
      sucursalIds: [],
      maxVisitas: 2,
      costoPrimeraSalidaCop: 0,
      costoVisitaAdicionalCop: 0,
    }),
    JSON.stringify({
      sucursalIds: ['sucursal-a', 'sucursal-b', 'sucursal-c'],
      maxVisitas: 2,
      costoPrimeraSalidaCop: 0,
      costoVisitaAdicionalCop: 0,
    }),
    JSON.stringify({
      sucursalIds: ['sucursal-a', 'sucursal-a'],
      maxVisitas: 2,
      costoPrimeraSalidaCop: 0,
      costoVisitaAdicionalCop: 0,
    }),
    JSON.stringify({
      sucursalIds: ['sucursal-a'],
      maxVisitas: 3,
      costoPrimeraSalidaCop: 0,
      costoVisitaAdicionalCop: 0,
    }),
    JSON.stringify({
      sucursalIds: ['sucursal-a'],
      maxVisitas: 2,
      costoPrimeraSalidaCop: -1,
      costoVisitaAdicionalCop: 0,
    }),
    JSON.stringify({
      sucursalIds: ['sucursal-a'],
      maxVisitas: 2,
      costoPrimeraSalidaCop: 10.5,
      costoVisitaAdicionalCop: 0,
    }),
    JSON.stringify({
      sucursalIds: ['sucursal-a'],
      maxVisitas: 2,
      costoPrimeraSalidaCop: 0,
      costoVisitaAdicionalCop: '1000',
    }),
  ])(
    'vuelve a la configuración inicial con datos guardados inválidos %s',
    (crudo) => {
      window.localStorage.setItem(PREFERENCIAS_STORAGE_KEY, crudo);

      expect(cargarPreferenciasLocales()).toEqual(PREFERENCIAS_INICIALES);
    },
  );

  it('devuelve false sin lanzar cuando el almacenamiento rechaza el guardado', () => {
    vi.spyOn(window.localStorage, 'setItem').mockImplementation(() => {
      throw new Error('cuota excedida');
    });

    expect(
      guardarPreferenciasLocales({
        sucursalIds: ['sucursal-a'],
        maxVisitas: 1,
        costoPrimeraSalidaCop: 100,
        costoVisitaAdicionalCop: 0,
      }),
    ).toBe(false);
  });
});

describe('esPreferenciasValidas (HU-05)', () => {
  it('acepta preferencias con la forma del contrato', () => {
    expect(
      esPreferenciasValidas({
        sucursalIds: ['sucursal-a'],
        maxVisitas: 1,
        costoPrimeraSalidaCop: 0,
        costoVisitaAdicionalCop: 0,
      }),
    ).toBe(true);
  });

  it.each([
    null,
    undefined,
    'texto',
    {
      sucursalIds: 'sucursal-a',
      maxVisitas: 2,
      costoPrimeraSalidaCop: 0,
      costoVisitaAdicionalCop: 0,
    },
    {
      sucursalIds: ['sucursal-a', 'sucursal-b', 'sucursal-c'],
      maxVisitas: 2,
      costoPrimeraSalidaCop: 0,
      costoVisitaAdicionalCop: 0,
    },
    {
      sucursalIds: ['sucursal-a', 'sucursal-a'],
      maxVisitas: 2,
      costoPrimeraSalidaCop: 0,
      costoVisitaAdicionalCop: 0,
    },
    {
      sucursalIds: ['   '],
      maxVisitas: 2,
      costoPrimeraSalidaCop: 0,
      costoVisitaAdicionalCop: 0,
    },
    {
      sucursalIds: ['sucursal-a'],
      maxVisitas: 0,
      costoPrimeraSalidaCop: 0,
      costoVisitaAdicionalCop: 0,
    },
    {
      sucursalIds: ['sucursal-a'],
      maxVisitas: 2,
      costoPrimeraSalidaCop: 1.5,
      costoVisitaAdicionalCop: 0,
    },
    {
      sucursalIds: ['sucursal-a'],
      maxVisitas: 2,
      costoPrimeraSalidaCop: 0,
      costoVisitaAdicionalCop: -10,
    },
  ])('rechaza la preferencia inválida %j', (valor) => {
    expect(esPreferenciasValidas(valor)).toBe(false);
  });
});

describe('construirSolicitudComparacion (HU-05 / POST /api/comparaciones)', () => {
  it('arma el cuerpo con lista, sucursales, máximo de visitas y costos', () => {
    const solicitud = construirSolicitudComparacion(ITEMS, {
      sucursalIds: ['sucursal-b', 'sucursal-c', 'sucursal-b'],
      maxVisitas: 2,
      costoPrimeraSalidaCop: 4500,
      costoVisitaAdicionalCop: 1200,
    });

    expect(solicitud).toEqual({
      sucursalIds: ['sucursal-b', 'sucursal-c'],
      maxVisitas: 2,
      costoPrimeraSalidaCop: 4500,
      costoVisitaAdicionalCop: 1200,
      items: [
        { productoId: 'prod-arroz', cantidad: 2 },
        { productoId: 'prod-leche', cantidad: 1 },
      ],
      comparacionOrigenId: null,
    });
  });

  it('no incluye datos extra de la lista ni costos que no aplican', () => {
    const solicitud = construirSolicitudComparacion(ITEMS, {
      sucursalIds: ['sucursal-a'],
      maxVisitas: 2,
      costoPrimeraSalidaCop: 0,
      costoVisitaAdicionalCop: 1000,
    });

    expect(solicitud.items).toEqual([
      { productoId: 'prod-arroz', cantidad: 2 },
      { productoId: 'prod-leche', cantidad: 1 },
    ]);
    expect(solicitud.items[0]).not.toHaveProperty('producto');
    expect(solicitud.items[0]).not.toHaveProperty('id');
    expect(solicitud.costoVisitaAdicionalCop).toBe(0);
    expect(solicitud.comparacionOrigenId).toBeNull();
  });
});
