import { useEffect, useId, useState } from 'react';
import { CircleAlert, Loader2, Plus, RefreshCw, Search } from 'lucide-react';
import { buscarProductos } from '../../services/catalogo';
import type {
  ListaItem,
  Producto,
  UnidadMedida,
} from '../../services/contracts';

type EstadoBusqueda = 'cargando' | 'listo' | 'error';

const SKELETON_RESULTADOS = [0, 1, 2];

const ETIQUETA_UNIDAD: Record<UnidadMedida, string> = {
  KG: 'Kilogramo (KG)',
  G: 'Gramo (G)',
  L: 'Litro (L)',
  ML: 'Mililitro (ML)',
  UNIDAD: 'Unidad (UNIDAD)',
};

interface BuscadorProductosProps {
  /** Ítems ya seleccionados en Mi lista para mostrar el contador "En lista". */
  itemsEnLista?: ListaItem[];
  /** Entrega el producto exacto seleccionado (su id es el productoId de la lista). */
  onSeleccionar: (producto: Producto) => void;
  className?: string;
}

/**
 * Buscador de productos por nombre o EAN (HU-02).
 * Muestra la presentación exacta de cada referencia y entrega el producto
 * completo a Mi lista; no ofrece sustituciones de marca, contenido ni unidad.
 */
export function BuscadorProductos({
  itemsEnLista = [],
  onSeleccionar,
  className = '',
}: BuscadorProductosProps) {
  const inputId = useId();
  const tituloId = useId();
  const [consulta, setConsulta] = useState('');
  const [estado, setEstado] = useState<EstadoBusqueda>('cargando');
  const [productos, setProductos] = useState<Producto[]>([]);
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let activo = true;
    setEstado('cargando');

    buscarProductos(consulta)
      .then((respuesta) => {
        if (!activo) return;
        setProductos(respuesta.items);
        setEstado('listo');
      })
      .catch(() => {
        if (!activo) return;
        setProductos([]);
        setEstado('error');
      });

    return () => {
      activo = false;
    };
  }, [consulta, intento]);

  const consultaVisible = consulta.trim();

  return (
    <section
      aria-labelledby={tituloId}
      className={`space-y-4 rounded-3xl border border-line bg-white p-5 shadow-soft sm:p-6 ${className}`}
    >
      <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-end">
        <div>
          <h2 id={tituloId} className="text-lg font-extrabold text-forest">
            Buscar productos
          </h2>
          <p className="text-xs text-ink-secondary">
            Elige la presentación exacta: no sustituimos marcas, contenidos ni
            unidades.
          </p>
        </div>
        <span className="text-[11px] text-ink-muted">
          Catálogo HT-05 · solo productos activos
        </span>
      </div>

      <div>
        <label
          htmlFor={inputId}
          className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-secondary"
        >
          Buscar por nombre o EAN
        </label>
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <input
            id={inputId}
            type="search"
            value={consulta}
            onChange={(event) => setConsulta(event.target.value)}
            placeholder="Ej. arroz o 7700000000011"
            autoComplete="off"
            className="w-full rounded-xl border border-line bg-canvas/60 py-2.5 pl-10 pr-3 text-sm text-ink placeholder:text-ink-muted focus:border-brand focus:bg-white focus:outline-none"
          />
        </div>
        <p className="mt-1.5 text-[11px] text-ink-muted">
          Escribe el nombre o el EAN. La lectura con cámara no está disponible
          en esta versión.
        </p>
      </div>

      {estado === 'cargando' && (
        <div className="space-y-2.5" role="status" aria-busy="true">
          <p className="flex items-center gap-2 text-xs font-semibold text-ink-secondary">
            <Loader2
              className="h-4 w-4 animate-spin text-brand"
              aria-hidden="true"
            />
            Buscando productos…
          </p>
          {SKELETON_RESULTADOS.map((posicion) => (
            <div
              key={posicion}
              className="h-[92px] animate-pulse rounded-2xl bg-canvas"
            />
          ))}
        </div>
      )}

      {estado === 'error' && (
        <div
          className="rounded-2xl border border-red-200 bg-red-50 p-5 text-center"
          role="alert"
        >
          <CircleAlert
            className="mx-auto mb-2 h-7 w-7 text-red-700"
            aria-hidden="true"
          />
          <p className="text-sm font-bold text-red-950">
            No pudimos cargar el catálogo de productos.
          </p>
          <p className="mt-1 text-xs text-red-900/90">
            Revisa tu conexión e inténtalo de nuevo. Tu lista se conserva
            intacta.
          </p>
          <button
            type="button"
            onClick={() => setIntento((previo) => previo + 1)}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-red-800 px-4 py-2 text-xs font-bold text-white transition hover:bg-red-900"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Reintentar
          </button>
        </div>
      )}

      {estado === 'listo' && productos.length === 0 && (
        <div className="rounded-2xl border border-dashed border-line bg-canvas/60 p-5 text-center">
          <p className="text-sm font-bold text-forest">
            {consultaVisible === ''
              ? 'No hay productos activos en el catálogo.'
              : 'Sin resultados'}
          </p>
          <p className="mt-1 text-xs text-ink-secondary">
            {consultaVisible === ''
              ? 'Cuando el catálogo tenga productos cargados aparecerán aquí.'
              : `No encontramos productos para “${consultaVisible}”. Revisa el nombre o el EAN; no haremos sustituciones automáticas de marca ni presentación.`}
          </p>
        </div>
      )}

      {estado === 'listo' && productos.length > 0 && (
        <>
          <p
            className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted"
            aria-live="polite"
          >
            {productos.length}{' '}
            {productos.length === 1 ? 'resultado activo' : 'resultados activos'}
          </p>
          <ul className="space-y-2.5" aria-label="Productos del catálogo">
            {productos.map((producto) => {
              const enLista = itemsEnLista.find(
                (item) => item.productoId === producto.id,
              );
              return (
                <li
                  key={producto.id}
                  className="rounded-2xl border border-line bg-canvas/50 p-4"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-bold text-forest">
                          {producto.nombre}
                        </h3>
                        {enLista && (
                          <span className="rounded-full bg-brand-subtle px-2.5 py-1 text-[11px] font-bold text-forest">
                            En lista: {enLista.cantidad}
                          </span>
                        )}
                      </div>
                      <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2 text-xs sm:grid-cols-4">
                        <div>
                          <dt className="text-[10px] font-bold uppercase tracking-wider text-ink-muted">
                            Marca
                          </dt>
                          <dd className="font-semibold text-ink">
                            {producto.marca}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[10px] font-bold uppercase tracking-wider text-ink-muted">
                            Presentación
                          </dt>
                          <dd className="font-semibold text-ink">
                            {producto.presentacion}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[10px] font-bold uppercase tracking-wider text-ink-muted">
                            Unidad
                          </dt>
                          <dd className="font-semibold text-ink">
                            {ETIQUETA_UNIDAD[producto.unidad]}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[10px] font-bold uppercase tracking-wider text-ink-muted">
                            EAN
                          </dt>
                          <dd className="tabular-nums font-semibold text-ink">
                            {producto.ean ?? 'No registrado'}
                          </dd>
                        </div>
                      </dl>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSeleccionar(producto)}
                      aria-label={`Agregar ${producto.nombre} (${producto.presentacion}) a mi lista`}
                      className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-brand-subtle px-3 py-2 text-xs font-bold text-forest transition hover:bg-brand hover:text-white"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      Agregar
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
}
