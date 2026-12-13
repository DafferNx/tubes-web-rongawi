import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../../prisma/prisma.service';
import { RecipesService } from './recipes.service';

describe('RecipesService', () => {
  let service: RecipesService;

  const mockPrisma = {
    $transaction: jest.fn((queries: Promise<unknown>[]) => Promise.all(queries)),
    user: {
      findUnique: jest.fn(),
      upsert: jest.fn(),
    },
    category: {
      findUnique: jest.fn(),
    },
    recipe: {
      create: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RecipesService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<RecipesService>(RecipesService);
    jest.clearAllMocks();
  });

  it('filters by title and category before pagination and counts all matches', async () => {
    const recipes = [{ id: 4, title: 'Ayam Bakar' }];
    mockPrisma.recipe.findMany.mockResolvedValue(recipes);
    mockPrisma.recipe.count.mockResolvedValue(7);
    const result = await service.search({
      keyword: 'AYAM', category: 'makanan-utama', skip: 6, take: 6,
    });
    const where = {
      title: { contains: 'AYAM', mode: 'insensitive' },
      category: { is: { OR: [
        { slug: { equals: 'makanan-utama', mode: 'insensitive' } },
        { name: { equals: 'makanan-utama', mode: 'insensitive' } },
      ] } },
    };
    expect(mockPrisma.recipe.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where, skip: 6, take: 6, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    }));
    expect(mockPrisma.recipe.count).toHaveBeenCalledWith({ where });
    expect(result).toEqual({ recipes, total: 7, skip: 6, take: 6 });
  });

  it('returns an empty page without applying empty filters', async () => {
    mockPrisma.recipe.findMany.mockResolvedValue([]);
    mockPrisma.recipe.count.mockResolvedValue(0);
    const result = await service.search({ keyword: '', category: '', skip: 0, take: 10 });
    expect(mockPrisma.recipe.count).toHaveBeenCalledWith({ where: {} });
    expect(result).toEqual({ recipes: [], total: 0, skip: 0, take: 10 });
  });

  it('should create a new recipe', async () => {
    mockPrisma.user.upsert.mockResolvedValue({
      id: 1,
      name: 'Pengguna Demo',
      email: 'demo@ruangresep.id',
    });
    mockPrisma.category.findUnique.mockResolvedValue({
      id: 1,
      name: 'Makanan Utama',
    });
    mockPrisma.recipe.create.mockResolvedValue({
      id: 10,
      title: 'Ayam Bakar Madu',
      description: 'Ayam bakar rumahan yang gurih dan manis.',
      ingredients: ['500g ayam', '3 sdm madu'],
      steps: ['Ungkep ayam', 'Bakar dengan madu'],
      authorId: 1,
      categoryId: 1,
    });

    const result = await service.create({
      title: 'Ayam Bakar Madu',
      description: 'Ayam bakar rumahan yang gurih dan manis.',
      category: 'Makanan Utama',
      ingredients: ['500g ayam', '3 sdm madu'],
      steps: ['Ungkep ayam', 'Bakar dengan madu'],
    });

    expect(mockPrisma.recipe.create).toHaveBeenCalledTimes(1);
    expect(result.id).toBe(10);
    expect(result.title).toBe('Ayam Bakar Madu');
  });

  it('should throw NotFoundException when recipe is not found', async () => {
    mockPrisma.recipe.findUnique.mockResolvedValue(null);

    await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
  });

  it('should delete an existing recipe', async () => {
    mockPrisma.recipe.findUnique.mockResolvedValue({ id: 10 });
    mockPrisma.recipe.delete.mockResolvedValue({ id: 10 });

    const result = await service.remove(10);

    expect(mockPrisma.recipe.delete).toHaveBeenCalledWith({ where: { id: 10 } });
    expect(result.message).toContain('10');
  });

  describe('findLatest', () => {
    it('returns latest recipes ordered by createdAt desc with optimized select and default take', async () => {
      const latestRecipes = [
        {
          id: 2,
          title: 'Nasi Goreng Kampung',
          imageUrl: '/food-login.jpg',
          cookingTime: '15 menit',
          views: 12,
          createdAt: new Date('2026-12-13T10:00:00.000Z'),
          author: { name: 'Budi' },
          category: { name: 'Makanan Utama', slug: 'makanan-utama' },
          _count: { comments: 3 },
        },
      ];
      mockPrisma.recipe.findMany.mockResolvedValue(latestRecipes);

      const result = await service.findLatest();

      expect(mockPrisma.recipe.findMany).toHaveBeenCalledWith({
        orderBy: { createdAt: 'desc' },
        take: 10,
        select: {
          id: true,
          title: true,
          imageUrl: true,
          cookingTime: true,
          views: true,
          createdAt: true,
          author: { select: { name: true } },
          category: { select: { name: true, slug: true } },
          _count: { select: { comments: true } },
        },
      });
      expect(result).toEqual(latestRecipes);
    });

    it('respects custom take limit when fetching latest recipes', async () => {
      mockPrisma.recipe.findMany.mockResolvedValue([]);

      const result = await service.findLatest(5);

      expect(mockPrisma.recipe.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          orderBy: { createdAt: 'desc' },
          take: 5,
        }),
      );
      expect(result).toEqual([]);
    });
  });

  describe('findPopular', () => {
    it('returns popular recipes ordered by views desc with optimized select and default take', async () => {
      const popularRecipes = [
        {
          id: 1,
          title: 'Rendang Daging',
          imageUrl: '/food-login.jpg',
          cookingTime: '120 menit',
          views: 250,
          createdAt: new Date('2026-12-10T08:00:00.000Z'),
          author: { name: 'Siti' },
          category: { name: 'Makanan Utama', slug: 'makanan-utama' },
          _count: { comments: 14 },
        },
      ];
      mockPrisma.recipe.findMany.mockResolvedValue(popularRecipes);

      const result = await service.findPopular();

      expect(mockPrisma.recipe.findMany).toHaveBeenCalledWith({
        orderBy: { views: 'desc' },
        take: 10,
        select: {
          id: true,
          title: true,
          imageUrl: true,
          cookingTime: true,
          views: true,
          createdAt: true,
          author: { select: { name: true } },
          category: { select: { name: true, slug: true } },
          _count: { select: { comments: true } },
        },
      });
      expect(result).toEqual(popularRecipes);
    });

    it('respects custom take limit when fetching popular recipes', async () => {
      mockPrisma.recipe.findMany.mockResolvedValue([]);

      const result = await service.findPopular(6);

      expect(mockPrisma.recipe.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          orderBy: { views: 'desc' },
          take: 6,
        }),
      );
      expect(result).toEqual([]);
    });
  });
});
