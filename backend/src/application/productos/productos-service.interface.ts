import type { Producto } from '../../domain';

export interface IProductosService {
  buscar(q?: string): Producto[];
}

export const PRODUCTOS_SERVICE = Symbol('PRODUCTOS_SERVICE');
