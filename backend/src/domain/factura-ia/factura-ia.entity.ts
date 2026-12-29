export const TIPOS_ARCHIVO_FACTURA_PERMITIDOS = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
] as const;

export type TipoArchivoFactura =
  (typeof TIPOS_ARCHIVO_FACTURA_PERMITIDOS)[number];

/** Límite para el piloto: 5 MiB por factura de ejemplo. */
export const TAMANO_MAXIMO_FACTURA_BYTES = 5 * 1024 * 1024;

/**
 * Archivo en memoria para la extracción asistida. Nunca debe persistirse
 * ni registrarse en logs; el contenido viaja solo al proveedor de IA.
 */
export interface ArchivoFactura {
  nombre: string;
  mimeType: TipoArchivoFactura;
  tamanoBytes: number;
  contenidoBase64: string;
}

export interface RenglonFacturaPropuesto {
  descripcion: string;
  cantidad: number;
  /** Precio unitario si aparece en la factura; null si no es legible. */
  precioUnitarioCop: number | null;
  /** Confianza reportada por el proveedor, entre 0 y 1. */
  confianza: number;
}

export interface PropuestaFactura {
  proveedor: string;
  modelo: string;
  renglones: RenglonFacturaPropuesto[];
}

export type MotivoRevisionManual =
  | 'ARCHIVO_INVALIDO'
  | 'PROVEEDOR_NO_DISPONIBLE'
  | 'RESPUESTA_INVALIDA'
  | 'SIN_RENGLONES';

/**
 * Resultado de la extracción. En ambos casos el usuario debe revisar y
 * confirmar manualmente antes de agregar productos a su lista.
 */
export type ResultadoExtraccionFactura =
  | {
      estado: 'PROPUESTA_LISTA';
      requiereConfirmacionManual: true;
      propuesta: PropuestaFactura;
    }
  | {
      estado: 'REVISION_MANUAL';
      requiereConfirmacionManual: true;
      motivo: MotivoRevisionManual;
      mensaje: string;
    };
