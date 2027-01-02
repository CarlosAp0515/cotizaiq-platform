import {
  CombinacionValida,
  CriterioDesempateAplicado,
  EstadoComparacion,
  EstadoVigenciaOferta,
  EvaluacionIndividual,
  ItemMotor,
  MaxVisitas,
  OfertaPorSucursal,
  ParametrosMotor,
  ProductoAsignado,
  ProductoEnComparacion,
  ProductoFaltante,
  ReferenciaMejorIndividual,
  ResultadoMotor,
  SucursalInfo,
} from './comparacion.types';

/**
 * Motor de comparación y optimización (HU-06).
 *
 * Función pura del dominio: no importa NestJS, Prisma, Express ni HTTP, y no
 * tiene efectos secundarios. Recibe la lista con cantidades, las sucursales
 * candidatas, los parámetros de visita y las ofertas ya filtradas por vigencia,
 * y devuelve la mejor combinación junto con todo lo necesario para la UI y el
 * historial.
 *
 * Reglas de la guía:
 * - Evalúa las individuales y las parejas hasta maxVisitas.
 * - Asigna cada producto a la oferta VIGENTE más barata dentro de la combinación.
 * - Transporte = primera salida (si hay visita) + visita adicional × (tiendas extra).
 * - Descarta combinaciones incompletas; ordena por total, luego menos visitas,
 *   luego orden de sucursales.
 */

const esVigente = (estado: EstadoVigenciaOferta): boolean =>
  estado === 'VIGENTE';

const esMostrable = (estado: EstadoVigenciaOferta): boolean =>
  estado === 'VIGENTE' || estado === 'PENDIENTE_CONFIRMACION';

/**
 * Genera todos los subconjuntos de sucursales de tamaño 1..maxVisitas,
 * preservando el orden en que fueron recibidas en sucursalIds.
 */
function generarCombinaciones(
  sucursalIds: string[],
  maxVisitas: MaxVisitas,
): string[][] {
  const resultado: string[][] = [];
  for (let tam = 1; tam <= maxVisitas; tam++) {
    const actual: string[] = [];
    const combinar = (inicio: number): void => {
      if (actual.length === tam) {
        resultado.push([...actual]);
        return;
      }
      for (let i = inicio; i < sucursalIds.length; i++) {
        actual.push(sucursalIds[i]);
        combinar(i + 1);
        actual.pop();
      }
    };
    combinar(0);
  }
  return resultado;
}

/**
 * Orden determinista entre dos combinaciones con igual total y visitas:
 * compara sucursal por sucursal según el orden de entrada.
 */
function compararOrdenSucursales(
  a: string[],
  b: string[],
  orden: Map<string, number>,
): number {
  const largo = Math.min(a.length, b.length);
  for (let i = 0; i < largo; i++) {
    const ordenA = orden.get(a[i]) ?? 0;
    const ordenB = orden.get(b[i]) ?? 0;
    if (ordenA !== ordenB) return ordenA - ordenB;
  }
  return a.length - b.length;
}

/**
 * Calcula la mejor opción de compra entre una o dos tiendas incluyendo
 * transporte, y devuelve el resultado completo para UI e historial.
 */
