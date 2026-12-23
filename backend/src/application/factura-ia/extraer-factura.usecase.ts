import {
  TAMANO_MAXIMO_FACTURA_BYTES,
  TIPOS_ARCHIVO_FACTURA_PERMITIDOS,
  type ArchivoFactura,
  type ResultadoExtraccionFactura,
} from '../../domain/factura-ia/factura-ia.entity';
import type { ProveedorExtraccionFactura } from './proveedor-extraccion-factura.port';

const TIPOS_PERMITIDOS: readonly string[] = TIPOS_ARCHIVO_FACTURA_PERMITIDOS;

/**
 * Caso de uso de HU-13: propone renglones de una factura anonimizada.
 *
 * - Valida tipo y tamaño antes de llamar al proveedor.
 * - No persiste archivos ni datos personales.
 * - Si el proveedor falla, devuelve REVISION_MANUAL para que el usuario
 *   continúe con la entrada manual sin perder su lista.
 * - Nunca agrega productos por sí solo: toda propuesta exige confirmación.
 */
export class ExtraerFacturaUseCase {
  constructor(private readonly proveedor: ProveedorExtraccionFactura) {}

  async ejecutar(archivo: ArchivoFactura): Promise<ResultadoExtraccionFactura> {
    const errorArchivo = this.validarArchivo(archivo);
    if (errorArchivo) {
      return {
        estado: 'REVISION_MANUAL',
        requiereConfirmacionManual: true,
        motivo: 'ARCHIVO_INVALIDO',
        mensaje: errorArchivo,
      };
    }

    try {
      const propuesta = await this.proveedor.extraer(archivo);
      const renglonesValidos = propuesta.renglones.filter((renglon) => {
        const descripcion = renglon.descripcion.trim();
        return (
          descripcion.length > 0 &&
          Number.isInteger(renglon.cantidad) &&
          renglon.cantidad >= 1 &&
          Number.isFinite(renglon.confianza) &&
          renglon.confianza >= 0 &&
          renglon.confianza <= 1
        );
      });

      if (renglonesValidos.length === 0) {
        return {
          estado: 'REVISION_MANUAL',
          requiereConfirmacionManual: true,
          motivo: 'SIN_RENGLONES',
          mensaje:
            'La IA no devolvió renglones válidos. Puedes agregar los productos manualmente.',
        };
      }

      return {
        estado: 'PROPUESTA_LISTA',
        requiereConfirmacionManual: true,
        propuesta: {
          ...propuesta,
          renglones: renglonesValidos,
        },
      };
    } catch {
      return {
        estado: 'REVISION_MANUAL',
        requiereConfirmacionManual: true,
        motivo: 'PROVEEDOR_NO_DISPONIBLE',
        mensaje:
          'El servicio de IA no está disponible en este momento. Puedes continuar con la entrada manual.',
      };
    }
  }

  private validarArchivo(archivo: ArchivoFactura): string | null {
    if (!archivo.nombre || archivo.nombre.trim().length === 0) {
      return 'La factura debe tener un nombre de archivo.';
    }
    if (!TIPOS_PERMITIDOS.includes(archivo.mimeType)) {
      return 'Formato no permitido. Usa JPG, PNG, WEBP o PDF.';
    }
    if (
      !Number.isInteger(archivo.tamanoBytes) ||
      archivo.tamanoBytes <= 0 ||
      archivo.tamanoBytes > TAMANO_MAXIMO_FACTURA_BYTES
    ) {
      return 'El archivo está vacío o supera el tamaño máximo permitido (5 MiB).';
    }
    if (
      typeof archivo.contenidoBase64 !== 'string' ||
      archivo.contenidoBase64.trim().length === 0
    ) {
      return 'El contenido de la factura está vacío.';
    }
    return null;
  }
}
