import { randomUUID } from 'node:crypto';
import { Usuario, UsuarioPublico, aUsuarioPublico } from '../../domain';
import {
  IAuthService,
  LoginInput,
  LoginResultado,
  RegistroInput,
} from './auth-service.interface';
import { IPasswordHasher, IUserRepository, ITokenService } from './puertos';
import {
  CredencialesInvalidasError,
  EmailYaRegistradoError,
} from './usuario.errors';

/**
 * Casos de uso de autenticación (HU-01).
 *
 * Lógica de negocio pura: depende solo de puertos de la aplicación y del
 * dominio. No importa NestJS, Prisma ni HTTP. La capa de presentación traduce
 * los errores a los códigos HTTP del contrato.
 */
export class AuthService implements IAuthService {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly passwordHasher: IPasswordHasher,
    private readonly tokenService: ITokenService,
  ) {}

  async registrar(input: RegistroInput): Promise<UsuarioPublico> {
    const email = this.normalizarEmail(input.email);

    const existente = await this.userRepository.findByEmail(email);
    if (existente) {
      throw new EmailYaRegistradoError('El email ya está registrado.');
    }

    const passwordHash = await this.passwordHasher.hash(input.password);
    const usuario: Usuario = {
      id: randomUUID(),
      email,
      passwordHash,
      // El rol admin nunca se asigna por registro público.
      rol: 'COMPRADOR',
      creadoEn: new Date().toISOString(),
    };

    const guardado = await this.userRepository.save(usuario);
    return aUsuarioPublico(guardado);
  }

  async iniciarSesion(input: LoginInput): Promise<LoginResultado> {
    const email = this.normalizarEmail(input.email);
    const usuario = await this.userRepository.findByEmail(email);

    const passwordValida = usuario
      ? await this.passwordHasher.compare(input.password, usuario.passwordHash)
      : false;

    if (!usuario || !passwordValida) {
      // Mismo mensaje para email inexistente y contraseña incorrecta (401).
      throw new CredencialesInvalidasError('Credenciales incorrectas.');
    }

    const accessToken = await this.tokenService.sign({
      sub: usuario.id,
      email: usuario.email,
      rol: usuario.rol,
    });

    return {
      accessToken,
      tokenType: 'Bearer',
      expiresInSegundos: this.tokenService.expiresInSeconds,
      usuario: aUsuarioPublico(usuario),
    };
  }

  private normalizarEmail(email: string): string {
    return email.trim().toLowerCase();
  }

  async obtenerUsuario(id: string): Promise<UsuarioPublico | null> {
    const usuario = await this.userRepository.findById(id);
    return usuario ? aUsuarioPublico(usuario) : null;
  }
}
