export type UnidadMedida = 'KG' | 'G' | 'L' | 'ML' | 'UNIDAD';

export interface Producto {
  id: string;
  ean: string | null;
  nombre: string;
  marca: string;
  presentacion: string;
  unidad: UnidadMedida;
  activo: boolean;
}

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
 * Regla de catálogo (HU-02 / HT-05): devuelve solo productos activos, busca
 * por nombre o EAN (sin distinguir mayúsculas ni acentos) y ordena por nombre
 * ascendente y luego por id. No hace sustituciones ni coincidencias parciales
 * de marca o presentación.
 */
export function buscarProductosActivos(
  catalogo: readonly Producto[],
  q?: string,
): Producto[] {
  const consulta = normalizarTexto(q ?? '');

  return catalogo
    .filter((producto) => {
      if (!producto.activo) return false;
      if (consulta === '') return true;

      const coincideNombre = normalizarTexto(producto.nombre).includes(
        consulta,
      );
      const coincideEan = (producto.ean ?? '').includes(consulta);
      return coincideNombre || coincideEan;
    })
    .sort(compararProductos);
}
