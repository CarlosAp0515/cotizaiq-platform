import { Injectable } from '@nestjs/common';
import { Usuario } from '../../domain';
import { IUserRepository } from '../../application';

/**
 * Repositorio de usuarios en memoria.
 *
 * NOTA (HU-01 depende de HT-04 #5): la persistencia definitiva llegará con
 * Prisma/PostgreSQL en el issue #5. Este adaptador permite implementar y probar
 * el flujo de autenticación completo hoy sin bloquearse, detrás del mismo
 * puerto `IUserRepository`. Cuando #5 esté listo, se sustituye por el adaptador
 * Prisma sin tocar la capa de aplicación ni la de presentación.
 */
@Injectable()
export class InMemoryUserRepository implements IUserRepository {
  private readonly usuarios = new Map<string, Usuario>();

  findByEmail(email: string): Promise<Usuario | null> {
    for (const usuario of this.usuarios.values()) {
      if (usuario.email === email) {
        return Promise.resolve({ ...usuario });
      }
    }
    return Promise.resolve(null);
  }

  findById(id: string): Promise<Usuario | null> {
    const usuario = this.usuarios.get(id);
    return Promise.resolve(usuario ? { ...usuario } : null);
  }

  save(usuario: Usuario): Promise<Usuario> {
    this.usuarios.set(usuario.id, { ...usuario });
    return Promise.resolve({ ...usuario });
  }

  /** Inserta un usuario directamente (usado por el seed de admin). */
  seed(usuario: Usuario): void {
    this.usuarios.set(usuario.id, { ...usuario });
  }
}
