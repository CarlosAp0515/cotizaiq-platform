import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { ListaItem, Producto } from './contracts';
import {
  actualizarCantidadItem,
  agregarOAcumularProducto,
  cargarListaBorrador,
  eliminarItemLista,
  guardarListaBorrador,
  resumirLista,
} from './listaBorrador';

interface ListaContextValue {
  items: ListaItem[];
  cantidadItems: number;
  totalUnidades: number;
  listaVacia: boolean;
  agregarProducto: (producto: Producto, cantidad?: number) => void;
  actualizarCantidad: (itemId: string, cantidad: number) => void;
  eliminarItem: (itemId: string) => void;
}

const ListaContext = createContext<ListaContextValue | null>(null);

/**
 * Borrador de "Mi lista" (HU-03). Vive por encima del router para conservarse
 * al navegar entre Mi lista, Preferencias y Comparador, y se respalda en
 * localStorage mientras HU-04 conecta la persistencia en el backend.
 */
export function ListaProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ListaItem[]>(() => cargarListaBorrador());

  useEffect(() => {
    guardarListaBorrador(items);
  }, [items]);

  const value = useMemo<ListaContextValue>(() => {
    const resumen = resumirLista(items);
    return {
      items,
      cantidadItems: resumen.cantidadItems,
      totalUnidades: resumen.totalUnidades,
      listaVacia: items.length === 0,
      agregarProducto: (producto, cantidad = 1) => {
        setItems((previos) =>
          agregarOAcumularProducto(previos, producto, cantidad),
        );
      },
      actualizarCantidad: (itemId, cantidad) => {
        setItems((previos) =>
          actualizarCantidadItem(previos, itemId, cantidad),
        );
      },
      eliminarItem: (itemId) => {
        setItems((previos) => eliminarItemLista(previos, itemId));
      },
    };
  }, [items]);

  return (
    <ListaContext.Provider value={value}>{children}</ListaContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useListaContext(): ListaContextValue {
  const ctx = useContext(ListaContext);
  if (!ctx) {
    throw new Error('useListaContext debe usarse dentro de ListaProvider');
  }
  return ctx;
}
