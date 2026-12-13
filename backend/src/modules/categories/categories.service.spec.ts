import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../../prisma/prisma.service';
import { CategoriesService } from './categories.service';

describe('CategoriesService', () => {
  let service: CategoriesService;

  const mockPrisma = {
    category: {
      count: jest.fn(),
      createMany: jest.fn(),
      findMany: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CategoriesService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<CategoriesService>(CategoriesService);
    jest.clearAllMocks();
  });

  it('should seed default categories when table is empty', async () => {
    mockPrisma.category.count.mockResolvedValue(0);
    mockPrisma.category.createMany.mockResolvedValue({ count: 5 });
    mockPrisma.category.findMany.mockResolvedValue([
      { id: 1, slug: 'makanan-utama', name: 'Makanan Utama' },
    ]);

    const result = await service.findAll();

    expect(mockPrisma.category.createMany).toHaveBeenCalledTimes(1);
    expect(result).toHaveLength(1);
  });

  it('should return existing categories without seeding', async () => {
    mockPrisma.category.count.mockResolvedValue(5);
    mockPrisma.category.findMany.mockResolvedValue([
      { id: 1, slug: 'makanan-utama', name: 'Makanan Utama' },
    ]);

    const result = await service.findAll();

    expect(mockPrisma.category.createMany).not.toHaveBeenCalled();
    expect(result[0].name).toBe('Makanan Utama');
  });
});
