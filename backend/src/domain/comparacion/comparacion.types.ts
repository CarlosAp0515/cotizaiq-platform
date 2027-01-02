/**
 * Tipos del dominio de comparación (HU-06 — Motor de comparación y optimización).
 *
 * Lógica pura del dominio: este archivo no depende de NestJS, Prisma, Express,
 * class-validator ni de ninguna capa externa (application / infrastructure /
 * presentation). El contrato JSON completo vive en docs/contratos-api.md.
 */

/** Máximo de visitas/tiendas usadas en una combinación (1 o 2). */
export type MaxVisitas = 1 | 2;

export type UnidadMedida = 'KG' | 'G' | 'L' | 'ML' | 'UNIDAD';

/**
 * Estado de una oferta según la regla de vigencia:
 * - VIGENTE: participa en el cálculo del ganador.
 * - PENDIENTE_CONFIRMACION: se muestra con advertencia, pero no se usa para calcular.
 * - SOLO_HISTORIAL: se excluye de comparaciones nuevas.
 */
export type EstadoVigenciaOferta =
  'VIGENTE' | 'PENDIENTE_CONFIRMACION' | 'SOLO_HISTORIAL';

export type EstadoComparacion = 'CON_GANADORA' | 'SIN_COMBINACION_COMPLETA';

/**
 * Criterio usado cuando dos o más combinaciones empatan en el menor total:
 * - MENOR_NUMERO_VISITAS: desempate obligatorio de la guía (menos tiendas).
 * - ORDEN_SUCURSALES: empate persistente tras visitas; se elige de forma
 *   determinista la primera sucursal según el orden recibido en sucursalIds.
 */
export type CriterioDesempateAplicado =
  'MENOR_NUMERO_VISITAS' | 'ORDEN_SUCURSALES';

/** Parámetros de entrada del motor. */
export interface ParametrosMotor {
  /** Sucursales candidatas (1 a 3 en el piloto), en orden determinista. */
  sucursalIds: string[];
  maxVisitas: MaxVisitas;
  /** Entero >= 0 en COP; se cobra si hay al menos una visita. */
  costoPrimeraSalidaCop: number;
  /** Entero >= 0 en COP; se ignora si maxVisitas es 1. */
  costoVisitaAdicionalCop: number;
}

/** Mejor oferta mostrable de un producto en una sucursal. */
export interface OfertaPorSucursal {
  sucursalId: string;
  ofertaId: string;
  /** Precio unitario entero en COP. */
  precioUnitarioCop: number;
  /** Fecha de observación ISO 8601 con zona horaria. */
  fechaObservacion: string;
  estadoVigencia: EstadoVigenciaOferta;
}

/** Producto de la lista con sus ofertas por sucursal. */
export interface ItemMotor {
  productoId: string;
  ean: string | null;
  nombre: string;
  marca: string;
  presentacion: string;
  unidad: UnidadMedida;
  /** Entero >= 1. */
  cantidad: number;
  /** Ofertas mostrables recibidas (ya filtradas por vigencia fuera del dominio). */
  preciosPorSucursal: OfertaPorSucursal[];
}

/** Metadatos de sucursal para presentación del resultado. */
export interface SucursalInfo {
  id: string;
  nombre: string;
  cadena: string;
}

/** Producto sin oferta mostrable en las sucursales indicadas. */
export interface ProductoFaltante {
  productoId: string;
  nombre: string;
  sucursalIdsFaltantes: string[];
}

/** Fila de la matriz de productos con precios por sucursal. */
export interface ProductoEnComparacion {
  productoId: string;
  ean: string | null;
  nombre: string;
  marca: string;
  presentacion: string;
  unidad: UnidadMedida;
  cantidad: number;
  /** Ofertas mostrables de las sucursales candidatas. */
  preciosPorSucursal: OfertaPorSucursal[];
  /** Candidatas sin oferta mostrable para este producto. */
  sucursalesFaltantes: string[];
}

/** Evaluación de una tienda individual (combinación de 1 visita). */
export interface EvaluacionIndividual {
  sucursalId: string;
  sucursalNombre: string;
  sucursalCadena: string;
  completa: boolean;
  /** Suma de los productos disponibles en la tienda. */
  subtotalProductosCop: number;
  /** Costo de primera salida para una visita. */
  transporteCop: number;
  /** subtotalProductosCop + transporteCop. */
  totalCop: number;
  faltantes: ProductoFaltante[];
}

/** Producto asignado a la oferta más barata dentro de una combinación. */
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

/** Combinación completa y válida (una tienda o una pareja). */
export interface CombinacionValida {
  sucursalIds: string[];
  visitas: MaxVisitas;
  completa: true;
  subtotalProductosCop: number;
  transporteCop: number;
  totalCop: number;
  productos: ProductoAsignado[];
}

/** Referencia de la mejor tienda individual completa (puede haber empate). */
export interface ReferenciaMejorIndividual {
  completa: boolean;
  /** Menor total individual; null si ninguna tienda individual está completa. */
  totalCop: number | null;
  sucursalIds: string[];
}

/**
 * Resultado puro del motor. El backend agrega por separado los campos de
 * persistencia (comparacionId, creadaEn, version, origenId) al ensamblar la
 * respuesta de la API.
 */
export interface ResultadoMotor {
  estado: EstadoComparacion;
  criterioDesempateAplicado: CriterioDesempateAplicado | null;
  parametros: ParametrosMotor;
  productos: ProductoEnComparacion[];
  evaluacionesIndividuales: EvaluacionIndividual[];
  /** Combinaciones completas ordenadas por total ascendente y luego visitas. */
  combinacionesValidas: CombinacionValida[];
  /** Combinación ganadora; null cuando estado es SIN_COMBINACION_COMPLETA. */
  ganadora: CombinacionValida | null;
  referenciaMejorIndividual: ReferenciaMejorIndividual;
  /** referenciaMejorIndividual.totalCop - ganadora.totalCop; null si no aplica. */
  diferenciaVsMejorIndividualCop: number | null;
  faltantes: ProductoFaltante[];
}
