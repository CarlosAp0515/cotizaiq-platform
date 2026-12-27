import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/** Renglon propuesto por la IA; siempre sujeto a confirmación humana. */
export class RenglonFacturaPropuestoDto {
  @ApiProperty({
    description: 'Descripción del producto tal como aparece en la factura',
    example: 'Arroz marca sol 1kg',
  })
  descripcion!: string;

  @ApiProperty({
    description: 'Cantidad entera propuesta (mínimo 1)',
    example: 1,
    minimum: 1,
  })
  cantidad!: number;

  @ApiPropertyOptional({
    description:
      'Precio unitario en COP cuando es legible en la factura; null en caso contrario',
    example: 5200,
    type: Number,
    nullable: true,
  })
  precioUnitarioCop!: number | null;

  @ApiProperty({
    description: 'Confianza del proveedor entre 0 y 1',
    example: 0.9,
    minimum: 0,
    maximum: 1,
  })
  confianza!: number;
}

/** Propuesta completa devuelta por el proveedor de IA. */
export class PropuestaFacturaDto {
  @ApiProperty({
    description: 'Proveedor de IA usado para la extracción',
    example: 'gemini',
  })
  proveedor!: string;

  @ApiProperty({
    description: 'Modelo de IA usado para la extracción',
    example: 'gemini-2.0-flash',
  })
  modelo!: string;

  @ApiProperty({
    description: 'Renglones propuestos, ya filtrados por validez básica',
    type: [RenglonFacturaPropuestoDto],
  })
  renglones!: RenglonFacturaPropuestoDto[];
}

/** Respuesta de `POST /api/facturas/extraer`. */
export class ExtraccionFacturaResponseDto {
  @ApiProperty({
    description:
      'PROPUESTA_LISTA cuando hay renglones para confirmar; REVISION_MANUAL cuando toca digitar a mano',
    enum: ['PROPUESTA_LISTA', 'REVISION_MANUAL'],
  })
  estado!: 'PROPUESTA_LISTA' | 'REVISION_MANUAL';

  @ApiProperty({
    description:
      'Siempre true: ninguna propuesta se persiste sin confirmación humana',
    example: true,
  })
  requiereConfirmacionManual!: true;

  @ApiPropertyOptional({
    description:
      'Motivo por el que se exige entrada manual (solo con estado REVISION_MANUAL)',
    enum: [
      'ARCHIVO_INVALIDO',
      'PROVEEDOR_NO_DISPONIBLE',
      'RESPUESTA_INVALIDA',
      'SIN_RENGLONES',
    ],
  })
  motivo?: string;

  @ApiPropertyOptional({
    description:
      'Mensaje accionable para el usuario (solo con estado REVISION_MANUAL)',
    example:
      'El servicio de IA no está disponible en este momento. Puedes continuar con la entrada manual.',
  })
  mensaje?: string;

  @ApiPropertyOptional({
    description: 'Propuesta con renglones (solo con estado PROPUESTA_LISTA)',
    type: PropuestaFacturaDto,
  })
  propuesta?: PropuestaFacturaDto;
}
