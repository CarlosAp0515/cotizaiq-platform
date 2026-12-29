import type { ListaItem, Producto } from './contracts';

/**
 * Reglas puras del borrador de "Mi lista" (HU-03).
 * Las cantidades válidas son enteras >= 1; el mismo producto nunca se duplica:
 * si se agrega otra vez, la cantidad se acumula en el ítem existente.
 */

export const MENSAJE_CANTIDAD_INVALIDA =
  'Ingresa una cantidad entera mayor o igual a 1, sin decimales ni texto.';

export type ResultadoValidacionCantidad =
  { valida: true; cantidad: number } | { valida: false; error: string };

function esEnteroPositivo(valor: number): boolean {
  return Number.isSafeInteger(valor) && valor >= 1;
}

/**
 * Acepta un número entero >= 1 o un texto que represente exactamente un entero
 * positivo (se ignoran espacios externos). Rechaza 0, negativos, decimales,
 * notación científica, signos, texto y cadenas vacías.
 */
export function validarCantidad(
  entrada: string | number,
): ResultadoValidacionCantidad {
  if (typeof entrada === 'string') {
    const texto = entrada.trim();
    if (!/^\d+$/.test(texto)) {
      return { valida: false, error: MENSAJE_CANTIDAD_INVALIDA };
    }
    const numero = Number(texto);
    if (!esEnteroPositivo(numero)) {
      return { valida: false, error: MENSAJE_CANTIDAD_INVALIDA };
    }
    return { valida: true, cantidad: numero };
  }

  if (!esEnteroPositivo(entrada)) {
    return { valida: false, error: MENSAJE_CANTIDAD_INVALIDA };
  }
  return { valida: true, cantidad: entrada };
}

export interface ResumenLista {
  cantidadItems: number;
  totalUnidades: number;
}

export function resumirLista(items: ListaItem[]): ResumenLista {
  return {
    cantidadItems: items.length,
    totalUnidades: items.reduce((total, item) => total + item.cantidad, 0),
  };
}

export function agregarOAcumularProducto(
  items: ListaItem[],
  producto: Producto,
  cantidad: number,
): ListaItem[] {
  const resultado = validarCantidad(cantidad);
  if (!resultado.valida) return items;

  const existente = items.find((item) => item.productoId === producto.id);
  if (existente) {
    return items.map((item) =>
      item.productoId === producto.id
        ? {
            ...item,
            producto,
            cantidad: item.cantidad + resultado.cantidad,
          }
        : item,
    );
  }

  return [
    ...items,
    {
      id: `item-${producto.id}`,
      productoId: producto.id,
      producto,
      cantidad: resultado.cantidad,
    },
  ];
}

export function actualizarCantidadItem(
  items: ListaItem[],
  itemId: string,
  cantidad: number,
): ListaItem[] {
  const resultado = validarCantidad(cantidad);
  if (!resultado.valida) return items;

  return items.map((item) =>
    item.id === itemId ? { ...item, cantidad: resultado.cantidad } : item,
  );
}

export function eliminarItemLista(
  items: ListaItem[],
  itemId: string,
): ListaItem[] {
  return items.filter((item) => item.id !== itemId);
}

/* -------------------------------------------------------------------------- */
/* Borrador local (puente hacia la persistencia de HU-04)                      */
/* -------------------------------------------------------------------------- */

export const LISTA_BORRADOR_STORAGE_KEY = 'cotizaiq.lista.borrador.v1';

function esItemListaValido(valor: unknown): valor is ListaItem {
  if (typeof valor !== 'object' || valor === null) return false;
  const item = valor as Record<string, unknown>;
  const producto = item.producto as Record<string, unknown> | undefined;
  if (typeof producto !== 'object' || producto === null) return false;

  return (
    typeof item.id === 'string' &&
    typeof item.productoId === 'string' &&
    typeof producto.id === 'string' &&
    typeof producto.nombre === 'string' &&
    typeof producto.marca === 'string' &&
    typeof producto.presentacion === 'string' &&
    typeof item.cantidad === 'number' &&
    esEnteroPositivo(item.cantidad)
  );
}

export function cargarListaBorrador(): ListaItem[] {
  if (typeof window === 'undefined') return [];

  try {
    const crudo = window.localStorage.getItem(LISTA_BORRADOR_STORAGE_KEY);
    if (!crudo) return [];
    const parseado: unknown = JSON.parse(crudo);
    if (!Array.isArray(parseado)) return [];

    const items: ListaItem[] = [];
    for (const candidato of parseado) {
      if (!esItemListaValido(candidato)) continue;
      const duplicado = items.some(
        (item) => item.productoId === candidato.productoId,
      );
      if (!duplicado) items.push(candidato);
    }
    return items;
  } catch {
    return [];
  }
}

export function guardarListaBorrador(items: ListaItem[]): void {
  if (typeof window === 'undefined') return;

  try {
    window.localStorage.setItem(
      LISTA_BORRADOR_STORAGE_KEY,
      JSON.stringify(items),
    );
  } catch {
    // Si el almacenamiento no está disponible, el borrador sigue en memoria.
  }
}
