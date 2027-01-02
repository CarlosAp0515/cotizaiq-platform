/**
 * Tipos alineados 1:1 con shared/contracts/api.types.ts (HT-05 / PR #26)
 * y fixtures de demostración para avanzar en paralelo antes de conectar el backend.
 * Cuando PR #26 esté en develop, estos tipos pueden re-exportarse directo desde shared/contracts.
 */

export type UnidadMedida = 'KG' | 'G' | 'L' | 'ML' | 'UNIDAD';

export type EstadoVigenciaOferta =
  'VIGENTE' | 'PENDIENTE_CONFIRMACION' | 'SOLO_HISTORIAL';

export type EstadoComparacion = 'CON_GANADORA' | 'SIN_COMBINACION_COMPLETA';

export type CriterioDesempateAplicado =
  'MENOR_NUMERO_VISITAS' | 'ORDEN_SUCURSALES';

export type MaxVisitas = 1 | 2;

export interface PreferenciasComparacion {
  /**
   * Sucursales candidatas (1 a 3 en el piloto). El motor evalúa las
   * individuales y las parejas hasta maxVisitas.
   */
  sucursalIds: string[];
  /** Máximo de visitas/tiendas usadas en una combinación (1 o 2). */
  maxVisitas: MaxVisitas;
  /** Entero >= 0 en pesos colombianos. */
  costoPrimeraSalidaCop: number;
  /** Entero >= 0 en pesos colombianos; se ignora si maxVisitas es 1. */
  costoVisitaAdicionalCop: number;
}

export type ParametrosComparacion = PreferenciasComparacion;

export interface ItemComparacionRequest {
  productoId: string;
  /** Entero >= 1. */
  cantidad: number;
}

export interface CrearComparacionRequest extends PreferenciasComparacion {
  /** Lista no vacía; los productoId no deben repetirse. */
  items: ItemComparacionRequest[];
  /**
   * Opcional. Si se envía, la nueva comparación se guarda como nueva versión
   * vinculada a una comparación anterior del mismo usuario (HU-10).
   */
  comparacionOrigenId?: string | null;
}

export interface PrecioProductoSucursal {
  sucursalId: string;
  ofertaId: string;
  precioUnitarioCop: number;
  fechaObservacion: string;
  estadoVigencia: EstadoVigenciaOferta;
}

export interface ProductoEnComparacion {
  productoId: string;
  ean: string | null;
  nombre: string;
  marca: string;
  presentacion: string;
  unidad: UnidadMedida;
  cantidad: number;
  preciosPorSucursal: PrecioProductoSucursal[];
  sucursalesFaltantes: string[];
}

export interface ProductoFaltante {
  productoId: string;
  nombre: string;
  sucursalIdsFaltantes: string[];
}

export interface EvaluacionIndividual {
  sucursalId: string;
  sucursalNombre: string;
  sucursalCadena: string;
  completa: boolean;
  subtotalProductosCop: number;
  transporteCop: number;
  totalCop: number;
  faltantes: ProductoFaltante[];
}

export interface ProductoAsignado {
  productoId: string;
  nombre: string;
  marca: string;
  presentacion: string;
  unidad: UnidadMedida;
  cantidad: number;
  sucursalId: string;
  ofertaId: string;
  precioUnitarioCop: number;
  subtotalCop: number;
  fechaObservacion: string;
  estadoVigencia: EstadoVigenciaOferta;
}

export interface CombinacionValida {
  sucursalIds: string[];
  visitas: MaxVisitas;
  completa: true;
  subtotalProductosCop: number;
  transporteCop: number;
  totalCop: number;
  productos: ProductoAsignado[];
}

export interface ReferenciaMejorIndividual {
  completa: boolean;
  totalCop: number | null;
  sucursalIds: string[];
}

export interface ComparacionResponse {
  comparacionId: string;
  creadaEn: string;
  version: number;
  origenId: string | null;
  estado: EstadoComparacion;
  criterioDesempateAplicado: CriterioDesempateAplicado | null;
  parametros: ParametrosComparacion;
  productos: ProductoEnComparacion[];
  evaluacionesIndividuales: EvaluacionIndividual[];
  combinacionesValidas: CombinacionValida[];
  ganadora: CombinacionValida | null;
  referenciaMejorIndividual: ReferenciaMejorIndividual;
  diferenciaVsMejorIndividualCop: number | null;
  faltantes: ProductoFaltante[];
}

