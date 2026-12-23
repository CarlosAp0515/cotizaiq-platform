import type {
  ArchivoFactura,
  PropuestaFactura,
} from '../../domain/factura-ia/factura-ia.entity';

/** Token de inyección para el adaptador de IA en la capa de infraestructura. */
export const PROVEEDOR_EXTRACCION_FACTURA = 'PROVEEDOR_EXTRACCION_FACTURA';

/**
 * Puerto de salida hacia el proveedor de IA. La aplicación no conoce
 * Gemini, OpenAI ni ningún SDK: solo depende de esta interfaz.
 */
export interface ProveedorExtraccionFactura {
  extraer(archivo: ArchivoFactura): Promise<PropuestaFactura>;
}
