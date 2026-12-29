import { Controller, Get, Inject, Query } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { PRODUCTOS_SERVICE, type IProductosService } from '../../application';
import { BuscarProductosQueryDto, ProductosResponseDto } from './productos.dto';

@ApiTags('Productos')
@Controller('productos')
export class ProductosController {
  constructor(
    @Inject(PRODUCTOS_SERVICE)
    private readonly productosService: IProductosService,
  ) {}

  @Get()
  @ApiOperation({
    summary: 'Buscar productos activos por nombre o EAN',
    description:
      'Endpoint público del catálogo piloto. Sin q devuelve todos los productos activos; con q busca por nombre o EAN sin distinguir mayúsculas ni acentos. Ordena por nombre ascendente y luego por id, sin sustituciones automáticas.',
  })
  @ApiOkResponse({
    description: 'Productos activos que coinciden con el término de búsqueda',
    type: ProductosResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'El parámetro q supera los 100 caracteres permitidos',
  })
  buscar(@Query() query: BuscarProductosQueryDto): ProductosResponseDto {
    const items = this.productosService.buscar(query.q);
    return { items, total: items.length };
  }
}
