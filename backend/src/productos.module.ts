import { Module } from '@nestjs/common';
import { PRODUCTOS_SERVICE } from './application';
import { ProductosService } from './infrastructure/productos/productos.service';
import { ProductosController } from './presentation/productos/productos.controller';

@Module({
  controllers: [ProductosController],
  providers: [
    {
      provide: PRODUCTOS_SERVICE,
      useClass: ProductosService,
    },
  ],
  exports: [PRODUCTOS_SERVICE],
})
export class ProductosModule {}
