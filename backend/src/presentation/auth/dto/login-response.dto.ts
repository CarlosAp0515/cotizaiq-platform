import { ApiProperty } from '@nestjs/swagger';
import { UsuarioPublicoDto } from './usuario-publico.dto';

/** Respuesta de `POST /api/auth/login` (`LoginResponse` del contrato). */
export class LoginResponseDto {
  @ApiProperty({
    description: 'Token JWT para enviar como Authorization: Bearer <token>',
    example: 'token-de-ejemplo-no-produccion',
  })
  accessToken!: string;

  @ApiProperty({
    description: 'Esquema de autenticación',
    example: 'Bearer',
  })
  tokenType!: 'Bearer';

  @ApiProperty({
    description: 'Segundos hasta que el token expira',
    example: 3600,
  })
  expiresInSegundos!: number;

  @ApiProperty({
    description: 'Datos públicos del usuario autenticado',
    type: UsuarioPublicoDto,
  })
  usuario!: UsuarioPublicoDto;
}
