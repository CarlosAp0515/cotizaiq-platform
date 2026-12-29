import { Test, TestingModule } from '@nestjs/testing';
import { PRODUCTOS_SERVICE, type IProductosService } from '../../application';
import type { Producto } from '../../domain';
import { ProductosController } from './productos.controller';

const ARROZ: Producto = {
  id: 'prod-arroz',
  ean: '7700000000011',
  nombre: 'Arroz',
  marca: 'Marca Sol',
  presentacion: '1 kg',
  unidad: 'KG',
  activo: true,
};

const LECHE: Producto = {
  id: 'prod-leche',
  ean: '7700000000035',
  nombre: 'Leche',
  marca: 'Marca Luna',
  presentacion: '1 L',
  unidad: 'L',
  activo: true,
};

describe('ProductosController', () => {
  let controller: ProductosController;
  let buscar: jest.MockedFunction<IProductosService['buscar']>;

  beforeEach(async () => {
    buscar = jest.fn((q?: string) =>
      q === 'arroz' ? [ARROZ] : [ARROZ, LECHE],
    );

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProductosController],
      providers: [
        {
          provide: PRODUCTOS_SERVICE,
          useValue: { buscar } satisfies IProductosService,
        },
      ],
    }).compile();

    controller = module.get<ProductosController>(ProductosController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('devuelve items y total calculado a partir del servicio', () => {
    expect(controller.buscar({ q: 'arroz' })).toEqual({
      items: [ARROZ],
      total: 1,
    });
    expect(buscar).toHaveBeenCalledWith('arroz');
  });

  it('sin término devuelve todos los productos activos reportados por el servicio', () => {
    expect(controller.buscar({})).toEqual({
      items: [ARROZ, LECHE],
      total: 2,
    });
    expect(buscar).toHaveBeenCalledWith(undefined);
  });
});
