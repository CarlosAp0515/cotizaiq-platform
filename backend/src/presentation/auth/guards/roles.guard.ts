import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../roles.decorator';
import { type RequestAutenticado } from '../auth.types';

/**
 * Guard global de roles (HU-01).
 *
 * Si el endpoint declara roles con `@Roles(...)`, exige que el usuario
 * autenticado tenga uno de ellos; en caso contrario responde 403. Los
 * endpoints sin declarar roles quedan abiertos a cualquier usuario
 * autenticado (la autenticación la garantiza `JwtAuthGuard`).
 */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const roles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!roles || roles.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest<RequestAutenticado>();
    const usuario = request.user;

    if (!usuario) {
      throw new UnauthorizedException(
        'Debes iniciar sesión para acceder a este recurso.',
      );
    }

    if (!roles.includes(usuario.rol)) {
      throw new ForbiddenException(
        'No tienes permisos para realizar esta acción.',
      );
    }

    return true;
  }
}
