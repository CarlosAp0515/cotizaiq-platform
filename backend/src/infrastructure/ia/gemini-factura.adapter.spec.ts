import type { ArchivoFactura } from '../../domain/factura-ia/factura-ia.entity';
import {
  GeminiFacturaAdapter,
  type FetchFacturaIa,
  type RespuestaHttpIa,
} from './gemini-factura.adapter';

const archivoFactura: ArchivoFactura = {
  nombre: 'factura-sintetica.pdf',
  mimeType: 'application/pdf',
  tamanoBytes: 2048,
  contenidoBase64: 'JVBERi1mYWN0dXJhLWRlLWVqZW1wbG8=',
};

function respuestaConTexto(
  texto: string,
  ok = true,
  status = 200,
): RespuestaHttpIa {
  const cuerpo = JSON.stringify({
    candidates: [
      {
        content: {
          parts: [{ text: texto }],
        },
      },
    ],
  });
  return {
    ok,
    status,
    text: () => Promise.resolve(cuerpo),
  };
}

describe('GeminiFacturaAdapter (HU-13)', () => {
  it('envía la factura en memoria al endpoint configurado y parsea los renglones', async () => {
    const llamadas: Array<{
      url: string;
      init: Parameters<FetchFacturaIa>[1];
    }> = [];
    const fetchImpl: FetchFacturaIa = (url, init) => {
      llamadas.push({ url, init });
      return Promise.resolve(
        respuestaConTexto(
          '```json\n' +
            JSON.stringify({
              renglones: [
                {
                  descripcion: '  Arroz 1 kg  ',
                  cantidad: 1,
                  precioUnitarioCop: 4900,
                  confianza: 0.95,
                },
                {
                  descripcion: 'Aceite 1 L',
                  cantidad: 2,
                  precioUnitarioCop: 11900,
                  confianza: 0.9,
                },
                {
                  descripcion: 'Renglón sin cantidad válida',
                  cantidad: 0,
                  precioUnitarioCop: 1000,
                  confianza: 0.5,
                },
              ],
            }) +
            '\n```',
        ),
      );
    };

    const adapter = new GeminiFacturaAdapter({
      apiKey: 'clave-de-prueba-no-real',
      model: 'gemini-modelo-demo',
      baseUrl: 'https://ia.example.test/v1beta/',
      fetchImpl,
    });

    const propuesta = await adapter.extraer(archivoFactura);

    expect(llamadas).toHaveLength(1);
    expect(llamadas[0]?.url).toBe(
      'https://ia.example.test/v1beta/models/gemini-modelo-demo:generateContent',
    );
    expect(llamadas[0]?.init.headers['x-goog-api-key']).toBe(
      'clave-de-prueba-no-real',
    );
    expect(llamadas[0]?.init.headers['Content-Type']).toBe('application/json');
    expect(llamadas[0]?.init.body).not.toContain('clave-de-prueba-no-real');
    const cuerpo = JSON.parse(llamadas[0]?.init.body ?? '{}') as {
      contents?: Array<{
        parts?: Array<{
          inline_data?: { mime_type?: string; data?: string };
        }>;
      }>;
    };
    const parteArchivo = cuerpo.contents?.[0]?.parts?.find(
      (part) => part.inline_data !== undefined,
    );
    expect(parteArchivo?.inline_data).toEqual({
      mime_type: 'application/pdf',
      data: archivoFactura.contenidoBase64,
    });

    expect(propuesta).toEqual({
      proveedor: 'gemini',
      modelo: 'gemini-modelo-demo',
      renglones: [
        {
          descripcion: 'Arroz 1 kg',
          cantidad: 1,
          precioUnitarioCop: 4900,
          confianza: 0.95,
        },
        {
          descripcion: 'Aceite 1 L',
          cantidad: 2,
          precioUnitarioCop: 11900,
          confianza: 0.9,
        },
      ],
    });
  });

  it('rechaza respuestas HTTP no exitosas sin exponer la API key', async () => {
    const adapter = new GeminiFacturaAdapter({
      apiKey: 'clave-secreta-simulada',
      model: 'gemini-modelo-demo',
      fetchImpl: () => Promise.resolve(respuestaConTexto('error', false, 429)),
    });

    await expect(adapter.extraer(archivoFactura)).rejects.toThrow(
      'estado HTTP 429',
    );
    try {
      await adapter.extraer(archivoFactura);
    } catch (error) {
      expect(error).toBeInstanceOf(Error);
      expect((error as Error).message).not.toContain('clave-secreta-simulada');
    }
  });

  it('rechaza respuestas sin JSON válido o sin texto del modelo', async () => {
    const adapterJsonInvalido = new GeminiFacturaAdapter({
      apiKey: 'clave-de-prueba',
      model: 'gemini-modelo-demo',
      fetchImpl: () => Promise.resolve(respuestaConTexto('esto no es JSON')),
    });
    await expect(adapterJsonInvalido.extraer(archivoFactura)).rejects.toThrow(
      'JSON válido',
    );

    const adapterSinTexto = new GeminiFacturaAdapter({
      apiKey: 'clave-de-prueba',
      model: 'gemini-modelo-demo',
      fetchImpl: () =>
        Promise.resolve({
          ok: true,
          status: 200,
          text: () => Promise.resolve(JSON.stringify({ candidates: [] })),
        }),
    });
    await expect(adapterSinTexto.extraer(archivoFactura)).rejects.toThrow(
      'no contiene texto',
    );
  });

  it('exige API key y modelo al construir el adaptador', () => {
    expect(
      () =>
        new GeminiFacturaAdapter({
          apiKey: '   ',
          model: 'gemini-modelo-demo',
        }),
    ).toThrow('API key');
    expect(
      () =>
        new GeminiFacturaAdapter({
          apiKey: 'clave-de-prueba',
          model: '',
        }),
    ).toThrow('modelo');
  });
});
