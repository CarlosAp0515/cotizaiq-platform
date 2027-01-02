import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { PreferenciasComparacion } from './contracts';
import {
  cargarPreferenciasLocales,
  guardarPreferenciasLocales,
  normalizarPreferencias,
} from './preferencias';

interface PreferenciasContextValue {
  preferencias: PreferenciasComparacion;
  /**
   * Guarda las preferencias para la comparación actual y las respalda en
   * localStorage. Devuelve false si el dispositivo no permitió persistirlas
   * (en ese caso siguen disponibles en memoria durante la sesión).
   */
  guardarPreferencias: (preferencias: PreferenciasComparacion) => boolean;
}

const PreferenciasContext = createContext<PreferenciasContextValue | null>(
  null,
);

/**
 * Preferencias de sucursales y costos de visita (HU-05). Viven por encima del
 * router para conservarse al navegar entre Preferencias, Mi lista y el
 * Comparador, y se respaldan en localStorage mientras el backend de
 * comparaciones (HU-06 / HU-07) consume la solicitud.
 */
export function PreferenciasProvider({ children }: { children: ReactNode }) {
  const [preferencias, setPreferencias] = useState<PreferenciasComparacion>(
    () => cargarPreferenciasLocales(),
  );

  const value = useMemo<PreferenciasContextValue>(
    () => ({
      preferencias,
      guardarPreferencias: (nuevas: PreferenciasComparacion) => {
        const normalizadas = normalizarPreferencias(nuevas);
        const persistidas = guardarPreferenciasLocales(normalizadas);
        setPreferencias(normalizadas);
        return persistidas;
      },
    }),
    [preferencias],
  );

  return (
    <PreferenciasContext.Provider value={value}>
      {children}
    </PreferenciasContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function usePreferenciasContext(): PreferenciasContextValue {
  const ctx = useContext(PreferenciasContext);
  if (!ctx) {
    throw new Error(
      'usePreferenciasContext debe usarse dentro de PreferenciasProvider',
    );
  }
  return ctx;
}
