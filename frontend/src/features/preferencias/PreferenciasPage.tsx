import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  CircleAlert,
  Loader2,
  MapPin,
  RefreshCw,
  Save,
  ShoppingBasket,
  SlidersHorizontal,
  Store,
  Wallet,
} from 'lucide-react';
import type { MaxVisitas, Sucursal } from '../../services/contracts';
import { useListaContext } from '../../services/listaContext';
import {
  MAX_SUCURSALES_PERMITIDAS,
  construirSolicitudComparacion,
  permiteVisitaAdicional,
  preferenciasAFormulario,
  validarCostoCop,
  validarFormularioPreferencias,
  type ErroresPreferencias,
  type ValoresFormularioPreferencias,
} from '../../services/preferencias';
import { usePreferenciasContext } from '../../services/preferenciasContext';
import { listarSucursales } from '../../services/sucursales';
import { formatCOP } from '../../utils/format';

type EstadoSucursales = 'cargando' | 'listo' | 'error';

const SKELETON_SUCURSALES = [0, 1, 2];

const OPCIONES_VISITAS: {
  valor: MaxVisitas;
  titulo: string;
  detalle: string;
}[] = [
  {
    valor: 1,
    titulo: '1 visita',
    detalle: 'Compra todo en una sola tienda.',
  },
  {
    valor: 2,
    titulo: '2 visitas',
    detalle: 'Permite combinar hasta dos tiendas.',
  },
];

/**
 * Preferencias de sucursales y costos de visita (HU-05).
 *
 * Captura y valida las preferencias que alimentan al motor de comparación:
 * hasta 2 sucursales activas, máximo de visitas (1 o 2) y costos de transporte
 * enteros en COP. No calcula el resultado de la compra; guarda las
 * preferencias para la comparación actual y muestra un resumen antes de ir al
 * Comparador.
 */
