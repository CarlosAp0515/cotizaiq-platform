import {
  Controller,
  Get,
  INestApplication,
  ValidationPipe,
} from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AuthModule } from '../../auth.module';
import { HealthModule } from '../../health.module';
import { GlobalExceptionFilter } from '../filters/http-exception.filter';
import { Roles } from './roles.decorator';

/** Forma del error estándar del GlobalExceptionFilter (contrato §1.1). */
interface CuerpoError {
  statusCode: number;
  message: string | string[];
  error: string;
  timestamp: string;
  path: string;
}

/** Forma de `UsuarioPublico` (contrato §3.1). */
interface CuerpoUsuario {
  id: string;
  email: string;
  rol: string;
  creadoEn: string;
}

/** Forma de `LoginResponse` (contrato §3.2). */
interface CuerpoLogin {
  accessToken: string;
  tokenType: 'Bearer';
  expiresInSegundos: number;
  usuario: CuerpoUsuario;
}

const comoError = (r: request.Response): CuerpoError => r.body as CuerpoError;
const comoUsuario = (r: request.Response): CuerpoUsuario =>
  r.body as CuerpoUsuario;
const comoLogin = (r: request.Response): CuerpoLogin => r.body as CuerpoLogin;

/** Matcher `expect.any(String)` tipado para no introducir `any` en aserciones. */
const cualquierString = (): string => expect.any(String) as string;

/** Matcher `expect.objectContaining` tipado para aserciones parciales. */
const conteniendo = <T>(muestra: T): Record<string, unknown> =>
  expect.objectContaining(muestra) as Record<string, unknown>;

/**
 * Controlador auxiliar solo para pruebas: representa cualquier endpoint
 * administrativo (por ejemplo, la futura importación de ofertas) y verifica
 * que `@Roles('ADMIN')` responda 403 a compradores.
 */
@Controller('demo-admin')
class DemoAdminController {
  @Get()
  @Roles('ADMIN')
  recursoAdmin(): Record<string, string> {
    return { acceso: 'admin' };
  }
}

