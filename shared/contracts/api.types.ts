/**
 * Contrato de API de CotizaIQ — tipos compartidos frontend/backend.
 *
 * Este archivo define las formas JSON acordadas en el issue HT-05 (#6).
 * No contiene lógica de negocio ni depende de NestJS, React, Prisma o Express.
 * La documentación funcional completa está en docs/contratos-api.md.
 */

export type RolUsuario = 'COMPRADOR' | 'ADMIN';

export type UnidadMedida = 'KG' | 'G' | 'L' | 'ML' | 'UNIDAD';

export type CanalVenta = 'FISICO' | 'DIGITAL';

/**
 * Estado de una oferta según la regla de vigencia (HU-12):
 * - VIGENTE: hasta 24 h o confirmada dentro de la ventana de 24–72 h.
 * - PENDIENTE_CONFIRMACION: entre 24 y 72 h sin confirmar; se muestra con advertencia,
 *   pero no se usa para calcular el ganador.
 * - SOLO_HISTORIAL: más de 72 h; se excluye de nuevas comparaciones.
 */
export type EstadoVigenciaOferta =
  'VIGENTE' | 'PENDIENTE_CONFIRMACION' | 'SOLO_HISTORIAL';

export type EstadoComparacion = 'CON_GANADORA' | 'SIN_COMBINACION_COMPLETA';

/**
 * Criterio usado cuando dos o más combinaciones empatan en el menor total:
 * - MENOR_NUMERO_VISITAS: desempate obligatorio de la guía (menos tiendas).
 * - ORDEN_SUCURSALES: empate persistente tras el criterio de visitas; se elige
 *   de forma determinista la primera sucursal según el orden recibido en sucursalIds.
 */
export type CriterioDesempateAplicado =
  'MENOR_NUMERO_VISITAS' | 'ORDEN_SUCURSALES';

export type MaxVisitas = 1 | 2;

/** Formato estándar de error producido por GlobalExceptionFilter del backend. */
export interface ErrorRespuestaApi {
  statusCode: number;
  message: string | string[];
  error: string;
  timestamp: string;
  path: string;
}

/* -------------------------------------------------------------------------- */
/* Autenticación y usuarios                                                    */
/* -------------------------------------------------------------------------- */

export interface UsuarioPublico {
  id: string;
  email: string;
  rol: RolUsuario;
  creadoEn: string;
}

export interface RegistroRequest {
  email: string;
  /** Mínimo 8 caracteres; nunca se devuelve en respuestas. */
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  tokenType: 'Bearer';
  expiresInSegundos: number;
  usuario: UsuarioPublico;
}

/* -------------------------------------------------------------------------- */
/* Catálogo de productos y sucursales                                          */
/* -------------------------------------------------------------------------- */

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

/* -------------------------------------------------------------------------- */
/* Listas del comprador                                                        */
/* -------------------------------------------------------------------------- */

