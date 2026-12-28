import {
  BadGatewayException,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../../prisma/prisma.service';
import { MealPreferenceService } from './meal-preference.service';

describe('MealPreferenceService', () => {
  let service: MealPreferenceService;
  let prisma: {
    user: { findUnique: jest.Mock };
    recipe: { findMany: jest.Mock };
  };
  let configService: { get: jest.Mock };
  let fetchSpy: jest.SpyInstance;

  beforeEach(async () => {
    prisma = {
      user: { findUnique: jest.fn() },
      recipe: { findMany: jest.fn() },
    };
    configService = {
      get: jest.fn((key: string) =>
        key === 'GROQ_API_KEY' ? 'test-groq-key' : undefined,
      ),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MealPreferenceService,
        { provide: PrismaService, useValue: prisma },
        { provide: ConfigService, useValue: configService },
      ],
    }).compile();

    service = module.get<MealPreferenceService>(MealPreferenceService);
    fetchSpy = jest.spyOn(global, 'fetch');
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('harus mengembalikan rekomendasi menu personal dan mencocokkan matchedRecipeId', async () => {
    prisma.user.findUnique.mockResolvedValue({ id: 1, name: 'Fadhil' });
    prisma.recipe.findMany.mockResolvedValue([
      {
        id: 12,
        title: 'Dada Ayam Panggang',
        cookingTime: '25 menit',
        difficulty: 'Mudah',
        ingredients: ['dada ayam', 'lada'],
      },
    ]);

    fetchSpy.mockResolvedValue({
      ok: true,
      json: async () => ({
        choices: [
          {
            message: {
              content: JSON.stringify({
                summary: 'Menu tinggi protein dan cepat dimasak.',
                nutritionTips: [
                  'Pilih potongan daging rendah lemak.',
                  'Tambahkan sayuran hijau di setiap porsi.',
                ],
                recommendations: [
                  {
                    title: 'Dada Ayam Panggang',
                    reason: 'Tinggi protein dan rendah minyak.',
                    estimatedTime: '25 menit',
                    difficulty: 'Mudah',
                    matchedRecipeId: 12,
                  },
                  {
                    title: 'Tumis Tahu Brokoli',
                    reason: 'Cepat dimasak dan kaya serat.',
                    estimatedTime: '15 menit',
                    difficulty: 'Mudah',
                    matchedRecipeId: 9999,
                  },
                ],
              }),
            },
          },
        ],
      }),
    } as Response);

    const result = await service.recommendByPreference(1, {
      dietGoal: 'Tinggi protein',
      avoidIngredients: ['udang'],
      maxCookingMinutes: 30,
    });

    expect(result.userName).toBe('Fadhil');
    expect(result.dietGoal).toBe('Tinggi protein');
    expect(result.nutritionTips).toHaveLength(2);
    expect(result.recommendations).toHaveLength(2);
    expect(result.recommendations[0].matchedRecipeId).toBe(12);
    expect(result.recommendations[1].matchedRecipeId).toBeNull();
  });

  it('harus melempar NotFoundException jika akun pengguna tidak ditemukan', async () => {
    prisma.user.findUnique.mockResolvedValue(null);

    await expect(
      service.recommendByPreference(999, { dietGoal: 'Diet sehat' }),
    ).rejects.toThrow(NotFoundException);
  });

  it('harus melempar InternalServerErrorException jika GROQ_API_KEY belum diset', async () => {
    prisma.user.findUnique.mockResolvedValue({ id: 1, name: 'Fadhil' });
    prisma.recipe.findMany.mockResolvedValue([]);
    configService.get.mockReturnValue(undefined);

    await expect(
      service.recommendByPreference(1, { dietGoal: 'Diet sehat' }),
    ).rejects.toThrow(InternalServerErrorException);
  });

  it('harus melempar BadGatewayException jika koneksi ke Groq gagal', async () => {
    prisma.user.findUnique.mockResolvedValue({ id: 1, name: 'Fadhil' });
    prisma.recipe.findMany.mockResolvedValue([]);
    fetchSpy.mockRejectedValue(new Error('Network error'));

    await expect(
      service.recommendByPreference(1, { dietGoal: 'Diet sehat' }),
    ).rejects.toThrow(BadGatewayException);
  });

  it('harus melempar BadGatewayException jika Groq mengembalikan rekomendasi kosong', async () => {
    prisma.user.findUnique.mockResolvedValue({ id: 1, name: 'Fadhil' });
    prisma.recipe.findMany.mockResolvedValue([]);
    fetchSpy.mockResolvedValue({
      ok: true,
      json: async () => ({
        choices: [
          {
            message: {
              content: JSON.stringify({
                summary: 'Kosong',
                nutritionTips: [],
                recommendations: [],
              }),
            },
          },
        ],
      }),
    } as Response);

    await expect(
      service.recommendByPreference(1, { dietGoal: 'Diet sehat' }),
    ).rejects.toThrow(BadGatewayException);
  });
});
