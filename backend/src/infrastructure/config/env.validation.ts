import {
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
  validateSync,
} from 'class-validator';
import { plainToInstance } from 'class-transformer';

export enum Environment {
  Development = 'development',
  Production = 'production',
  Test = 'test',
}

export class EnvironmentVariables {
  @IsEnum(Environment)
  @IsOptional()
  NODE_ENV: Environment = Environment.Development;

  @IsInt()
  @Min(1)
  @Max(65535)
  @IsOptional()
  PORT: number = 3000;

  @IsString()
  @IsOptional()
  DATABASE_URL?: string;

  @IsString()
  @IsOptional()
  JWT_SECRET?: string;

  @IsString()
  @IsOptional()
  FRONTEND_URL?: string;

  // Seed de la cuenta ADMIN (HU-01): opcional; si falta alguna, no se crea.
  @IsString()
  @IsOptional()
  ADMIN_EMAIL?: string;

  @IsString()
  @IsOptional()
  ADMIN_PASSWORD?: string;

  // Proveedor de IA (HU-13, condicional): opcional y sin valores reales.
  @IsString()
  @IsOptional()
  AI_PROVIDER?: string;

  @IsString()
  @IsOptional()
  AI_API_KEY?: string;

  @IsString()
  @IsOptional()
  AI_MODEL?: string;
}

/** Longitud mínima del secreto JWT aceptada en producción. */
const JWT_SECRET_LONGITUD_MINIMA = 32;

export function validateEnvironment(config: Record<string, unknown>) {
  const validatedConfig = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  });

  const errors = validateSync(validatedConfig, {
    skipMissingProperties: false,
  });

  if (errors.length > 0) {
    throw new Error(`Config validation error: ${errors.toString()}`);
  }

  // En producción el secreto JWT es obligatorio y suficientemente largo:
  // el repositorio es público y el valor de desarrollo está commiteado, así
  // que firmar tokens con él permitiría suplantar cualquier cuenta.
  if (validatedConfig.NODE_ENV === Environment.Production) {
    const secreto = validatedConfig.JWT_SECRET?.trim();
    if (!secreto) {
      throw new Error(
        'Config validation error: JWT_SECRET es obligatorio en production.',
      );
    }
    const JWT_SECRET_DESARROLLO = 'cotizaiq-dev-secret-replace-in-production';

    if (secreto === JWT_SECRET_DESARROLLO) {
      throw new Error(
        'Config validation error: JWT_SECRET de desarrollo no es válido en production.',
      );
    }
    if (secreto.length < JWT_SECRET_LONGITUD_MINIMA) {
      throw new Error(
        `Config validation error: JWT_SECRET debe tener al menos ${JWT_SECRET_LONGITUD_MINIMA} caracteres en production.`,
      );
    }
  }

  return validatedConfig;
}
