import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';

export class ItemComparacionRequestDto {
  @ApiProperty({ example: 'prod-arroz' })
  @IsString()
  @IsNotEmpty()
  productoId!: string;

  @ApiProperty({ example: 1, minimum: 1 })
  @IsInt()
  @Min(1)
  cantidad!: number;
}

export class CrearComparacionRequestDto {
  @ApiProperty({
    description:
      'Lista de productos a comparar; no vacía y sin productoId repetidos',
    type: () => [ItemComparacionRequestDto],
    minItems: 1,
    maxItems: 100,
  })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(100)
  @ValidateNested({ each: true })
  @Type(() => ItemComparacionRequestDto)
  items!: ItemComparacionRequestDto[];

  @ApiProperty({
    description: 'Sucursales candidatas (1 a 3 en el piloto)',
    example: ['sucursal-a', 'sucursal-b', 'sucursal-c'],
    type: [String],
    minItems: 1,
    maxItems: 3,
  })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(3)
  @IsString({ each: true })
  sucursalIds!: string[];

  @ApiProperty({ enum: [1, 2], example: 2 })
  @IsInt()
  @IsIn([1, 2])
  maxVisitas!: 1 | 2;

  @ApiProperty({
    description: 'Costo de la primera salida en pesos enteros',
    example: 0,
    minimum: 0,
  })
  @IsInt()
  @Min(0)
  costoPrimeraSalidaCop!: number;

  @ApiProperty({
    description:
      'Costo de visita adicional en pesos enteros; ignorado si maxVisitas=1',
    example: 1000,
    minimum: 0,
  })
  @IsInt()
  @Min(0)
  costoVisitaAdicionalCop!: number;

