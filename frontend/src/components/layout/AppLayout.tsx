import { NavLink, Outlet } from 'react-router-dom';
import {
  ChartNoAxesColumnIncreasing,
  History,
  MapPin,
  Route,
  ShoppingBasket,
  SlidersHorizontal,
} from 'lucide-react';
import { CotizaLogo } from '../ui/Logo';
import { useDemoContext } from '../../services/demoContext';
import { formatCOP } from '../../utils/format';

const NAV_ITEMS = [
  { to: '/lista', label: 'Mi lista', short: 'Lista', icon: ShoppingBasket },
  {
    to: '/preferencias',
    label: 'Preferencias',
    short: 'Ajustes',
    icon: SlidersHorizontal,
  },
  {
    to: '/comparador',
    label: 'Comparador',
    short: 'Comparar',
    icon: ChartNoAxesColumnIncreasing,
  },
  { to: '/recorrido', label: 'Mi recorrido', short: 'Recorrido', icon: Route },
  { to: '/historial', label: 'Historial', short: 'Historial', icon: History },
];

export function AppLayout() {
  const { currentComparison } = useDemoContext();

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink lg:flex-row">
      {/* Sidebar escritorio */}
      <aside className="z-30 hidden border-r border-line bg-white lg:fixed lg:inset-y-0 lg:flex lg:w-[272px] lg:flex-col">
        <div className="border-b border-line/70 px-6 pb-5 pt-6">
          <NavLink to="/comparador" aria-label="CotizaIQ Inicio">
            <CotizaLogo />
          </NavLink>
        </div>

        <nav
          className="flex-1 space-y-1.5 px-4 py-5"
          aria-label="Navegación principal"
        >
          <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Flujo de compra
          </p>
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                  isActive
                    ? 'bg-forest text-white shadow-soft'
                    : 'text-ink-secondary hover:bg-canvas hover:text-forest'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={`h-[18px] w-[18px] ${
                      isActive ? 'text-limeiq' : 'text-ink-muted'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-line/70 p-4">
          <div className="rounded-2xl bg-forest p-4 text-white">
            <div className="mb-1.5 flex items-center gap-2">
              <span className="inline-block h-2 w-2 rounded-full bg-limeiq" />
              <span className="text-[11px] font-semibold uppercase tracking-wider text-limeiq">
                Piloto Barranquilla
              </span>
            </div>
            <p className="text-xs leading-relaxed text-white/85">
              Consumiendo fixtures tipados alineados con el contrato HT-05.
            </p>
          </div>
        </div>
      </aside>

      {/* Header móvil */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
        <NavLink to="/comparador" aria-label="CotizaIQ Inicio">
          <CotizaLogo compact />
        </NavLink>
        <span className="tabular-nums rounded-full border border-brand-soft bg-brand-subtle px-2.5 py-1 text-[11px] font-bold text-forest">
          +{formatCOP(currentComparison.parametros.costoVisitaAdicionalCop)}
        </span>
      </header>

      {/* Contenido principal */}
      <main className="min-w-0 flex-1 pb-24 lg:pb-12 lg:pl-[272px]">
        <div className="sticky top-0 z-20 hidden items-center justify-between border-b border-line/70 bg-canvas/90 px-8 py-4 backdrop-blur lg:flex">
          <div className="flex items-center gap-3 text-xs text-ink-secondary">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-2.5 py-1 font-medium text-ink">
              <MapPin className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
              Barranquilla · 3 sucursales
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-subtle px-2.5 py-1 font-medium text-forest">
              Visita adicional:{' '}
              <strong className="tabular-nums">
                {formatCOP(
                  currentComparison.parametros.costoVisitaAdicionalCop,
                )}
              </strong>
            </span>
          </div>
          <span className="text-xs text-ink-secondary">
            Datos de demostración · Contrato{' '}
            <strong className="text-ink">HT-05</strong>
          </span>
        </div>

        <div className="mx-auto max-w-[1160px] px-4 pt-5 sm:px-6 lg:px-8 lg:pt-7">
          <Outlet />
        </div>
      </main>

      {/* Navegación inferior móvil */}
      <nav
        className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 px-2 py-1.5 backdrop-blur lg:hidden"
        aria-label="Navegación móvil"
      >
        <div className="grid grid-cols-5 gap-1">
          {NAV_ITEMS.map(({ to, short, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center rounded-xl px-1 py-1.5 transition ${
                  isActive
                    ? 'bg-brand-subtle font-bold text-forest'
                    : 'font-medium text-ink-secondary'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={`h-5 w-5 ${
                      isActive ? 'text-brand' : 'text-ink-muted'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="mt-0.5 truncate text-[10px]">{short}</span>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
