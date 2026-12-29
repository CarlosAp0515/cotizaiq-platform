import { SetMetadata } from '@nestjs/common';

/** Clave de metadata de las rutas públicas (sin token). */
export const PUBLIC_KEY = 'esPublica';

/** Marca un endpoint como público: el guard JWT no exige token. */
export const Public = (): MethodDecorator & ClassDecorator =>
  SetMetadata(PUBLIC_KEY, true);
