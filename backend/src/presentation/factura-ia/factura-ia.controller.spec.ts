import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import { Test, TestingModule } from '@nestjs/testing';
import { UnprocessableEntityException } from '@nestjs/common';
import { EXTRAER_FACTURA_USE_CASE } from '../../application/factura-ia/proveedor-extraccion-factura.port';
import type { ExtraerFacturaUseCasePort } from '../../application/factura-ia/extraer-factura.usecase.port';
import type {
  ArchivoFactura,
  ResultadoExtraccionFactura,
} from '../../domain/factura-ia/factura-ia.entity';
import { ExtraerFacturaDto } from './dto/extraer-factura.dto';
import { FacturaIaController } from './factura-ia.controller';

const CONTENIDO_BASE64 = 'aW1hZ2VuLWRlLWZhY3R1cmEtZGUtanVlZ28=';

const propuestaLista: Extract<
  ResultadoExtraccionFactura,
  { estado: 'PROPUESTA_LISTA' }
> = {
  estado: 'PROPUESTA_LISTA',
  requiereConfirmacionManual: true,
  propuesta: {
    proveedor: 'gemini',
    modelo: 'modelo-simulado',
    renglones: [
      {
        descripcion: 'Arroz 1 kg',
        cantidad: 1,
        precioUnitarioCop: 4900,
        confianza: 0.95,
      },
    ],
  },
};

describe('FacturaIaController (HU-13)', () => {
  let controller: FacturaIaController;
  let ejecutar: jest.Mock<
    Promise<ResultadoExtraccionFactura>,
    [ArchivoFactura]
  >;

  beforeEach(async () => {
    ejecutar = jest.fn<Promise<ResultadoExtraccionFactura>, [ArchivoFactura]>();

    const useCase: ExtraerFacturaUseCasePort = { ejecutar };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [FacturaIaController],
      providers: [
        {
          provide: EXTRAER_FACTURA_USE_CASE,
          useValue: useCase,
        },
      ],
    }).compile();

    controller = module.get<FacturaIaController>(FacturaIaController);
  });

  function cuerpoValido(): ExtraerFacturaDto {
    return plainToInstance(ExtraerFacturaDto, {
      nombre: 'factura-ejemplo.png',
      mimeType: 'image/png',
      contenidoBase64: CONTENIDO_BASE64,
    });
  }

  it('debe estar definido', () => {
    expect(controller).toBeDefined();
  });

  it('devuelve la propuesta exigiendo confirmación manual y arma el archivo con tamaño real', async () => {
    ejecutar.mockResolvedValue(propuestaLista);

    const respuesta = await controller.extraer(cuerpoValido());

    expect(ejecutar).toHaveBeenCalledTimes(1);
    expect(ejecutar.mock.calls[0][0]).toEqual({
      nombre: 'factura-ejemplo.png',
      mimeType: 'image/png',
      tamanoBytes: Buffer.byteLength(CONTENIDO_BASE64, 'base64'),
      contenidoBase64: CONTENIDO_BASE64,
    });
    expect(respuesta).toEqual(propuestaLista);
  });

  it('traduce la caída del proveedor a revisión manual con mensaje claro', async () => {
    ejecutar.mockResolvedValue({
      estado: 'REVISION_MANUAL',
      requiereConfirmacionManual: true,
      motivo: 'PROVEEDOR_NO_DISPONIBLE',
      mensaje:
        'El servicio de IA no está disponible en este momento. Puedes continuar con la entrada manual.',
    });

    const respuesta = await controller.extraer(cuerpoValido());

    expect(respuesta.estado).toBe('REVISION_MANUAL');
    expect(respuesta.requiereConfirmacionManual).toBe(true);
    expect(respuesta.motivo).toBe('PROVEEDOR_NO_DISPONIBLE');
    expect(respuesta.mensaje).toContain('entrada manual');
    expect(respuesta.propuesta).toBeUndefined();
  });

  it('responde 422 cuando el archivo es inválido según el caso de uso', async () => {
    ejecutar.mockResolvedValue({
      estado: 'REVISION_MANUAL',
      requiereConfirmacionManual: true,
      motivo: 'ARCHIVO_INVALIDO',
      mensaje: 'Formato no permitido. Usa JPG, PNG, WEBP o PDF.',
    });

    await expect(controller.extraer(cuerpoValido())).rejects.toThrow(
      UnprocessableEntityException,
    );
    await expect(controller.extraer(cuerpoValido())).rejects.toThrow(
      'Formato no permitido. Usa JPG, PNG, WEBP o PDF.',
    );
  });
});

describe('ExtraerFacturaDto (validación de contrato)', () => {
  function validar(cuerpo: Record<string, unknown>): string[] {
    const errores = validateSync(plainToInstance(ExtraerFacturaDto, cuerpo));
    return errores.flatMap((error) => Object.values(error.constraints ?? {}));
  }

  it('acepta un cuerpo válido con los tipos MIME permitidos', () => {
    expect(
      validar({
        nombre: 'factura-demo.pdf',
        mimeType: 'application/pdf',
        contenidoBase64: CONTENIDO_BASE64,
      }),
    ).toEqual([]);
    expect(
      validar({
        nombre: 'factura-demo.jpg',
        mimeType: 'image/jpeg',
        contenidoBase64: CONTENIDO_BASE64,
      }),
    ).toEqual([]);
  });

  it('rechaza tipos MIME fuera del contrato y contenido que no es Base64', () => {
    const erroresTipo = validar({
      nombre: 'factura-demo.docx',
      mimeType:
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      contenidoBase64: CONTENIDO_BASE64,
    });
    expect(erroresTipo.join(' ')).toContain('Formato no permitido');

    const erroresBase64 = validar({
      nombre: 'factura-demo.png',
      mimeType: 'image/png',
      contenidoBase64: 'no-es-base64!!',
    });
    expect(erroresBase64.length).toBeGreaterThan(0);
  });
});
