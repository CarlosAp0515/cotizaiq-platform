import type { Producto } from '../../domain';

/**
 * Catálogo semilla del piloto: las 5 referencias activas de HT-05
 * (`catalogoProductosMock`). No se agregan productos de ejemplo adicionales.
 * Se reemplazará por la persistencia de HT-04 cuando el modelo de datos y su
 * migración estén disponibles.
 */
export const CATALOGO_PRODUCTOS_SEED: readonly Producto[] = [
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
