import { ProductosService } from './productos.service';

describe('ProductosService (HU-02)', () => {
  let service: ProductosService;

  beforeEach(() => {
    service = new ProductosService();
  });

  it('devuelve las 5 referencias activas del seed sin inventar productos', () => {
    const items = service.buscar();

    expect(items).toHaveLength(5);
    expect(items.every((producto) => producto.activo)).toBe(true);
    expect(items.map((producto) => producto.id)).toEqual([
      'prod-aceite',
      'prod-arroz',
      'prod-azucar',
      'prod-huevos',
      'prod-leche',
    ]);
  });

  it('filtra por nombre o EAN', () => {
    expect(service.buscar('arroz').map((producto) => producto.id)).toEqual([
      'prod-arroz',
    ]);
    expect(
      service.buscar('7700000000035').map((producto) => producto.id),
    ).toEqual(['prod-leche']);
    expect(service.buscar('no existe')).toEqual([]);
  });
});
