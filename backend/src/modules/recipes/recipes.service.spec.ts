import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../../prisma/prisma.service';
import { RecipesService } from './recipes.service';

describe('RecipesService', () => {
  let service: RecipesService;

  const mockPrisma = {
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
});
