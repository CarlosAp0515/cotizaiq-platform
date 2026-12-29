import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { validateEnvironment } from './infrastructure/config/env.validation';
import { HealthModule } from './health.module';
import { ProductosModule } from './productos.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate: validateEnvironment,
      envFilePath: ['.env', '.env.example'],
    }),
    HealthModule,
    ProductosModule,
  ],
})
export class AppModule {}
