import { Test, TestingModule } from '@nestjs/testing';
import { HealthController } from './health.controller';
import { HEALTH_SERVICE, type IHealthService } from '../../application';
import { HealthCheckResult } from '../../domain';

describe('HealthController', () => {
  let controller: HealthController;

  beforeEach(async () => {
    const mockHealthService: IHealthService = {
      check: (): HealthCheckResult => ({
        status: 'ok',
        timestamp: '2026-12-17T15:00:00.000Z',
        uptime: 100,
        version: '0.1.0',
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [
        {
          provide: HEALTH_SERVICE,
          useValue: mockHealthService,
        },
      ],
    }).compile();

    controller = module.get<HealthController>(HealthController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should return health check result', () => {
    const result = controller.check();
    expect(result).toEqual({
      status: 'ok',
      timestamp: '2026-12-17T15:00:00.000Z',
      uptime: 100,
      version: '0.1.0',
    });
  });
});
