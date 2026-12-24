import { Link } from 'react-router-dom';
import { ArrowLeft, BookmarkCheck, Route, Sparkles } from 'lucide-react';
import { SUCURSALES_PILOTO } from '../../services/contracts';
import { useDemoContext } from '../../services/demoContext';
import { formatCOP, formatFechaObservacion } from '../../utils/format';

export function RecorridoPage() {
  const { currentComparison: data, saveToHistory } = useDemoContext();
  const ganadora = data.ganadora;

  if (!ganadora) {
    return (
      <section className="mx-auto max-w-2xl rounded-3xl border border-line bg-white p-8 text-center shadow-soft">
        <Route
          className="mx-auto mb-3 h-10 w-10 text-red-700"
          aria-hidden="true"
        />
        <h1 className="text-xl font-extrabold text-forest">
          No hay un recorrido confirmado disponible
        </h1>
        <p className="mt-2 text-sm text-ink-secondary">
          Algún producto de tu lista no tiene oferta válida en las sucursales
          seleccionadas. Conservamos tu lista intacta.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            to="/comparador"
            className="rounded-2xl bg-forest px-5 py-2.5 text-sm font-bold text-white"
          >
            Volver al comparador
          </Link>
          <Link
            to="/lista"
            className="rounded-2xl border border-line bg-white px-5 py-2.5 text-sm font-bold text-forest"
          >
            Editar lista
          </Link>
        </div>
      </section>
    );
  }

  const nombreGanadora = ganadora.sucursalIds
    .map((id) => SUCURSALES_PILOTO[id]?.nombre ?? id)
    .join(' + ');

  return (
    <section className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <span className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand">
            <Route className="h-3.5 w-3.5" aria-hidden="true" />
            HU-08 · Mi recorrido de compra
          </span>
          <h1 className="text-2xl font-extrabold tracking-tight text-forest sm:text-3xl">
            Mi recorrido de compra
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => saveToHistory(data)}
            className="inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-xs font-bold text-white shadow-soft hover:bg-brand-hover"
          >
            <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
            Guardar en historial
          </button>
          <Link
            to="/comparador"
            className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-4 py-2.5 text-xs font-bold text-forest hover:bg-canvas"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Comparador
          </Link>
        </div>
      </div>

      {/* Tarjeta principal */}
      <div className="rounded-[28px] bg-forest p-6 text-white shadow-hero sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-limeiq px-3 py-1 text-xs font-extrabold text-forest">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Recomendación inteligente
            </span>
            <div>
              <p className="text-sm font-medium text-white/75">
                Tu mejor decisión
              </p>
              <h2 className="mt-0.5 text-2xl font-extrabold tracking-tight sm:text-4xl">
                Compra en {nombreGanadora}
              </h2>
            </div>
            <p className="text-sm font-semibold text-limeiq sm:text-base">
              {data.criterioDesempateAplicado === 'MENOR_NUMERO_VISITAS'
                ? 'Ambas opciones cuestan lo mismo. Te recomendamos realizar una sola visita para simplificar tu compra.'
                : data.diferenciaVsMejorIndividualCop !== null &&
                    data.diferenciaVsMejorIndividualCop > 0
                  ? `Dividir la compra ahorra ${formatCOP(
                      data.diferenciaVsMejorIndividualCop,
                    )}.`
                  : `Quedarte en ${nombreGanadora} te ofrece el menor gasto total.`}
            </p>
          </div>

          <div className="min-w-[240px] rounded-2xl border border-white/15 bg-white/10 p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-white/70">
              Gasto total estimado
            </p>
            <p className="tabular-nums mt-1 text-4xl font-extrabold">
              {formatCOP(ganadora.totalCop)}
            </p>
            <div className="mt-3 space-y-1 border-t border-white/15 pt-3 text-xs text-white/85">
              <div className="flex justify-between">
                <span>Subtotal productos</span>
                <strong className="tabular-nums">
                  {formatCOP(ganadora.subtotalProductosCop)}
                </strong>
              </div>
              <div className="flex justify-between">
                <span>
                  Transporte ({ganadora.visitas}{' '}
                  {ganadora.visitas === 1 ? 'visita' : 'visitas'})
                </span>
                <strong className="tabular-nums">
                  {formatCOP(ganadora.transporteCop)}
                </strong>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bloques por visita */}
      <div
        className={`grid grid-cols-1 gap-5 ${
          ganadora.sucursalIds.length > 1 ? 'lg:grid-cols-2' : ''
        }`}
      >
        {ganadora.sucursalIds.map((sucId, idx) => {
          const items = ganadora.productos.filter(
            (p) => p.sucursalId === sucId,
          );
          const subtotal = items.reduce((sum, i) => sum + i.subtotalCop, 0);
          const transporte =
            idx === 0
              ? data.parametros.costoPrimeraSalidaCop
              : data.parametros.costoVisitaAdicionalCop;
          const info = SUCURSALES_PILOTO[sucId];
          return (
            <div
              key={sucId}
              className="flex flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-soft"
            >
              <div className="flex items-center justify-between border-b border-line bg-brand-subtle/60 px-5 py-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest text-xs font-extrabold text-limeiq">
                    V{idx + 1}
                  </span>
                  <div>
                    <h3 className="text-base font-extrabold text-forest">
                      Visita {idx + 1} · {info?.nombre ?? sucId}
                    </h3>
                    <p className="text-xs text-ink-secondary">
                      {info?.sector ?? ''}
                    </p>
                  </div>
                </div>
                <span className="tabular-nums rounded-full border border-line bg-white px-2.5 py-1 text-xs font-bold text-forest">
                  {items.length} productos
                </span>
              </div>

              <div className="flex-1 divide-y divide-line">
                {items.map((item) => (
                  <div
                    key={item.productoId}
                    className="flex items-center justify-between gap-3 px-5 py-3.5"
                  >
                    <div>
                      <p className="text-sm font-bold text-forest">
                        {item.nombre}{' '}
                        <span className="text-xs font-medium text-ink-secondary">
                          ({item.presentacion})
                        </span>
                      </p>
                      <p className="text-[11px] text-ink-secondary">
                        Cant: {item.cantidad} ×{' '}
                        <span className="tabular-nums">
                          {formatCOP(item.precioUnitarioCop)}
                        </span>{' '}
                        · Obs: {formatFechaObservacion(item.fechaObservacion)}
                      </p>
                    </div>
                    <span className="tabular-nums text-sm font-extrabold text-forest">
                      {formatCOP(item.subtotalCop)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="space-y-1.5 border-t border-line bg-canvas/80 px-5 py-4 text-xs">
                <div className="flex justify-between text-ink-secondary">
                  <span>Subtotal {info?.nombre ?? sucId}</span>
                  <strong className="tabular-nums text-forest">
                    {formatCOP(subtotal)}
                  </strong>
                </div>
                <div className="flex justify-between text-ink-secondary">
                  <span>Transporte Visita {idx + 1}</span>
                  <strong className="tabular-nums text-forest">
                    {formatCOP(transporte)}
                  </strong>
                </div>
                <div className="flex justify-between border-t border-line pt-1.5 text-sm font-extrabold text-forest">
                  <span>Total de esta visita</span>
                  <span className="tabular-nums">
                    {formatCOP(subtotal + transporte)}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