  @ApiPropertyOptional({
    description:
      'Comparación anterior del mismo usuario para crear una nueva versión',
    nullable: true,
    example: null,
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  comparacionOrigenId?: string | null;
}

export class ParametrosComparacionDto {
  @ApiProperty({
    type: [String],
    example: ['sucursal-a', 'sucursal-b', 'sucursal-c'],
  })
  sucursalIds!: string[];

  @ApiProperty({ enum: [1, 2], example: 2 })
  maxVisitas!: 1 | 2;

  @ApiProperty({ example: 0 })
  costoPrimeraSalidaCop!: number;

  @ApiProperty({ example: 1000 })
  costoVisitaAdicionalCop!: number;
}

export class PrecioProductoSucursalDto {
  @ApiProperty({ example: 'sucursal-a' })
  sucursalId!: string;

  @ApiProperty({ example: 'oferta-a-arroz' })
  ofertaId!: string;

  @ApiProperty({ example: 5200 })
  precioUnitarioCop!: number;

  @ApiProperty({ example: '2026-12-15T14:30:00.000Z' })
  fechaObservacion!: string;

  @ApiProperty({
    enum: ['VIGENTE', 'PENDIENTE_CONFIRMACION', 'SOLO_HISTORIAL'],
    example: 'VIGENTE',
  })
  estadoVigencia!: 'VIGENTE' | 'PENDIENTE_CONFIRMACION' | 'SOLO_HISTORIAL';
}

export class ProductoEnComparacionDto {
  @ApiProperty({ example: 'prod-arroz' })
  productoId!: string;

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

  @ApiProperty({ example: 1 })
  cantidad!: number;

  @ApiProperty({ type: () => [PrecioProductoSucursalDto] })
  preciosPorSucursal!: PrecioProductoSucursalDto[];

  @ApiProperty({ type: [String], example: [] })
  sucursalesFaltantes!: string[];
}

export class ProductoFaltanteDto {
  @ApiProperty({ example: 'prod-huevos' })
  productoId!: string;

  @ApiProperty({ example: 'Huevos AA' })
  nombre!: string;

  @ApiProperty({
    type: [String],
    example: ['sucursal-a', 'sucursal-b', 'sucursal-c'],
  })
  sucursalIdsFaltantes!: string[];
}

export class EvaluacionIndividualDto {
  @ApiProperty({ example: 'sucursal-a' })
  sucursalId!: string;

  @ApiProperty({ example: 'Tienda A' })
  sucursalNombre!: string;

  @ApiProperty({ example: 'Cadena A' })
  sucursalCadena!: string;

  @ApiProperty({ example: true })
  completa!: boolean;

  @ApiProperty({ example: 45600 })
  subtotalProductosCop!: number;

  @ApiProperty({ example: 0 })
  transporteCop!: number;

  @ApiProperty({ example: 45600 })
  totalCop!: number;

  @ApiProperty({ type: () => [ProductoFaltanteDto] })
  faltantes!: ProductoFaltanteDto[];
}

export class ProductoAsignadoDto {
  @ApiProperty({ example: 'prod-arroz' })
  productoId!: string;

  @ApiProperty({ example: 'Arroz' })
  nombre!: string;

  @ApiProperty({ example: 'Marca Sol' })
  marca!: string;

  @ApiProperty({ example: '1 kg' })
  presentacion!: string;

  @ApiProperty({ enum: ['KG', 'G', 'L', 'ML', 'UNIDAD'], example: 'KG' })
  unidad!: 'KG' | 'G' | 'L' | 'ML' | 'UNIDAD';

  @ApiProperty({ example: 1 })
  cantidad!: number;

  @ApiProperty({ example: 'sucursal-b' })
  sucursalId!: string;

  @ApiProperty({ example: 'oferta-b-arroz' })
  ofertaId!: string;

  @ApiProperty({ example: 4900 })
  precioUnitarioCop!: number;

  @ApiProperty({ example: 4900 })
  subtotalCop!: number;

  @ApiProperty({ example: '2026-12-15T14:30:00.000Z' })
  fechaObservacion!: string;

  @ApiProperty({
    enum: ['VIGENTE', 'PENDIENTE_CONFIRMACION', 'SOLO_HISTORIAL'],
    example: 'VIGENTE',
  })
  estadoVigencia!: 'VIGENTE' | 'PENDIENTE_CONFIRMACION' | 'SOLO_HISTORIAL';
}

export class CombinacionValidaDto {
  @ApiProperty({ type: [String], example: ['sucursal-b', 'sucursal-c'] })
  sucursalIds!: string[];

  @ApiProperty({ enum: [1, 2], example: 2 })
  visitas!: 1 | 2;

  @ApiProperty({ example: true })
  completa!: true;

  @ApiProperty({ example: 43600 })
  subtotalProductosCop!: number;

  @ApiProperty({ example: 1000 })
  transporteCop!: number;

  @ApiProperty({ example: 44600 })
  totalCop!: number;

  @ApiProperty({ type: () => [ProductoAsignadoDto] })
  productos!: ProductoAsignadoDto[];
}

export class ReferenciaMejorIndividualDto {
  @ApiProperty({ example: true })
  completa!: boolean;

  @ApiProperty({ nullable: true, example: 45300 })
  totalCop!: number | null;

  @ApiProperty({ type: [String], example: ['sucursal-b', 'sucursal-c'] })
  sucursalIds!: string[];
}

export class ComparacionResponseDto {
  @ApiProperty({ example: 'cmp-ejemplo-1000' })
  comparacionId!: string;

  @ApiProperty({ example: '2026-12-16T10:00:00.000Z' })
  creadaEn!: string;

  @ApiProperty({ example: 1 })
  version!: number;

  @ApiProperty({ nullable: true, example: null })
  origenId!: string | null;

  @ApiProperty({
    enum: ['CON_GANADORA', 'SIN_COMBINACION_COMPLETA'],
    example: 'CON_GANADORA',
  })
  estado!: 'CON_GANADORA' | 'SIN_COMBINACION_COMPLETA';

  @ApiProperty({
    nullable: true,
    enum: ['MENOR_NUMERO_VISITAS', 'ORDEN_SUCURSALES'],
    example: null,
  })
  criterioDesempateAplicado!:
    'MENOR_NUMERO_VISITAS' | 'ORDEN_SUCURSALES' | null;

  @ApiProperty({ type: () => ParametrosComparacionDto })
  parametros!: ParametrosComparacionDto;

  @ApiProperty({ type: () => [ProductoEnComparacionDto] })
  productos!: ProductoEnComparacionDto[];

  @ApiProperty({ type: () => [EvaluacionIndividualDto] })
  evaluacionesIndividuales!: EvaluacionIndividualDto[];

  @ApiProperty({ type: () => [CombinacionValidaDto] })
  combinacionesValidas!: CombinacionValidaDto[];

  @ApiProperty({ type: () => CombinacionValidaDto, nullable: true })
  ganadora!: CombinacionValidaDto | null;

  @ApiProperty({ type: () => ReferenciaMejorIndividualDto })
  referenciaMejorIndividual!: ReferenciaMejorIndividualDto;

  @ApiProperty({ nullable: true, example: 700 })
  diferenciaVsMejorIndividualCop!: number | null;

  @ApiProperty({ type: () => [ProductoFaltanteDto] })
  faltantes!: ProductoFaltanteDto[];
}

export class ComparacionResumenDto {
  @ApiProperty({ example: 'cmp-ejemplo-1000' })
  comparacionId!: string;

  @ApiProperty({ example: '2026-12-16T10:00:00.000Z' })
  creadaEn!: string;

  @ApiProperty({ example: 1 })
  version!: number;

  @ApiProperty({ nullable: true, example: null })
  origenId!: string | null;

  @ApiProperty({
    enum: ['CON_GANADORA', 'SIN_COMBINACION_COMPLETA'],
    example: 'CON_GANADORA',
  })
  estado!: 'CON_GANADORA' | 'SIN_COMBINACION_COMPLETA';

  @ApiProperty({ nullable: true, example: 44600 })
  totalGanadorCop!: number | null;

  @ApiProperty({ type: [String], example: ['sucursal-b', 'sucursal-c'] })
  sucursalIdsGanadora!: string[];

  @ApiProperty({ example: 5 })
  cantidadProductos!: number;
}

export class HistorialComparacionesResponseDto {
  @ApiProperty({ type: () => [ComparacionResumenDto] })
  items!: ComparacionResumenDto[];
}
