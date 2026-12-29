import type { Producto, ProductosResponse } from './contracts';

/**
 * Catálogo de demostración alineado con `catalogoProductosMock` de
 * shared/contracts (HT-05): solo las 5 referencias activas del seed, sin
 * inventar productos en el frontend.
 *
 * Contrato de GET /api/productos?q= (HU-02 / HT-05): búsqueda pública por
 * nombre o EAN, solo productos activos, orden por nombre ascendente y luego id.
 * Cuando se integre el backend, esta función se reemplaza por la llamada HTTP
 * manteniendo la misma firma.
 */
const CATALOGO_PRODUCTOS_DEMO: Producto[] = [
  {
    id: 'prod-aceite',
    ean: '7700000000028',
    nombre: 'Aceite',
    marca: 'Marca Sol',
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
    id: 'prod-huevos',
    ean: '7700000000059',
    nombre: 'Huevos AA',
    marca: 'Granja Real',
    presentacion: '30 unidades',
    unidad: 'UNIDAD',
    activo: true,
  },
  {
    id: 'prod-leche',
    ean: '7700000000035',
    nombre: 'Leche',
    marca: 'Marca Luna',
    presentacion: '1 L',
    unidad: 'L',
    activo: true,
  },
];

function normalizarTexto(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function compararProductos(a: Producto, b: Producto): number {
  const porNombre = a.nombre.localeCompare(b.nombre, 'es');
  return porNombre !== 0 ? porNombre : a.id.localeCompare(b.id);
}

/**
 * Busca productos activos por nombre o EAN (sin distinguir mayúsculas ni
 * acentos). No busca por marca ni por presentación y no propone sustitutos.
 */
export async function buscarProductos(q = ''): Promise<ProductosResponse> {
  const consulta = normalizarTexto(q);
  const items = CATALOGO_PRODUCTOS_DEMO.filter((producto) => {
    if (!producto.activo) return false;
    if (consulta === '') return true;

    const coincideNombre = normalizarTexto(producto.nombre).includes(consulta);
    const coincideEan = (producto.ean ?? '').includes(consulta);
    return coincideNombre || coincideEan;
  }).sort(compararProductos);

  return { items, total: items.length };
}