describe('AuthController (HU-01 — registro, login, guards y permisos)', () => {
  let app: INestApplication;

  const ADMIN_EMAIL = 'admin@cotizaiq.test';
  const ADMIN_PASSWORD = 'admin-clave-1';

  beforeAll(async () => {
    // Semilla de admin vía variables de entorno (mismo camino que en producción).
    process.env.ADMIN_EMAIL = ADMIN_EMAIL;
    process.env.ADMIN_PASSWORD = ADMIN_PASSWORD;

    const moduleRef = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({ envFilePath: ['.env.example'], isGlobal: true }),
        HealthModule,
        AuthModule,
      ],
      controllers: [DemoAdminController],
    }).compile();

    app = moduleRef.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: true,
      }),
    );
    app.useGlobalFilters(new GlobalExceptionFilter());
    await app.init();
  });

  afterAll(async () => {
    await app.close();
    delete process.env.ADMIN_EMAIL;
    delete process.env.ADMIN_PASSWORD;
  });

  const http = (): ReturnType<typeof request> =>
    request(app.getHttpServer() as Parameters<typeof request>[0]);

  const registrar = (email: string, password: string) =>
    http().post('/auth/registro').send({ email, password });

  const login = (email: string, password: string) =>
    http().post('/auth/login').send({ email, password });

  const tokenDe = async (email: string, password: string): Promise<string> => {
    const respuesta = await login(email, password);
    return comoLogin(respuesta).accessToken;
  };

  describe('POST /auth/registro', () => {
    it('crea un comprador y nunca devuelve la contraseña', async () => {
      const respuesta = await registrar('comprador@example.com', 'demo1234');

      expect(respuesta.status).toBe(201);
      expect(comoUsuario(respuesta)).toEqual({
        id: cualquierString(),
        email: 'comprador@example.com',
        rol: 'COMPRADOR',
        creadoEn: cualquierString(),
      });
      expect(respuesta.body).not.toHaveProperty('password');
      expect(respuesta.body).not.toHaveProperty('passwordHash');
    });

    it('responde 400 con email inválido', async () => {
      const respuesta = await registrar('no-es-email', 'demo1234');

      expect(respuesta.status).toBe(400);
      const cuerpo = comoError(respuesta);
      expect(cuerpo.statusCode).toBe(400);
      expect(cuerpo.error).toBe('Bad Request');
      expect(Array.isArray(cuerpo.message)).toBe(true);
    });

    it('responde 400 con contraseña menor a 8 caracteres', async () => {
      const respuesta = await registrar('corto@example.com', '1234567');

      expect(respuesta.status).toBe(400);
      expect(comoError(respuesta).error).toBe('Bad Request');
    });

    it('responde 400 si se intenta enviar un rol en el registro', async () => {
      const respuesta = await http().post('/auth/registro').send({
        email: 'intruso@example.com',
        password: 'demo1234',
        rol: 'ADMIN',
      });

      expect(respuesta.status).toBe(400);
      expect(comoError(respuesta).error).toBe('Bad Request');
    });

    it('responde 409 con mensaje claro si el email ya existe', async () => {
      await registrar('duplicado@example.com', 'demo1234');
      const respuesta = await registrar('duplicado@example.com', 'demo1234');

      expect(respuesta.status).toBe(409);
      const cuerpo = comoError(respuesta);
      expect(cuerpo.error).toBe('Conflict');
      expect(cuerpo.message).toBe('El email ya está registrado.');
    });
  });

  describe('POST /auth/login', () => {
    it('devuelve el formato LoginResponse del contrato', async () => {
      await registrar('login@example.com', 'demo1234');

      const respuesta = await login('login@example.com', 'demo1234');

      expect(respuesta.status).toBe(200);
      expect(comoLogin(respuesta)).toEqual({
        accessToken: cualquierString(),
        tokenType: 'Bearer',
        expiresInSegundos: 3600,
        usuario: conteniendo({
          id: cualquierString(),
          email: 'login@example.com',
          rol: 'COMPRADOR',
          creadoEn: cualquierString(),
        }),
      });
    });

    it('responde 401 con el mismo mensaje para contraseña incorrecta', async () => {
      await registrar('clave@example.com', 'demo1234');

      const respuesta = await login('clave@example.com', 'clave-mala');

      expect(respuesta.status).toBe(401);
      const cuerpo = comoError(respuesta);
      expect(cuerpo.statusCode).toBe(401);
      expect(cuerpo.error).toBe('Unauthorized');
      expect(cuerpo.message).toBe('Credenciales incorrectas.');
    });

    it('responde 401 con el mismo mensaje para email inexistente', async () => {
      const respuesta = await login('fantasma@example.com', 'demo1234');

      expect(respuesta.status).toBe(401);
      expect(comoError(respuesta).message).toBe('Credenciales incorrectas.');
    });

    it('responde 400 si faltan campos', async () => {
      const respuesta = await http().post('/auth/login').send({});

      expect(respuesta.status).toBe(400);
      expect(comoError(respuesta).error).toBe('Bad Request');
    });
  });

  describe('GET /auth/perfil (aislamiento entre usuarios)', () => {
    it('responde 401 sin token', async () => {
      const respuesta = await http().get('/auth/perfil');

      expect(respuesta.status).toBe(401);
      expect(comoError(respuesta).message).toBe(
        'Debes iniciar sesión para acceder a este recurso.',
      );
    });

    it('responde 401 con token inválido', async () => {
      const respuesta = await http()
        .get('/auth/perfil')
        .set('Authorization', 'Bearer no-sirve');

      expect(respuesta.status).toBe(401);
      expect(comoError(respuesta).message).toBe('Token inválido o expirado.');
    });

    it('devuelve solo los datos del usuario dueño del token', async () => {
      await registrar('usuario-a@example.com', 'demo1234');
      await registrar('usuario-b@example.com', 'demo1234');
      const tokenA = await tokenDe('usuario-a@example.com', 'demo1234');
      const tokenB = await tokenDe('usuario-b@example.com', 'demo1234');

      const perfilA = await http()
        .get('/auth/perfil')
        .set('Authorization', `Bearer ${tokenA}`);
      const perfilB = await http()
        .get('/auth/perfil')
        .set('Authorization', `Bearer ${tokenB}`);

      expect(perfilA.status).toBe(200);
      const cuerpoA = comoUsuario(perfilA);
      const cuerpoB = comoUsuario(perfilB);
      expect(cuerpoA.email).toBe('usuario-a@example.com');
      expect(cuerpoB.email).toBe('usuario-b@example.com');

      // Cada usuario ve exclusivamente su propia información.
      expect(Object.keys(cuerpoA).sort()).toEqual([
        'creadoEn',
        'email',
        'id',
        'rol',
      ]);
      expect(cuerpoA.id).not.toBe(cuerpoB.id);
      expect(cuerpoA).not.toHaveProperty('passwordHash');
    });
  });

  describe('guards: autenticación y roles (HU-01)', () => {
    it('las rutas protegidas responden 401 sin token', async () => {
      const respuesta = await http().get('/demo-admin');

      expect(respuesta.status).toBe(401);
    });

    it('un comprador recibe 403 en un endpoint de admin', async () => {
      await registrar('comprador-rol@example.com', 'demo1234');
      const token = await tokenDe('comprador-rol@example.com', 'demo1234');

      const respuesta = await http()
        .get('/demo-admin')
        .set('Authorization', `Bearer ${token}`);

      expect(respuesta.status).toBe(403);
      const cuerpo = comoError(respuesta);
      expect(cuerpo.statusCode).toBe(403);
      expect(cuerpo.error).toBe('Forbidden');
      expect(cuerpo.message).toBe(
        'No tienes permisos para realizar esta acción.',
      );
    });

    it('el admin del seed puede acceder a endpoints de admin', async () => {
      const token = await tokenDe(ADMIN_EMAIL, ADMIN_PASSWORD);

      const respuesta = await http()
        .get('/demo-admin')
        .set('Authorization', `Bearer ${token}`);

      expect(respuesta.status).toBe(200);
      expect(respuesta.body).toEqual({ acceso: 'admin' });

      const perfil = await http()
        .get('/auth/perfil')
        .set('Authorization', `Bearer ${token}`);
      const cuerpoPerfil = comoUsuario(perfil);
      expect(cuerpoPerfil.rol).toBe('ADMIN');
      expect(cuerpoPerfil.email).toBe(ADMIN_EMAIL);
    });
  });

  describe('rutas públicas', () => {
    it('GET /health sigue siendo público sin token', async () => {
      const respuesta = await http().get('/health');

      expect(respuesta.status).toBe(200);
      expect(respuesta.body).toHaveProperty('status', 'ok');
    });

    it('POST /auth/registro y /auth/login no exigen token', async () => {
      const registro = await registrar('publico@example.com', 'demo1234');
      const loginRespuesta = await login('publico@example.com', 'demo1234');

      expect(registro.status).toBe(201);
      expect(loginRespuesta.status).toBe(200);
    });
  });
});
