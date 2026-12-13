import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService, private readonly jwt: JwtService) {}

  async register(dto: RegisterDto) {
    const existing = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (existing) throw new ConflictException('Email sudah terdaftar.');
    const password = await bcrypt.hash(dto.password, 10);
    const user = await this.prisma.user.create({
      data: { name: dto.name, email: dto.email, password },
      select: { id: true, name: true, email: true },
    });
    return { token: await this.issueToken(user), user };
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    const passwordMatches = user ? await bcrypt.compare(dto.password, user.password) : false;
    if (!user || !passwordMatches) {
      throw new UnauthorizedException('Email atau password salah.');
    }
    const safeUser = { id: user.id, name: user.name, email: user.email };
    return { token: await this.issueToken(safeUser), user: safeUser };
  }

  private issueToken(user: { id: number; email: string }) {
    return this.jwt.signAsync({}, { subject: String(user.id), issuer: 'ruang-resep-api' });
  }
}
