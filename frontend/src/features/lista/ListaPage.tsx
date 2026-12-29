import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CircleAlert,
  Loader2,
  Minus,
  Plus,
  RefreshCw,
  Search,
  ShoppingBasket,
  Trash2,
} from 'lucide-react';
import { listarProductos } from '../../services/catalogo';
import type { ListaItem, Producto } from '../../services/contracts';
import { useListaContext } from '../../services/listaContext';
import { validarCantidad } from '../../services/listaBorrador';

type EstadoCatalogo = 'cargando' | 'listo' | 'error';

const SKELETON_CATALOGO = [0, 1, 2];

interface CantidadEditorProps {
  item: ListaItem;
  onCambiar: (itemId: string, cantidad: number) => void;
}

function CantidadEditor({ item, onCambiar }: CantidadEditorProps) {
  const [valor, setValor] = useState(String(item.cantidad));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setValor(String(item.cantidad));
  }, [item.cantidad]);

  const inputId = `cantidad-${item.id}`;
  const errorId = `${inputId}-error`;

  const aplicarValor = () => {
    const resultado = validarCantidad(valor);
    if (!resultado.valida) {
      setError(resultado.error);
      return;
    }

    setError(null);
    setValor(String(resultado.cantidad));
    if (resultado.cantidad !== item.cantidad) {
      onCambiar(item.id, resultado.cantidad);
    }
  };

  const ajustar = (delta: number) => {
    const resultado = validarCantidad(item.cantidad + delta);
    if (!resultado.valida) return;

    setError(null);
    onCambiar(item.id, resultado.cantidad);
  };

  return (
    <form
      className="mt-3"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        aplicarValor();
      }}
    >
      <label
        htmlFor={inputId}
        className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-ink-muted"
      >
        Cantidad <span className="sr-only">de {item.producto.nombre}</span>
      </label>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => ajustar(-1)}
          disabled={item.cantidad <= 1}
          aria-label={`Disminuir cantidad de ${item.producto.nombre}`}
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-white text-forest transition hover:bg-brand-subtle disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Minus className="h-4 w-4" aria-hidden="true" />
        </button>
        <input
          id={inputId}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          value={valor}
          onChange={(event) => {
            setValor(event.target.value);
            if (error) setError(null);
          }}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className={`tabular-nums h-9 w-20 rounded-xl border bg-white px-3 text-center text-sm font-bold text-forest focus:outline-none ${
            error ? 'border-red-400' : 'border-line focus:border-brand'
          }`}
        />
        <button
          type="button"
          onClick={() => ajustar(1)}
          aria-label={`Aumentar cantidad de ${item.producto.nombre}`}
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-white text-forest transition hover:bg-brand-subtle"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="submit"
          aria-label={`Guardar cantidad de ${item.producto.nombre}`}
          className="ml-auto inline-flex h-9 items-center justify-center rounded-xl bg-brand px-3.5 text-xs font-bold text-white transition hover:bg-brand-hover"
        >
          Guardar
        </button>
      </div>
      {error && (
        <p
          id={errorId}
          role="alert"
          className="mt-2 text-xs font-semibold text-red-700"
        >
          {error}
        </p>
      )}
    </form>
  );
}

