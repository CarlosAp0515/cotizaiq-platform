import { ApiProperty } from '@nestjs/swagger';

export class HealthResponseDto {
  @ApiProperty({
    description: 'Estado general del servicio',
    example: 'ok',
    enum: ['ok', 'error'],
  })
  status!: string;

  @ApiProperty({
    description: 'Fecha y hora actual en formato ISO 8601 con zona horaria',
    example: '2026-12-17T15:00:00.000Z',
  })
  timestamp!: string;

  @ApiProperty({
    description: 'Segundos transcurridos desde que arrancó el proceso',
    example: 120,
  })
  uptime!: number;

  @ApiProperty({
    description: 'Versión actual del API de CotizaIQ',
    example: '0.1.0',
  })
  version!: string;
}
