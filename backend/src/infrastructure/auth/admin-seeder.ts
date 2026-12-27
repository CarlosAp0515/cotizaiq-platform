import { Inject, Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'node:crypto';
import { Usuario } from '../../domain';
import {
  PASSWORD_HASHER,
  USER_REPOSITORY,
  type IPasswordHasher,
  type IUserRepository,
} from '../../application';

/**
 * Cuenta de administrador inicial (HU-01).
 *
 * El admin se crea por seed/configuración y nunca por registro público. Se
 * genera solo si las variables `ADMIN_EMAIL` y `ADMIN_PASSWORD` están presentes
 * en el entorno; no se incluyen credenciales reales en el repositorio.
 */
@Injectable()
export class AdminSeeder implements OnModuleInit {
  private readonly logger = new Logger(AdminSeeder.name);

  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
    @Inject(PASSWORD_HASHER)
    private readonly passwordHasher: IPasswordHasher,
    private readonly configService: ConfigService,
  ) {}

  async onModuleInit(): Promise<void> {
    const email = this.configService.get<string>('ADMIN_EMAIL');
    const password = this.configService.get<string>('ADMIN_PASSWORD');

    if (!email || !password) {
      return;
    }

    const normalizado = email.trim().toLowerCase();
    const existente = await this.userRepository.findByEmail(normalizado);
    if (existente) {
      return;
    }

    const admin: Usuario = {
      id: randomUUID(),
      email: normalizado,
      passwordHash: await this.passwordHasher.hash(password),
      rol: 'ADMIN',
      creadoEn: new Date().toISOString(),
    };
    await this.userRepository.save(admin);
    this.logger.log(`Usuario admin seed creado: ${normalizado}`);
  }
}
