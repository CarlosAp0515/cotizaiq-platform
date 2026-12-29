import { Link } from 'react-router-dom';
import {
  CircleAlert,
  Pencil,
  RefreshCw,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import {
  SUCURSALES_PILOTO,
  type ComparacionResponse,
} from '../../services/contracts';
import { formatCOP } from '../../utils/format';

interface FaltantesPanelProps {
  data: ComparacionResponse;
  onRetry?: () => void;
}

function formatTiendas(sucursalIds: string[]): string {
  return sucursalIds
    .map((id) => SUCURSALES_PILOTO[id]?.nombre ?? id)
    .join(', ');
}

/**
 * Panel reutilizable de HU-09: muestra exactamente los faltantes devueltos por
 * el backend (data.faltantes), evita declarar ganador, confirma que la lista y
 * las preferencias permanecen intactas y ofrece acciones de recuperación.
 */
export function FaltantesPanel({ data, onRetry }: FaltantesPanelProps) {
  return (
    <div
      className="space-y-4 rounded-3xl border border-red-200 bg-red-50/70 p-5 shadow-soft sm:p-6"
      role="alert"
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-red-100 text-red-700">
            <CircleAlert className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <span className="inline-block rounded-full bg-red-100 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-red-800">
              Sin ganador declarado
            </span>
            <h2 className="mt-1 text-base font-extrabold text-red-950 sm:text-lg">
              No encontramos una combinación completa.
            </h2>
            <p className="mt-1 text-xs text-red-900/90 sm:text-sm">
              Ninguna tienda ni pareja de tiendas cubre toda tu lista con
              ofertas válidas. Puedes editar tu lista o ampliar tus preferencias
              antes de volver a comparar.
            </p>
          </div>
        </div>
      </div>

      {/* Detalle exacto de productos faltantes desde el backend */}
      {data.faltantes.length > 0 && (
        <div className="rounded-2xl border border-red-200/80 bg-white p-4">
          <p className="mb-2 text-xs font-bold uppercase tracking-wider text-red-900">
            Productos sin oferta válida ({data.faltantes.length})
          </p>
          <ul className="divide-y divide-line">
            {data.faltantes.map((item) => (
              <li
                key={item.productoId}
                className="flex flex-col justify-between gap-1 py-2.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
              >
                <span className="text-sm font-bold text-forest">
                  {item.nombre}
                </span>
                <span className="text-xs font-semibold text-red-800">
                  Faltante en: {formatTiendas(item.sucursalIdsFaltantes)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Confirmación de conservación de lista y preferencias */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-brand-soft bg-brand-subtle/80 p-4 text-xs text-forest sm:flex-row sm:items-center">
        <div className="flex items-start gap-2.5">
          <ShieldCheck
            className="mt-0.5 h-4 w-4 shrink-0 text-brand"
            aria-hidden="true"
          />
          <div>
            <p className="font-bold">
              Tu lista y preferencias se conservan intactas.
            </p>
            <p className="mt-0.5 text-ink-secondary">
              {data.productos.length} productos guardados · Máx.{' '}
              {data.parametros.maxVisitas}{' '}
              {data.parametros.maxVisitas === 1 ? 'visita' : 'visitas'} ·
              Primera salida{' '}
              <span className="tabular-nums font-semibold text-forest">
                {formatCOP(data.parametros.costoPrimeraSalidaCop)}
              </span>{' '}
              · Visita adicional{' '}
              <span className="tabular-nums font-semibold text-forest">
                {formatCOP(data.parametros.costoVisitaAdicionalCop)}
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* Acciones de recuperación */}
      <div className="flex flex-wrap items-center gap-2.5 pt-1">
        <Link
          to="/lista"
          className="inline-flex items-center gap-1.5 rounded-xl bg-forest px-4 py-2.5 text-xs font-bold text-white shadow-soft transition hover:bg-forest-800"
        >
          <Pencil className="h-3.5 w-3.5 text-limeiq" aria-hidden="true" />
          Editar lista
        </Link>
        <Link
          to="/preferencias"
          className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-4 py-2.5 text-xs font-bold text-forest transition hover:bg-canvas"
        >
          <SlidersHorizontal
            className="h-3.5 w-3.5 text-brand"
            aria-hidden="true"
          />
          Ajustar preferencias
        </Link>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-xs font-bold text-red-900 transition hover:bg-red-100/60"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Reintentar comparación
          </button>
        )}
      </div>
    </div>
  );
}
