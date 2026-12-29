import { buscarProductosActivos, Producto } from './producto.entity';

const CATALOGO: Producto[] = [
  {
    id: 'prod-leche',
    ean: '7700000000035',
    nombre: 'Leche',
    marca: 'Marca Luna',
    presentacion: '1 L',
    unidad: 'L',
    activo: true,
  },
  {
    id: 'prod-arroz',
    ean: '7700000000011',
    nombre: 'Arroz',
    marca: 'Marca Sol',
    presentacion: '1 kg',
    unidad: 'KG',
    activo: true,
  },
  {
    id: 'prod-azucar',
    ean: '7700000000042',
    nombre: 'Azúcar',
    marca: 'Marca Dulce',
    presentacion: '1 kg',
    unidad: 'KG',
    activo: true,
  },
  {
    id: 'prod-inactivo',
    ean: '7700000000099',
    nombre: 'Arroz Inactivo',
    marca: 'Marca Sol',
    presentacion: '500 g',
    unidad: 'G',
    activo: false,
  },
];

describe('buscarProductosActivos (HU-02)', () => {
  it('devuelve solo productos activos ordenados por nombre y luego id', () => {
    const resultado = buscarProductosActivos(CATALOGO);

    expect(resultado.map((producto) => producto.id)).toEqual([
      'prod-arroz',
      'prod-azucar',
      'prod-leche',
    ]);
  });

  it('busca por nombre sin distinguir mayúsculas ni acentos', () => {
    expect(
      buscarProductosActivos(CATALOGO, 'ARROZ').map((producto) => producto.id),
    ).toEqual(['prod-arroz']);
    expect(
      buscarProductosActivos(CATALOGO, 'azucar').map((producto) => producto.id),
    ).toEqual(['prod-azucar']);
    expect(
      buscarProductosActivos(CATALOGO, '  leche  ').map(
        (producto) => producto.id,
      ),
    ).toEqual(['prod-leche']);
  });

  it('busca por EAN exacto o parcial', () => {
    expect(
      buscarProductosActivos(CATALOGO, '7700000000011').map(
        (producto) => producto.id,
      ),
    ).toEqual(['prod-arroz']);
    expect(
      buscarProductosActivos(CATALOGO, '0000000042').map(
        (producto) => producto.id,
      ),
    ).toEqual(['prod-azucar']);
  });

  it('excluye productos inactivos aunque coincidan con la búsqueda', () => {
    expect(
      buscarProductosActivos(CATALOGO, 'Arroz').map((producto) => producto.id),
    ).toEqual(['prod-arroz']);
    expect(buscarProductosActivos(CATALOGO, '7700000000099')).toEqual([]);
  });

  it('devuelve arreglo vacío sin coincidencias y todo el catálogo activo con q vacío', () => {
    expect(buscarProductosActivos(CATALOGO, 'arroz diana')).toEqual([]);
    expect(buscarProductosActivos(CATALOGO, '')).toHaveLength(3);
    expect(buscarProductosActivos(CATALOGO, '   ')).toHaveLength(3);
  });

  it('no busca por marca ni por presentación para evitar sustituciones', () => {
    expect(buscarProductosActivos(CATALOGO, 'Marca Sol')).toEqual([]);
    expect(buscarProductosActivos(CATALOGO, '1 kg')).toEqual([]);
  });

  it('desempata por id cuando dos productos activos tienen el mismo nombre', () => {
    const catalogo = [
      { ...CATALOGO[1], id: 'prod-b', ean: '2' },
      { ...CATALOGO[1], id: 'prod-a', ean: '1' },
    ];

    expect(
      buscarProductosActivos(catalogo, 'arroz').map((producto) => producto.id),
    ).toEqual(['prod-a', 'prod-b']);
  });
});
