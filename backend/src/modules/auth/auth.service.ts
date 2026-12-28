import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../../prisma/prisma.service';
import { ChangePasswordDto } from './dto/change-password.dto';
import { DeleteAccountDto } from './dto/delete-account.dto';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { UpdateAccountDto } from './dto/update-account.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (existing) throw new ConflictException('Email sudah terdaftar.');
    const password = await bcrypt.hash(dto.password, 10);
    const user = await this.prisma.user.create({
      data: { name: dto.name, email: dto.email, password },
      select: { id: true, name: true, email: true },
    });
    return { token: await this.issueToken(user), user };
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    const passwordMatches = user
      ? await bcrypt.compare(dto.password, user.password)
      : false;
    if (!user || !passwordMatches) {
      throw new UnauthorizedException('Email atau password salah.');
    }
    const safeUser = { id: user.id, name: user.name, email: user.email };
    return { token: await this.issueToken(safeUser), user: safeUser };
  }

  async getMe(userId: number) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: {
            recipes: true,
            comments: true,
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('Akun pengguna tidak ditemukan.');
    }

    return user;
  }

  async updateMe(userId: number, dto: UpdateAccountDto) {
    if (dto.name === undefined && dto.email === undefined) {
      throw new BadRequestException(
        'Minimal salah satu dari nama atau email harus diisi untuk diperbarui.',
      );
    }

    const existingUser = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true },
    });

    if (!existingUser) {
      throw new NotFoundException('Akun pengguna tidak ditemukan.');
    }

    if (dto.email && dto.email !== existingUser.email) {
      const emailOwner = await this.prisma.user.findUnique({
        where: { email: dto.email },
        select: { id: true },
      });
      if (emailOwner && emailOwner.id !== userId) {
        throw new ConflictException(
          'Email tersebut sudah digunakan oleh akun lain.',
        );
      }
    }

    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: {
        ...(dto.name !== undefined ? { name: dto.name } : {}),
        ...(dto.email !== undefined ? { email: dto.email } : {}),
      },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return {
      message: 'Informasi akun berhasil diperbarui.',
      token: await this.issueToken(updatedUser),
      user: updatedUser,
    };
  }

  async changePassword(userId: number, dto: ChangePasswordDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, password: true },
    });

    if (!user) {
      throw new NotFoundException('Akun pengguna tidak ditemukan.');
    }

    const isCurrentValid = await bcrypt.compare(
      dto.currentPassword,
      user.password,
    );
    if (!isCurrentValid) {
      throw new UnauthorizedException('Password saat ini tidak sesuai.');
    }

    if (dto.currentPassword === dto.newPassword) {
      throw new BadRequestException(
        'Password baru tidak boleh sama dengan password saat ini.',
      );
    }

    const hashedPassword = await bcrypt.hash(dto.newPassword, 10);
    await this.prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });

    return { message: 'Password berhasil diperbarui.' };
  }

  async deleteMe(userId: number, dto: DeleteAccountDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, password: true },
    });

    if (!user) {
      throw new NotFoundException('Akun pengguna tidak ditemukan.');
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException(
        'Password konfirmasi tidak sesuai. Akun tidak dihapus.',
      );
    }

    await this.prisma.user.delete({
      where: { id: userId },
    });

    return { message: 'Akun beserta seluruh data terkait berhasil dihapus.' };
  }

  private issueToken(user: { id: number; email: string }) {
    return this.jwt.signAsync(
      { email: user.email },
      { subject: String(user.id), issuer: 'ruang-resep-api' },
    );
  }
}
