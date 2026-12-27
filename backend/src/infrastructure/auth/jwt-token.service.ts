import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ITokenService, PayloadToken } from '../../application';

/** Segundos de vigencia por defecto del token (1 hora, igual que el contrato). */
const EXPIRA_SEGUNDOS = 3600;

/** Emite y verifica tokens JWT firmados con el secreto de entorno. */
@Injectable()
export class JwtTokenService implements ITokenService {
  readonly expiresInSeconds = EXPIRA_SEGUNDOS;

  constructor(private readonly jwtService: JwtService) {}

  async sign(payload: PayloadToken): Promise<string> {
    return this.jwtService.signAsync(payload, {
      expiresIn: this.expiresInSeconds,
    });
  }

  async verify(token: string): Promise<PayloadToken> {
    return this.jwtService.verifyAsync<PayloadToken>(token);
  }
}
