import { Injectable } from '@nestjs/common';
import { IHealthService } from '../../application';
import { HealthCheckResult } from '../../domain';

@Injectable()
export class HealthService implements IHealthService {
  check(): HealthCheckResult {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: Math.floor(process.uptime()),
      version: '0.1.0',
    };
  }
}