export function ListaPage() {
  const {
    items,
    cantidadItems,
    totalUnidades,
    listaVacia,
    agregarProducto,
    actualizarCantidad,
    eliminarItem,
  } = useListaContext();

  const [consulta, setConsulta] = useState('');
  const [estadoCatalogo, setEstadoCatalogo] =
    useState<EstadoCatalogo>('cargando');
  const [productos, setProductos] = useState<Producto[]>([]);
  const [intento, setIntento] = useState(0);
  const [anuncio, setAnuncio] = useState('');

  useEffect(() => {
    let activo = true;
    setEstadoCatalogo('cargando');

    listarProductos(consulta)
      .then((respuesta) => {
        if (!activo) return;
        setProductos(respuesta.items);
        setEstadoCatalogo('listo');
      })
      .catch(() => {
        if (!activo) return;
        setProductos([]);
        setEstadoCatalogo('error');
      });

    return () => {
      activo = false;
    };
  }, [consulta, intento]);

  const manejarAgregar = (producto: Producto) => {
    const existente = items.find((item) => item.productoId === producto.id);
    agregarProducto(producto, 1);
    setAnuncio(
      existente
        ? `${producto.nombre}: cantidad acumulada en ${existente.cantidad + 1}.`
        : `${producto.nombre} agregado a tu lista.`,
    );
  };

  const manejarEliminar = (item: ListaItem) => {
    eliminarItem(item.id);
    setAnuncio(`${item.producto.nombre} quitado de tu lista.`);
  };

  const consultaVisible = consulta.trim();

  return (
    <section className="space-y-6">
      <p aria-live="polite" className="sr-only">
        {anuncio}
      </p>

      <div>
        <span className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand">
          <ShoppingBasket className="h-3.5 w-3.5" aria-hidden="true" />
          HU-03 · Armar mi lista
        </span>
        <h1 className="text-2xl font-extrabold tracking-tight text-forest sm:text-3xl">
          Mi lista de compras
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-ink-secondary">
          Agrega productos con su presentación exacta, ajusta cantidades y quita
          lo que no necesites. Si agregas el mismo producto otra vez, acumulamos
          la cantidad en un solo ítem.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Catálogo */}
        <section
          aria-labelledby="titulo-catalogo"
          className="space-y-4 rounded-3xl border border-line bg-white p-5 shadow-soft sm:p-6 lg:col-span-7"
        >
          <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-end">
            <div>
              <h2
                id="titulo-catalogo"
                className="text-lg font-extrabold text-forest"
              >
                Buscar productos
              </h2>
              <p className="text-xs text-ink-secondary">
                Elige la referencia exacta: no sustituimos marcas ni unidades.
              </p>
            </div>
            <span className="text-[11px] text-ink-muted">
              Catálogo demo · Contrato HT-05
            </span>
          </div>

          <div>
            <label
              htmlFor="buscar-producto"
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
                id="buscar-producto"
                type="search"
                value={consulta}
                onChange={(event) => setConsulta(event.target.value)}
                placeholder="Ej. arroz o 7700000000011"
                autoComplete="off"
                className="w-full rounded-xl border border-line bg-canvas/60 py-2.5 pl-10 pr-3 text-sm text-ink placeholder:text-ink-muted focus:border-brand focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {estadoCatalogo === 'cargando' && (
            <div className="space-y-2.5" role="status" aria-busy="true">
              <p className="flex items-center gap-2 text-xs font-semibold text-ink-secondary">
                <Loader2
                  className="h-4 w-4 animate-spin text-brand"
                  aria-hidden="true"
                />
                Buscando productos…
              </p>
              {SKELETON_CATALOGO.map((posicion) => (
                <div
                  key={posicion}
                  className="h-[74px] animate-pulse rounded-2xl bg-canvas"
                />
              ))}
            </div>
          )}

          {estadoCatalogo === 'error' && (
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

          {estadoCatalogo === 'listo' && productos.length === 0 && (
            <p className="rounded-2xl border border-dashed border-line bg-canvas/60 p-5 text-center text-sm text-ink-secondary">
              {consultaVisible === ''
                ? 'No hay productos activos en el catálogo.'
                : `No encontramos productos para “${consultaVisible}”. Prueba con otro nombre o EAN.`}
            </p>
          )}

          {estadoCatalogo === 'listo' && productos.length > 0 && (
            <ul className="space-y-2.5" aria-label="Productos del catálogo">
              {productos.map((producto) => {
                const enLista = items.find(
                  (item) => item.productoId === producto.id,
                );
                return (
                  <li
                    key={producto.id}
                    className="flex flex-col gap-3 rounded-2xl border border-line bg-canvas/50 p-3.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-forest">
                        {producto.nombre}
                      </p>
                      <p className="text-xs text-ink-secondary">
                        {producto.marca} · {producto.presentacion}
                      </p>
                      <p className="mt-0.5 text-[11px] text-ink-muted">
                        EAN {producto.ean ?? 'no registrado'}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      {enLista && (
                        <span className="rounded-full bg-brand-subtle px-2.5 py-1 text-[11px] font-bold text-forest">
                          En lista: {enLista.cantidad}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => manejarAgregar(producto)}
                        aria-label={`Agregar ${producto.nombre} a mi lista`}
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
          )}
        </section>

        {/* Tu lista */}
        <section
          aria-labelledby="titulo-tu-lista"
          className="flex flex-col rounded-3xl border border-line bg-white p-5 shadow-soft sm:p-6 lg:col-span-5"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2
                id="titulo-tu-lista"
                className="text-lg font-extrabold text-forest"
              >
                Tu lista
              </h2>
              <p className="mt-0.5 text-xs text-ink-secondary">
                {cantidadItems} {cantidadItems === 1 ? 'producto' : 'productos'}{' '}
                · {totalUnidades} {totalUnidades === 1 ? 'unidad' : 'unidades'}
              </p>
            </div>
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-brand-subtle text-brand">
              <ShoppingBasket className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>

          {listaVacia ? (
            <div className="mt-5 rounded-2xl border border-dashed border-line bg-canvas/60 p-6 text-center">
              <ShoppingBasket
                className="mx-auto mb-2 h-8 w-8 text-brand"
                aria-hidden="true"
              />
              <p className="text-sm font-bold text-forest">
                Tu lista está vacía
              </p>
              <p className="mt-1 text-xs text-ink-secondary">
                Agrega productos desde el catálogo para preparar tu compra.
              </p>
            </div>
          ) : (
            <ul className="mt-4 space-y-3" aria-label="Productos en tu lista">
              {items.map((item) => (
                <li
                  key={item.id}
                  className="rounded-2xl border border-line bg-canvas/40 p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-forest">
                        {item.producto.nombre}
                      </p>
                      <p className="text-xs text-ink-secondary">
                        {item.producto.marca} · {item.producto.presentacion}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => manejarEliminar(item)}
                      aria-label={`Quitar ${item.producto.nombre} de mi lista`}
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-line bg-white text-ink-secondary transition hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                  <CantidadEditor item={item} onCambiar={actualizarCantidad} />
                </li>
              ))}
            </ul>
          )}

          <div className="mt-5 flex-1 rounded-2xl border border-line bg-canvas/60 p-4 sm:mt-6">
            {listaVacia ? (
              <>
                <button
                  type="button"
                  disabled
                  aria-describedby="motivo-comparar-bloqueado"
                  className="inline-flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-line px-4 py-2.5 text-sm font-bold text-ink-muted"
                >
                  Comparar precios
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <p
                  id="motivo-comparar-bloqueado"
                  className="mt-2 text-center text-xs font-medium text-ink-secondary"
                >
                  Agrega al menos un producto a tu lista para poder comparar
                  precios.
                </p>
              </>
            ) : (
              <>
                <Link
                  to="/comparador"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-forest px-4 py-2.5 text-sm font-bold text-white shadow-soft transition hover:bg-forest-800"
                >
                  Comparar precios
                  <ArrowRight
                    className="h-4 w-4 text-limeiq"
                    aria-hidden="true"
                  />
                </Link>
                <p className="mt-2 text-center text-xs text-ink-secondary">
                  Precios, transporte y recorrido se calculan en el Comparador.
                </p>
              </>
            )}
          </div>

          <p className="mt-3 text-[11px] leading-relaxed text-ink-muted">
            Guardamos tu borrador en este dispositivo para que no lo pierdas al
            navegar. El costo de transporte no se calcula aquí.
          </p>
        </section>
      </div>
    </section>
  );
}