/* -------------------------------------------------------------------------- */
/* Catálogo y listas (alineados con shared/contracts/api.types.ts — HT-05)     */
/* -------------------------------------------------------------------------- */

export interface Sucursal {
  id: string;
  cadena: string;
  nombre: string;
  ciudad: string;
  direccion: string;
  activa: boolean;
}

export interface SucursalesResponse {
  items: Sucursal[];
}

export interface Producto {
  id: string;
  ean: string | null;
  nombre: string;
  marca: string;
  /** Texto visible de la presentación, por ejemplo "1 kg" o "30 unidades". */
  presentacion: string;
  unidad: UnidadMedida;
  activo: boolean;
}

export interface ProductosResponse {
  items: Producto[];
  total: number;
}

export interface ListaItem {
  id: string;
  productoId: string;
  /** Datos del producto para renderizar la lista sin otra consulta. */
  producto: Producto;
  /** Cantidad entera >= 1. */
  cantidad: number;
}

export interface ListaDetalle {
  id: string;
  nombre: string;
  items: ListaItem[];
  creadaEn: string;
  actualizadaEn: string;
}

export interface ListaResumen {
  id: string;
  nombre: string;
  cantidadItems: number;
  totalUnidades: number;
  actualizadaEn: string;
}

export interface ListasResponse {
  items: ListaResumen[];
}

export interface CrearListaRequest {
  /** 1 a 80 caracteres después de recortar espacios. */
  nombre: string;
}

export interface ActualizarListaRequest {
  /** 1 a 80 caracteres después de recortar espacios. */
  nombre: string;
}

export interface AgregarItemListaRequest {
  productoId: string;
  /** Entero >= 1. Si el producto ya existe en la lista, la cantidad se acumula. */
  cantidad: number;
}

export interface ActualizarCantidadItemRequest {
  /** Entero >= 1. */
  cantidad: number;
}

export type DemoScenarioKey =
  | 'escenario-1000'
  | 'escenario-1700'
  | 'escenario-5000'
  | 'sin-huevos'
  | 'tienda-incompleta'
  | 'precio-pendiente';

const OBS_BASE = '2026-12-22T10:30:00-05:00';
const OBS_VENCIDA = '2026-12-18T08:15:00-05:00';

export const SUCURSALES_PILOTO: Record<
  string,
  { nombre: string; cadena: string; sector: string }
> = {
  'suc-a': {
    nombre: 'Tienda A',
    cadena: 'Piloto Norte',
    sector: 'Alto Prado · 1,2 km',
  },
  'suc-b': {
    nombre: 'Tienda B',
    cadena: 'Piloto Centro',
    sector: 'Villa Country · 1,6 km',
  },
  'suc-c': {
    nombre: 'Tienda C',
    cadena: 'Piloto Riomar',
    sector: 'Riomar · 2,1 km',
  },
};

