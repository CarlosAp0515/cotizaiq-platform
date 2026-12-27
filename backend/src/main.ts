import { NestFactory } from '@nestjs/core';
import { Logger, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { GlobalExceptionFilter } from './presentation/filters/http-exception.filter';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModule);

  const configService = app.get(ConfigService);
  const port = configService.get<number>('PORT', 3000);

  // Global prefix for all API endpoints
  app.setGlobalPrefix('api');

  // CORS enablement for frontend
  app.enableCors({
    origin: configService.get<string>('FRONTEND_URL', 'http://localhost:5173'),
    credentials: true,
  });

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // Global exception filter for consistent error formats
  app.useGlobalFilters(new GlobalExceptionFilter());

  // Swagger / OpenAPI documentation configuration
  const swaggerConfig = new DocumentBuilder()
    .setTitle('CotizaIQ API')
    .setDescription(
      'Documentación de la API de CotizaIQ - Plataforma de optimización de compras y comparación de canastas en supermercados de Barranquilla.',
    )
    .setVersion('0.1.0')
    .addTag('Health', 'Verificación de estado operativo del servicio')
    .addTag(
      'Facturas IA',
      'Extracción asistida de renglones de facturas sintéticas o anonimizada (HU-13)',
    )
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Ingrese el token JWT obtenido al iniciar sesión',
      },
      'JWT-auth',
    )
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('docs', app, document, {
    customSiteTitle: 'CotizaIQ API Docs',
  });

  await app.listen(port);
  logger.log(`🚀 CotizaIQ backend running on: http://localhost:${port}/api`);
  logger.log(
    `📚 Swagger documentation available at: http://localhost:${port}/docs`,
  );
}

bootstrap().catch((err) => {
  console.error('Fatal error during bootstrap:', err);
  process.exit(1);
});
