import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';
import { GlobalExceptionFilter } from './../src/presentation/filters/http-exception.filter';

interface ProductoRespuesta {
  id: string;
  ean: string | null;
  nombre: string;
  marca: string;
  presentacion: string;
  unidad: string;
  activo: boolean;
}

interface ProductosRespuesta {
  items: ProductoRespuesta[];
  total: number;
}

interface ErrorRespuesta {
  statusCode: number;
  message: string | string[];
  error: string;
  timestamp: string;
  path: string;
}

describe('ProductosController (e2e) - HU-02', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: true,
        transformOptions: { enableImplicitConversion: true },
      }),
    );
    app.useGlobalFilters(new GlobalExceptionFilter());
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('GET /api/productos devuelve solo los productos activos del seed ordenados', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/productos')
      .expect(200);
    const body = res.body as ProductosRespuesta;

    expect(body.total).toBe(5);
    expect(body.items.map((producto) => producto.nombre)).toEqual([
      'Aceite',
      'Arroz',
      'Azúcar',
      'Huevos AA',
      'Leche',
    ]);
    expect(body.items.every((producto) => producto.activo)).toBe(true);
  });

  it('busca por nombre sin distinguir mayúsculas ni acentos', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/productos')
      .query({ q: 'azucar' })
      .expect(200);
    const body = res.body as ProductosRespuesta;

    expect(body.total).toBe(1);
    expect(body.items).toEqual([
      expect.objectContaining({
        id: 'prod-azucar',
        nombre: 'Azúcar',
        marca: 'Marca Dulce',
        presentacion: '1 kg',
        unidad: 'KG',
        activo: true,
      }),
    ]);
  });

  it('busca por EAN', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/productos')
      .query({ q: '7700000000059' })
      .expect(200);
    const body = res.body as ProductosRespuesta;

    expect(body.total).toBe(1);
    expect(body.items[0].id).toBe('prod-huevos');
  });

  it('devuelve lista vacía sin sustitutos cuando no hay coincidencias', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/productos')
      .query({ q: 'arroz diana' })
      .expect(200);

    expect(res.body).toEqual({ items: [], total: 0 });
  });

  it('responde 400 con el formato estándar si q supera 100 caracteres', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/productos')
      .query({ q: 'a'.repeat(101) })
      .expect(400);
    const body = res.body as ErrorRespuesta;

    expect(body.statusCode).toBe(400);
    expect(body.error).toBe('Bad Request');
    expect(Array.isArray(body.message)).toBe(true);
    expect(typeof body.timestamp).toBe('string');
    expect(body.path.startsWith('/api/productos')).toBe(true);
  });
});