const PRODUCTOS_BASE: ProductoEnComparacion[] = [
  {
    productoId: 'prod-arroz',
    ean: '7702001001014',
    nombre: 'Arroz Diana',
    marca: 'Diana',
    presentacion: '500 g',
    unidad: 'G',
    cantidad: 1,
    preciosPorSucursal: [
      {
        sucursalId: 'suc-a',
        ofertaId: 'of-arroz-a',
        precioUnitarioCop: 5600,
        fechaObservacion: OBS_BASE,
        estadoVigencia: 'VIGENTE',
      },
      {
        sucursalId: 'suc-b',
        ofertaId: 'of-arroz-b',
        precioUnitarioCop: 5200,
        fechaObservacion: OBS_BASE,
        estadoVigencia: 'VIGENTE',
      },
      {
        sucursalId: 'suc-c',
        ofertaId: 'of-arroz-c',
        precioUnitarioCop: 4800,
        fechaObservacion: OBS_BASE,
        estadoVigencia: 'VIGENTE',
      },
    ],
    sucursalesFaltantes: [],
  },
  {
    productoId: 'prod-huevos',
    ean: '7702001002028',
    nombre: 'Huevos Kikes',
    marca: 'Kikes',
    presentacion: '12 unidades · AA',
    unidad: 'UNIDAD',
    cantidad: 1,
    preciosPorSucursal: [
      {
        sucursalId: 'suc-a',
        ofertaId: 'of-huevos-a',
        precioUnitarioCop: 16000,
        fechaObservacion: OBS_BASE,
        estadoVigencia: 'VIGENTE',
      },
      {
        sucursalId: 'suc-b',
        ofertaId: 'of-huevos-b',
        precioUnitarioCop: 14000,
        fechaObservacion: OBS_BASE,
        estadoVigencia: 'VIGENTE',
      },
      {
        sucursalId: 'suc-c',
        ofertaId: 'of-huevos-c',
        precioUnitarioCop: 17000,
        fechaObservacion: OBS_BASE,
        estadoVigencia: 'VIGENTE',
      },
    ],
    sucursalesFaltantes: [],
  },
  {
    productoId: 'prod-leche',
    ean: '7702001003032',
    nombre: 'Leche Alquería',
    marca: 'Alquería',
    presentacion: '900 ml · Entera',
    unidad: 'ML',
    cantidad: 1,
    preciosPorSucursal: [
      {
        sucursalId: 'suc-a',
        ofertaId: 'of-leche-a',
        precioUnitarioCop: 4300,
        fechaObservacion: OBS_BASE,
        estadoVigencia: 'VIGENTE',
      },
      {
        sucursalId: 'suc-b',
        ofertaId: 'of-leche-b',
        precioUnitarioCop: 4200,
        fechaObservacion: OBS_BASE,
        estadoVigencia: 'VIGENTE',
      },
      {
        sucursalId: 'suc-c',
        ofertaId: 'of-leche-c',
        precioUnitarioCop: 3900,
        fechaObservacion: OBS_BASE,
        estadoVigencia: 'VIGENTE',
      },
    ],
    sucursalesFaltantes: [],
  },
  {
    productoId: 'prod-aceite',
    ean: '7702001004046',
    nombre: 'Aceite Premier',
    marca: 'Premier',
    presentacion: '900 ml · Girasol',
    unidad: 'ML',
    cantidad: 1,
    preciosPorSucursal: [
      {
        sucursalId: 'suc-a',
        ofertaId: 'of-aceite-a',
        precioUnitarioCop: 12300,
        fechaObservacion: OBS_BASE,
        estadoVigencia: 'VIGENTE',
      },
      {
        sucursalId: 'suc-b',
        ofertaId: 'of-aceite-b',
        precioUnitarioCop: 12900,
        fechaObservacion: OBS_BASE,
        estadoVigencia: 'VIGENTE',
      },
      {
        sucursalId: 'suc-c',
        ofertaId: 'of-aceite-c',
        precioUnitarioCop: 11900,
        fechaObservacion: OBS_BASE,
        estadoVigencia: 'VIGENTE',
      },
    ],
    sucursalesFaltantes: [],
  },
  {
    productoId: 'prod-pollo',
    ean: '7702001005050',
    nombre: 'Pechuga de pollo',
    marca: 'Mac Pollo',
    presentacion: '500 g · Bandeja',
    unidad: 'G',
    cantidad: 1,
    preciosPorSucursal: [
      {
        sucursalId: 'suc-a',
        ofertaId: 'of-pollo-a',
        precioUnitarioCop: 9000,
        fechaObservacion: OBS_BASE,
        estadoVigencia: 'VIGENTE',
      },
      {
        sucursalId: 'suc-b',
        ofertaId: 'of-pollo-b',
        precioUnitarioCop: 9000,
        fechaObservacion: OBS_BASE,
        estadoVigencia: 'VIGENTE',
      },
      {
        sucursalId: 'suc-c',
        ofertaId: 'of-pollo-c',
        precioUnitarioCop: 9000,
        fechaObservacion: OBS_BASE,
        estadoVigencia: 'VIGENTE',
      },
    ],
    sucursalesFaltantes: [],
  },
];

function buildProductosAsignados(
  asignacion: Record<string, string>,
  productos: ProductoEnComparacion[],
): ProductoAsignado[] {
  return productos.map((prod) => {
    const sucId = asignacion[prod.productoId];
    const oferta = prod.preciosPorSucursal.find((p) => p.sucursalId === sucId)!;
    return {
      productoId: prod.productoId,
      nombre: prod.nombre,
      marca: prod.marca,
      presentacion: prod.presentacion,
      unidad: prod.unidad,
      cantidad: prod.cantidad,
      sucursalId: sucId,
      ofertaId: oferta.ofertaId,
      precioUnitarioCop: oferta.precioUnitarioCop,
      subtotalCop: oferta.precioUnitarioCop * prod.cantidad,
      fechaObservacion: oferta.fechaObservacion,
      estadoVigencia: oferta.estadoVigencia,
    };
  });
}

