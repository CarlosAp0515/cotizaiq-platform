import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  EXTRAER_FACTURA_USE_CASE,
  PROVEEDOR_EXTRACCION_FACTURA,
} from './application/factura-ia/proveedor-extraccion-factura.port';
import { ExtraerFacturaUseCase } from './application/factura-ia/extraer-factura.usecase';
import type { ProveedorExtraccionFactura } from './application/factura-ia/proveedor-extraccion-factura.port';
import { GeminiFacturaAdapter } from './infrastructure/ia/gemini-factura.adapter';
import { FacturaIaController } from './presentation/factura-ia/factura-ia.controller';

/**
 * Proveedor que falla de forma controlada cuando la IA no está configurada.
 *
 * Permite arrancar la API sin claves de IA: el caso de uso traduce el fallo
 * a REVISION_MANUAL con un mensaje claro (carga manual disponible).
 */
class ProveedorIaNoConfigurado implements ProveedorExtraccionFactura {
  extraer(): Promise<never> {
    return Promise.reject(new Error('El proveedor de IA no está configurado.'));
  }
}

/**
 * Módulo de extracción asistida de facturas (HU-13).
 *
 * El adaptador concreto se elige por configuración (AI_PROVIDER, AI_API_KEY,
 * AI_MODEL) sin exponer la aplicación a Gemini ni a ningún SDK. La API key
 * vive solo en el entorno del servidor y nunca se registra en logs.
 */
@Module({
  controllers: [FacturaIaController],
  providers: [
    {
      provide: PROVEEDOR_EXTRACCION_FACTURA,
      inject: [ConfigService],
      useFactory: (config: ConfigService): ProveedorExtraccionFactura => {
        const proveedor = config.get<string>('AI_PROVIDER');
        const apiKey = config.get<string>('AI_API_KEY');
        const model = config.get<string>('AI_MODEL');

        if (proveedor !== 'gemini' || !apiKey || !model) {
          return new ProveedorIaNoConfigurado();
        }

        return new GeminiFacturaAdapter({ apiKey, model });
      },
    },
    {
      provide: EXTRAER_FACTURA_USE_CASE,
      inject: [PROVEEDOR_EXTRACCION_FACTURA],
      useFactory: (
        proveedor: ProveedorExtraccionFactura,
      ): ExtraerFacturaUseCase => new ExtraerFacturaUseCase(proveedor),
    },
  ],
})
export class FacturaIaModule {}
