import { HealthCheckResult } from '../../domain';

export interface IHealthService {
  check(): HealthCheckResult;
}

export const HEALTH_SERVICE = Symbol('HEALTH_SERVICE');
