import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

export interface AuthenticatedUser {
  id: number;
  email?: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(config: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.getOrThrow<string>('JWT_SECRET'),
      issuer: 'ruang-resep-api',
    });
  }

  validate(payload: { sub?: number | string; id?: number | string; email?: string }): AuthenticatedUser {
    const id = Number(payload.sub ?? payload.id);
    if (!Number.isSafeInteger(id) || id < 1) {
      throw new UnauthorizedException('Token tidak memuat identitas pengguna yang valid.');
    }
    return { id, email: payload.email };
  }
}
