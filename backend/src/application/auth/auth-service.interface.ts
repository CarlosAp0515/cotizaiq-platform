import { UsuarioPublico } from '../../domain';

/** Entrada del caso de registro. */
export interface RegistroInput {
  email: string;
  password: string;
}

/** Entrada del caso de inicio de sesión. */
export interface LoginInput {
  email: string;
  password: string;
}

/** Respuesta de inicio de sesión según el contrato (LoginResponse). */
export interface LoginResultado {
  accessToken: string;
  tokenType: 'Bearer';
  expiresInSegundos: number;
  usuario: UsuarioPublico;
}

/**
 * Casos de uso de autenticación. Implementación concreta en `auth.service.ts`
 * (capa de aplicación, sin dependencias de frameworks).
 */
export interface IAuthService {
  registrar(input: RegistroInput): Promise<UsuarioPublico>;
  iniciarSesion(input: LoginInput): Promise<LoginResultado>;
  /** Devuelve el usuario público por id; null si no existe. */
  obtenerUsuario(id: string): Promise<UsuarioPublico | null>;
}

export const AUTH_SERVICE = Symbol('AUTH_SERVICE');
