import { ConfigModule } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import {
  EXTRAER_FACTURA_USE_CASE,
  PROVEEDOR_EXTRACCION_FACTURA,
} from './application/factura-ia/proveedor-extraccion-factura.port';
import type { ExtraerFacturaUseCasePort } from './application/factura-ia/extraer-factura.usecase.port';
import type { ProveedorExtraccionFactura } from './application/factura-ia/proveedor-extraccion-factura.port';
import type { ArchivoFactura } from './domain/factura-ia/factura-ia.entity';
import { GeminiFacturaAdapter } from './infrastructure/ia/gemini-factura.adapter';
import { FacturaIaModule } from './factura-ia.module';

const archivoValido: ArchivoFactura = {
  nombre: 'factura-ejemplo.png',
  mimeType: 'image/png',
  tamanoBytes: Buffer.byteLength('aW1hZ2VuLWRlLWZhY3R1cmE=', 'base64'),
  contenidoBase64: 'aW1hZ2VuLWRlLWZhY3R1cmE=',
};

async function compilar(
  variables: Record<string, string | undefined>,
): Promise<TestingModule> {
  return Test.createTestingModule({
    imports: [
      // ConfigModule global permite que FacturaIaModule inyecte ConfigService
      // igual que en AppModule, sin claves reales en las pruebas.
      ConfigModule.forRoot({
        isGlobal: true,
        load: [() => variables],
      }),
      FacturaIaModule,
    ],
  }).compile();
}

describe('FacturaIaModule (integración de HU-13)', () => {
  it('sin configuración de IA responde revisión manual sin romper el arranque', async () => {
    const module = await compilar({});

    const proveedor = module.get<ProveedorExtraccionFactura>(
      PROVEEDOR_EXTRACCION_FACTURA,
    );
    const casoUso = module.get<ExtraerFacturaUseCasePort>(
      EXTRAER_FACTURA_USE_CASE,
    );

    const resultado = await casoUso.ejecutar(archivoValido);

    expect(proveedor).not.toBeInstanceOf(GeminiFacturaAdapter);
    expect(resultado.estado).toBe('REVISION_MANUAL');
    expect(resultado).toMatchObject({
      motivo: 'PROVEEDOR_NO_DISPONIBLE',
      requiereConfirmacionManual: true,
    });
    if (resultado.estado === 'REVISION_MANUAL') {
      expect(resultado.mensaje).toContain('entrada manual');
    }
  });

  it('con configuración Gemini completa usa el adaptador real', async () => {
    const module = await compilar({
      AI_PROVIDER: 'gemini',
      AI_API_KEY: 'clave-simulada',
      AI_MODEL: 'modelo-simulado',
    });

    const proveedor = module.get<ProveedorExtraccionFactura>(
      PROVEEDOR_EXTRACCION_FACTURA,
    );

    // Solo se verifica la selección del adaptador; no hay llamadas de red
    // en la construcción ni en las pruebas de este módulo.
    expect(proveedor).toBeInstanceOf(GeminiFacturaAdapter);
  });
});
