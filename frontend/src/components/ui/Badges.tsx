import { BadgeCheck, CircleAlert, Clock, TrendingDown } from 'lucide-react';

export function MenorUnitarioBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-brand px-2 py-0.5 text-[10px] font-bold text-white">
      <TrendingDown className="h-3 w-3" aria-hidden="true" />
      Menor unitario
    </span>
  );
}

export function MenorGastoBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-limeiq px-2.5 py-0.5 text-[11px] font-bold text-forest">
      <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
      Menor gasto total
    </span>
  );
}

export function FaltanteBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-bold text-red-800">
      <CircleAlert className="h-3.5 w-3.5" aria-hidden="true" />
      Faltante
    </span>
  );
}

export function PendienteBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-md bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
      <Clock className="h-3 w-3" aria-hidden="true" />
      Precio pendiente de confirmación
    </span>
  );
}