export interface ListaItem {
  id: string;
  productoId: string;
  /** Datos del producto para renderizar la lista guardada sin otra consulta. */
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

/* -------------------------------------------------------------------------- */
/* Preferencias y comparación                                                  */
/* -------------------------------------------------------------------------- */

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

export type ParametrosComparacion = PreferenciasComparacion;

export interface PrecioProductoSucursal {
  sucursalId: string;
  ofertaId: string;
  /** Precio unitario entero en pesos colombianos (sin decimales). */
  precioUnitarioCop: number;
  /** Fecha de observación del precio, ISO 8601 con zona horaria. */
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
  /**
   * Mejor oferta mostrable por sucursal para este producto. Puede incluir
   * ofertas PENDIENTE_CONFIRMACION para advertencia visual; solo las VIGENTE
   * participan en el cálculo del ganador.
   */
  preciosPorSucursal: PrecioProductoSucursal[];
  /** Sucursales candidatas donde no hay oferta mostrable para el producto. */
  sucursalesFaltantes: string[];
}

export interface ProductoFaltante {
  productoId: string;
  nombre: string;
  /** Sucursales donde falta el producto; en el faltante global son todas las candidatas. */
  sucursalIdsFaltantes: string[];
}

export interface EvaluacionIndividual {
  sucursalId: string;
  sucursalNombre: string;
  sucursalCadena: string;
  completa: boolean;
  /** Suma de productos disponibles en la tienda. */
  subtotalProductosCop: number;
  /** Costo de primera salida para una visita. */
  transporteCop: number;
  /** subtotalProductosCop + transporteCop. */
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
  /** Una tienda (visitas=1) o una pareja (visitas=2). */
  sucursalIds: string[];
  visitas: MaxVisitas;
  completa: true;
  subtotalProductosCop: number;
  transporteCop: number;
  totalCop: number;
  productos: ProductoAsignado[];
}

export interface ReferenciaMejorIndividual {
  /** true si existe al menos una tienda individual completa. */
  completa: boolean;
  /** Menor total individual; null si ninguna tienda individual está completa. */
  totalCop: number | null;
  /** Tienda(s) que logran ese menor total; puede haber empate (ej. B y C). */
  sucursalIds: string[];
}

/**
 * Respuesta de POST /api/comparaciones y de GET /api/comparaciones/:id.
 * El backend calcula todo; el frontend no debe recalcular el motor.
 */
export interface ComparacionResponse {
  comparacionId: string;
  creadaEn: string;
  /** Versión incremental para comparaciones encadenadas por comparacionOrigenId. */
  version: number;
  origenId: string | null;
  estado: EstadoComparacion;
  /** Criterio de desempate aplicado, o null si no hubo empate en el menor total. */
  criterioDesempateAplicado: CriterioDesempateAplicado | null;
  parametros: ParametrosComparacion;
  productos: ProductoEnComparacion[];
  evaluacionesIndividuales: EvaluacionIndividual[];
  /** Combinaciones completas válidas ordenadas por total ascendente y luego visitas. */
  combinacionesValidas: CombinacionValida[];
  /** Combinación ganadora; null cuando estado es SIN_COMBINACION_COMPLETA. */
  ganadora: CombinacionValida | null;
  referenciaMejorIndividual: ReferenciaMejorIndividual;
  /**
   * referenciaMejorIndividual.totalCop - ganadora.totalCop.
   * Positivo = ahorro al dividir; negativo = costo extra; 0 = igual;
   * null si no hay ganadora o no hay tienda individual completa de referencia.
   */
  diferenciaVsMejorIndividualCop: number | null;
  /** Productos sin oferta mostrable en ninguna sucursal candidata. */
  faltantes: ProductoFaltante[];
}

export interface ComparacionResumen {
  comparacionId: string;
  creadaEn: string;
  version: number;
  origenId: string | null;
  estado: EstadoComparacion;
  totalGanadorCop: number | null;
  sucursalIdsGanadora: string[];
  cantidadProductos: number;
}

export interface HistorialComparacionesResponse {
  items: ComparacionResumen[];
}

/* -------------------------------------------------------------------------- */
/* Importación de ofertas por CSV (administrador)                              */
/* -------------------------------------------------------------------------- */

/**
 * Cabecera exacta de database/plantilla-importacion.csv en la primera fila.
 * Las columnas opcionales pueden venir vacías.
 */
export const COLUMNAS_CSV_OFERTAS = [
  'codigo_sucursal',
  'ean',
  'marca',
  'nombre',
  'presentacion',
  'unidad',
  'precio_cop',
  'fecha_observacion',
  'fuente',
  'canal_venta',
  'promocion_fin',
  'requiere_membresia',
] as const;

export type ColumnaCsvOferta = (typeof COLUMNAS_CSV_OFERTAS)[number];

export type EstadoFilaImportacion = 'GUARDADA' | 'RECHAZADA' | 'EN_REVISION';

export interface FilaImportacionResultado {
  /** Número de fila del archivo contando la cabecera como fila 1. */
  numeroFila: number;
  estado: EstadoFilaImportacion;
  /** Motivo del rechazo o de la revisión; ausente cuando es GUARDADA. */
  motivo?: string;
  /** ID de la observación creada cuando la fila fue GUARDADA. */
  ofertaId?: string;
}

export interface ImportacionOfertasResponse {
  importacionId: string;
  totalFilas: number;
  guardadas: number;
  rechazadas: number;
  enRevision: number;
  filas: FilaImportacionResultado[];
}

/* -------------------------------------------------------------------------- */
/* Estado de error de red para el cliente frontend                             */
/* -------------------------------------------------------------------------- */

/**
 * Error normalizado que puede usar el frontend cuando fetch falla antes de
 * recibir respuesta HTTP. No es producido por el backend; statusCode=0.
 */
export interface ErrorRedApi extends ErrorRespuestaApi {
  statusCode: 0;
  error: 'Network Error';
}
