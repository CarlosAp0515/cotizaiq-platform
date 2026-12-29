import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpRight,
  BookmarkCheck,
  Check,
  CircleAlert,
  Loader2,
  Pencil,
  RefreshCw,
  Route,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import {
  SUCURSALES_PILOTO,
  type DemoScenarioKey,
} from '../../services/contracts';
import { useDemoContext } from '../../services/demoContext';
import { formatCOP, formatFechaObservacion } from '../../utils/format';

const RECORRIDO_SCENARIOS: { id: DemoScenarioKey; label: string }[] = [
  { id: 'escenario-1000', label: 'Visita +$1.000' },
  { id: 'escenario-1700', label: 'Empate +$1.700' },
  { id: 'escenario-5000', label: '1 Visita +$5.000' },
  { id: 'tienda-incompleta', label: 'Tienda A incompleta' },
  { id: 'sin-huevos', label: 'Faltan huevos' },
];

function nombreTiendas(sucursalIds: string[]): string {
  return sucursalIds
    .map((id) => SUCURSALES_PILOTO[id]?.nombre ?? id)
    .join(' + ');
}

export function RecorridoPage() {
  const {
    scenario,
    setScenario,
    statusMode,
    setStatusMode,
    currentComparison: data,
    saveToHistory,
  } = useDemoContext();
  const [savedFeedback, setSavedFeedback] = useState(false);

  const ganadora = data.ganadora;
  const todasIndividualesCompletas = data.evaluacionesIndividuales.every(
    (e) => e.completa,
  );

  // Mejor pareja disponible en el contrato (solo lectura, sin recalcular totales)
  const mejorPareja =
    data.combinacionesValidas.find((c) => c.visitas === 2) ?? null;

  const handleSave = () => {
    saveToHistory(data);
    setSavedFeedback(true);
    setTimeout(() => setSavedFeedback(false), 2500);
  };

  let mensajeDecision = '';
  let diferenciaTexto = '';
  if (ganadora) {
    if (data.criterioDesempateAplicado === 'MENOR_NUMERO_VISITAS') {
      mensajeDecision =
        'Empate: preferir una visita. Ambas opciones cuestan lo mismo y te ahorras un desplazamiento.';
      diferenciaTexto = 'Diferencia frente a pareja: $0';
    } else if (
      ganadora.visitas === 2 &&
      data.diferenciaVsMejorIndividualCop !== null &&
      data.diferenciaVsMejorIndividualCop > 0
    ) {
      mensajeDecision = `Dividir la compra ahorra ${formatCOP(
        data.diferenciaVsMejorIndividualCop,
      )} frente a la mejor tienda individual.`;
      diferenciaTexto = `Ahorro: ${formatCOP(
        data.diferenciaVsMejorIndividualCop,
      )}`;
    } else if (ganadora.visitas === 1 && mejorPareja) {
      const sobrecostoEvitado = mejorPareja.totalCop - ganadora.totalCop;
      mensajeDecision =
        sobrecostoEvitado > 0
          ? `Quedarte en ${nombreTiendas(
              ganadora.sucursalIds,
            )} evita gastar ${formatCOP(sobrecostoEvitado)} más.`
          : `${nombreTiendas(
              ganadora.sucursalIds,
            )} ofrece el menor gasto total.`;
      diferenciaTexto =
        sobrecostoEvitado > 0
          ? `Evitas gastar ${formatCOP(sobrecostoEvitado)} más`
          : 'Mejor opción disponible';
    } else {
      mensajeDecision = `${nombreTiendas(
        ganadora.sucursalIds,
      )} ofrece el menor gasto total.`;
      diferenciaTexto = 'Opción recomendada';
    }
  }

  return (
    <section className="space-y-6">
      {/* Encabezado */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <span className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand">
            <Route className="h-3.5 w-3.5" aria-hidden="true" />
            HU-08 · Mi recorrido de compra
          </span>
          <h1 className="text-2xl font-extrabold tracking-tight text-forest sm:text-3xl">
            Mi recorrido de compra
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Plan accionable con qué comprar en cada sucursal, subtotales,
            transporte y diferencia real en pesos.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {statusMode === 'ready' && ganadora && (
            <button
              type="button"
              onClick={handleSave}
              className="inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-xs font-bold text-white shadow-soft transition hover:bg-brand-hover"
            >
              {savedFeedback ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  Guardada en historial
                </>
              ) : (
                <>
                  <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
                  Guardar en historial
                </>
              )}
            </button>
          )}
          <Link
            to="/comparador"
            className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-4 py-2.5 text-xs font-bold text-forest hover:bg-canvas"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Volver a comparar
          </Link>
        </div>
      </div>

      {/* Selector de escenarios y estados de prueba */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-white p-3">
        <span className="mr-1 text-[11px] font-bold uppercase tracking-wider text-ink-muted">
          Escenarios demo:
        </span>
        {RECORRIDO_SCENARIOS.map((btn) => (
          <button
            key={btn.id}
            type="button"
            onClick={() => setScenario(btn.id)}
            className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
              statusMode === 'ready' && scenario === btn.id
                ? 'bg-forest text-limeiq'
                : 'bg-canvas text-forest hover:bg-brand-subtle'
            }`}
          >
            {btn.label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setStatusMode('loading')}
          className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
            statusMode === 'loading'
              ? 'bg-forest text-limeiq'
              : 'bg-canvas text-ink-secondary hover:bg-brand-subtle'
          }`}
        >
          Carga
        </button>
        <button
          type="button"
          onClick={() => setStatusMode('error')}
          className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
            statusMode === 'error'
              ? 'bg-red-700 text-white'
              : 'bg-canvas text-ink-secondary hover:bg-red-50'
          }`}
        >
          Error
        </button>
      </div>

      {/* Estado de carga */}
      {statusMode === 'loading' && (
        <div
          className="space-y-4 rounded-3xl border border-line bg-white p-6 shadow-soft"
          aria-busy="true"
          role="status"
        >
          <div className="flex items-center gap-3">
            <Loader2
              className="h-5 w-5 animate-spin text-brand"
              aria-hidden="true"
            />
            <div>
              <p className="text-sm font-bold text-forest">
                Preparando tu recorrido de compra...
              </p>
              <p className="text-xs text-ink-secondary">
                Organizando productos por sucursal y transporte por visita.
              </p>
            </div>
          </div>
          <div className="h-36 animate-pulse rounded-2xl bg-canvas" />
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="h-44 animate-pulse rounded-2xl bg-canvas" />
            <div className="h-44 animate-pulse rounded-2xl bg-canvas" />
          </div>
        </div>
      )}

      {/* Estado de error */}
      {statusMode === 'error' && (
        <div
          className="rounded-3xl border border-red-200 bg-white p-8 text-center shadow-soft"
          role="alert"
        >
          <CircleAlert
            className="mx-auto mb-3 h-10 w-10 text-red-700"
            aria-hidden="true"
          />
          <h2 className="text-lg font-extrabold text-forest">
            No pudimos cargar tu recorrido en este momento
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-ink-secondary">
            Conservamos tu lista ({data.productos.length} productos) y tus
            preferencias intactas.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => setStatusMode('ready')}
              className="inline-flex items-center gap-2 rounded-2xl bg-forest px-5 py-2.5 text-sm font-bold text-white hover:bg-forest-800"
            >
              <RefreshCw className="h-4 w-4 text-limeiq" aria-hidden="true" />
              Reintentar
            </button>
            <Link
              to="/comparador"
              className="rounded-2xl border border-line bg-white px-5 py-2.5 text-sm font-bold text-forest"
            >
              Volver al comparador
            </Link>
          </div>
        </div>
      )}

      {/* Estado sin recorrido confirmado (faltantes) */}
      {statusMode === 'ready' && !ganadora && (
        <div
          className="mx-auto max-w-2xl rounded-3xl border border-red-200 bg-red-50/70 p-8 text-center shadow-soft"
          role="alert"
        >
          <CircleAlert
            className="mx-auto mb-3 h-10 w-10 text-red-700"
            aria-hidden="true"
          />
          <span className="inline-block rounded-full bg-red-100 px-3 py-0.5 text-[11px] font-bold uppercase text-red-800">
            Sin ganador declarado
          </span>
          <h2 className="mt-2 text-xl font-extrabold text-red-950">
            No hay un recorrido confirmado disponible
          </h2>
          <p className="mt-2 text-sm text-red-900/90">
            {data.faltantes.length > 0
              ? `Faltan ofertas válidas para: ${data.faltantes
                  .map((f) => f.nombre)
                  .join(', ')}. `
              : ''}
            Tu lista ({data.productos.length} productos) y tus preferencias se
            conservan intactas.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/lista"
              className="rounded-2xl bg-red-800 px-5 py-2.5 text-sm font-bold text-white hover:bg-red-900"
            >
              Editar lista
            </Link>
            <Link
              to="/preferencias"
              className="rounded-2xl border border-red-200 bg-white px-5 py-2.5 text-sm font-bold text-red-900"
            >
              Ajustar preferencias
            </Link>
            <Link
              to="/comparador"
              className="rounded-2xl border border-line bg-white px-5 py-2.5 text-sm font-bold text-forest"
            >
              Volver al comparador
            </Link>
          </div>
        </div>
      )}

      {/* Recorrido ganador */}
      {statusMode === 'ready' && ganadora && (
        <>
          {/* Tarjeta principal de recomendación */}
          <div className="rounded-[28px] bg-forest p-6 text-white shadow-hero sm:p-8">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-limeiq px-3 py-1 text-xs font-extrabold text-forest">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    Recomendación inteligente
                  </span>
                  <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-bold text-white">
                    {ganadora.visitas}{' '}
                    {ganadora.visitas === 1 ? 'visita' : 'visitas'}
                  </span>
                </div>
                <div>
                  <p className="text-sm font-medium text-white/75">
                    Tu mejor decisión
                  </p>
                  <h2 className="mt-0.5 text-2xl font-extrabold tracking-tight sm:text-4xl">
                    Compra en {nombreTiendas(ganadora.sucursalIds)}
                  </h2>
                </div>
                <p className="text-sm font-semibold text-limeiq sm:text-base">
                  {mensajeDecision}
                </p>
                {!todasIndividualesCompletas && (
                  <p className="text-xs text-white/75">
                    Nota: no se muestra porcentaje de ahorro porque falta una
                    tienda individual completa.
                  </p>
                )}
              </div>

              <div className="min-w-[260px] rounded-2xl border border-white/15 bg-white/10 p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-white/70">
                  Total combinado
                </p>
                <p className="tabular-nums mt-1 text-4xl font-extrabold">
                  {formatCOP(ganadora.totalCop)}
                </p>
                <div className="mt-3 space-y-1.5 border-t border-white/15 pt-3 text-xs text-white/85">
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
                  {data.referenciaMejorIndividual.totalCop !== null && (
                    <div className="flex justify-between border-t border-white/15 pt-1.5 text-limeiq">
                      <span>Mejor tienda individual</span>
                      <strong className="tabular-nums">
                        {formatCOP(data.referenciaMejorIndividual.totalCop)}
                      </strong>
                    </div>
                  )}
                  <p className="pt-1 text-[11px] font-semibold text-white/80">
                    {diferenciaTexto}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Bloques por visita / sucursal */}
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
                <article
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
                      {items.length}{' '}
                      {items.length === 1 ? 'producto' : 'productos'}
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
                            · Obs:{' '}
                            {formatFechaObservacion(item.fechaObservacion)}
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
                </article>
              );
            })}
          </div>

          {/* Acciones rápidas */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-line bg-white p-5 shadow-soft">
            <div className="flex flex-wrap gap-2">
              <Link
                to="/lista"
                className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-canvas px-4 py-2.5 text-xs font-bold text-forest transition hover:bg-brand-subtle"
              >
                <Pencil className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
                Editar lista
              </Link>
              <Link
                to="/preferencias"
                className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-canvas px-4 py-2.5 text-xs font-bold text-forest transition hover:bg-brand-subtle"
              >
                <SlidersHorizontal
                  className="h-3.5 w-3.5 text-brand"
                  aria-hidden="true"
                />
                Ajustar preferencias
              </Link>
            </div>
            <Link
              to="/historial"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-brand hover:underline"
            >
              Consultar historial de comparaciones
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </>
      )}
    </section>
  );
}
