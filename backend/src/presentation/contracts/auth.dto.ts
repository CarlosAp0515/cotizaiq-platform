import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsEmail,
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class RegistrarUsuarioRequestDto {
  @ApiProperty({
    description: 'Correo electrónico del comprador',
    example: 'comprador@example.com',
    maxLength: 254,
  })
  @IsEmail()
  @MaxLength(254)
  email!: string;

  @ApiProperty({
    description:
      'Contraseña en texto plano solo en la solicitud; se almacena con hash',
    example: 'demo1234',
    minLength: 8,
    maxLength: 72,
  })
  @IsString()
  @MinLength(8)
  @MaxLength(72)
  password!: string;
}

export class IniciarSesionRequestDto {
  @ApiProperty({
    description: 'Correo electrónico registrado',
    example: 'comprador@example.com',
  })
  @IsEmail()
  @MaxLength(254)
  email!: string;

  @ApiProperty({
    description: 'Contraseña de la cuenta',
    example: 'demo1234',
  })
  @IsString()
  @IsNotEmpty()
  password!: string;
}

export class UsuarioPublicoDto {
  @ApiProperty({ example: 'usr_ejemplo_001' })
  id!: string;

  @ApiProperty({ example: 'comprador@example.com' })
  email!: string;

  @ApiProperty({ enum: ['COMPRADOR', 'ADMIN'], example: 'COMPRADOR' })
  rol!: 'COMPRADOR' | 'ADMIN';

  @ApiProperty({
    description: 'Fecha de creación ISO 8601 con zona horaria',
    example: '2026-12-16T10:00:00.000Z',
  })
  creadoEn!: string;
}

export class LoginResponseDto {
  @ApiProperty({
    description:
      'JWT para enviar en el encabezado Authorization: Bearer <token>',
    example: 'token-de-ejemplo-no-produccion',
  })
  accessToken!: string;

  @ApiProperty({ enum: ['Bearer'], example: 'Bearer' })
  tokenType!: 'Bearer';

  @ApiProperty({ example: 3600 })
  expiresInSegundos!: number;

  @ApiProperty({ type: () => UsuarioPublicoDto })
  @Type(() => UsuarioPublicoDto)
  usuario!: UsuarioPublicoDto;
}
