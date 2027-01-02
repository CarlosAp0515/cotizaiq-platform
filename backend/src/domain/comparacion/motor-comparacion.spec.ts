import { calcularComparacion } from './motor-comparacion';
import {
  EstadoVigenciaOferta,
  ItemMotor,
  MaxVisitas,
  ParametrosMotor,
  SucursalInfo,
} from './comparacion.types';

const SUCURSALES: SucursalInfo[] = [
  { id: 'sucursal-a', nombre: 'Tienda A', cadena: 'Cadena A' },
  { id: 'sucursal-b', nombre: 'Tienda B', cadena: 'Cadena B' },
  { id: 'sucursal-c', nombre: 'Tienda C', cadena: 'Cadena C' },
];

const FECHA_OBSERVACION = '2026-12-15T14:30:00.000Z';

const META: Record<
  string,
  {
    ean: string;
    nombre: string;
    marca: string;
    presentacion: string;
    unidad: ItemMotor['unidad'];
  }
> = {
  'prod-arroz': {
    ean: '7700000000011',
    nombre: 'Arroz',
    marca: 'Marca Sol',
    presentacion: '1 kg',
    unidad: 'KG',
  },
  'prod-aceite': {
    ean: '7700000000028',
    nombre: 'Aceite',
    marca: 'Marca Sol',
    presentacion: '1 L',
    unidad: 'L',
  },
  'prod-leche': {
    ean: '7700000000035',
    nombre: 'Leche',
    marca: 'Marca Luna',
    presentacion: '1 L',
    unidad: 'L',
  },
  'prod-azucar': {
    ean: '7700000000042',
    nombre: 'Azúcar',
    marca: 'Marca Dulce',
    presentacion: '1 kg',
    unidad: 'KG',
  },
  'prod-huevos': {
    ean: '7700000000059',
    nombre: 'Huevos AA',
    marca: 'Granja Real',
    presentacion: '30 unidades',
    unidad: 'UNIDAD',
  },
};

/** Precios de la canasta de la página 3 (COP). */
const PRECIOS: Record<string, Record<string, number>> = {
  'prod-arroz': { 'sucursal-a': 5200, 'sucursal-b': 4900, 'sucursal-c': 5100 },
  'prod-aceite': {
    'sucursal-a': 12500,
    'sucursal-b': 13200,
    'sucursal-c': 11900,
  },
  'prod-leche': { 'sucursal-a': 4800, 'sucursal-b': 4500, 'sucursal-c': 4700 },
  'prod-azucar': { 'sucursal-a': 4600, 'sucursal-b': 4800, 'sucursal-c': 4400 },
  'prod-huevos': {
    'sucursal-a': 18500,
    'sucursal-b': 17900,
    'sucursal-c': 19200,
  },
};

interface ConfigCanasta {
  cantidades?: Record<string, number>;
  /** Productos que no tendrán ninguna oferta (faltante total). */
  sinOferta?: string[];
  /** Overrides por producto y sucursal: precio y/o estado de vigencia. */
  overrides?: Record<
    string,
    Record<
      string,
      { precioUnitarioCop?: number; estadoVigencia?: EstadoVigenciaOferta }
    >
  >;
}

function construirCanasta(config: ConfigCanasta = {}): ItemMotor[] {
  return Object.keys(PRECIOS).map((productoId) => {
    const meta = META[productoId];
    const cantidad = config.cantidades?.[productoId] ?? 1;

    if (config.sinOferta?.includes(productoId)) {
      return {
        productoId,
        ...meta,
        cantidad,
        preciosPorSucursal: [],
      };
    }

    const overrides = config.overrides?.[productoId] ?? {};
    const preciosPorSucursal = Object.keys(PRECIOS[productoId]).map(
      (sucursalId) => {
        const override = overrides[sucursalId] ?? {};
        return {
          sucursalId,
          ofertaId: `oferta-${sucursalId}-${productoId}`,
          precioUnitarioCop:
            override.precioUnitarioCop ?? PRECIOS[productoId][sucursalId],
          fechaObservacion: FECHA_OBSERVACION,
          estadoVigencia: override.estadoVigencia ?? 'VIGENTE',
        };
      },
    );

    return {
      productoId,
      ...meta,
      cantidad,
      preciosPorSucursal,
    };
  });
}

function parametros(
  costoVisitaAdicionalCop: number,
  extras: { maxVisitas?: MaxVisitas; costoPrimeraSalidaCop?: number } = {},
): ParametrosMotor {
  return {
    sucursalIds: ['sucursal-a', 'sucursal-b', 'sucursal-c'],
    maxVisitas: extras.maxVisitas ?? 2,
    costoPrimeraSalidaCop: extras.costoPrimeraSalidaCop ?? 0,
    costoVisitaAdicionalCop,
  };
}

