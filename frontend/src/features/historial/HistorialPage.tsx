import { useState } from 'react';
import { History, RefreshCw, ShieldCheck } from 'lucide-react';
import { SUCURSALES_PILOTO } from '../../services/contracts';
import { useDemoContext } from '../../services/demoContext';
import { formatCOP, formatFechaHoraLocal } from '../../utils/format';

export function HistorialPage() {
  const { history, recalculateHistoryItem } = useDemoContext();
  const [selectedId, setSelectedId] = useState<string>(
    history[0]?.comparacionId ?? '',
  );

  const selected =
    history.find((h) => h.comparacionId === selectedId) ?? history[0] ?? null;

  return (
    <section className="space-y-6">
      <div>
        <span className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand">
          <History className="h-3.5 w-3.5" aria-hidden="true" />
          HU-10 · Historial versionado
        </span>
        <h1 className="text-2xl font-extrabold tracking-tight text-forest sm:text-3xl">
          Historial de comparaciones
        </h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Consulta comparaciones guardadas con sus precios originales. Al
          recalcular se crea una nueva versión sin sobrescribir la anterior.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-2.5 lg:col-span-5">
          {history.map((snap) => {
            const active = selected?.comparacionId === snap.comparacionId;
            const ganadorLabel = snap.ganadora
              ? snap.ganadora.sucursalIds
                  .map((id) => SUCURSALES_PILOTO[id]?.nombre ?? id)
                  .join(' + ')
              : 'Sin ganador';
            return (
              <button
                key={snap.comparacionId}
                type="button"
                onClick={() => setSelectedId(snap.comparacionId)}
                className={`w-full rounded-2xl border-2 p-4 text-left transition ${
                  active
                    ? 'border-forest bg-forest text-white shadow-card'
                    : 'border-line bg-white text-forest shadow-soft hover:border-brand'
                }`}
              >
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <span
                    className={`text-[11px] font-semibold ${
                      active ? 'text-white/75' : 'text-ink-secondary'
                    }`}
                  >
                    {formatFechaHoraLocal(snap.creadaEn)}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      active
                        ? 'bg-limeiq text-forest'
                        : 'bg-brand-subtle text-forest'
                    }`}
                  >
                    v{snap.version}
                    {snap.origenId ? ' · Recalculada' : ''}
                  </span>
                </div>
                <div className="flex items-end justify-between gap-2">
                  <p className="text-sm font-extrabold">{ganadorLabel}</p>
                  <p className="tabular-nums text-lg font-extrabold">
                    {snap.ganadora ? formatCOP(snap.ganadora.totalCop) : '—'}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-7">
          {selected && (
            <div className="space-y-5 rounded-3xl border border-line bg-white p-5 shadow-soft sm:p-6">
              <div className="flex flex-col justify-between gap-4 border-b border-line pb-4 sm:flex-row sm:items-start">
                <div>
                  <span className="rounded-full bg-forest px-2.5 py-0.5 text-xs font-bold text-limeiq">
                    Versión v{selected.version}
                  </span>
                  <h2 className="mt-2 text-xl font-extrabold text-forest">
                    {selected.ganadora
                      ? `Ganador: ${selected.ganadora.sucursalIds
                          .map((id) => SUCURSALES_PILOTO[id]?.nombre ?? id)
                          .join(' + ')}`
                      : 'Sin ganador'}
                  </h2>
                  <p className="text-xs text-ink-secondary">
                    {formatFechaHoraLocal(selected.creadaEn)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => recalculateHistoryItem(selected.comparacionId)}
                  className="inline-flex items-center gap-2 rounded-2xl bg-brand px-4 py-2.5 text-xs font-bold text-white hover:bg-brand-hover"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  Recalcular ahora
                </button>
              </div>

              <div className="flex gap-2.5 rounded-2xl border border-brand-soft bg-brand-subtle/70 p-3.5 text-xs text-forest">
                <ShieldCheck
                  className="mt-0.5 h-4 w-4 shrink-0 text-brand"
                  aria-hidden="true"
                />
                <p>
                  Estos son los precios registrados en la fecha de esta
                  comparación. El historial conserva una copia inmutable de los
                  datos originales.
                </p>
              </div>

              {selected.ganadora && (
                <div className="divide-y divide-line overflow-hidden rounded-2xl border border-line">
                  {selected.ganadora.productos.map((prod) => (
                    <div
                      key={prod.productoId}
                      className="flex items-center justify-between gap-3 bg-white px-4 py-3"
                    >
                      <div>
                        <p className="text-xs font-bold text-forest">
                          {prod.nombre} · {prod.presentacion}
                        </p>
                        <p className="text-[11px] text-ink-secondary">
                          {SUCURSALES_PILOTO[prod.sucursalId]?.nombre ??
                            prod.sucursalId}
                        </p>
                      </div>
                      <span className="tabular-nums text-sm font-extrabold text-forest">
                        {formatCOP(prod.subtotalCop)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
