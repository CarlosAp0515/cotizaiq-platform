/**
 * Entidad de usuario del dominio (HU-01 — Cuenta, inicio de sesión, roles y permisos).
 *
 * Lógica pura: sin dependencias de frameworks, persistencia ni HTTP.
 */

/** Roles del sistema. El admin se crea por seed, nunca por registro público. */
export type RolUsuario = 'COMPRADOR' | 'ADMIN';

/** Usuario almacenado; incluye el hash de la contraseña (nunca texto plano). */
export interface Usuario {
  id: string;
  email: string;
  /** Hash de la contraseña; jamás se expone fuera de la capa de autenticación. */
  passwordHash: string;
  rol: RolUsuario;
  /** Fecha/hora de creación en ISO 8601 con zona horaria. */
  creadoEn: string;
}

/** Representación pública del usuario, segura para el cliente. */
export interface UsuarioPublico {
  id: string;
  email: string;
  rol: RolUsuario;
  creadoEn: string;
}

/** Proyecta un usuario a su forma pública eliminando datos sensibles. */
export function aUsuarioPublico(usuario: Usuario): UsuarioPublico {
  const { id, email, rol, creadoEn } = usuario;
  return { id, email, rol, creadoEn };
}