describe('calcularComparacion (HU-06 — Motor de comparación)', () => {
  describe('escenarios de la página 3', () => {
    it('$1.000 de visita adicional: gana la pareja B+C con ahorro de $700', () => {
      const resultado = calcularComparacion(
        parametros(1000),
        construirCanasta(),
        SUCURSALES,
      );

      expect(resultado.estado).toBe('CON_GANADORA');
      expect(resultado.criterioDesempateAplicado).toBeNull();

      expect(resultado.ganadora).not.toBeNull();
      expect(resultado.ganadora?.sucursalIds).toEqual([
        'sucursal-b',
        'sucursal-c',
      ]);
      expect(resultado.ganadora?.visitas).toBe(2);
      expect(resultado.ganadora?.subtotalProductosCop).toBe(43600);
      expect(resultado.ganadora?.transporteCop).toBe(1000);
      expect(resultado.ganadora?.totalCop).toBe(44600);

      expect(resultado.referenciaMejorIndividual).toEqual({
        completa: true,
        totalCop: 45300,
        sucursalIds: ['sucursal-b', 'sucursal-c'],
      });
      expect(resultado.diferenciaVsMejorIndividualCop).toBe(700);
      expect(resultado.faltantes).toEqual([]);

      // Orden exacto: total ascendente, luego menos visitas, luego orden de sucursales.
      expect(resultado.combinacionesValidas.map((c) => c.sucursalIds)).toEqual([
        ['sucursal-b', 'sucursal-c'],
        ['sucursal-b'],
        ['sucursal-c'],
        ['sucursal-a', 'sucursal-b'],
        ['sucursal-a'],
        ['sucursal-a', 'sucursal-c'],
      ]);
    });

    it('$1.000: asigna cada producto a la oferta más barata dentro de B+C', () => {
      const resultado = calcularComparacion(
        parametros(1000),
        construirCanasta(),
        SUCURSALES,
      );

      const asignacion = Object.fromEntries(
        resultado.ganadora?.productos.map((p) => [
          p.productoId,
          p.sucursalId,
        ]) ?? [],
      );

      expect(asignacion).toEqual({
        'prod-arroz': 'sucursal-b',
        'prod-aceite': 'sucursal-c',
        'prod-leche': 'sucursal-b',
        'prod-azucar': 'sucursal-c',
        'prod-huevos': 'sucursal-b',
      });
    });

    it('$1.700 de visita adicional: empate y gana una visita (B) por menor número de visitas', () => {
      const resultado = calcularComparacion(
        parametros(1700),
        construirCanasta(),
        SUCURSALES,
      );

      expect(resultado.estado).toBe('CON_GANADORA');
      expect(resultado.criterioDesempateAplicado).toBe('MENOR_NUMERO_VISITAS');

      expect(resultado.ganadora?.sucursalIds).toEqual(['sucursal-b']);
      expect(resultado.ganadora?.visitas).toBe(1);
      expect(resultado.ganadora?.totalCop).toBe(45300);
      expect(resultado.ganadora?.transporteCop).toBe(0);

      expect(resultado.referenciaMejorIndividual).toEqual({
        completa: true,
        totalCop: 45300,
        sucursalIds: ['sucursal-b', 'sucursal-c'],
      });
      expect(resultado.diferenciaVsMejorIndividualCop).toBe(0);

      // B y C empatan en 45300; B+C también da 45300 pero con 2 visitas.
      expect(resultado.combinacionesValidas.map((c) => c.sucursalIds)).toEqual([
        ['sucursal-b'],
        ['sucursal-c'],
        ['sucursal-b', 'sucursal-c'],
        ['sucursal-a'],
        ['sucursal-a', 'sucursal-b'],
        ['sucursal-a', 'sucursal-c'],
      ]);
    });

    it('$5.000 de visita adicional: gana una tienda individual (B) por orden de sucursales', () => {
      const resultado = calcularComparacion(
        parametros(5000),
        construirCanasta(),
        SUCURSALES,
      );

      expect(resultado.estado).toBe('CON_GANADORA');
      expect(resultado.criterioDesempateAplicado).toBe('ORDEN_SUCURSALES');

      expect(resultado.ganadora?.sucursalIds).toEqual(['sucursal-b']);
      expect(resultado.ganadora?.visitas).toBe(1);
      expect(resultado.ganadora?.totalCop).toBe(45300);
      expect(resultado.ganadora?.transporteCop).toBe(0);

      expect(resultado.diferenciaVsMejorIndividualCop).toBe(0);

      // Dividir a $5.000 costaría 48600 (B+C), frente a 45300 individual.
      const parejaBC = resultado.combinacionesValidas.find(
        (c) => c.sucursalIds.length === 2 && c.sucursalIds[0] === 'sucursal-b',
      );
      expect(parejaBC?.totalCop).toBe(48600);
    });

    it('faltante total de huevos: sin combinación completa ni ganador', () => {
      const resultado = calcularComparacion(
        parametros(1000),
        construirCanasta({ sinOferta: ['prod-huevos'] }),
        SUCURSALES,
      );

      expect(resultado.estado).toBe('SIN_COMBINACION_COMPLETA');
      expect(resultado.ganadora).toBeNull();
      expect(resultado.combinacionesValidas).toEqual([]);
      expect(resultado.diferenciaVsMejorIndividualCop).toBeNull();

      expect(resultado.faltantes).toEqual([
        {
          productoId: 'prod-huevos',
          nombre: 'Huevos AA',
          sucursalIdsFaltantes: ['sucursal-a', 'sucursal-b', 'sucursal-c'],
        },
      ]);

      expect(resultado.referenciaMejorIndividual).toEqual({
        completa: false,
        totalCop: null,
        sucursalIds: [],
      });

      // Las tres tiendas individuales quedan incompletas listando los huevos.
      expect(resultado.evaluacionesIndividuales).toHaveLength(3);
      for (const evaluacion of resultado.evaluacionesIndividuales) {
        expect(evaluacion.completa).toBe(false);
        expect(evaluacion.faltantes).toEqual([
          {
            productoId: 'prod-huevos',
            nombre: 'Huevos AA',
            sucursalIdsFaltantes: [evaluacion.sucursalId],
          },
        ]);
      }

      // La matriz sigue mostrando los 4 productos disponibles con sus faltantes.
      const huevos = resultado.productos.find(
        (p) => p.productoId === 'prod-huevos',
      );
      expect(huevos?.preciosPorSucursal).toEqual([]);
      expect(huevos?.sucursalesFaltantes).toEqual([
        'sucursal-a',
        'sucursal-b',
        'sucursal-c',
      ]);
    });
  });

  describe('parámetros y reglas generales', () => {
    it('con maxVisitas = 1 solo evalúa tiendas individuales e ignora la visita adicional', () => {
      const resultado = calcularComparacion(
        parametros(1000, { maxVisitas: 1 }),
        construirCanasta(),
        SUCURSALES,
      );

      expect(resultado.combinacionesValidas).toHaveLength(3);
      expect(resultado.combinacionesValidas.every((c) => c.visitas === 1)).toBe(
        true,
      );
      expect(resultado.ganadora?.sucursalIds).toEqual(['sucursal-b']);
      expect(resultado.criterioDesempateAplicado).toBe('ORDEN_SUCURSALES');
      expect(resultado.diferenciaVsMejorIndividualCop).toBe(0);
    });

    it('cobra primera salida y visita adicional según tiendas usadas', () => {
      const resultado = calcularComparacion(
        parametros(1000, { costoPrimeraSalidaCop: 2000 }),
        construirCanasta(),
        SUCURSALES,
      );

      expect(resultado.ganadora?.sucursalIds).toEqual([
        'sucursal-b',
        'sucursal-c',
      ]);
      expect(resultado.ganadora?.transporteCop).toBe(3000); // 2000 + 1000
      expect(resultado.ganadora?.totalCop).toBe(46600); // 43600 + 3000
      expect(resultado.diferenciaVsMejorIndividualCop).toBe(700);

      // Individuales: 45300 + 2000 = 47300.
      expect(resultado.referenciaMejorIndividual.totalCop).toBe(47300);
      expect(resultado.evaluacionesIndividuales[1].transporteCop).toBe(2000);
    });

    it('multiplica por cantidades repetidas', () => {
      const resultado = calcularComparacion(
        parametros(1000),
        construirCanasta({
          cantidades: { 'prod-arroz': 2, 'prod-huevos': 2 },
        }),
        SUCURSALES,
      );

      expect(resultado.ganadora?.sucursalIds).toEqual([
        'sucursal-b',
        'sucursal-c',
      ]);
      // B+C: 4900*2 + 11900 + 4500 + 4400 + 17900*2 = 66400.
      expect(resultado.ganadora?.subtotalProductosCop).toBe(66400);
      expect(resultado.ganadora?.totalCop).toBe(67400);

      // Subtotal de arroz en la ganadora refleja la cantidad 2.
      const arroz = resultado.ganadora?.productos.find(
        (p) => p.productoId === 'prod-arroz',
      );
      expect(arroz?.cantidad).toBe(2);
      expect(arroz?.subtotalCop).toBe(9800);

      // Mejor individual B: 4900*2 + 13200 + 4500 + 4800 + 17900*2 = 68100.
      expect(resultado.referenciaMejorIndividual.totalCop).toBe(68100);
      expect(resultado.diferenciaVsMejorIndividualCop).toBe(700);
    });

    it('excluye ofertas SOLO_HISTORIAL de la matriz y las marca como faltantes de sucursal', () => {
      const resultado = calcularComparacion(
        parametros(1000),
        construirCanasta({
          overrides: {
            'prod-aceite': {
              'sucursal-a': { estadoVigencia: 'SOLO_HISTORIAL' },
            },
          },
        }),
        SUCURSALES,
      );

      const aceite = resultado.productos.find(
        (p) => p.productoId === 'prod-aceite',
      );
      expect(aceite?.preciosPorSucursal.map((o) => o.sucursalId)).toEqual([
        'sucursal-b',
        'sucursal-c',
      ]);
      expect(aceite?.sucursalesFaltantes).toEqual(['sucursal-a']);

      // A individual queda incompleta (sin aceite vigente), pero B y C completas.
      expect(resultado.evaluacionesIndividuales[0].completa).toBe(false);
      expect(resultado.evaluacionesIndividuales[1].completa).toBe(true);
    });

    it('no usa ofertas PENDIENTE_CONFIRMACION para calcular, pero sí las muestra', () => {
      const resultado = calcularComparacion(
        parametros(1000),
        construirCanasta({
          overrides: {
            'prod-aceite': {
              'sucursal-a': {
                precioUnitarioCop: 1000,
                estadoVigencia: 'PENDIENTE_CONFIRMACION',
              },
            },
          },
        }),
        SUCURSALES,
      );

      // La matriz muestra la oferta pendiente de A con su precio.
      const aceite = resultado.productos.find(
        (p) => p.productoId === 'prod-aceite',
      );
      const ofertaA = aceite?.preciosPorSucursal.find(
        (o) => o.sucursalId === 'sucursal-a',
      );
      expect(ofertaA?.estadoVigencia).toBe('PENDIENTE_CONFIRMACION');
      expect(ofertaA?.precioUnitarioCop).toBe(1000);

      // A individual no puede completarse sin aceite vigente.
      expect(resultado.evaluacionesIndividuales[0].completa).toBe(false);
      expect(resultado.evaluacionesIndividuales[0].faltantes).toEqual([
        {
          productoId: 'prod-aceite',
          nombre: 'Aceite',
          sucursalIdsFaltantes: ['sucursal-a'],
        },
      ]);

      // Ninguna combinación que incluye A usa el precio pendiente de A ($1.000).
      const combinacionesConA = resultado.combinacionesValidas.filter((c) =>
        c.sucursalIds.includes('sucursal-a'),
      );
      expect(combinacionesConA.length).toBeGreaterThan(0);
      for (const combo of combinacionesConA) {
        const aceiteEnCombo = combo.productos.find(
          (p) => p.productoId === 'prod-aceite',
        );
        expect(aceiteEnCombo?.sucursalId).not.toBe('sucursal-a');
        expect(aceiteEnCombo?.precioUnitarioCop).not.toBe(1000);
      }

      // El precio pendiente de $1.000 no contamina el resultado.
      expect(resultado.ganadora?.sucursalIds).toEqual([
        'sucursal-b',
        'sucursal-c',
      ]);
      expect(resultado.ganadora?.totalCop).toBe(44600);
    });

    it('es determinista ante empates de total y visitas usando el orden de sucursales', () => {
      // Solo A y B, misma oferta en ambas para todos los productos.
      const sucursales: SucursalInfo[] = [
        { id: 'sucursal-a', nombre: 'Tienda A', cadena: 'Cadena A' },
        { id: 'sucursal-b', nombre: 'Tienda B', cadena: 'Cadena B' },
      ];
      const productos = construirCanasta().map((item) => ({
        ...item,
        preciosPorSucursal: item.preciosPorSucursal
          .filter((o) => o.sucursalId === 'sucursal-a')
          .map((o) => ({ ...o, sucursalId: 'sucursal-a' }))
          .concat(
            item.preciosPorSucursal
              .filter((o) => o.sucursalId === 'sucursal-a')
              .map((o) => ({
                ...o,
                sucursalId: 'sucursal-b',
                ofertaId: `oferta-sucursal-b-${item.productoId}`,
              })),
          ),
      }));

      const resultado = calcularComparacion(
        {
          sucursalIds: ['sucursal-a', 'sucursal-b'],
          maxVisitas: 2,
          costoPrimeraSalidaCop: 0,
          costoVisitaAdicionalCop: 1000,
        },
        productos,
        sucursales,
      );

      // A y B cuestan igual; gana A por orden de entrada.
      expect(resultado.estado).toBe('CON_GANADORA');
      expect(resultado.criterioDesempateAplicado).toBe('ORDEN_SUCURSALES');
      expect(resultado.ganadora?.sucursalIds).toEqual(['sucursal-a']);
      expect(resultado.diferenciaVsMejorIndividualCop).toBe(0);
    });
  });
});