export function calcularComparacion(
  parametros: ParametrosMotor,
  productos: ItemMotor[],
  sucursales: SucursalInfo[],
): ResultadoMotor {
  const {
    sucursalIds,
    maxVisitas,
    costoPrimeraSalidaCop,
    costoVisitaAdicionalCop,
  } = parametros;

  const ordenSucursal = new Map<string, number>(
    sucursalIds.map((id, index) => [id, index]),
  );
  const infoSucursal = new Map<string, SucursalInfo>(
    sucursales.map((s) => [s.id, s]),
  );

  // Mejor oferta VIGENTE por producto y sucursal (base del cálculo).
  const vigentePorProducto = new Map<string, Map<string, OfertaPorSucursal>>();
  for (const item of productos) {
    const porSucursal = new Map<string, OfertaPorSucursal>();
    for (const oferta of item.preciosPorSucursal) {
      if (!esVigente(oferta.estadoVigencia)) continue;
      const existente = porSucursal.get(oferta.sucursalId);
      if (
        !existente ||
        oferta.precioUnitarioCop < existente.precioUnitarioCop
      ) {
        porSucursal.set(oferta.sucursalId, oferta);
      }
    }
    vigentePorProducto.set(item.productoId, porSucursal);
  }

  // Matriz de productos: ofertas mostrables de las candidatas y faltantes por tienda.
  const productosOut: ProductoEnComparacion[] = productos.map((item) => {
    const mostrables = item.preciosPorSucursal.filter(
      (o) => esMostrable(o.estadoVigencia) && ordenSucursal.has(o.sucursalId),
    );
    const sucursalesFaltantes = sucursalIds.filter(
      (sid) =>
        !item.preciosPorSucursal.some(
          (o) => o.sucursalId === sid && esMostrable(o.estadoVigencia),
        ),
    );
    return {
      productoId: item.productoId,
      ean: item.ean,
      nombre: item.nombre,
      marca: item.marca,
      presentacion: item.presentacion,
      unidad: item.unidad,
      cantidad: item.cantidad,
      preciosPorSucursal: mostrables,
      sucursalesFaltantes,
    };
  });

  // Faltantes globales: sin oferta mostrable en ninguna sucursal candidata.
  const faltantes: ProductoFaltante[] = productos
    .filter((item) =>
      sucursalIds.every(
        (sid) =>
          !item.preciosPorSucursal.some(
            (o) => o.sucursalId === sid && esMostrable(o.estadoVigencia),
          ),
      ),
    )
    .map((item) => ({
      productoId: item.productoId,
      nombre: item.nombre,
      sucursalIdsFaltantes: [...sucursalIds],
    }));

  // Evaluaciones individuales (una por candidata, en orden de entrada).
  const evaluacionesIndividuales: EvaluacionIndividual[] = sucursalIds.map(
    (sid) => {
      let subtotal = 0;
      const faltantesBranch: ProductoFaltante[] = [];
      for (const item of productos) {
        const oferta = vigentePorProducto.get(item.productoId)?.get(sid);
        if (oferta) {
          subtotal += oferta.precioUnitarioCop * item.cantidad;
        } else {
          faltantesBranch.push({
            productoId: item.productoId,
            nombre: item.nombre,
            sucursalIdsFaltantes: [sid],
          });
        }
      }
      const info = infoSucursal.get(sid);
      const transporteCop = costoPrimeraSalidaCop;
      return {
        sucursalId: sid,
        sucursalNombre: info?.nombre ?? sid,
        sucursalCadena: info?.cadena ?? '',
        completa: faltantesBranch.length === 0,
        subtotalProductosCop: subtotal,
        transporteCop,
        totalCop: subtotal + transporteCop,
        faltantes: faltantesBranch,
      };
    },
  );

  // Combinaciones candidatas (tamaños 1..maxVisitas) y su evaluación.
  const candidatas = generarCombinaciones(sucursalIds, maxVisitas);
  const combinacionesValidas: CombinacionValida[] = [];

  for (const combo of candidatas) {
    const asignados: ProductoAsignado[] = [];
    let subtotal = 0;
    let completa = true;

    for (const item of productos) {
      let mejor: OfertaPorSucursal | null = null;
      let mejorSucursal: string | null = null;
      for (const sid of combo) {
        const oferta = vigentePorProducto.get(item.productoId)?.get(sid);
        if (
          oferta &&
          (mejor === null || oferta.precioUnitarioCop < mejor.precioUnitarioCop)
        ) {
          mejor = oferta;
          mejorSucursal = sid;
        }
      }
      if (mejor === null || mejorSucursal === null) {
        completa = false;
        break;
      }
      const subtotalItem = mejor.precioUnitarioCop * item.cantidad;
      subtotal += subtotalItem;
      asignados.push({
        productoId: item.productoId,
        nombre: item.nombre,
        marca: item.marca,
        presentacion: item.presentacion,
        unidad: item.unidad,
        cantidad: item.cantidad,
        sucursalId: mejorSucursal,
        ofertaId: mejor.ofertaId,
        precioUnitarioCop: mejor.precioUnitarioCop,
        subtotalCop: subtotalItem,
        fechaObservacion: mejor.fechaObservacion,
        estadoVigencia: mejor.estadoVigencia,
      });
    }

    if (!completa) continue;

    const visitas = combo.length as MaxVisitas;
    const transporteCop =
      costoPrimeraSalidaCop + costoVisitaAdicionalCop * (visitas - 1);
    combinacionesValidas.push({
      sucursalIds: [...combo],
      visitas,
      completa: true,
      subtotalProductosCop: subtotal,
      transporteCop,
      totalCop: subtotal + transporteCop,
      productos: asignados,
    });
  }

  // Orden: total ascendente, luego menos visitas, luego orden de sucursales.
  combinacionesValidas.sort((a, b) => {
    if (a.totalCop !== b.totalCop) return a.totalCop - b.totalCop;
    if (a.visitas !== b.visitas) return a.visitas - b.visitas;
    return compararOrdenSucursales(a.sucursalIds, b.sucursalIds, ordenSucursal);
  });

  const ganadora =
    combinacionesValidas.length > 0 ? combinacionesValidas[0] : null;
  const estado: EstadoComparacion = ganadora
    ? 'CON_GANADORA'
    : 'SIN_COMBINACION_COMPLETA';

  // Criterio de desempate aplicado sobre el menor total.
  let criterioDesempateAplicado: CriterioDesempateAplicado | null = null;
  if (ganadora) {
    const empatadas = combinacionesValidas.filter(
      (c) => c.totalCop === ganadora.totalCop,
    );
    if (empatadas.length > 1) {
      const mismasVisitas = empatadas.every(
        (c) => c.visitas === ganadora.visitas,
      );
      criterioDesempateAplicado = mismasVisitas
        ? 'ORDEN_SUCURSALES'
        : 'MENOR_NUMERO_VISITAS';
    }
  }

  // Referencia: mejor tienda individual completa (puede haber empate).
  const completas = evaluacionesIndividuales.filter((e) => e.completa);
  let referenciaMejorIndividual: ReferenciaMejorIndividual;
  if (completas.length > 0) {
    const minTotal = Math.min(...completas.map((e) => e.totalCop));
    const empatadas = completas.filter((e) => e.totalCop === minTotal);
    referenciaMejorIndividual = {
      completa: true,
      totalCop: minTotal,
      sucursalIds: empatadas.map((e) => e.sucursalId),
    };
  } else {
    referenciaMejorIndividual = {
      completa: false,
      totalCop: null,
      sucursalIds: [],
    };
  }

  // Diferencia frente a la mejor tienda individual.
  let diferenciaVsMejorIndividualCop: number | null = null;
  if (
    ganadora &&
    referenciaMejorIndividual.completa &&
    referenciaMejorIndividual.totalCop !== null
  ) {
    diferenciaVsMejorIndividualCop =
      referenciaMejorIndividual.totalCop - ganadora.totalCop;
  }

  return {
    estado,
    criterioDesempateAplicado,
    parametros: {
      sucursalIds: [...sucursalIds],
      maxVisitas,
      costoPrimeraSalidaCop,
      costoVisitaAdicionalCop,
    },
    productos: productosOut,
    evaluacionesIndividuales,
    combinacionesValidas,
    ganadora,
    referenciaMejorIndividual,
    diferenciaVsMejorIndividualCop,
    faltantes,
  };
}
