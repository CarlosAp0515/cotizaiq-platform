import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsString, MaxLength, Min } from 'class-validator';
import { ProductoDto } from './productos.dto';

export class CrearListaRequestDto {
  @ApiProperty({
    description: 'Nombre de la lista; 1 a 80 caracteres después de recortar',
    example: 'Compra semanal',
    minLength: 1,
    maxLength: 80,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  nombre!: string;
}

export class ActualizarListaRequestDto extends CrearListaRequestDto {}

export class AgregarItemListaRequestDto {
  @ApiProperty({ example: 'prod-arroz' })
  @IsString()
  @IsNotEmpty()
  productoId!: string;

  @ApiProperty({
    description:
      'Cantidad entera >= 1; se acumula si el producto ya está en la lista',
    example: 1,
    minimum: 1,
  })
  @IsInt()
  @Min(1)
  cantidad!: number;
}

export class ActualizarCantidadItemRequestDto {
  @ApiProperty({ example: 2, minimum: 1 })
  @IsInt()
  @Min(1)
  cantidad!: number;
}

export class ListaItemDto {
  @ApiProperty({ example: 'item-001' })
  id!: string;

  @ApiProperty({ example: 'prod-arroz' })
  productoId!: string;

  @ApiProperty({ type: () => ProductoDto })
  producto!: ProductoDto;

  @ApiProperty({ example: 1, minimum: 1 })
  cantidad!: number;
}

export class ListaDetalleDto {
  @ApiProperty({ example: 'lista-ejemplo-001' })
  id!: string;

  @ApiProperty({ example: 'Compra semanal' })
  nombre!: string;

  @ApiProperty({ type: () => [ListaItemDto] })
  items!: ListaItemDto[];

  @ApiProperty({ example: '2026-12-16T10:00:00.000Z' })
  creadaEn!: string;

  @ApiProperty({ example: '2026-12-16T10:00:00.000Z' })
  actualizadaEn!: string;
}

export class ListaResumenDto {
  @ApiProperty({ example: 'lista-ejemplo-001' })
  id!: string;

  @ApiProperty({ example: 'Compra semanal' })
  nombre!: string;

  @ApiProperty({ example: 5 })
  cantidadItems!: number;

  @ApiProperty({ example: 5 })
  totalUnidades!: number;

  @ApiProperty({ example: '2026-12-16T10:00:00.000Z' })
  actualizadaEn!: string;
}

export class ListasResponseDto {
  @ApiProperty({ type: () => [ListaResumenDto] })
  items!: ListaResumenDto[];
}
