import {
  BadRequestException,
  ConflictException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../../prisma/prisma.service';
import { AuthService } from './auth.service';

jest.mock('bcrypt', () => ({
  hash: jest.fn(),
  compare: jest.fn(),
}));

describe('AuthService', () => {
  let service: AuthService;
  let prisma: {
    user: {
      findUnique: jest.Mock;
      create: jest.Mock;
      update: jest.Mock;
      delete: jest.Mock;
    };
  };
  let jwt: { signAsync: jest.Mock };

  beforeEach(async () => {
    prisma = {
      user: {
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
    };
    jwt = {
      signAsync: jest.fn().mockResolvedValue('mock-jwt-token'),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: prisma },
        { provide: JwtService, useValue: jwt },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    jest.clearAllMocks();
    jwt.signAsync.mockResolvedValue('mock-jwt-token');
  });

  describe('register', () => {
    it('harus mendaftarkan pengguna baru dan mengembalikan token JWT', async () => {
      prisma.user.findUnique.mockResolvedValue(null);
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashed-pass');
      prisma.user.create.mockResolvedValue({
        id: 1,
        name: 'Ahmad Fadhil',
        email: 'fadhil@example.com',
      });

      const result = await service.register({
        name: 'Ahmad Fadhil',
        email: 'fadhil@example.com',
        password: 'password123',
      });

      expect(prisma.user.create).toHaveBeenCalledWith({
        data: {
          name: 'Ahmad Fadhil',
          email: 'fadhil@example.com',
          password: 'hashed-pass',
        },
        select: { id: true, name: true, email: true },
      });
      expect(result).toEqual({
        token: 'mock-jwt-token',
        user: { id: 1, name: 'Ahmad Fadhil', email: 'fadhil@example.com' },
      });
    });

    it('harus melempar ConflictException jika email sudah terdaftar', async () => {
      prisma.user.findUnique.mockResolvedValue({ id: 1 });

      await expect(
        service.register({
          name: 'Ahmad Fadhil',
          email: 'fadhil@example.com',
          password: 'password123',
        }),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('login', () => {
    it('harus mengembalikan token JWT jika kredensial valid', async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: 1,
        name: 'Ahmad Fadhil',
        email: 'fadhil@example.com',
        password: 'hashed-password',
      });
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);

      const result = await service.login({
        email: 'fadhil@example.com',
        password: 'password123',
      });

      expect(result.token).toBe('mock-jwt-token');
      expect(result.user).toEqual({
        id: 1,
        name: 'Ahmad Fadhil',
        email: 'fadhil@example.com',
      });
    });

    it('harus melempar UnauthorizedException jika password salah', async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: 1,
        name: 'Ahmad Fadhil',
        email: 'fadhil@example.com',
        password: 'hashed-password',
      });
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      await expect(
        service.login({
          email: 'fadhil@example.com',
          password: 'salahpassword',
        }),
      ).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('getMe', () => {
    it('harus mengembalikan detail akun beserta jumlah resep dan komentar', async () => {
      const mockAccount = {
        id: 1,
        name: 'Ahmad Fadhil',
        email: 'fadhil@example.com',
        createdAt: new Date('2026-12-01'),
        updatedAt: new Date('2026-12-10'),
        _count: { recipes: 3, comments: 5 },
      };
      prisma.user.findUnique.mockResolvedValue(mockAccount);

      const result = await service.getMe(1);
      expect(result).toEqual(mockAccount);
    });

    it('harus melempar NotFoundException jika akun tidak ditemukan', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      await expect(service.getMe(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('updateMe', () => {
    it('harus memperbarui nama dan email serta menerbitkan token baru', async () => {
      prisma.user.findUnique
        .mockResolvedValueOnce({ id: 1, email: 'lama@example.com' })
        .mockResolvedValueOnce(null);
      prisma.user.update.mockResolvedValue({
        id: 1,
        name: 'Fadhil Baru',
        email: 'baru@example.com',
        createdAt: new Date('2026-12-01'),
        updatedAt: new Date('2026-12-14'),
      });

      const result = await service.updateMe(1, {
        name: 'Fadhil Baru',
        email: 'baru@example.com',
      });

      expect(result.token).toBe('mock-jwt-token');
      expect(result.user.name).toBe('Fadhil Baru');
      expect(result.user.email).toBe('baru@example.com');
    });

    it('harus melempar BadRequestException jika tidak ada field yang dikirim', async () => {
      await expect(service.updateMe(1, {})).rejects.toThrow(
        BadRequestException,
      );
    });

    it('harus melempar ConflictException jika email baru sudah dipakai akun lain', async () => {
      prisma.user.findUnique
        .mockResolvedValueOnce({ id: 1, email: 'lama@example.com' })
        .mockResolvedValueOnce({ id: 2 });

      await expect(
        service.updateMe(1, { email: 'dipakai@example.com' }),
      ).rejects.toThrow(ConflictException);
    });

    it('harus melempar NotFoundException jika akun tidak ditemukan', async () => {
      prisma.user.findUnique.mockResolvedValueOnce(null);

      await expect(
        service.updateMe(999, { name: 'Fadhil Baru' }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('changePassword', () => {
    it('harus memperbarui password jika password saat ini benar', async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: 1,
        password: 'hashed-old-password',
      });
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashed-new-password');
      prisma.user.update.mockResolvedValue({ id: 1 });

      const result = await service.changePassword(1, {
        currentPassword: 'oldPassword123',
        newPassword: 'newPassword456',
      });

      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { password: 'hashed-new-password' },
      });
      expect(result.message).toContain('berhasil');
    });

    it('harus melempar UnauthorizedException jika password saat ini salah', async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: 1,
        password: 'hashed-old-password',
      });
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      await expect(
        service.changePassword(1, {
          currentPassword: 'salahPassword',
          newPassword: 'newPassword456',
        }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('harus melempar BadRequestException jika password baru sama dengan password lama', async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: 1,
        password: 'hashed-old-password',
      });
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);

      await expect(
        service.changePassword(1, {
          currentPassword: 'samePassword123',
          newPassword: 'samePassword123',
        }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('deleteMe', () => {
    it('harus menghapus akun jika password konfirmasi valid', async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: 1,
        password: 'hashed-password',
      });
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      prisma.user.delete.mockResolvedValue({ id: 1 });

      const result = await service.deleteMe(1, { password: 'password123' });

      expect(prisma.user.delete).toHaveBeenCalledWith({ where: { id: 1 } });
      expect(result.message).toContain('berhasil dihapus');
    });

    it('harus melempar UnauthorizedException jika password konfirmasi salah', async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: 1,
        password: 'hashed-password',
      });
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      await expect(
        service.deleteMe(1, { password: 'wrongPassword' }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('harus melempar NotFoundException jika akun tidak ditemukan', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      await expect(
        service.deleteMe(999, { password: 'password123' }),
      ).rejects.toThrow(NotFoundException);
    });
  });
});
