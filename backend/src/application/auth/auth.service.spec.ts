import {
  IPasswordHasher,
  IUserRepository,
  ITokenService,
  PayloadToken,
} from './puertos';
import { AuthService } from './auth.service';
import {
  CredencialesInvalidasError,
  EmailYaRegistradoError,
} from './usuario.errors';
import { Usuario } from '../../domain';

/** Matcher `expect.any(String)` tipado para no introducir `any` en aserciones. */
const cualquierString = (): string => expect.any(String) as string;

/** Repositorio en memoria para pruebas (sin dependencias externas). */
class RepositorioFalso implements IUserRepository {
  private readonly usuarios = new Map<string, Usuario>();

  findByEmail(email: string): Promise<Usuario | null> {
    for (const usuario of this.usuarios.values()) {
      if (usuario.email === email) return Promise.resolve({ ...usuario });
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
}

/** Hash falso determinista para pruebas rápidas. */
class HasherFalso implements IPasswordHasher {
  hash(plain: string): Promise<string> {
    return Promise.resolve(`hash:${plain}`);
  }

  compare(plain: string, hash: string): Promise<boolean> {
    return Promise.resolve(hash === `hash:${plain}`);
  }
}

/** Token falso que solo acepta el formato emitido por sign(). */
class TokenFalso implements ITokenService {
  readonly expiresInSeconds = 3600;

  sign(payload: PayloadToken): Promise<string> {
    return Promise.resolve(
      `token:${payload.sub}:${payload.email}:${payload.rol}`,
    );
  }

  verify(token: string): Promise<PayloadToken> {
    const partes = token.split(':');
    if (partes.length !== 4 || partes[0] !== 'token') {
      return Promise.reject(new Error('token inválido'));
    }
    return Promise.resolve({
      sub: partes[1],
      email: partes[2],
      rol: partes[3],
    });
  }
}

function crearServicio(): {
  servicio: AuthService;
  repositorio: RepositorioFalso;
} {
  const repositorio = new RepositorioFalso();
  const servicio = new AuthService(
    repositorio,
    new HasherFalso(),
    new TokenFalso(),
  );
  return { servicio, repositorio };
}

describe('AuthService (HU-01 — casos de uso de autenticación)', () => {
  describe('registrar', () => {
    it('crea un usuario COMPRADOR con hash y sin texto plano', async () => {
      const { servicio, repositorio } = crearServicio();

      const usuario = await servicio.registrar({
        email: 'comprador@example.com',
        password: 'demo1234',
      });

      expect(usuario).toEqual({
        id: cualquierString(),
        email: 'comprador@example.com',
        rol: 'COMPRADOR',
        creadoEn: cualquierString(),
      });
      expect(usuario).not.toHaveProperty('passwordHash');

      const guardado = await repositorio.findByEmail('comprador@example.com');
      expect(guardado?.passwordHash).toBe('hash:demo1234');
      expect(guardado?.passwordHash).not.toBe('demo1234');
      expect(guardado?.rol).toBe('COMPRADOR');
    });

    it('normaliza el email (minúsculas y espacios)', async () => {
      const { servicio } = crearServicio();

      const usuario = await servicio.registrar({
        email: '  Comprador@Example.COM ',
        password: 'demo1234',
      });

      expect(usuario.email).toBe('comprador@example.com');
    });

    it('rechaza email duplicado con EmailYaRegistradoError', async () => {
      const { servicio } = crearServicio();
      await servicio.registrar({
        email: 'comprador@example.com',
        password: 'demo1234',
      });

      await expect(
        servicio.registrar({
          email: 'comprador@example.com',
          password: 'otraclave1',
        }),
      ).rejects.toThrow(EmailYaRegistradoError);
    });

    it('el duplicado se detecta aunque cambien mayúsculas y espacios', async () => {
      const { servicio } = crearServicio();
      await servicio.registrar({
        email: 'comprador@example.com',
        password: 'demo1234',
      });

      await expect(
        servicio.registrar({
          email: 'COMPRADOR@example.com',
          password: 'otraclave1',
        }),
      ).rejects.toThrow(EmailYaRegistradoError);
    });

    it('el rol ADMIN nunca se asigna por registro público', async () => {
      const { servicio, repositorio } = crearServicio();

      const usuario = await servicio.registrar({
        email: 'intruso@example.com',
        password: 'demo1234',
      });

      expect(usuario.rol).toBe('COMPRADOR');
      const guardado = await repositorio.findById(usuario.id);
      expect(guardado?.rol).toBe('COMPRADOR');
    });
  });

  describe('iniciarSesion', () => {
    it('devuelve token, vigencia y usuario público', async () => {
      const { servicio } = crearServicio();
      await servicio.registrar({
        email: 'comprador@example.com',
        password: 'demo1234',
      });

      const resultado = await servicio.iniciarSesion({
        email: 'comprador@example.com',
        password: 'demo1234',
      });

      expect(resultado.accessToken).toContain('token:');
      expect(resultado.tokenType).toBe('Bearer');
      expect(resultado.expiresInSegundos).toBe(3600);
      expect(resultado.usuario.email).toBe('comprador@example.com');
      expect(resultado.usuario.rol).toBe('COMPRADOR');
      expect(resultado.usuario).not.toHaveProperty('passwordHash');
    });

    it('rechaza contraseña incorrecta con CredencialesInvalidasError', async () => {
      const { servicio } = crearServicio();
      await servicio.registrar({
        email: 'comprador@example.com',
        password: 'demo1234',
      });

      await expect(
        servicio.iniciarSesion({
          email: 'comprador@example.com',
          password: 'clave-mala',
        }),
      ).rejects.toThrow(CredencialesInvalidasError);
    });

    it('usa el mismo mensaje para email inexistente y contraseña incorrecta', async () => {
      const { servicio } = crearServicio();
      await servicio.registrar({
        email: 'comprador@example.com',
        password: 'demo1234',
      });

      const errorPassword = await servicio
        .iniciarSesion({
          email: 'comprador@example.com',
          password: 'clave-mala',
        })
        .catch((e: unknown) => e);
      const errorEmail = await servicio
        .iniciarSesion({
          email: 'nadie@example.com',
          password: 'demo1234',
        })
        .catch((e: unknown) => e);

      expect(errorPassword).toBeInstanceOf(CredencialesInvalidasError);
      expect(errorEmail).toBeInstanceOf(CredencialesInvalidasError);
      expect((errorPassword as Error).message).toBe(
        (errorEmail as Error).message,
      );
      expect((errorPassword as Error).message).toBe(
        'Credenciales incorrectas.',
      );
    });
  });

  describe('obtenerUsuario', () => {
    it('devuelve el usuario público por id', async () => {
      const { servicio } = crearServicio();
      const creada = await servicio.registrar({
        email: 'comprador@example.com',
        password: 'demo1234',
      });

      const usuario = await servicio.obtenerUsuario(creada.id);

      expect(usuario).toEqual(creada);
      expect(usuario).not.toHaveProperty('passwordHash');
    });

    it('devuelve null para un id inexistente', async () => {
      const { servicio } = crearServicio();

      await expect(servicio.obtenerUsuario('id-fantasma')).resolves.toBeNull();
    });
  });
});
