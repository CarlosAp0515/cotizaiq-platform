import {
  Body,
  ConflictException,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Post,
  UnauthorizedException,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import {
  AUTH_SERVICE,
  CredencialesInvalidasError,
  EmailYaRegistradoError,
  type IAuthService,
  type PayloadToken,
} from '../../application';
import { CurrentUser } from './current-user.decorator';
import { Public } from './auth-public.decorator';
import { LoginDto } from './dto/login.dto';
import { LoginResponseDto } from './dto/login-response.dto';
import { RegistroDto } from './dto/registro.dto';
import { UsuarioPublicoDto } from './dto/usuario-publico.dto';

/**
 * Endpoints de autenticación (HU-01).
 *
 * `registro` y `login` son públicos; `perfil` requiere token válido y siempre
 * devuelve los datos del usuario autenticado (aislamiento entre usuarios).
 * Los errores de negocio se traducen aquí a los códigos HTTP del contrato
 * (409 duplicado, 401 credenciales).
 */
@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(
    @Inject(AUTH_SERVICE)
    private readonly authService: IAuthService,
  ) {}

  @Post('registro')
  @Public()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Registrar un comprador',
    description:
      'Crea una cuenta con rol COMPRADOR. El rol ADMIN nunca se asigna por registro público. La contraseña se almacena con hash.',
  })
  @ApiResponse({
    status: 201,
    description: 'Cuenta creada',
    type: UsuarioPublicoDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Campos inválidos (email o contraseña)',
  })
  @ApiResponse({ status: 409, description: 'Email ya registrado' })
  async registrar(@Body() body: RegistroDto): Promise<UsuarioPublicoDto> {
    try {
      return await this.authService.registrar(body);
    } catch (error) {
      if (error instanceof EmailYaRegistradoError) {
        throw new ConflictException(error.message);
      }
      throw error;
    }
  }

  @Post('login')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Iniciar sesión',
    description:
      'Valida credenciales y entrega un token Bearer con vigencia de una hora.',
  })
  @ApiResponse({
    status: 200,
    description: 'Sesión iniciada',
    type: LoginResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Campos inválidos (email o contraseña)',
  })
  @ApiResponse({
    status: 401,
    description: 'Credenciales incorrectas (mismo mensaje en ambos casos)',
  })
  async iniciarSesion(@Body() body: LoginDto): Promise<LoginResponseDto> {
    try {
      return await this.authService.iniciarSesion(body);
    } catch (error) {
      if (error instanceof CredencialesInvalidasError) {
        throw new UnauthorizedException(error.message);
      }
      throw error;
    }
  }

  @Get('perfil')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: 'Obtener el perfil del usuario autenticado',
    description:
      'Devuelve los datos públicos del usuario dueño del token; nunca expone datos de otros usuarios.',
  })
  @ApiResponse({
    status: 200,
    description: 'Perfil del usuario autenticado',
    type: UsuarioPublicoDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Token ausente, inválido o expirado',
  })
  async obtenerPerfil(
    @CurrentUser() usuario: PayloadToken,
  ): Promise<UsuarioPublicoDto> {
    const perfil = await this.authService.obtenerUsuario(usuario.sub);
    if (!perfil) {
      throw new UnauthorizedException('Token inválido o expirado.');
    }
    return perfil;
  }
}
