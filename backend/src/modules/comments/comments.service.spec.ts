import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../../prisma/prisma.service';
import { CommentsService } from './comments.service';

describe('CommentsService', () => {
  let service: CommentsService;

  const mockPrisma = {
    user: { upsert: jest.fn() },
    recipe: { findUnique: jest.fn() },
    comment: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      delete: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CommentsService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<CommentsService>(CommentsService);
    jest.clearAllMocks();
  });

  describe('findByRecipe', () => {
    it('mengembalikan komentar resep, terbaru dulu, beserta nama user', async () => {
      const comments = [{ id: 2, text: 'Mantap', user: { id: 1, name: 'Rizqie' } }];
      mockPrisma.recipe.findUnique.mockResolvedValue({ id: 5 });
      mockPrisma.comment.findMany.mockResolvedValue(comments);

      const result = await service.findByRecipe(5);

      expect(mockPrisma.comment.findMany).toHaveBeenCalledWith({
        where: { recipeId: 5 },
        orderBy: { createdAt: 'desc' },
        include: { user: { select: { id: true, name: true } } },
      });
      expect(result).toEqual(comments);
    });

    it('melempar NotFoundException jika resep tidak ada', async () => {
      mockPrisma.recipe.findUnique.mockResolvedValue(null);

      await expect(service.findByRecipe(99)).rejects.toThrow(NotFoundException);
      expect(mockPrisma.comment.findMany).not.toHaveBeenCalled();
    });
  });

  describe('create', () => {
    it('menyimpan komentar dengan userId dari token', async () => {
      mockPrisma.recipe.findUnique.mockResolvedValue({ id: 5 });
      mockPrisma.comment.create.mockResolvedValue({ id: 10 });

      await service.create(5, { text: 'Enak sekali' }, 3);

      expect(mockPrisma.user.upsert).not.toHaveBeenCalled();
      expect(mockPrisma.comment.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: { text: 'Enak sekali', recipeId: 5, userId: 3 },
        }),
      );
    });

    it('memakai user demo jika belum ada userId (sebelum auth siap)', async () => {
      mockPrisma.recipe.findUnique.mockResolvedValue({ id: 5 });
      mockPrisma.user.upsert.mockResolvedValue({ id: 7 });
      mockPrisma.comment.create.mockResolvedValue({ id: 11 });

      await service.create(5, { text: 'Enak sekali' });

      expect(mockPrisma.comment.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: { text: 'Enak sekali', recipeId: 5, userId: 7 },
        }),
      );
    });

    it('tidak menyimpan komentar jika resep tidak ada', async () => {
      mockPrisma.recipe.findUnique.mockResolvedValue(null);

      await expect(service.create(99, { text: 'Halo' }, 1)).rejects.toThrow(
        NotFoundException,
      );
      expect(mockPrisma.comment.create).not.toHaveBeenCalled();
    });
  });

  describe('remove', () => {
    it('menghapus komentar milik sendiri', async () => {
      mockPrisma.comment.findUnique.mockResolvedValue({ id: 4, userId: 3 });

      const result = await service.remove(4, 3);

      expect(mockPrisma.comment.delete).toHaveBeenCalledWith({ where: { id: 4 } });
      expect(result).toEqual({ message: 'Komentar dengan ID 4 berhasil dihapus.' });
    });

    it('menolak menghapus komentar milik orang lain', async () => {
      mockPrisma.comment.findUnique.mockResolvedValue({ id: 4, userId: 3 });

      await expect(service.remove(4, 8)).rejects.toThrow(ForbiddenException);
      expect(mockPrisma.comment.delete).not.toHaveBeenCalled();
    });

    it('melempar NotFoundException jika komentar tidak ada', async () => {
      mockPrisma.comment.findUnique.mockResolvedValue(null);

      await expect(service.remove(99, 3)).rejects.toThrow(NotFoundException);
    });
  });
});