import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength } from 'class-validator';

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
  unidad!: 'KG' | 'G' | 'L' | 'ML' | 'UNIDAD';

  @ApiProperty({ example: true })
  activo!: boolean;
}

export class ProductosResponseDto {
  @ApiProperty({ type: () => [ProductoDto] })
  items!: ProductoDto[];

  @ApiProperty({ example: 1 })
  total!: number;
}

export class SucursalDto {
  @ApiProperty({ example: 'sucursal-a' })
  id!: string;

  @ApiProperty({ example: 'Cadena A' })
  cadena!: string;

  @ApiProperty({ example: 'Tienda A' })
  nombre!: string;

  @ApiProperty({ example: 'Barranquilla' })
  ciudad!: string;

  @ApiProperty({ example: 'Dirección de ejemplo' })
  direccion!: string;

  @ApiProperty({ example: true })
  activa!: boolean;
}

export class SucursalesResponseDto {
  @ApiProperty({ type: () => [SucursalDto] })
  items!: SucursalDto[];
}
