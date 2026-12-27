import { SetMetadata } from '@nestjs/common';
import { type RolUsuario } from '../../domain';

/** Clave de metadata de los roles permitidos en un endpoint. */
export const ROLES_KEY = 'rolesPermitidos';

/**
 * Declara los roles autorizados para un endpoint (HU-01).
 * Ejemplo: `@Roles('ADMIN')` responde 403 a compradores.
 */
export const Roles = (
  ...roles: RolUsuario[]
): MethodDecorator & ClassDecorator => SetMetadata(ROLES_KEY, roles);
