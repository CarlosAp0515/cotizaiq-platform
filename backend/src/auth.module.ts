import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import {
  AUTH_SERVICE,
  AuthService,
  IPasswordHasher,
  ITokenService,
  IUserRepository,
  PASSWORD_HASHER,
  TOKEN_SERVICE,
  USER_REPOSITORY,
} from './application';
import { AdminSeeder } from './infrastructure/auth/admin-seeder';
import { BcryptPasswordHasher } from './infrastructure/auth/bcrypt-password-hasher';
import { InMemoryUserRepository } from './infrastructure/auth/in-memory-user.repository';
import { JwtTokenService } from './infrastructure/auth/jwt-token.service';
import { AuthController } from './presentation/auth/auth.controller';
import { JwtAuthGuard } from './presentation/auth/guards/jwt-auth.guard';
import { RolesGuard } from './presentation/auth/guards/roles.guard';

/**
 * Módulo de autenticación y autorización (HU-01).
 *
 * Los guards se registran globales (APP_GUARD): todas las rutas exigen token
 * salvo las marcadas con `@Public()`; `RolesGuard` aplica 403 cuando el
 * endpoint declara roles con `@Roles(...)`.
 */
@Module({
  imports: [
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        // Secreto por defecto solo para desarrollo (mismo valor que .env.example);
        // en producción debe definirse JWT_SECRET en el entorno.
        secret:
          config.get<string>('JWT_SECRET') ??
          'cotizaiq-dev-secret-replace-in-production',
        signOptions: { expiresIn: '1h' },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [
    {
      provide: USER_REPOSITORY,
      useFactory: (): IUserRepository => new InMemoryUserRepository(),
    },
    {
      provide: PASSWORD_HASHER,
      useFactory: (): IPasswordHasher => new BcryptPasswordHasher(),
    },
    {
      provide: TOKEN_SERVICE,
      useClass: JwtTokenService,
    },
    {
      provide: AUTH_SERVICE,
      useFactory: (
        userRepository: IUserRepository,
        passwordHasher: IPasswordHasher,
        tokenService: ITokenService,
      ): AuthService =>
        new AuthService(userRepository, passwordHasher, tokenService),
      inject: [USER_REPOSITORY, PASSWORD_HASHER, TOKEN_SERVICE],
    },
    JwtTokenService,
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
    AdminSeeder,
  ],
  exports: [AUTH_SERVICE, USER_REPOSITORY, PASSWORD_HASHER, TOKEN_SERVICE],
})
export class AuthModule {}
