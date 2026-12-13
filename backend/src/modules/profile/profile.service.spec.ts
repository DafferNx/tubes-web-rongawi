import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../../prisma/prisma.service';
import { ProfileService } from './profile.service';

describe('ProfileService', () => {
  let service: ProfileService;
  const mockPrisma = {
    user: { findUnique: jest.fn() },
    category: { findUnique: jest.fn(), findFirst: jest.fn() },
    recipe: { findMany: jest.fn(), findUnique: jest.fn(), update: jest.fn(), delete: jest.fn() },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProfileService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();
    service = module.get<ProfileService>(ProfileService);
    jest.clearAllMocks();
  });

  it('returns safe profile fields and the user recipe count', async () => {
    // Arrange
    const profile = {
      id: 7, name: 'Dinda Putri', email: 'dinda@example.com',
      createdAt: new Date('2026-12-01T00:00:00Z'), _count: { recipes: 3 },
    };
    mockPrisma.user.findUnique.mockResolvedValue(profile);

    // Act
    const result = await service.getProfile(7);

    // Assert
    expect(mockPrisma.user.findUnique).toHaveBeenCalledWith({
      where: { id: 7 },
      select: { id: true, name: true, email: true, createdAt: true, _count: { select: { recipes: true } } },
    });
    expect(result).toEqual(profile);
  });

  it('throws NotFoundException when the profile user does not exist', async () => {
    // Arrange
    mockPrisma.user.findUnique.mockResolvedValue(null);

    // Act + Assert
    await expect(service.getProfile(404)).rejects.toThrow(NotFoundException);
  });

  it('returns only the authenticated user recipes filtered by category', async () => {
    // Arrange
    const recipes = [{ id: 12, title: 'Nasi Goreng', authorId: 7 }];
    mockPrisma.recipe.findMany.mockResolvedValue(recipes);

    // Act
    const result = await service.getRecipes(7, 'Makanan Utama');

    // Assert
    expect(mockPrisma.recipe.findMany).toHaveBeenCalledWith({
      where: {
        authorId: 7,
        category: { is: { OR: [
          { slug: { equals: 'Makanan Utama', mode: 'insensitive' } },
          { name: { equals: 'Makanan Utama', mode: 'insensitive' } },
        ] } },
      },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      include: { category: true },
    });
    expect(result).toEqual(recipes);
  });

  it('updates all editable recipe fields after confirming ownership', async () => {
    // Arrange
    const dto = {
      title: 'Nasi Goreng Spesial', description: 'Nasi goreng dengan bumbu pilihan.',
      tools: ['Wajan'], ingredients: ['Nasi'], steps: ['Tumis bumbu'], imageUrl: 'data:image/png;base64,abc',
    };
    const updated = { id: 12, ...dto, authorId: 7 };
    mockPrisma.recipe.findUnique.mockResolvedValue({ id: 12, authorId: 7 });
    mockPrisma.recipe.update.mockResolvedValue(updated);

    // Act
    const result = await service.updateRecipe(7, 12, dto);

    // Assert
    expect(mockPrisma.recipe.update).toHaveBeenCalledWith({
      where: { id: 12 },
      data: {
        title: dto.title, description: dto.description, tools: dto.tools,
        ingredients: dto.ingredients, steps: dto.steps, imageUrl: dto.imageUrl,
      },
      include: { category: true },
    });
    expect(result).toEqual(updated);
  });

  it('connects an existing category when updating by category name', async () => {
    // Arrange
    mockPrisma.recipe.findUnique.mockResolvedValue({ id: 12, authorId: 7 });
    mockPrisma.category.findFirst.mockResolvedValue({ id: 4 });
    mockPrisma.recipe.update.mockResolvedValue({ id: 12, categoryId: 4 });

    // Act
    await service.updateRecipe(7, 12, { category: 'Sarapan' });

    // Assert
    expect(mockPrisma.category.findFirst).toHaveBeenCalledWith({ where: { OR: [
      { name: { equals: 'Sarapan', mode: 'insensitive' } },
      { slug: { equals: 'Sarapan', mode: 'insensitive' } },
    ] } });
    expect(mockPrisma.recipe.update).toHaveBeenCalledWith(expect.objectContaining({ data: { categoryId: 4 } }));
  });

  it('does not update a recipe owned by another user', async () => {
    // Arrange
    mockPrisma.recipe.findUnique.mockResolvedValue({ id: 12, authorId: 8 });

    // Act + Assert
    await expect(service.updateRecipe(7, 12, { title: 'Judul Baru' })).rejects.toThrow(ForbiddenException);
    expect(mockPrisma.recipe.update).not.toHaveBeenCalled();
  });

  it('throws NotFoundException when updating a recipe that does not exist', async () => {
    // Arrange
    mockPrisma.recipe.findUnique.mockResolvedValue(null);

    // Act + Assert
    await expect(service.updateRecipe(7, 404, { title: 'Judul Baru' })).rejects.toThrow(NotFoundException);
    expect(mockPrisma.recipe.update).not.toHaveBeenCalled();
  });

  it('deletes an owned recipe', async () => {
    // Arrange
    mockPrisma.recipe.findUnique.mockResolvedValue({ id: 12, authorId: 7 });
    mockPrisma.recipe.delete.mockResolvedValue({ id: 12 });

    // Act
    const result = await service.deleteRecipe(7, 12);

    // Assert
    expect(mockPrisma.recipe.delete).toHaveBeenCalledWith({ where: { id: 12 } });
    expect(result).toEqual({ message: 'Resep dengan ID 12 berhasil dihapus.' });
  });

  it('does not delete a recipe owned by another user', async () => {
    // Arrange
    mockPrisma.recipe.findUnique.mockResolvedValue({ id: 12, authorId: 8 });

    // Act + Assert
    await expect(service.deleteRecipe(7, 12)).rejects.toThrow(ForbiddenException);
    expect(mockPrisma.recipe.delete).not.toHaveBeenCalled();
  });

  it('throws NotFoundException when deleting a recipe that does not exist', async () => {
    // Arrange
    mockPrisma.recipe.findUnique.mockResolvedValue(null);

    // Act + Assert
    await expect(service.deleteRecipe(7, 404)).rejects.toThrow(NotFoundException);
    expect(mockPrisma.recipe.delete).not.toHaveBeenCalled();
  });

});
