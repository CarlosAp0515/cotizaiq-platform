import { Injectable } from '@nestjs/common';
import { IProductosService } from '../../application';
import { buscarProductosActivos, Producto } from '../../domain';
import { CATALOGO_PRODUCTOS_SEED } from './productos.seed';

@Injectable()
export class ProductosService implements IProductosService {
  buscar(q?: string): Producto[] {
    return buscarProductosActivos(CATALOGO_PRODUCTOS_SEED, q);
  }
}
