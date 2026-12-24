import { Link } from 'react-router-dom';
import { ArrowRight, SlidersHorizontal } from 'lucide-react';

/**
 * Zona reservada para el carril de @KevinLise (HU-05).
 */
export function PreferenciasPlaceholderPage() {
  return (
    <section className="rounded-3xl border border-line bg-white p-8 shadow-soft">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-subtle text-brand">
          <SlidersHorizontal className="h-5 w-5" aria-hidden="true" />
        </div>
        <div>
          <h1 className="text-xl font-extrabold text-forest">Preferencias</h1>
          <p className="text-xs text-ink-secondary">
            Carril de @KevinLise (HU-05)
          </p>
        </div>
      </div>
      <p className="mt-4 text-sm text-ink-secondary">
        Esta vista se integrará con la selección de sucursales y costos de
        transporte. Puedes probar los 3 escenarios de transporte directamente en
        el Comparador.
      </p>
      <Link
        to="/comparador"
        className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-forest px-5 py-2.5 text-sm font-bold text-white hover:bg-forest-800"
      >
        Ir al Comparador
        <ArrowRight className="h-4 w-4 text-limeiq" aria-hidden="true" />
      </Link>
    </section>
  );
}
