import 'reflect-metadata';
import { validateEnvironment } from './env.validation';

const SECRETO_VALIDO = 's'.repeat(40);

const BASE_DEV = {
  NODE_ENV: 'development',
  PORT: 3000,
};

describe('validateEnvironment (HU-14 — secretos en despliegue)', () => {
  it('acepta la configuración mínima de desarrollo sin JWT_SECRET', () => {
    expect(() => validateEnvironment(BASE_DEV)).not.toThrow();
  });

  it('acepta variables opcionales de admin y de IA sin valores reales', () => {
    expect(() =>
      validateEnvironment({
        ...BASE_DEV,
        ADMIN_EMAIL: 'admin@example.com',
        ADMIN_PASSWORD: 'cambio-en-produccion',
        AI_PROVIDER: 'gemini',
        AI_MODEL: 'modelo-simulado',
      }),
    ).not.toThrow();
  });

  it('rechaza NODE_ENV y PORT fuera de contrato', () => {
    expect(() =>
      validateEnvironment({ ...BASE_DEV, NODE_ENV: 'staging' }),
    ).toThrow();
    expect(() => validateEnvironment({ ...BASE_DEV, PORT: 0 })).toThrow();
    expect(() => validateEnvironment({ ...BASE_DEV, PORT: 70_000 })).toThrow();
  });

  it('exige JWT_SECRET presente y largo en production', () => {
    expect(() =>
      validateEnvironment({ NODE_ENV: 'production', PORT: 3000 }),
    ).toThrow(/JWT_SECRET es obligatorio/);

    expect(() =>
      validateEnvironment({
        NODE_ENV: 'production',
        PORT: 3000,
        JWT_SECRET: 'corto',
      }),
    ).toThrow(/al menos 32 caracteres/);
  });

  it('acepta production con un secreto largo y único', () => {
    expect(() =>
      validateEnvironment({
        NODE_ENV: 'production',
        PORT: 3000,
        JWT_SECRET: SECRETO_VALIDO,
        FRONTEND_URL: 'https://cotizaiq.example.com',
      }),
    ).not.toThrow();
  });

  it('rechaza el secreto de desarrollo commiteado en production', () => {
    expect(() =>
      validateEnvironment({
        NODE_ENV: 'production',
        PORT: 3000,
        JWT_SECRET: 'cotizaiq-dev-secret-replace-in-production',
      }),
    ).toThrow(/JWT_SECRET/);
  });
});
