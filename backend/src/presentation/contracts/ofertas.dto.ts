import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class FilaImportacionResultadoDto {
  @ApiProperty({
    description: 'Número de fila del archivo contando la cabecera como fila 1',
    example: 2,
  })
  numeroFila!: number;

  @ApiProperty({
    enum: ['GUARDADA', 'RECHAZADA', 'EN_REVISION'],
    example: 'RECHAZADA',
  })
  estado!: 'GUARDADA' | 'RECHAZADA' | 'EN_REVISION';

  @ApiPropertyOptional({
    description: 'Motivo del rechazo o de la revisión',
    example: 'precio_cop debe ser un entero positivo',
  })
  motivo?: string;

  @ApiPropertyOptional({
    description: 'ID de la observación creada cuando la fila fue GUARDADA',
    example: 'oferta-ejemplo-001',
  })
  ofertaId?: string;
}

export class ImportacionOfertasResponseDto {
  @ApiProperty({ example: 'imp-ejemplo-001' })
  importacionId!: string;

  @ApiProperty({ example: 2 })
  totalFilas!: number;

  @ApiProperty({ example: 1 })
  guardadas!: number;

  @ApiProperty({ example: 1 })
  rechazadas!: number;

  @ApiProperty({ example: 0 })
  enRevision!: number;

  @ApiProperty({ type: () => [FilaImportacionResultadoDto] })
  filas!: FilaImportacionResultadoDto[];
}
