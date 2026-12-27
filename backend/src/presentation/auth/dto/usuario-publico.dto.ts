import { ApiProperty } from '@nestjs/swagger';
import { type RolUsuario } from '../../../domain';

/**
 * Representación pública del usuario (`UsuarioPublico` del contrato).
 * Nunca incluye la contraseña ni su hash.
 */
export class UsuarioPublicoDto {
  @ApiProperty({
    description: 'Identificador opaco del usuario',
    example: 'usr_ejemplo_001',
  })
  id!: string;

  @ApiProperty({
    description: 'Correo electrónico del usuario',
    example: 'comprador@example.com',
  })
  email!: string;

  @ApiProperty({
    description: 'Rol del usuario',
    example: 'COMPRADOR',
    enum: ['COMPRADOR', 'ADMIN'],
  })
  rol!: RolUsuario;

  @ApiProperty({
    description: 'Fecha y hora de creación en ISO 8601 con zona horaria',
    example: '2026-12-16T10:00:00.000Z',
  })
  creadoEn!: string;
}
