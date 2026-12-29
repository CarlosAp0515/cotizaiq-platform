import { ConfigService } from '@nestjs/config';
import { AdminSeeder } from './admin-seeder';
import { IPasswordHasher, IUserRepository } from '../../application';
import { Usuario } from '../../domain';

class RepositorioFalso implements IUserRepository {
  readonly usuarios: Usuario[] = [];

  findByEmail(email: string): Promise<Usuario | null> {
    return Promise.resolve(
      this.usuarios.find((u) => u.email === email) ?? null,
    );
  }

  findById(id: string): Promise<Usuario | null> {
    return Promise.resolve(this.usuarios.find((u) => u.id === id) ?? null);
  }

  save(usuario: Usuario): Promise<Usuario> {
    this.usuarios.push(usuario);
    return Promise.resolve(usuario);
  }
}

class HasherFalso implements IPasswordHasher {
  hash(plain: string): Promise<string> {
    return Promise.resolve(`hash:${plain}`);
  }

  compare(plain: string, hash: string): Promise<boolean> {
    return Promise.resolve(hash === `hash:${plain}`);
  }
}

function crearSeeder(valores: Record<string, string | undefined>): {
  seeder: AdminSeeder;
  repositorio: RepositorioFalso;
} {
  const config = {
    get: (clave: string) => valores[clave],
  } as unknown as ConfigService;
  const repositorio = new RepositorioFalso();
  const seeder = new AdminSeeder(repositorio, new HasherFalso(), config);
  return { seeder, repositorio };
}

describe('AdminSeeder (HU-01 — cuenta ADMIN por seed)', () => {
  it('crea el usuario ADMIN con hash cuando hay email y password en el entorno', async () => {
    const { seeder, repositorio } = crearSeeder({
      ADMIN_EMAIL: ' Admin@Example.COM ',
      ADMIN_PASSWORD: 'clave-admin-secreta',
    });

    await seeder.onModuleInit();

    expect(repositorio.usuarios).toHaveLength(1);
    const admin = repositorio.usuarios[0];
    expect(admin.rol).toBe('ADMIN');
    expect(admin.email).toBe('admin@example.com');
    expect(admin.passwordHash).toBe('hash:clave-admin-secreta');
    expect(admin.passwordHash).not.toBe('clave-admin-secreta');
  });

  it('no duplica el admin si el email ya existe', async () => {
    const { seeder, repositorio } = crearSeeder({
      ADMIN_EMAIL: 'admin@example.com',
      ADMIN_PASSWORD: 'clave-admin-secreta',
    });
    await seeder.onModuleInit();

    await seeder.onModuleInit();

    expect(repositorio.usuarios).toHaveLength(1);
  });

  it('no crea nada si faltan las variables de entorno', async () => {
    const { seeder, repositorio } = crearSeeder({});

    await seeder.onModuleInit();

    expect(repositorio.usuarios).toHaveLength(0);
  });

  it('no crea nada si solo falta la contraseña', async () => {
    const { seeder, repositorio } = crearSeeder({
      ADMIN_EMAIL: 'admin@example.com',
    });

    await seeder.onModuleInit();

    expect(repositorio.usuarios).toHaveLength(0);
  });
});
