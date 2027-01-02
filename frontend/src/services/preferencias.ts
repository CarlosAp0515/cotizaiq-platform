import type {
  CrearComparacionRequest,
  ListaItem,
  MaxVisitas,
  PreferenciasComparacion,
} from './contracts';

/**
 * Reglas puras de preferencias de compra (HU-05).
 *
 * - Hasta 2 sucursales seleccionadas (el piloto pide una o dos tiendas).
 * - `maxVisitas` es 1 o 2.
 * - Costos en pesos colombianos: enteros >= 0, sin decimales ni texto.
 * - El costo de visita adicional solo aplica con 2 visitas y 2 sucursales;
 *   en cualquier otro caso se guarda en 0 y no se valida el campo.
 */

export const PREFERENCIAS_STORAGE_KEY = 'cotizaiq.preferencias.v1';
export const MAX_SUCURSALES_PERMITIDAS = 2;
export const MAX_VISITAS_PERMITIDAS: readonly MaxVisitas[] = [1, 2];

export const MENSAJE_SUCURSALES_REQUERIDAS =
  'Selecciona al menos una sucursal para comparar.';
export const MENSAJE_MAX_SUCURSALES = 'Puedes elegir como máximo 2 sucursales.';
export const MENSAJE_COSTO_VACIO = 'Ingresa un monto en pesos colombianos.';
export const MENSAJE_COSTO_NEGATIVO = 'El monto no puede ser negativo.';
export const MENSAJE_COSTO_INVALIDO =
  'Ingresa un número entero en pesos colombianos, sin decimales ni texto.';

/**
 * Configuración inicial sugerida (tomada de `preferenciasMock` y
 * `sucursalesMock` de HT-05, ajustada al máximo de 2 tiendas de HU-05).
 * Se usa cuando no hay preferencias guardadas válidas en el dispositivo.
 */
export const PREFERENCIAS_INICIALES: PreferenciasComparacion = {
  sucursalIds: ['sucursal-a', 'sucursal-b'],
  maxVisitas: 2,
  costoPrimeraSalidaCop: 0,
  costoVisitaAdicionalCop: 1000,
};

export type ResultadoValidacionCosto =
  { valida: true; monto: number } | { valida: false; error: string };

/**
 * Valida un costo en pesos: acepta enteros >= 0 (texto con dígitos o número).
 * Rechaza vacíos, negativos, decimales, notación científica, signos y texto.
 */
export function validarCostoCop(
  entrada: string | number,
): ResultadoValidacionCosto {
  if (typeof entrada === 'number') {
    if (entrada < 0) {
      return { valida: false, error: MENSAJE_COSTO_NEGATIVO };
    }
    if (!Number.isSafeInteger(entrada)) {
      return { valida: false, error: MENSAJE_COSTO_INVALIDO };
    }
    return { valida: true, monto: entrada };
  }

  const texto = entrada.trim();
  if (texto === '') {
    return { valida: false, error: MENSAJE_COSTO_VACIO };
  }
  if (texto.startsWith('-')) {
    return { valida: false, error: MENSAJE_COSTO_NEGATIVO };
  }
  if (!/^\d+$/.test(texto)) {
    return { valida: false, error: MENSAJE_COSTO_INVALIDO };
  }

  const monto = Number(texto);
  if (!Number.isSafeInteger(monto)) {
    return { valida: false, error: MENSAJE_COSTO_INVALIDO };
  }
  return { valida: true, monto };
}

/**
 * El costo de visita adicional solo tiene sentido si se permiten 2 visitas y
 * hay al menos 2 sucursales seleccionadas (no se puede visitar dos veces la
 * misma tienda en una combinación).
 */
export function permiteVisitaAdicional(
  preferencias: Pick<PreferenciasComparacion, 'sucursalIds' | 'maxVisitas'>,
): boolean {
  return preferencias.maxVisitas === 2 && preferencias.sucursalIds.length >= 2;
}

export function normalizarPreferencias(
  preferencias: PreferenciasComparacion,
): PreferenciasComparacion {
  return {
    sucursalIds: [...new Set(preferencias.sucursalIds)],
    maxVisitas: preferencias.maxVisitas,
    costoPrimeraSalidaCop: preferencias.costoPrimeraSalidaCop,
    costoVisitaAdicionalCop: permiteVisitaAdicional(preferencias)
      ? preferencias.costoVisitaAdicionalCop
      : 0,
  };
}

export interface ValoresFormularioPreferencias {
  sucursalIds: string[];
  maxVisitas: MaxVisitas;
  costoPrimeraSalida: string;
  costoVisitaAdicional: string;
}

export interface ErroresPreferencias {
  sucursales?: string;
  costoPrimeraSalida?: string;
  costoVisitaAdicional?: string;
}

export type ResultadoValidacionPreferencias =
  | { valida: true; preferencias: PreferenciasComparacion }
  | { valida: false; errores: ErroresPreferencias };

