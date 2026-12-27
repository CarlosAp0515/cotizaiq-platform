import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { TOKEN_SERVICE, type ITokenService } from '../../../application';
import { PUBLIC_KEY } from '../auth-public.decorator';
import { type RequestAutenticado } from '../auth.types';

/**
 * Guard global de autenticación (HU-01).
 *
 * Valida `Authorization: Bearer <token>` contra el servicio de tokens y
 * adjunta el payload a `request.user`. Las rutas marcadas con `@Public()`
 * (registro, login, health) no exigen token.
 */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    @Inject(TOKEN_SERVICE)
    private readonly tokenService: ITokenService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const esPublica = this.reflector.getAllAndOverride<boolean>(PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (esPublica) {
      return true;
    }

    const request = context.switchToHttp().getRequest<RequestAutenticado>();
    const [esquema, token] = (request.headers.authorization ?? '').split(' ');

    if (esquema !== 'Bearer' || !token) {
      throw new UnauthorizedException(
        'Debes iniciar sesión para acceder a este recurso.',
      );
    }

    try {
      request.user = await this.tokenService.verify(token);
      return true;
    } catch {
      throw new UnauthorizedException('Token inválido o expirado.');
    }
  }
}
