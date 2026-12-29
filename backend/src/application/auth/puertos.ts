import { Usuario } from '../../domain';

/**
 * Puertos (interfaces) que la capa de autenticación necesita y que la
 * infraestructura implementa. La aplicación no conoce el concreto.
 */

export interface PayloadToken {
  sub: string;
  email: string;
  rol: string;
}

export interface IUserRepository {
  findByEmail(email: string): Promise<Usuario | null>;
  findById(id: string): Promise<Usuario | null>;
  save(usuario: Usuario): Promise<Usuario>;
}

export interface IPasswordHasher {
  hash(plain: string): Promise<string>;
  compare(plain: string, hash: string): Promise<boolean>;
}

export interface ITokenService {
  readonly expiresInSeconds: number;
  sign(payload: PayloadToken): Promise<string>;
  verify(token: string): Promise<PayloadToken>;
}

export const USER_REPOSITORY = Symbol('USER_REPOSITORY');
export const PASSWORD_HASHER = Symbol('PASSWORD_HASHER');
export const TOKEN_SERVICE = Symbol('TOKEN_SERVICE');
