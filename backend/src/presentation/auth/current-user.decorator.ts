import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { PayloadToken } from '../../application';
import { RequestAutenticado } from './auth.types';

/**
 * Extrae el payload del token autenticado en el controlador.
 * Uso: `@CurrentUser() usuario: PayloadToken`.
 */
export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext): PayloadToken => {
    const request = context.switchToHttp().getRequest<RequestAutenticado>();
    return request.user as PayloadToken;
  },
);
