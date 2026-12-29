import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';

/** Cuerpo de `POST /api/auth/registro`. */
export class RegistroDto {
  @ApiProperty({
    description: 'Correo electrónico del comprador',
    example: 'comprador@example.com',
  })
  @IsString()
  @IsEmail()
  email!: string;

  @ApiProperty({
    description:
      'Contraseña en texto plano (se guarda con hash, nunca se devuelve)',
    example: 'demo1234',
    minLength: 8,
    maxLength: 72,
  })
  @IsString()
  @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres.' })
  @MaxLength(72, { message: 'La contraseña no puede superar 72 caracteres.' })
  password!: string;
}