export function validarFormularioPreferencias(
  valores: ValoresFormularioPreferencias,
): ResultadoValidacionPreferencias {
  const errores: ErroresPreferencias = {};
  const sucursalIds = [...new Set(valores.sucursalIds)];

  if (sucursalIds.length === 0) {
    errores.sucursales = MENSAJE_SUCURSALES_REQUERIDAS;
  } else if (sucursalIds.length > MAX_SUCURSALES_PERMITIDAS) {
    errores.sucursales = MENSAJE_MAX_SUCURSALES;
  }

  const primera = validarCostoCop(valores.costoPrimeraSalida);
  if (!primera.valida) {
    errores.costoPrimeraSalida = primera.error;
  }

  const aplicaAdicional = permiteVisitaAdicional({
    sucursalIds,
    maxVisitas: valores.maxVisitas,
  });
  let adicional: ResultadoValidacionCosto = { valida: true, monto: 0 };
  if (aplicaAdicional) {
    adicional = validarCostoCop(valores.costoVisitaAdicional);
    if (!adicional.valida) {
      errores.costoVisitaAdicional = adicional.error;
    }
  }

  if (!primera.valida || !adicional.valida || Object.keys(errores).length > 0) {
    return { valida: false, errores };
  }

  return {
    valida: true,
    preferencias: {
      sucursalIds,
      maxVisitas: valores.maxVisitas,
      costoPrimeraSalidaCop: primera.monto,
      costoVisitaAdicionalCop: aplicaAdicional ? adicional.monto : 0,
    },
  };
}

export function preferenciasAFormulario(
  preferencias: PreferenciasComparacion,
): ValoresFormularioPreferencias {
  return {
    sucursalIds: [...preferencias.sucursalIds],
    maxVisitas: preferencias.maxVisitas,
    costoPrimeraSalida: String(preferencias.costoPrimeraSalidaCop),
    costoVisitaAdicional: String(preferencias.costoVisitaAdicionalCop),
  };
}

function esEnteroNoNegativo(valor: unknown): valor is number {
  return typeof valor === 'number' && Number.isSafeInteger(valor) && valor >= 0;
}

export function esPreferenciasValidas(
  valor: unknown,
): valor is PreferenciasComparacion {
  if (typeof valor !== 'object' || valor === null) return false;
  const candidato = valor as Record<string, unknown>;
  const sucursalIds = candidato.sucursalIds;

  if (!Array.isArray(sucursalIds)) return false;
  if (
    sucursalIds.length === 0 ||
    sucursalIds.length > MAX_SUCURSALES_PERMITIDAS
  ) {
    return false;
  }
  const idsUnicos = new Set(sucursalIds);
  if (idsUnicos.size !== sucursalIds.length) return false;
  if (!sucursalIds.every((id) => typeof id === 'string' && id.trim() !== '')) {
    return false;
  }
  if (candidato.maxVisitas !== 1 && candidato.maxVisitas !== 2) return false;

  return (
    esEnteroNoNegativo(candidato.costoPrimeraSalidaCop) &&
    esEnteroNoNegativo(candidato.costoVisitaAdicionalCop)
  );
}

function preferenciasIniciales(): PreferenciasComparacion {
  return {
    ...PREFERENCIAS_INICIALES,
    sucursalIds: [...PREFERENCIAS_INICIALES.sucursalIds],
  };
}

export function cargarPreferenciasLocales(): PreferenciasComparacion {
  if (typeof window === 'undefined') return preferenciasIniciales();

  try {
    const crudo = window.localStorage.getItem(PREFERENCIAS_STORAGE_KEY);
    if (!crudo) return preferenciasIniciales();
    const parseado: unknown = JSON.parse(crudo);
    if (!esPreferenciasValidas(parseado)) {
      return preferenciasIniciales();
    }
    return normalizarPreferencias(parseado);
  } catch {
    return preferenciasIniciales();
  }
}

/** Devuelve true si pudo persistir en localStorage; false si no hay Storage. */
export function guardarPreferenciasLocales(
  preferencias: PreferenciasComparacion,
): boolean {
  if (typeof window === 'undefined') return false;

  try {
    window.localStorage.setItem(
      PREFERENCIAS_STORAGE_KEY,
      JSON.stringify(normalizarPreferencias(preferencias)),
    );
    return true;
  } catch {
    return false;
  }
}

/**
 * Construye la solicitud de `POST /api/comparaciones` (HT-05) con la lista
 * actual y las preferencias guardadas. La acción de comparar siempre crea una
 * comparación nueva: no envía `comparacionOrigenId` para no encadenarla ni
 * modificar comparaciones anteriores del historial (HU-04 / HU-10).
 */
export function construirSolicitudComparacion(
  items: readonly ListaItem[],
  preferencias: PreferenciasComparacion,
): CrearComparacionRequest {
  const normalizadas = normalizarPreferencias(preferencias);
  return {
    sucursalIds: normalizadas.sucursalIds,
    maxVisitas: normalizadas.maxVisitas,
    costoPrimeraSalidaCop: normalizadas.costoPrimeraSalidaCop,
    costoVisitaAdicionalCop: normalizadas.costoVisitaAdicionalCop,
    items: items.map((item) => ({
      productoId: item.productoId,
      cantidad: item.cantidad,
    })),
    comparacionOrigenId: null,
  };
}
