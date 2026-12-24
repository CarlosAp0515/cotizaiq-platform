import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  ChartNoAxesColumnIncreasing,
  CircleAlert,
  Loader2,
  RefreshCw,
  ShoppingBasket,
  Store,
  TrendingDown,
} from 'lucide-react';
import {
  FaltanteBadge,
  MenorGastoBadge,
  MenorUnitarioBadge,
  PendienteBadge,
} from '../../components/ui/Badges';
import {
  SUCURSALES_PILOTO,
  type DemoScenarioKey,
} from '../../services/contracts';
import { useDemoContext } from '../../services/demoContext';
import { formatCOP, formatFechaObservacion } from '../../utils/format';

const SCENARIO_BUTTONS: { key: DemoScenarioKey; label: string }[] = [
  { key: 'escenario-1000', label: 'Visita +$1.000' },
  { key: 'escenario-1700', label: 'Empate +$1.700' },
  { key: 'escenario-5000', label: '1 Visita +$5.000' },
  { key: 'sin-huevos', label: 'Faltan huevos' },
  { key: 'tienda-incompleta', label: 'Tienda A incompleta' },
  { key: 'precio-pendiente', label: 'Precio pendiente' },
];

function labelCombinacion(sucursalIds: string[]): string {
  return sucursalIds
    .map((id) => SUCURSALES_PILOTO[id]?.nombre ?? id)
    .join(' + ');
}

