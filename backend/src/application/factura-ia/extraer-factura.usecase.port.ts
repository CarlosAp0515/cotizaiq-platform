import type {
  ArchivoFactura,
  ResultadoExtraccionFactura,
} from '../../domain/factura-ia/factura-ia.entity';

/**
 * Puerto de entrada del caso de uso de extracción de factura (HU-13).
 *
 * La presentación depende de esta interfaz, nunca de la implementación
 * concreta, para mantener la Inversión de Dependencias.
 */
export interface ExtraerFacturaUseCasePort {
  ejecutar(archivo: ArchivoFactura): Promise<ResultadoExtraccionFactura>;
}
