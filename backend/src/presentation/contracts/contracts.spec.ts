import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import {
  COLUMNAS_CSV_OFERTAS,
  comparacionEmpate1700Mock,
  comparacionFaltanteHuevosMock,
  comparacionGanadoraIndividual5000Mock,
  comparacionGanadoraParejaBCMock,
  crearComparacionSolicitud1000Mock,
  errorRedMock,
  historialComparacionesMock,
  importacionCsvConErroresMock,
  listaConItemsMock,
  listaVaciaMock,
  loginResponseMock,
  preferenciasMock,
  catalogoProductosMock,
} from '../../../../shared/contracts';
import { CrearComparacionRequestDto } from './comparaciones.dto';
import { LoginResponseDto, UsuarioPublicoDto } from './auth.dto';

describe('Contrato de API — DTOs y fixtures (HT-05)', () => {
  it('valida el payload de comparación de la página 3 con el DTO de backend', async () => {
    const dto = plainToInstance(
      CrearComparacionRequestDto,
      crearComparacionSolicitud1000Mock,
    );
    const errors = await validate(dto, { whitelist: true });

    expect(errors).toHaveLength(0);
    expect(dto.items).toHaveLength(5);
    expect(dto.maxVisitas).toBe(2);
    expect(dto.costoVisitaAdicionalCop).toBe(1000);
  });

  it('rechaza maxVisitas fuera de rango, costos negativos y cantidades no positivas', async () => {
    const invalid = plainToInstance(CrearComparacionRequestDto, {
      ...crearComparacionSolicitud1000Mock,
      maxVisitas: 3,
      costoVisitaAdicionalCop: -1,
      items: [{ productoId: 'prod-arroz', cantidad: 0 }],
    });

    const errors = await validate(invalid, { whitelist: true });
    const properties = errors.map((error) => error.property);

    expect(properties).toEqual(
      expect.arrayContaining([
        'maxVisitas',
        'costoVisitaAdicionalCop',
        'items',
      ]),
    );
  });

  it('mapea la respuesta de login con el DTO de usuario público', () => {
    const responseDto = plainToInstance(LoginResponseDto, loginResponseMock);

    expect(responseDto).toBeInstanceOf(LoginResponseDto);
    expect(responseDto.usuario).toBeInstanceOf(UsuarioPublicoDto);
    expect(responseDto.usuario.email).toBe('comprador@example.com');
    expect(responseDto.tokenType).toBe('Bearer');
  });

  it('escenario $1.000: gana la pareja B+C, total $44.600 y ahorro $700', () => {
    const comparacion = comparacionGanadoraParejaBCMock;

    expect(comparacion.estado).toBe('CON_GANADORA');
    expect(comparacion.ganadora).toMatchObject({
      sucursalIds: ['sucursal-b', 'sucursal-c'],
      visitas: 2,
      subtotalProductosCop: 43600,
      transporteCop: 1000,
      totalCop: 44600,
    });
    expect(comparacion.referenciaMejorIndividual).toEqual({
      completa: true,
      totalCop: 45300,
      sucursalIds: ['sucursal-b', 'sucursal-c'],
    });
    expect(comparacion.diferenciaVsMejorIndividualCop).toBe(700);
    expect(comparacion.criterioDesempateAplicado).toBeNull();
  });

  it('escenario $1.700: empata y gana una sola visita', () => {
    const comparacion = comparacionEmpate1700Mock;

    expect(comparacion.ganadora).toMatchObject({
      sucursalIds: ['sucursal-b'],
      visitas: 1,
      totalCop: 45300,
    });
    expect(comparacion.criterioDesempateAplicado).toBe('MENOR_NUMERO_VISITAS');
    expect(comparacion.diferenciaVsMejorIndividualCop).toBe(0);
    expect(
      comparacion.combinacionesValidas.find(
        (combinacion) => combinacion.visitas === 2,
      )?.totalCop,
    ).toBe(45300);
  });

  it('escenario $5.000: gana una tienda individual y B+C cuesta $48.600', () => {
    const comparacion = comparacionGanadoraIndividual5000Mock;

    expect(comparacion.ganadora).toMatchObject({
      sucursalIds: ['sucursal-b'],
      visitas: 1,
      subtotalProductosCop: 45300,
      transporteCop: 0,
      totalCop: 45300,
    });
    expect(comparacion.criterioDesempateAplicado).toBe('ORDEN_SUCURSALES');
    expect(comparacion.diferenciaVsMejorIndividualCop).toBe(0);
    expect(
      comparacion.combinacionesValidas.find(
        (combinacion) =>
          combinacion.sucursalIds.join(',') === 'sucursal-b,sucursal-c',
      )?.totalCop,
    ).toBe(48600);
  });

  it('faltante total sin huevos: no declara ganador y conserva faltantes', () => {
    const comparacion = comparacionFaltanteHuevosMock;

    expect(comparacion.estado).toBe('SIN_COMBINACION_COMPLETA');
    expect(comparacion.ganadora).toBeNull();
    expect(comparacion.combinacionesValidas).toEqual([]);
    expect(comparacion.faltantes).toEqual([
      {
        productoId: 'prod-huevos',
        nombre: 'Huevos AA',
        sucursalIdsFaltantes: ['sucursal-a', 'sucursal-b', 'sucursal-c'],
      },
    ]);
    expect(comparacion.referenciaMejorIndividual).toEqual({
      completa: false,
      totalCop: null,
      sucursalIds: [],
    });
    expect(comparacion.diferenciaVsMejorIndividualCop).toBeNull();
    expect(
      comparacion.evaluacionesIndividuales.every(
        (evaluacion) => evaluacion.completa === false,
      ),
    ).toBe(true);
  });

  it('provee mocks de catálogo, listas, preferencias, historial, importación y error de red', () => {
    expect(catalogoProductosMock.map((producto) => producto.nombre)).toEqual([
      'Aceite',
      'Arroz',
      'Azúcar',
      'Huevos AA',
      'Leche',
    ]);
    expect(listaVaciaMock.items).toEqual([]);
    expect(listaConItemsMock.items).toHaveLength(5);
    expect(preferenciasMock.sucursalIds).toEqual([
      'sucursal-a',
      'sucursal-b',
      'sucursal-c',
    ]);
    expect(historialComparacionesMock.items).toHaveLength(4);
    expect(historialComparacionesMock.items[0]?.estado).toBe(
      'SIN_COMBINACION_COMPLETA',
    );
    expect(importacionCsvConErroresMock).toMatchObject({
      totalFilas: 2,
      guardadas: 1,
      rechazadas: 1,
      filas: [
        {
          numeroFila: 2,
          estado: 'RECHAZADA',
          motivo: 'precio_cop debe ser un entero positivo',
        },
        {
          numeroFila: 3,
          estado: 'GUARDADA',
          ofertaId: 'oferta-ejemplo-001',
        },
      ],
    });
    expect(errorRedMock).toMatchObject({
      statusCode: 0,
      error: 'Network Error',
      path: '/api/comparaciones',
    });
    expect(COLUMNAS_CSV_OFERTAS).toHaveLength(12);
  });
});
