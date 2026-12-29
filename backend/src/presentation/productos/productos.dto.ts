import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength } from 'class-validator';
import type { UnidadMedida } from '../../domain';

export class BuscarProductosQueryDto {
  @ApiPropertyOptional({
    description: 'Texto de búsqueda por nombre o EAN; máximo 100 caracteres',
    example: 'arroz',
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  q?: string;
}

export class ProductoDto {
  @ApiProperty({ example: 'prod-arroz' })
  id!: string;

  @ApiProperty({ nullable: true, example: '7700000000011' })
  ean!: string | null;

  @ApiProperty({ example: 'Arroz' })
  nombre!: string;

  @ApiProperty({ example: 'Marca Sol' })
  marca!: string;

  @ApiProperty({ example: '1 kg' })
  presentacion!: string;

  @ApiProperty({ enum: ['KG', 'G', 'L', 'ML', 'UNIDAD'], example: 'KG' })
  unidad!: UnidadMedida;

  @ApiProperty({ example: true })
  activo!: boolean;
}

export class ProductosResponseDto {
  @ApiProperty({ type: () => [ProductoDto] })
  items!: ProductoDto[];

  @ApiProperty({ example: 1 })
  total!: number;
}
