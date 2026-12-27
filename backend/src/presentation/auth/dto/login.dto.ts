import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

/** Cuerpo de `POST /api/auth/login`. */
export class LoginDto {
  @ApiProperty({
    description: 'Correo electrónico registrado',
    example: 'comprador@example.com',
  })
  @IsString()
  @IsNotEmpty({ message: 'El email es obligatorio.' })
  email!: string;

  @ApiProperty({
    description: 'Contraseña del usuario',
    example: 'demo1234',
    maxLength: 72,
  })
  @IsString()
  @IsNotEmpty({ message: 'La contraseña es obligatoria.' })
  @MaxLength(72, { message: 'La contraseña no puede superar 72 caracteres.' })
  password!: string;
}
