import type { ProveedorExtraccionFactura } from '../../application/factura-ia/proveedor-extraccion-factura.port';
import type {
  ArchivoFactura,
  PropuestaFactura,
  RenglonFacturaPropuesto,
} from '../../domain/factura-ia/factura-ia.entity';

export interface RespuestaHttpIa {
  ok: boolean;
  status: number;
  text(): Promise<string>;
}

export type FetchFacturaIa = (
  url: string,
  init: {
    method: 'POST';
    headers: Record<string, string>;
    body: string;
    signal: AbortSignal;
  },
) => Promise<RespuestaHttpIa>;

export interface GeminiFacturaConfig {
  apiKey: string;
  model: string;
  baseUrl?: string;
  timeoutMs?: number;
  /** Inyectable para pruebas; por defecto usa fetch global. */
  fetchImpl?: FetchFacturaIa;
}

const GEMINI_BASE_URL = 'https://generativelanguage.googleapis.com/v1beta';
const DEFAULT_TIMEOUT_MS = 20_000;

const PROMPT_EXTRACCION = [
  'Eres un asistente que extrae los renglones de una factura de compra de alimentos.',
  'La factura es sintética o está anonimizada; no debes buscar ni devolver datos personales.',
  'Devuelve únicamente JSON válido con la forma:',
  '{"renglones":[{"descripcion":"texto del producto","cantidad":1,"precioUnitarioCop":5200,"confianza":0.9}]}',
  'Reglas:',
  '- descripcion: nombre del producto tal como aparece, sin inventar marca ni presentación.',
  '- cantidad: entero positivo; si no es legible usa 1 y baja la confianza.',
  '- precioUnitarioCop: entero positivo en pesos colombianos si aparece; si no es legible usa null.',
  '- confianza: número entre 0 y 1 según tu certeza.',
  '- No agregues productos que no aparezcan en la factura ni texto fuera del JSON.',
].join('\n');

function esRegistro(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === 'object' && valor !== null;
}

function esArreglo(valor: unknown): valor is unknown[] {
  return Array.isArray(valor);
}

function limpiarFences(texto: string): string {
  return texto
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
}

const fetchFacturaPorDefecto: FetchFacturaIa = async (url, init) => {
  const response = await fetch(url, init);
  return {
    ok: response.ok,
    status: response.status,
    text: () => response.text(),
  };
};

/**
 * Adaptador de infraestructura para Gemini (Google AI).
 *
 * Envía la factura en memoria como contenido inline; no escribe archivos ni
 * registra su contenido. La API key viaja en el encabezado de la solicitud
 * del servidor, nunca en el frontend ni en logs.
 */
export class GeminiFacturaAdapter implements ProveedorExtraccionFactura {
  private readonly apiKey: string;
  private readonly model: string;
  private readonly baseUrl: string;
  private readonly timeoutMs: number;
  private readonly fetchImpl: FetchFacturaIa;

  constructor(config: GeminiFacturaConfig) {
    if (!config.apiKey || config.apiKey.trim().length === 0) {
      throw new Error('GeminiFacturaAdapter requiere una API key configurada.');
    }
    if (!config.model || config.model.trim().length === 0) {
      throw new Error('GeminiFacturaAdapter requiere un modelo configurado.');
    }
    this.apiKey = config.apiKey.trim();
    this.model = config.model.trim();
    this.baseUrl = (config.baseUrl ?? GEMINI_BASE_URL).replace(/\/+$/, '');
    this.timeoutMs = Math.max(1, config.timeoutMs ?? DEFAULT_TIMEOUT_MS);
    this.fetchImpl = config.fetchImpl ?? fetchFacturaPorDefecto;
  }

  async extraer(archivo: ArchivoFactura): Promise<PropuestaFactura> {
    const url = `${this.baseUrl}/models/${encodeURIComponent(this.model)}:generateContent`;
    const body = {
      contents: [
        {
          role: 'user',
          parts: [
            { text: PROMPT_EXTRACCION },
            {
              inline_data: {
                mime_type: archivo.mimeType,
                data: archivo.contenidoBase64,
              },
            },
          ],
        },
      ],
      generationConfig: {
        response_mime_type: 'application/json',
        temperature: 0.1,
      },
    };

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeoutMs);

    let respuesta: RespuestaHttpIa;
    try {
      respuesta = await this.fetchImpl(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': this.apiKey,
        },
        body: JSON.stringify(body),
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timeoutId);
    }

    if (!respuesta.ok) {
      throw new Error(
        `El proveedor de IA respondió con estado HTTP ${respuesta.status}.`,
      );
    }

    let respuestaJson: unknown;
    try {
      respuestaJson = JSON.parse(await respuesta.text()) as unknown;
    } catch {
      throw new Error('El proveedor de IA devolvió una respuesta no JSON.');
    }

    const textoModelo = this.obtenerTextoModelo(respuestaJson);
    if (!textoModelo) {
      throw new Error('La respuesta del proveedor de IA no contiene texto.');
    }

    let datos: unknown;
    try {
      datos = JSON.parse(limpiarFences(textoModelo)) as unknown;
    } catch {
      throw new Error('El contenido devuelto por la IA no es JSON válido.');
    }

    return {
      proveedor: 'gemini',
      modelo: this.model,
      renglones: this.parsearRenglones(datos),
    };
  }

  private obtenerTextoModelo(respuestaJson: unknown): string | null {
    if (!esRegistro(respuestaJson)) return null;
    const candidates = respuestaJson.candidates;
    if (!esArreglo(candidates) || candidates.length === 0) return null;

    const firstCandidate: unknown = candidates[0];
    if (!esRegistro(firstCandidate)) return null;
    const content = firstCandidate.content;
    if (!esRegistro(content)) return null;
    const parts = content.parts;
    if (!esArreglo(parts)) return null;

    for (const part of parts) {
      if (esRegistro(part) && typeof part.text === 'string') {
        return part.text;
      }
    }
    return null;
  }

  private parsearRenglones(datos: unknown): RenglonFacturaPropuesto[] {
    if (!esRegistro(datos)) {
      throw new Error('La respuesta de la IA no tiene la estructura esperada.');
    }
    const rawRenglones = datos.renglones;
    if (!esArreglo(rawRenglones)) {
      throw new Error(
        'La respuesta de la IA no contiene la lista de renglones.',
      );
    }

    const renglones: RenglonFacturaPropuesto[] = [];
    for (const item of rawRenglones) {
      if (!esRegistro(item)) continue;
      const descripcion =
        typeof item.descripcion === 'string' ? item.descripcion.trim() : '';
      if (descripcion.length === 0) continue;

      const cantidad =
        typeof item.cantidad === 'number' &&
        Number.isInteger(item.cantidad) &&
        item.cantidad >= 1
          ? item.cantidad
          : null;
      const confianza =
        typeof item.confianza === 'number' &&
        Number.isFinite(item.confianza) &&
        item.confianza >= 0 &&
        item.confianza <= 1
          ? item.confianza
          : null;
      if (cantidad === null || confianza === null) continue;

      const precioUnitarioCop =
        typeof item.precioUnitarioCop === 'number' &&
        Number.isInteger(item.precioUnitarioCop) &&
        item.precioUnitarioCop >= 0
          ? item.precioUnitarioCop
          : null;

      renglones.push({
        descripcion,
        cantidad,
        precioUnitarioCop,
        confianza,
      });
    }
    return renglones;
  }
}
