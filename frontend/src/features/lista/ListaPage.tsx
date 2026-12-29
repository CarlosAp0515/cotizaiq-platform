import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingBasket, Trash2 } from 'lucide-react';
import { BuscadorProductos } from '../productos/BuscadorProductos';
import type { ListaItem, Producto } from '../../services/contracts';
import { useListaContext } from '../../services/listaContext';
import { validarCantidad } from '../../services/listaBorrador';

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

  const [anuncio, setAnuncio] = useState('');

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
        {/* Buscador de productos (HU-02) */}
        <BuscadorProductos
          className="lg:col-span-7"
          itemsEnLista={items}
          onSeleccionar={manejarAgregar}
        />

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