const ASIG_BC: Record<string, string> = {
  'prod-arroz': 'suc-c',
  'prod-huevos': 'suc-b',
  'prod-leche': 'suc-c',
  'prod-aceite': 'suc-c',
  'prod-pollo': 'suc-b',
};

const ASIG_B: Record<string, string> = {
  'prod-arroz': 'suc-b',
  'prod-huevos': 'suc-b',
  'prod-leche': 'suc-b',
  'prod-aceite': 'suc-b',
  'prod-pollo': 'suc-b',
};

const ASIG_C: Record<string, string> = {
  'prod-arroz': 'suc-c',
  'prod-huevos': 'suc-c',
  'prod-leche': 'suc-c',
  'prod-aceite': 'suc-c',
  'prod-pollo': 'suc-c',
};

const ASIG_A: Record<string, string> = {
  'prod-arroz': 'suc-a',
  'prod-huevos': 'suc-a',
  'prod-leche': 'suc-a',
  'prod-aceite': 'suc-a',
  'prod-pollo': 'suc-a',
};

function buildStandardScenario(extraVisitCost: number): ComparacionResponse {
  const comboBC: CombinacionValida = {
    sucursalIds: ['suc-b', 'suc-c'],
    visitas: 2,
    completa: true,
    subtotalProductosCop: 43600,
    transporteCop: extraVisitCost,
    totalCop: 43600 + extraVisitCost,
    productos: buildProductosAsignados(ASIG_BC, PRODUCTOS_BASE),
  };

  const comboB: CombinacionValida = {
    sucursalIds: ['suc-b'],
    visitas: 1,
    completa: true,
    subtotalProductosCop: 45300,
    transporteCop: 0,
    totalCop: 45300,
    productos: buildProductosAsignados(ASIG_B, PRODUCTOS_BASE),
  };

  const comboC: CombinacionValida = {
    sucursalIds: ['suc-c'],
    visitas: 1,
    completa: true,
    subtotalProductosCop: 46600,
    transporteCop: 0,
    totalCop: 46600,
    productos: buildProductosAsignados(ASIG_C, PRODUCTOS_BASE),
  };

  const comboA: CombinacionValida = {
    sucursalIds: ['suc-a'],
    visitas: 1,
    completa: true,
    subtotalProductosCop: 47200,
    transporteCop: 0,
    totalCop: 47200,
    productos: buildProductosAsignados(ASIG_A, PRODUCTOS_BASE),
  };

  const todas = [comboBC, comboB, comboC, comboA].sort((a, b) =>
    a.totalCop !== b.totalCop ? a.totalCop - b.totalCop : a.visitas - b.visitas,
  );
  const ganadora = todas[0];
  const isTie = comboBC.totalCop === comboB.totalCop;

  return {
    comparacionId: `comp-demo-${extraVisitCost}`,
    creadaEn: OBS_BASE,
    version: 1,
    origenId: null,
    estado: 'CON_GANADORA',
    criterioDesempateAplicado: isTie ? 'MENOR_NUMERO_VISITAS' : null,
    parametros: {
      sucursalIds: ['suc-a', 'suc-b', 'suc-c'],
      maxVisitas: 2,
      costoPrimeraSalidaCop: 0,
      costoVisitaAdicionalCop: extraVisitCost,
    },
    productos: PRODUCTOS_BASE,
    evaluacionesIndividuales: [
      {
        sucursalId: 'suc-a',
        sucursalNombre: 'Tienda A',
        sucursalCadena: 'Piloto Norte',
        completa: true,
        subtotalProductosCop: 47200,
        transporteCop: 0,
        totalCop: 47200,
        faltantes: [],
      },
      {
        sucursalId: 'suc-b',
        sucursalNombre: 'Tienda B',
        sucursalCadena: 'Piloto Centro',
        completa: true,
        subtotalProductosCop: 45300,
        transporteCop: 0,
        totalCop: 45300,
        faltantes: [],
      },
      {
        sucursalId: 'suc-c',
        sucursalNombre: 'Tienda C',
        sucursalCadena: 'Piloto Riomar',
        completa: true,
        subtotalProductosCop: 46600,
        transporteCop: 0,
        totalCop: 46600,
        faltantes: [],
      },
    ],
    combinacionesValidas: todas,
    ganadora,
    referenciaMejorIndividual: {
      completa: true,
      totalCop: 45300,
      sucursalIds: ['suc-b'],
    },
    diferenciaVsMejorIndividualCop: 45300 - ganadora.totalCop,
    faltantes: [],
  };
}