export function ComparadorPage() {
  const {
    scenario,
    setScenario,
    statusMode,
    setStatusMode,
    currentComparison: data,
  } = useDemoContext();

  const sucursales = data.parametros.sucursalIds;
  const todasIndividualesCompletas = data.evaluacionesIndividuales.every(
    (e) => e.completa,
  );
  const maxTotal = Math.max(
    ...data.combinacionesValidas.map((c) => c.totalCop),
    1,
  );

  return (
    <section className="space-y-6">
      {/* Encabezado */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand">
            <ChartNoAxesColumnIncreasing
              className="h-3.5 w-3.5"
              aria-hidden="true"
            />
            HU-07 · Comparador de precios
          </span>
          <h1 className="text-2xl font-extrabold tracking-tight text-forest sm:text-3xl">
            Comparador de precios
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Compara referencias idénticas, fechas de observación y distingue el
            menor precio unitario del menor gasto total.
          </p>
        </div>

        {statusMode === 'ready' && data.ganadora && (
          <Link
            to="/recorrido"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-forest px-4 py-2.5 text-xs font-bold text-white shadow-soft transition hover:bg-forest-800"
          >
            Ver mi recorrido
            <ArrowRight
              className="h-3.5 w-3.5 text-limeiq"
              aria-hidden="true"
            />
          </Link>
        )}
      </div>

      {/* Selector discreto de escenarios y estados (para pruebas de HU-07 / HT-05) */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-white p-3">
        <span className="mr-1 text-[11px] font-bold uppercase tracking-wider text-ink-muted">
          Escenarios demo:
        </span>
        {SCENARIO_BUTTONS.map((btn) => (
          <button
            key={btn.key}
            type="button"
            onClick={() => setScenario(btn.key)}
            className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
              statusMode === 'ready' && scenario === btn.key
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
        <button
          type="button"
          onClick={() => setStatusMode('empty')}
          className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
            statusMode === 'empty'
              ? 'bg-forest text-limeiq'
              : 'bg-canvas text-ink-secondary hover:bg-brand-subtle'
          }`}
        >
          Lista vacía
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
                Estamos encontrando las mejores opciones para tu mercado.
              </p>
              <p className="text-xs text-ink-secondary">
                Consultando referencias idénticas, vigencia y transporte...
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="h-24 animate-pulse rounded-2xl bg-canvas" />
            <div className="h-24 animate-pulse rounded-2xl bg-canvas" />
            <div className="h-24 animate-pulse rounded-2xl bg-canvas" />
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
            No pudimos cargar la comparación en este momento
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-ink-secondary">
            Conservamos tu lista ({data.productos.length} productos) y tus
            preferencias intactas.
          </p>
          <button
            type="button"
            onClick={() => setStatusMode('ready')}
            className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-forest px-5 py-2.5 text-sm font-bold text-white hover:bg-forest-800"
          >
            <RefreshCw className="h-4 w-4 text-limeiq" aria-hidden="true" />
            Reintentar
          </button>
        </div>
      )}

      {/* Estado de lista vacía */}
      {statusMode === 'empty' && (
        <div className="rounded-3xl border border-line bg-white p-8 text-center shadow-soft">
          <ShoppingBasket
            className="mx-auto mb-3 h-10 w-10 text-brand"
            aria-hidden="true"
          />
          <h2 className="text-lg font-extrabold text-forest">
            Tu lista está vacía
          </h2>
          <p className="mt-1 text-sm text-ink-secondary">
            Agrega productos con su presentación exacta para comparar precios.
          </p>
          <Link
            to="/lista"
            className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-forest px-5 py-2.5 text-sm font-bold text-white"
          >
            Ir a Mi lista
          </Link>
        </div>
      )}

      {/* Vista principal con datos */}
      {statusMode === 'ready' && (
        <>
          {/* Alerta sin combinación completa (HU-09) */}
          {data.estado === 'SIN_COMBINACION_COMPLETA' && (
            <div
              className="flex flex-col justify-between gap-4 rounded-3xl border border-red-200 bg-red-50 p-5 sm:flex-row sm:items-center"
              role="alert"
            >
              <div className="flex items-start gap-3">
                <CircleAlert
                  className="mt-0.5 h-6 w-6 shrink-0 text-red-700"
                  aria-hidden="true"
                />
                <div>
                  <span className="inline-block rounded-full bg-red-100 px-2.5 py-0.5 text-[11px] font-bold uppercase text-red-800">
                    Sin ganador declarado
                  </span>
                  <h2 className="mt-1 text-base font-extrabold text-red-950">
                    No encontramos una combinación completa.
                  </h2>
                  <p className="mt-1 text-xs text-red-900/90 sm:text-sm">
                    Faltantes: {data.faltantes.map((f) => f.nombre).join(', ')}.
                    Tu lista y preferencias se conservan intactas.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link
                  to="/lista"
                  className="rounded-xl bg-red-800 px-4 py-2 text-xs font-bold text-white hover:bg-red-900"
                >
                  Editar lista
                </Link>
                <Link
                  to="/preferencias"
                  className="rounded-xl border border-red-200 bg-white px-4 py-2 text-xs font-bold text-red-900"
                >
                  Ajustar preferencias
                </Link>
              </div>
            </div>
          )}

          {/* KPIs principales */}
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-3xl bg-forest p-5 text-white shadow-card">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-limeiq">
                  Menor gasto total
                </span>
                <BadgeCheck
                  className="h-4 w-4 text-limeiq"
                  aria-hidden="true"
                />
              </div>
              <p className="tabular-nums text-2xl font-extrabold">
                {data.ganadora
                  ? formatCOP(data.ganadora.totalCop)
                  : 'Sin ganador'}
              </p>
              <p className="mt-1 text-xs text-white/80">
                {data.ganadora
                  ? `${labelCombinacion(data.ganadora.sucursalIds)} · ${
                      data.ganadora.visitas
                    } ${data.ganadora.visitas === 1 ? 'visita' : 'visitas'}`
                  : 'Ninguna combinación cubre toda la lista'}
              </p>
            </div>

            <div className="rounded-3xl border border-line bg-white p-5 shadow-soft">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                  Mejor tienda individual
                </span>
                <Store className="h-4 w-4 text-brand" aria-hidden="true" />
              </div>
              <p className="tabular-nums text-2xl font-extrabold text-forest">
                {data.referenciaMejorIndividual.totalCop !== null
                  ? formatCOP(data.referenciaMejorIndividual.totalCop)
                  : 'Incompleta'}
              </p>
              <p className="mt-1 text-xs text-ink-secondary">
                {data.referenciaMejorIndividual.completa
                  ? labelCombinacion(data.referenciaMejorIndividual.sucursalIds)
                  : 'Sin tienda individual completa'}
              </p>
            </div>

            <div className="rounded-3xl border border-line bg-white p-5 shadow-soft">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                  Diferencia económica
                </span>
                <TrendingDown
                  className="h-4 w-4 text-brand"
                  aria-hidden="true"
                />
              </div>
              <p className="tabular-nums text-2xl font-extrabold text-brand">
                {data.diferenciaVsMejorIndividualCop !== null
                  ? formatCOP(Math.abs(data.diferenciaVsMejorIndividualCop))
                  : '—'}
              </p>
              <p className="mt-1 text-xs text-ink-secondary">
                {!todasIndividualesCompletas
                  ? 'Sin % de ahorro (falta tienda completa)'
                  : data.criterioDesempateAplicado === 'MENOR_NUMERO_VISITAS'
                    ? 'Empate: preferir una visita'
                    : data.diferenciaVsMejorIndividualCop !== null &&
                        data.diferenciaVsMejorIndividualCop > 0
                      ? `Dividir la compra ahorra ${formatCOP(
                          data.diferenciaVsMejorIndividualCop,
                        )}`
                      : 'Mejor opción en 1 visita'}
              </p>
            </div>

            <div className="rounded-3xl border border-line bg-white p-5 shadow-soft">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                  Canasta evaluada
                </span>
                <ShoppingBasket
                  className="h-4 w-4 text-brand"
                  aria-hidden="true"
                />
              </div>
              <p className="tabular-nums text-2xl font-extrabold text-forest">
                {data.productos.length}{' '}
                <span className="text-sm font-semibold text-ink-secondary">
                  productos
                </span>
              </p>
              <p className="mt-1 text-xs text-ink-secondary">
                Obs: {formatFechaObservacion(data.creadaEn)}
              </p>
            </div>
          </div>

          {/* Leyenda accesible */}
          <div className="flex flex-wrap items-center gap-2.5 rounded-2xl border border-line bg-white px-4 py-2.5 text-xs">
            <span className="font-bold text-forest">Leyenda:</span>
            <MenorUnitarioBadge />
            <MenorGastoBadge />
            <FaltanteBadge />
            <PendienteBadge />
          </div>

          {/* Tabla escritorio */}
          <div className="hidden overflow-hidden rounded-3xl border border-line bg-white shadow-soft md:block">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-line bg-canvas/70">
                    <th className="px-5 py-4 text-xs font-bold uppercase tracking-wider text-ink-secondary">
                      Producto y presentación
                    </th>
                    <th className="px-3 py-4 text-center text-xs font-bold uppercase tracking-wider text-ink-secondary">
                      Cant.
                    </th>
                    {sucursales.map((sucId) => {
                      const ev = data.evaluacionesIndividuales.find(
                        (e) => e.sucursalId === sucId,
                      );
                      return (
                        <th
                          key={sucId}
                          className="px-5 py-4 text-xs font-bold uppercase tracking-wider text-forest"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span>
                              {SUCURSALES_PILOTO[sucId]?.nombre ?? sucId}
                            </span>
                            {ev && !ev.completa && (
                              <span className="rounded-full border border-red-200 bg-red-50 px-2 py-0.5 text-[10px] font-bold text-red-800">
                                Incompleta
                              </span>
                            )}
                          </div>
                          <span className="mt-0.5 block text-[11px] font-normal normal-case text-ink-muted">
                            {SUCURSALES_PILOTO[sucId]?.sector ?? ''}
                          </span>
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {data.productos.map((prod) => {
                    const preciosVigentes = prod.preciosPorSucursal
                      .filter((p) => p.estadoVigencia === 'VIGENTE')
                      .map((p) => p.precioUnitarioCop);
                    const menorUnitario = preciosVigentes.length
                      ? Math.min(...preciosVigentes)
                      : null;

                    return (
                      <tr
                        key={prod.productoId}
                        className="transition hover:bg-canvas/40"
                      >
                        <td className="px-5 py-4">
                          <p className="text-sm font-bold text-forest">
                            {prod.nombre}
                          </p>
                          <p className="text-xs text-ink-secondary">
                            {prod.marca} · {prod.presentacion}
                          </p>
                        </td>
                        <td className="px-3 py-4 text-center">
                          <span className="tabular-nums inline-flex h-7 w-7 items-center justify-center rounded-lg border border-line bg-canvas text-xs font-bold text-forest">
                            {prod.cantidad}
                          </span>
                        </td>
                        {sucursales.map((sucId) => {
                          const oferta = prod.preciosPorSucursal.find(
                            (p) => p.sucursalId === sucId,
                          );
                          if (!oferta) {
                            return (
                              <td
                                key={sucId}
                                className="bg-red-50/35 px-5 py-4"
                              >
                                <FaltanteBadge />
                                <span className="mt-1 block text-[11px] text-red-700/80">
                                  Sin oferta válida
                                </span>
                              </td>
                            );
                          }
                          if (
                            oferta.estadoVigencia === 'PENDIENTE_CONFIRMACION'
                          ) {
                            return (
                              <td
                                key={sucId}
                                className="bg-amber-50/40 px-5 py-4"
                              >
                                <div className="tabular-nums text-sm font-bold text-amber-950 line-through opacity-75">
                                  {formatCOP(oferta.precioUnitarioCop)}
                                </div>
                                <div className="mt-1">
                                  <PendienteBadge />
                                </div>
                                <span className="mt-0.5 block text-[11px] text-amber-800">
                                  Obs:{' '}
                                  {formatFechaObservacion(
                                    oferta.fechaObservacion,
                                  )}
                                </span>
                              </td>
                            );
                          }
                          const esMenor =
                            menorUnitario !== null &&
                            oferta.precioUnitarioCop === menorUnitario;
                          return (
                            <td
                              key={sucId}
                              className={`px-5 py-4 ${
                                esMenor ? 'bg-brand-subtle/45' : ''
                              }`}
                            >
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="tabular-nums text-base font-extrabold text-forest">
                                  {formatCOP(oferta.precioUnitarioCop)}
                                </span>
                                {esMenor && <MenorUnitarioBadge />}
                              </div>
                              <span className="mt-1 block text-[11px] text-ink-secondary">
                                Obs:{' '}
                                {formatFechaObservacion(
                                  oferta.fechaObservacion,
                                )}
                              </span>
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Tarjetas móvil (sin tabla ancha) */}
          <div className="space-y-3 md:hidden">
            {data.productos.map((prod) => {
              const preciosVigentes = prod.preciosPorSucursal
                .filter((p) => p.estadoVigencia === 'VIGENTE')
                .map((p) => p.precioUnitarioCop);
              const menorUnitario = preciosVigentes.length
                ? Math.min(...preciosVigentes)
                : null;

              return (
                <article
                  key={prod.productoId}
                  className="space-y-3 rounded-3xl border border-line bg-white p-4 shadow-soft"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-extrabold text-forest">
                        {prod.nombre}
                      </h3>
                      <p className="text-xs text-ink-secondary">
                        {prod.marca} · {prod.presentacion}
                      </p>
                    </div>
                    <span className="tabular-nums rounded-lg border border-line bg-canvas px-2.5 py-1 text-xs font-bold text-forest">
                      ×{prod.cantidad}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {sucursales.map((sucId) => {
                      const oferta = prod.preciosPorSucursal.find(
                        (p) => p.sucursalId === sucId,
                      );
                      const storeName =
                        SUCURSALES_PILOTO[sucId]?.nombre ?? sucId;
                      if (!oferta) {
                        return (
                          <div
                            key={sucId}
                            className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50 p-2.5"
                          >
                            <span className="text-xs font-bold text-red-900">
                              {storeName}
                            </span>
                            <FaltanteBadge />
                          </div>
                        );
                      }
                      if (oferta.estadoVigencia === 'PENDIENTE_CONFIRMACION') {
                        return (
                          <div
                            key={sucId}
                            className="rounded-xl border border-amber-200 bg-amber-50 p-2.5"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-amber-950">
                                {storeName}
                              </span>
                              <span className="tabular-nums text-xs font-bold text-amber-800 line-through">
                                {formatCOP(oferta.precioUnitarioCop)}
                              </span>
                            </div>
                            <div className="mt-1">
                              <PendienteBadge />
                            </div>
                          </div>
                        );
                      }
                      const esMenor =
                        menorUnitario !== null &&
                        oferta.precioUnitarioCop === menorUnitario;
                      return (
                        <div
                          key={sucId}
                          className={`flex items-center justify-between rounded-xl border p-2.5 ${
                            esMenor
                              ? 'border-brand/40 bg-brand-subtle/60'
                              : 'border-line bg-canvas/60'
                          }`}
                        >
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-bold text-forest">
                                {storeName}
                              </span>
                              {esMenor && <MenorUnitarioBadge />}
                            </div>
                            <span className="block text-[10px] text-ink-secondary">
                              Obs:{' '}
                              {formatFechaObservacion(oferta.fechaObservacion)}
                            </span>
                          </div>
                          <span className="tabular-nums text-sm font-extrabold text-forest">
                            {formatCOP(oferta.precioUnitarioCop)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </article>
              );
            })}
          </div>

          {/* Resumen económico con barras horizontales */}
          <div className="space-y-4 rounded-3xl border border-line bg-white p-5 shadow-soft sm:p-6">
            <div>
              <h2 className="text-lg font-extrabold text-forest">
                Resumen económico por alternativa
              </h2>
              <p className="text-xs text-ink-secondary">
                Subtotal de productos + transporte por visita efectiva. Ordenado
                por menor total y menos visitas.
              </p>
            </div>

            <div className="space-y-3">
              {data.combinacionesValidas.map((combo) => {
                const isWinner =
                  data.ganadora?.sucursalIds.join('+') ===
                  combo.sucursalIds.join('+');
                const widthPct = Math.max(
                  20,
                  Math.round((combo.totalCop / maxTotal) * 100),
                );
                return (
                  <div
                    key={combo.sucursalIds.join('+')}
                    className={`rounded-2xl border p-4 ${
                      isWinner
                        ? 'border-forest bg-forest text-white shadow-card'
                        : 'border-line bg-canvas/60 text-forest'
                    }`}
                  >
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-extrabold">
                          {labelCombinacion(combo.sucursalIds)}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                            isWinner
                              ? 'bg-limeiq text-forest'
                              : 'border border-line bg-white text-ink-secondary'
                          }`}
                        >
                          {combo.visitas}{' '}
                          {combo.visitas === 1 ? 'visita' : 'visitas'}
                        </span>
                        {isWinner && <MenorGastoBadge />}
                      </div>
                      <span className="tabular-nums text-lg font-extrabold">
                        {formatCOP(combo.totalCop)}
                      </span>
                    </div>

                    <div
                      className={`mb-2 h-2.5 w-full overflow-hidden rounded-full ${
                        isWinner ? 'bg-white/15' : 'bg-line'
                      }`}
                    >
                      <div
                        className={`h-full rounded-full ${
                          isWinner ? 'bg-limeiq' : 'bg-brand'
                        }`}
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>

                    <div
                      className={`flex flex-wrap justify-between gap-2 text-xs ${
                        isWinner ? 'text-white/80' : 'text-ink-secondary'
                      }`}
                    >
                      <span className="tabular-nums">
                        Productos:{' '}
                        <strong>{formatCOP(combo.subtotalProductosCop)}</strong>{' '}
                        + Transporte:{' '}
                        <strong>{formatCOP(combo.transporteCop)}</strong>
                      </span>
                    </div>
                  </div>
                );
              })}

              {/* Tiendas individuales incompletas */}
              {data.evaluacionesIndividuales
                .filter((ev) => !ev.completa)
                .map((ev) => (
                  <div
                    key={ev.sucursalId}
                    className="rounded-2xl border border-red-200/80 bg-red-50/40 p-4 text-forest"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-extrabold">
                          {ev.sucursalNombre}
                        </span>
                        <span className="rounded-full bg-red-100 px-2 py-0.5 text-[11px] font-bold text-red-800">
                          Canasta incompleta
                        </span>
                      </div>
                      <span className="text-xs font-bold text-red-800">
                        No aplica total
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-red-800">
                      Faltan: {ev.faltantes.map((f) => f.nombre).join(', ')}.
                    </p>
                  </div>
                ))}
            </div>
          </div>
        </>
      )}
    </section>
  );
}