export function PreferenciasPage() {
  const { items, cantidadItems, totalUnidades, listaVacia } = useListaContext();
  const { preferencias, guardarPreferencias } = usePreferenciasContext();

  const [estado, setEstado] = useState<EstadoSucursales>('cargando');
  const [sucursales, setSucursales] = useState<Sucursal[]>([]);
  const [intento, setIntento] = useState(0);
  const [valores, setValores] = useState<ValoresFormularioPreferencias>(() =>
    preferenciasAFormulario(preferencias),
  );
  const [errores, setErrores] = useState<ErroresPreferencias>({});
  const [anuncio, setAnuncio] = useState('');
  const [persistida, setPersistida] = useState(true);

  useEffect(() => {
    let activo = true;
    setEstado('cargando');

    listarSucursales()
      .then((respuesta) => {
        if (!activo) return;
        setSucursales(respuesta.items);
        setEstado('listo');
      })
      .catch(() => {
        if (!activo) return;
        setSucursales([]);
        setEstado('error');
      });

    return () => {
      activo = false;
    };
  }, [intento]);

  const aplicaVisitaAdicional = permiteVisitaAdicional({
    sucursalIds: valores.sucursalIds,
    maxVisitas: valores.maxVisitas,
  });
  const limiteSucursales =
    valores.sucursalIds.length >= MAX_SUCURSALES_PERMITIDAS;

  const preferenciasEnFormulario = preferenciasAFormulario(preferencias);
  const hayCambiosSinGuardar =
    valores.maxVisitas !== preferencias.maxVisitas ||
    valores.sucursalIds.length !== preferencias.sucursalIds.length ||
    valores.sucursalIds.some(
      (id, indice) => id !== preferencias.sucursalIds[indice],
    ) ||
    valores.costoPrimeraSalida !==
      preferenciasEnFormulario.costoPrimeraSalida ||
    (permiteVisitaAdicional(preferencias) &&
      valores.costoVisitaAdicional !==
        preferenciasEnFormulario.costoVisitaAdicional);

  const vistaPrimera = validarCostoCop(valores.costoPrimeraSalida);
  const vistaAdicional = validarCostoCop(valores.costoVisitaAdicional);

  const solicitud = useMemo(
    () => construirSolicitudComparacion(items, preferencias),
    [items, preferencias],
  );

  const nombreSucursal = (id: string) => {
    const encontrada = sucursales.find((sucursal) => sucursal.id === id);
    return encontrada ? `${encontrada.nombre} (${encontrada.cadena})` : id;
  };

  const alternarSucursal = (id: string) => {
    const yaSeleccionada = valores.sucursalIds.includes(id);
    if (!yaSeleccionada && limiteSucursales) {
      setAnuncio(
        'Solo puedes elegir hasta dos sucursales. Desmarca una para elegir otra.',
      );
      return;
    }

    const sucursalIds = yaSeleccionada
      ? valores.sucursalIds.filter((sucursalId) => sucursalId !== id)
      : [...valores.sucursalIds, id];

    setValores((previos) => ({ ...previos, sucursalIds }));
    if (errores.sucursales) {
      setErrores((previos) => ({ ...previos, sucursales: undefined }));
    }
  };

  const cambiarMaxVisitas = (maxVisitas: MaxVisitas) => {
    setValores((previos) => ({ ...previos, maxVisitas }));
    setErrores((previos) => ({
      ...previos,
      costoVisitaAdicional: undefined,
    }));
  };

  const cambiarCosto = (
    campo: 'costoPrimeraSalida' | 'costoVisitaAdicional',
    valor: string,
  ) => {
    setValores((previos) => ({ ...previos, [campo]: valor }));
    setErrores((previos) => ({ ...previos, [campo]: undefined }));
  };

  const manejarEnvio = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const resultado = validarFormularioPreferencias(valores);

    if (!resultado.valida) {
      setErrores(resultado.errores);
      setAnuncio('Revisa los campos marcados para guardar tus preferencias.');
      return;
    }

    setErrores({});
    const persistio = guardarPreferencias(resultado.preferencias);
    setPersistida(persistio);
    setValores(preferenciasAFormulario(resultado.preferencias));
    setAnuncio(
      persistio
        ? 'Preferencias guardadas para tu próxima comparación.'
        : 'Preferencias guardadas para esta sesión; el dispositivo no permitió guardarlas de forma permanente.',
    );
  };

  return (
    <section className="space-y-6">
      <p aria-live="polite" className="sr-only">
        {anuncio}
      </p>

      <div>
        <span className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand">
          <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
          HU-05 · Preferencias de compra
        </span>
        <h1 className="text-2xl font-extrabold tracking-tight text-forest sm:text-3xl">
          Preferencias
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-ink-secondary">
          Indica hasta dos sucursales, el máximo de visitas y cuánto te cuesta
          cada salida. Con esto preparamos tu próxima comparación; el resultado
          de la compra se calcula en el Comparador.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          noValidate
          onSubmit={manejarEnvio}
          aria-label="Preferencias de sucursales y costos"
          className="space-y-5 lg:col-span-7"
        >
          {/* Sucursales */}
          <section
            aria-labelledby="titulo-sucursales"
            className="rounded-3xl border border-line bg-white p-5 shadow-soft sm:p-6"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-brand-subtle text-brand">
                  <Store className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2
                    id="titulo-sucursales"
                    className="text-lg font-extrabold text-forest"
                  >
                    Sucursales
                  </h2>
                  <p className="text-xs text-ink-secondary">
                    Elige una o dos tiendas activas. No hacemos sustituciones de
                    marca ni de presentación.
                  </p>
                </div>
              </div>
              <span
                className="shrink-0 rounded-full bg-brand-subtle px-2.5 py-1 text-[11px] font-bold text-forest"
                aria-live="polite"
              >
                {valores.sucursalIds.length}/{MAX_SUCURSALES_PERMITIDAS}{' '}
                seleccionadas
              </span>
            </div>

            <p className="mt-3 rounded-xl border border-dashed border-line bg-canvas/60 px-3 py-2 text-[11px] leading-relaxed text-ink-muted">
              Sucursales de ejemplo del seed HT-05: todavía no están conectadas
              a la base de datos (HT-04). Cuando existan las sucursales reales,
              esta lista se cargará desde el backend.
            </p>

            {estado === 'cargando' && (
              <div className="mt-4 space-y-2.5" role="status" aria-busy="true">
                <p className="flex items-center gap-2 text-xs font-semibold text-ink-secondary">
                  <Loader2
                    className="h-4 w-4 animate-spin text-brand"
                    aria-hidden="true"
                  />
                  Cargando sucursales…
                </p>
                {SKELETON_SUCURSALES.map((posicion) => (
                  <div
                    key={posicion}
                    className="h-[76px] animate-pulse rounded-2xl bg-canvas"
                  />
                ))}
              </div>
            )}

            {estado === 'error' && (
              <div
                className="mt-4 rounded-2xl border border-red-200 bg-red-50 p-5 text-center"
                role="alert"
              >
                <CircleAlert
                  className="mx-auto mb-2 h-7 w-7 text-red-700"
                  aria-hidden="true"
                />
                <p className="text-sm font-bold text-red-950">
                  No pudimos cargar las sucursales.
                </p>
                <p className="mt-1 text-xs text-red-900/90">
                  Revisa tu conexión e inténtalo de nuevo. Tus preferencias
                  guardadas siguen intactas.
                </p>
                <button
                  type="button"
                  onClick={() => setIntento((previo) => previo + 1)}
                  className="mt-4 inline-flex items-center gap-2 rounded-xl bg-red-800 px-4 py-2 text-xs font-bold text-white transition hover:bg-red-900"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  Reintentar
                </button>
              </div>
            )}

            {estado === 'listo' && sucursales.length === 0 && (
              <div className="mt-4 rounded-2xl border border-dashed border-line bg-canvas/60 p-5 text-center">
                <p className="text-sm font-bold text-forest">
                  No hay sucursales activas configuradas.
                </p>
                <p className="mt-1 text-xs text-ink-secondary">
                  Cuando el catálogo tenga sucursales cargadas podrás elegirlas
                  aquí.
                </p>
              </div>
            )}

            {estado === 'listo' && sucursales.length > 0 && (
              <>
                <ul
                  className="mt-4 space-y-2.5"
                  aria-label="Sucursales activas"
                >
                  {sucursales.map((sucursal) => {
                    const marcada = valores.sucursalIds.includes(sucursal.id);
                    const deshabilitada = !marcada && limiteSucursales;
                    const inputId = `sucursal-${sucursal.id}`;

                    return (
                      <li key={sucursal.id}>
                        <label
                          htmlFor={inputId}
                          className={`flex items-start gap-3 rounded-2xl border p-4 transition ${
                            marcada
                              ? 'border-brand bg-brand-subtle/50'
                              : 'border-line bg-canvas/40 hover:border-brand/40'
                          } ${
                            deshabilitada
                              ? 'cursor-not-allowed opacity-60'
                              : 'cursor-pointer'
                          }`}
                        >
                          <input
                            id={inputId}
                            type="checkbox"
                            checked={marcada}
                            disabled={deshabilitada}
                            onChange={() => alternarSucursal(sucursal.id)}
                            aria-describedby={
                              deshabilitada ? 'limite-sucursales' : undefined
                            }
                            className="mt-0.5 h-4 w-4 accent-brand"
                          />
                          <span className="min-w-0 flex-1">
                            <span className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-bold text-forest">
                                {sucursal.nombre}
                              </span>
                              <span className="rounded-full border border-line bg-white px-2 py-0.5 text-[11px] font-bold text-ink-secondary">
                                {sucursal.cadena}
                              </span>
                            </span>
                            <span className="mt-1 flex items-start gap-1 text-xs text-ink-secondary">
                              <MapPin
                                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-muted"
                                aria-hidden="true"
                              />
                              {sucursal.direccion} · {sucursal.ciudad}
                            </span>
                          </span>
                        </label>
                      </li>
                    );
                  })}
                </ul>

                {limiteSucursales &&
                  sucursales.length > MAX_SUCURSALES_PERMITIDAS && (
                    <p
                      id="limite-sucursales"
                      className="mt-2 text-[11px] font-semibold text-ink-secondary"
                    >
                      Llegaste al máximo de 2 tiendas. Desmarca una para elegir
                      otra.
                    </p>
                  )}

                {errores.sucursales && (
                  <p
                    id="pref-sucursales-error"
                    role="alert"
                    className="mt-2 text-xs font-semibold text-red-700"
                  >
                    {errores.sucursales}
                  </p>
                )}
              </>
            )}
          </section>

          {/* Visitas y costos */}
          <section
            aria-labelledby="titulo-costos"
            className="rounded-3xl border border-line bg-white p-5 shadow-soft sm:p-6"
          >
            <div className="flex items-start gap-3">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-brand-subtle text-brand">
                <Wallet className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2
                  id="titulo-costos"
                  className="text-lg font-extrabold text-forest"
                >
                  Visitas y costos de transporte
                </h2>
                <p className="text-xs text-ink-secondary">
                  Define cuántas salidas harás como máximo y cuánto te cuesta
                  cada desplazamiento en pesos colombianos.
                </p>
              </div>
            </div>

            <fieldset className="mt-4">
              <legend className="mb-1.5 text-xs font-bold uppercase tracking-wider text-ink-secondary">
                Máximo de visitas
              </legend>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {OPCIONES_VISITAS.map((opcion) => {
                  const activa = valores.maxVisitas === opcion.valor;
                  return (
                    <label
                      key={opcion.valor}
                      className={`flex cursor-pointer items-start gap-2.5 rounded-2xl border p-3.5 transition ${
                        activa
                          ? 'border-brand bg-brand-subtle/50'
                          : 'border-line bg-canvas/40 hover:border-brand/40'
                      }`}
                    >
                      <input
                        type="radio"
                        name="max-visitas"
                        value={opcion.valor}
                        checked={activa}
                        onChange={() => cambiarMaxVisitas(opcion.valor)}
                        className="mt-0.5 h-4 w-4 accent-brand"
                      />
                      <span>
                        <span className="block text-sm font-bold text-forest">
                          {opcion.titulo}
                        </span>
                        <span className="block text-xs text-ink-secondary">
                          {opcion.detalle}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="pref-costo-primera"
                  className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-secondary"
                >
                  Costo de primera salida (COP)
                </label>
                <div className="relative">
                  <span
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-ink-muted"
                    aria-hidden="true"
                  >
                    $
                  </span>
                  <input
                    id="pref-costo-primera"
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    value={valores.costoPrimeraSalida}
                    onChange={(event) =>
                      cambiarCosto('costoPrimeraSalida', event.target.value)
                    }
                    placeholder="Ej. 5000"
                    aria-invalid={errores.costoPrimeraSalida ? true : undefined}
                    aria-describedby={
                      errores.costoPrimeraSalida
                        ? 'pref-costo-primera-error'
                        : 'pref-costo-primera-ayuda'
                    }
                    className={`w-full rounded-xl border bg-canvas/60 py-2.5 pl-7 pr-3 text-sm font-semibold tabular-nums text-forest placeholder:font-normal placeholder:text-ink-muted focus:bg-white focus:outline-none ${
                      errores.costoPrimeraSalida
                        ? 'border-red-400'
                        : 'border-line focus:border-brand'
                    }`}
                  />
                </div>
                {errores.costoPrimeraSalida ? (
                  <p
                    id="pref-costo-primera-error"
                    role="alert"
                    className="mt-1.5 text-xs font-semibold text-red-700"
                  >
                    {errores.costoPrimeraSalida}
                  </p>
                ) : (
                  <p
                    id="pref-costo-primera-ayuda"
                    className="mt-1.5 text-[11px] text-ink-muted"
                  >
                    {vistaPrimera.valida
                      ? `Se enviará como ${formatCOP(vistaPrimera.monto)}.`
                      : 'Solo números enteros en pesos, por ejemplo 5000.'}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="pref-costo-adicional"
                  className={`mb-1.5 block text-xs font-bold uppercase tracking-wider ${
                    aplicaVisitaAdicional
                      ? 'text-ink-secondary'
                      : 'text-ink-muted'
                  }`}
                >
                  Costo de visita adicional (COP)
                </label>
                <div className="relative">
                  <span
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-ink-muted"
                    aria-hidden="true"
                  >
                    $
                  </span>
                  <input
                    id="pref-costo-adicional"
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    value={valores.costoVisitaAdicional}
                    disabled={!aplicaVisitaAdicional}
                    onChange={(event) =>
                      cambiarCosto('costoVisitaAdicional', event.target.value)
                    }
                    placeholder={
                      aplicaVisitaAdicional ? 'Ej. 1000' : 'No aplica'
                    }
                    aria-invalid={
                      aplicaVisitaAdicional && errores.costoVisitaAdicional
                        ? true
                        : undefined
                    }
                    aria-describedby={
                      aplicaVisitaAdicional && errores.costoVisitaAdicional
                        ? 'pref-costo-adicional-error'
                        : 'pref-costo-adicional-ayuda'
                    }
                    className={`w-full rounded-xl border py-2.5 pl-7 pr-3 text-sm font-semibold tabular-nums text-forest focus:bg-white focus:outline-none ${
                      !aplicaVisitaAdicional
                        ? 'cursor-not-allowed border-line bg-canvas text-ink-muted opacity-70'
                        : errores.costoVisitaAdicional
                          ? 'border-red-400 bg-canvas/60'
                          : 'border-line bg-canvas/60 focus:border-brand'
                    }`}
                  />
                </div>
                {aplicaVisitaAdicional && errores.costoVisitaAdicional ? (
                  <p
                    id="pref-costo-adicional-error"
                    role="alert"
                    className="mt-1.5 text-xs font-semibold text-red-700"
                  >
                    {errores.costoVisitaAdicional}
                  </p>
                ) : (
                  <p
                    id="pref-costo-adicional-ayuda"
                    className="mt-1.5 text-[11px] text-ink-muted"
                  >
                    {aplicaVisitaAdicional
                      ? vistaAdicional.valida
                        ? `Se enviará como ${formatCOP(vistaAdicional.monto)}.`
                        : 'Solo números enteros en pesos, por ejemplo 1000.'
                      : 'No aplica: se desactiva con 1 visita o con una sola tienda seleccionada.'}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-forest px-4 py-2.5 text-sm font-bold text-white shadow-soft transition hover:bg-forest-800"
              >
                <Save className="h-4 w-4 text-limeiq" aria-hidden="true" />
                Guardar preferencias
              </button>

              {!persistida ? (
                <p className="text-xs font-semibold text-ink-secondary">
                  Guardadas solo para esta sesión: el dispositivo no permitió el
                  almacenamiento local.
                </p>
              ) : hayCambiosSinGuardar ? (
                <p className="text-xs font-semibold text-ink-secondary">
                  Tienes cambios sin guardar en el formulario.
                </p>
              ) : (
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-secondary">
                  <CheckCircle2
                    className="h-4 w-4 shrink-0 text-brand"
                    aria-hidden="true"
                  />
                  Preferencias aplicadas a tu próxima comparación.
                </p>
              )}
            </div>
          </section>
        </form>

        {/* Resumen antes de comparar */}
        <aside className="lg:col-span-5" aria-labelledby="titulo-resumen">
          <section className="rounded-3xl border border-line bg-white p-5 shadow-soft sm:p-6 lg:sticky lg:top-6">
            <span className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand">
              <Wallet className="h-3.5 w-3.5" aria-hidden="true" />
              Resumen antes de comparar
            </span>
            <h2
              id="titulo-resumen"
              className="text-lg font-extrabold text-forest"
            >
              Tu próxima comparación
            </h2>
            <p className="mt-0.5 text-xs text-ink-secondary">
              Estas son las preferencias guardadas que se usarán al comparar.
            </p>

            <dl className="mt-4 space-y-3 border-t border-line pt-4 text-sm">
              <div className="flex items-start justify-between gap-3">
                <dt className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                  Sucursales
                </dt>
                <dd className="text-right text-sm font-semibold text-forest">
                  {preferencias.sucursalIds.length === 0 ? (
                    <span className="text-ink-muted">Ninguna seleccionada</span>
                  ) : (
                    <ul className="space-y-1">
                      {preferencias.sucursalIds.map((id) => (
                        <li key={id}>{nombreSucursal(id)}</li>
                      ))}
                    </ul>
                  )}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                  Máximo de visitas
                </dt>
                <dd className="text-right text-sm font-semibold text-forest">
                  {preferencias.maxVisitas === 1 ? '1 visita' : '2 visitas'}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                  Costo de primera salida
                </dt>
                <dd className="tabular-nums text-right text-sm font-semibold text-forest">
                  {formatCOP(preferencias.costoPrimeraSalidaCop)}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                  Costo de visita adicional
                </dt>
                <dd className="tabular-nums text-right text-sm font-semibold text-forest">
                  {permiteVisitaAdicional(preferencias)
                    ? formatCOP(preferencias.costoVisitaAdicionalCop)
                    : 'No aplica'}
                </dd>
              </div>
            </dl>

            <div className="mt-4 rounded-2xl border border-line bg-canvas/60 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-ink-secondary">
                  <ShoppingBasket
                    className="h-3.5 w-3.5 text-brand"
                    aria-hidden="true"
                  />
                  Tu lista
                </h3>
                <span className="text-xs font-semibold text-ink-secondary">
                  {cantidadItems}{' '}
                  {cantidadItems === 1 ? 'producto' : 'productos'} ·{' '}
                  {totalUnidades} {totalUnidades === 1 ? 'unidad' : 'unidades'}
                </span>
              </div>

              {listaVacia ? (
                <div className="mt-3 text-center">
                  <p className="text-xs text-ink-secondary">
                    Tu lista está vacía. Agrega productos en Mi lista para
                    preparar la comparación.
                  </p>
                  <Link
                    to="/lista"
                    className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-brand underline-offset-2 hover:underline"
                  >
                    Ir a Mi lista
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              ) : (
                <ul
                  className="mt-3 space-y-1.5"
                  aria-label="Productos de tu lista"
                >
                  {items.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-2 text-xs"
                    >
                      <span className="min-w-0 truncate font-semibold text-forest">
                        {item.producto.nombre}{' '}
                        <span className="font-normal text-ink-secondary">
                          · {item.producto.presentacion}
                        </span>
                      </span>
                      <span className="shrink-0 font-bold text-ink">
                        ×{item.cantidad}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <p className="mt-4 text-[11px] leading-relaxed text-ink-muted">
              Al comparar se enviarán tu lista ({solicitud.items.length}{' '}
              {solicitud.items.length === 1 ? 'producto' : 'productos'}), las
              tiendas seleccionadas, el máximo de visitas y los costos de
              transporte. Aquí no calculamos el resultado de la compra.
            </p>

            {listaVacia ? (
              <>
                <button
                  type="button"
                  disabled
                  aria-describedby="motivo-comparar-pref"
                  className="mt-4 inline-flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-line px-4 py-2.5 text-sm font-bold text-ink-muted"
                >
                  Comparar precios
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <p
                  id="motivo-comparar-pref"
                  className="mt-2 text-center text-xs font-medium text-ink-secondary"
                >
                  Agrega al menos un producto a tu lista para poder comparar
                  precios.
                </p>
              </>
            ) : (
              <>
                <Link
                  to="/comparador"
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-forest px-4 py-2.5 text-sm font-bold text-white shadow-soft transition hover:bg-forest-800"
                >
                  Comparar precios
                  <ArrowRight
                    className="h-4 w-4 text-limeiq"
                    aria-hidden="true"
                  />
                </Link>
                <p className="mt-2 text-center text-xs text-ink-secondary">
                  Tus preferencias quedan guardadas para esta comparación y se
                  conservan al navegar.
                </p>
              </>
            )}
          </section>
        </aside>
      </div>
    </section>
  );
}