export const DEMO_FIXTURES: Record<DemoScenarioKey, ComparacionResponse> = {
  'escenario-1000': buildStandardScenario(1000),
  'escenario-1700': buildStandardScenario(1700),
  'escenario-5000': buildStandardScenario(5000),
  'sin-huevos': {
    comparacionId: 'comp-demo-sin-huevos',
    creadaEn: OBS_BASE,
    version: 1,
    origenId: null,
    estado: 'SIN_COMBINACION_COMPLETA',
    criterioDesempateAplicado: null,
    parametros: {
      sucursalIds: ['suc-a', 'suc-b', 'suc-c'],
      maxVisitas: 2,
      costoPrimeraSalidaCop: 0,
      costoVisitaAdicionalCop: 1000,
    },
    productos: PRODUCTOS_BASE.map((p) =>
      p.productoId === 'prod-huevos'
        ? {
            ...p,
            preciosPorSucursal: [],
            sucursalesFaltantes: ['suc-a', 'suc-b', 'suc-c'],
          }
        : p,
    ),
    evaluacionesIndividuales: ['suc-a', 'suc-b', 'suc-c'].map((id) => ({
      sucursalId: id,
      sucursalNombre: SUCURSALES_PILOTO[id].nombre,
      sucursalCadena: SUCURSALES_PILOTO[id].cadena,
      completa: false,
      subtotalProductosCop: 0,
      transporteCop: 0,
      totalCop: 0,
      faltantes: [
        {
          productoId: 'prod-huevos',
          nombre: 'Huevos Kikes',
          sucursalIdsFaltantes: [id],
        },
      ],
    })),
    combinacionesValidas: [],
    ganadora: null,
    referenciaMejorIndividual: {
      completa: false,
      totalCop: null,
      sucursalIds: [],
    },
    diferenciaVsMejorIndividualCop: null,
    faltantes: [
      {
        productoId: 'prod-huevos',
        nombre: 'Huevos Kikes',
        sucursalIdsFaltantes: ['suc-a', 'suc-b', 'suc-c'],
      },
    ],
  },
  'tienda-incompleta': {
    ...buildStandardScenario(1000),
    comparacionId: 'comp-demo-incompleta',
    productos: PRODUCTOS_BASE.map((p) =>
      p.productoId === 'prod-aceite'
        ? {
            ...p,
            preciosPorSucursal: p.preciosPorSucursal.filter(
              (x) => x.sucursalId !== 'suc-a',
            ),
            sucursalesFaltantes: ['suc-a'],
          }
        : p,
    ),
    evaluacionesIndividuales: buildStandardScenario(
      1000,
    ).evaluacionesIndividuales.map((ev) =>
      ev.sucursalId === 'suc-a'
        ? {
            ...ev,
            completa: false,
            faltantes: [
              {
                productoId: 'prod-aceite',
                nombre: 'Aceite Premier',
                sucursalIdsFaltantes: ['suc-a'],
              },
            ],
          }
        : ev,
    ),
    combinacionesValidas: buildStandardScenario(
      1000,
    ).combinacionesValidas.filter((c) => !c.sucursalIds.includes('suc-a')),
  },
  'precio-pendiente': {
    ...buildStandardScenario(1000),
    comparacionId: 'comp-demo-pendiente',
    productos: PRODUCTOS_BASE.map((p) =>
      p.productoId === 'prod-arroz'
        ? {
            ...p,
            preciosPorSucursal: p.preciosPorSucursal.map((pr) =>
              pr.sucursalId === 'suc-c'
                ? {
                    ...pr,
                    fechaObservacion: OBS_VENCIDA,
                    estadoVigencia: 'PENDIENTE_CONFIRMACION',
                  }
                : pr,
            ),
          }
        : p,
    ),
  },
};
