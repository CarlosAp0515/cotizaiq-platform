import {
  TAMANO_MAXIMO_FACTURA_BYTES,
  type ArchivoFactura,
  type PropuestaFactura,
  type TipoArchivoFactura,
} from '../../domain/factura-ia/factura-ia.entity';
import type { ProveedorExtraccionFactura } from './proveedor-extraccion-factura.port';
import { ExtraerFacturaUseCase } from './extraer-factura.usecase';

const archivoValido: ArchivoFactura = {
  nombre: 'factura-ejemplo.png',
  mimeType: 'image/png',
  tamanoBytes: 12_345,
  contenidoBase64: 'aW1hZ2VuLWRlLWZhY3R1cmEtZGUtanVlZ28=',
};

const propuestaValida: PropuestaFactura = {
  proveedor: 'proveedor-simulado',
  modelo: 'modelo-simulado',
  renglones: [
    {
      descripcion: 'Arroz 1 kg',
      cantidad: 1,
      precioUnitarioCop: 4900,
      confianza: 0.95,
    },
    {
      descripcion: 'Leche 1 L',
      cantidad: 2,
      precioUnitarioCop: 4500,
      confianza: 0.9,
    },
  ],
};

function crearCasoUso(extraer: ProveedorExtraccionFactura['extraer']): {
  casoUso: ExtraerFacturaUseCase;
  proveedor: ProveedorExtraccionFactura;
} {
  const proveedor: ProveedorExtraccionFactura = { extraer };
  return { casoUso: new ExtraerFacturaUseCase(proveedor), proveedor };
}

describe('ExtraerFacturaUseCase (HU-13)', () => {
  it('devuelve una propuesta que exige confirmación manual y envía el archivo al proveedor', async () => {
    const extraer = jest.fn<Promise<PropuestaFactura>, [ArchivoFactura]>();
    extraer.mockResolvedValue(propuestaValida);
    const { casoUso } = crearCasoUso(extraer);

    const resultado = await casoUso.ejecutar(archivoValido);

    expect(extraer).toHaveBeenCalledTimes(1);
    expect(extraer).toHaveBeenCalledWith(archivoValido);
    expect(resultado).toEqual({
      estado: 'PROPUESTA_LISTA',
      requiereConfirmacionManual: true,
      propuesta: propuestaValida,
    });
  });

  it('filtra renglones inválidos antes de entregar la propuesta', async () => {
    const { casoUso } = crearCasoUso(() =>
      Promise.resolve({
        ...propuestaValida,
        renglones: [
          ...propuestaValida.renglones,
          {
            descripcion: '   ',
            cantidad: 1,
            precioUnitarioCop: null,
            confianza: 0.8,
          },
          {
            descripcion: 'Producto con cantidad cero',
            cantidad: 0,
            precioUnitarioCop: 1000,
            confianza: 0.8,
          },
          {
            descripcion: 'Producto con confianza fuera de rango',
            cantidad: 1,
            precioUnitarioCop: 1000,
            confianza: 1.5,
          },
        ],
      }),
    );

    const resultado = await casoUso.ejecutar(archivoValido);

    expect(resultado.estado).toBe('PROPUESTA_LISTA');
    if (resultado.estado === 'PROPUESTA_LISTA') {
      expect(resultado.propuesta.renglones).toHaveLength(2);
    }
  });

  it('rechaza formatos no permitidos sin llamar al proveedor', async () => {
    const extraer = jest.fn<Promise<PropuestaFactura>, [ArchivoFactura]>();
    const { casoUso } = crearCasoUso(extraer);

    const archivoInvalido: ArchivoFactura = {
      ...archivoValido,
      mimeType: 'image/gif' as unknown as TipoArchivoFactura,
    };
    const resultado = await casoUso.ejecutar(archivoInvalido);

    expect(extraer).not.toHaveBeenCalled();
    expect(resultado).toMatchObject({
      estado: 'REVISION_MANUAL',
      requiereConfirmacionManual: true,
      motivo: 'ARCHIVO_INVALIDO',
    });
  });

  it('rechaza archivos vacíos o que superan el tamaño máximo', async () => {
    const extraer = jest.fn<Promise<PropuestaFactura>, [ArchivoFactura]>();
    const { casoUso } = crearCasoUso(extraer);

    const vacio = await casoUso.ejecutar({
      ...archivoValido,
      tamanoBytes: 0,
    });
    const demasiadoGrande = await casoUso.ejecutar({
      ...archivoValido,
      tamanoBytes: TAMANO_MAXIMO_FACTURA_BYTES + 1,
    });

    expect(extraer).not.toHaveBeenCalled();
    expect(vacio).toMatchObject({
      estado: 'REVISION_MANUAL',
      motivo: 'ARCHIVO_INVALIDO',
    });
    expect(demasiadoGrande).toMatchObject({
      estado: 'REVISION_MANUAL',
      motivo: 'ARCHIVO_INVALIDO',
    });
  });

  it('ofrece revisión manual si el proveedor de IA falla', async () => {
    const extraer = jest.fn<Promise<PropuestaFactura>, [ArchivoFactura]>();
    extraer.mockRejectedValue(new Error('timeout simulado'));
    const { casoUso } = crearCasoUso(extraer);

    const resultado = await casoUso.ejecutar(archivoValido);

    expect(resultado).toMatchObject({
      estado: 'REVISION_MANUAL',
      requiereConfirmacionManual: true,
      motivo: 'PROVEEDOR_NO_DISPONIBLE',
    });
    if (resultado.estado === 'REVISION_MANUAL') {
      expect(resultado.mensaje).toContain('entrada manual');
    }
  });

  it('ofrece revisión manual si el proveedor no devuelve renglones válidos', async () => {
    const { casoUso } = crearCasoUso(() =>
      Promise.resolve({
        ...propuestaValida,
        renglones: [],
      }),
    );

    const resultado = await casoUso.ejecutar(archivoValido);

    expect(resultado).toMatchObject({
      estado: 'REVISION_MANUAL',
      motivo: 'SIN_RENGLONES',
    });
  });
});
