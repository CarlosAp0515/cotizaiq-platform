import { Controller, Get, Inject } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { HEALTH_SERVICE, type IHealthService } from '../../application';
import { Public } from '../auth/auth-public.decorator';
import { HealthResponseDto } from './health-response.dto';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(
    @Inject(HEALTH_SERVICE)
    private readonly healthService: IHealthService,
  ) {}

  @Get()
  @Public()
  @ApiOperation({
    summary: 'Verificar el estado del backend',
    description:
      'Endpoint público que retorna el estado operativo del servicio, uptime y versión sin exponer credenciales ni datos sensibles.',
  })
  @ApiResponse({
    status: 200,
    description: 'Servicio en estado saludable',
    type: HealthResponseDto,
  })
  check(): HealthResponseDto {
    return this.healthService.check();
  }
}
