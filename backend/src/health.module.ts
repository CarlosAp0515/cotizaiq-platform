import { Module } from '@nestjs/common';
import { HEALTH_SERVICE } from './application';
import { HealthService } from './infrastructure/health/health.service';
import { HealthController } from './presentation/health/health.controller';

@Module({
  controllers: [HealthController],
  providers: [
    {
      provide: HEALTH_SERVICE,
      useClass: HealthService,
    },
  ],
  exports: [HEALTH_SERVICE],
})
export class HealthModule {}
