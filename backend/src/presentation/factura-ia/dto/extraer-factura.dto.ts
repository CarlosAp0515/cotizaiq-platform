import { ApiProperty } from '@nestjs/swagger';
import {
  IsBase64,
  IsIn,
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { TIPOS_ARCHIVO_FACTURA_PERMITIDOS } from '../../../domain/factura-ia/factura-ia.entity';

/** Longitud máxima razonable para un nombre de archivo cargado. */
const LONGITUD_MAXIMA_NOMBRE = 255;

/**
 * Base64 de 5 MiB binarios ≈ 6,99 M caracteres sin saltos; se permite un
 * margen por saltos de línea y relleno del encoding.
 */
const LONGITUD_MAXIMA_BASE64 = 7_100_000;

/** Cuerpo de `POST /api/facturas/extraer`. */
export class ExtraerFacturaDto {
  @ApiProperty({
    description: 'Nombre del archivo de la factura anonimizada o sintética',
    example: 'factura-demo.pdf',
    maxLength: LONGITUD_MAXIMA_NOMBRE,
  })
  @IsString()
  @IsNotEmpty({ message: 'El nombre del archivo es obligatorio.' })
  @MaxLength(LONGITUD_MAXIMA_NOMBRE, {
    message: 'El nombre del archivo no puede superar 255 caracteres.',
  })
  nombre!: string;

  @ApiProperty({
    description: 'Tipo MIME del archivo',
    enum: TIPOS_ARCHIVO_FACTURA_PERMITIDOS,
    example: 'application/pdf',
  })
  @IsIn(TIPOS_ARCHIVO_FACTURA_PERMITIDOS, {
    message:
      'Formato no permitido. Usa JPG, PNG, WEBP o PDF (image/jpeg, image/png, image/webp, application/pdf).',
  })
  mimeType!: string;

  @ApiProperty({
    description:
      'Contenido del archivo codificado en Base64. El backend no lo persiste ni lo registra en logs.',
    maxLength: LONGITUD_MAXIMA_BASE64,
  })
  @IsString()
  @IsBase64(undefined, {
    message: 'El contenido debe estar codificado en Base64.',
  })
  @MinLength(1, { message: 'El contenido de la factura está vacío.' })
  @MaxLength(LONGITUD_MAXIMA_BASE64, {
    message: 'El archivo supera el tamaño máximo permitido (5 MiB).',
  })
  contenidoBase64!: string;
}
