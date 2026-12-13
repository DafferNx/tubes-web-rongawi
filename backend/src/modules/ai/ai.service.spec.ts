import { BadGatewayException, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../../prisma/prisma.service';
import { CategoriesService } from '../categories/categories.service';
import { AiService } from './ai.service';

describe('AiService', () => {
  let service: AiService;
  const query = jest.fn();
  const findManyRecipes = jest.fn();

  const mockConfigService = {
    get: jest.fn(),
  };

  const mockCategoriesService = {
    findAll: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AiService,
        {
          provide: PrismaService,
          useValue: { $queryRaw: query, recipe: { findMany: findManyRecipes } },
        },
        { provide: ConfigService, useValue: mockConfigService },
        { provide: CategoriesService, useValue: mockCategoriesService },
      ],
    }).compile();

    service = module.get<AiService>(AiService);
    jest.clearAllMocks();
  });

  afterEach(() => { jest.restoreAllMocks(); });

  it('returns distinct search suggestions from ingredients', async () => {
    query.mockResolvedValueOnce([{ title: 'Sate Ayam Madura' }]);
    mockConfigService.get.mockReturnValue('test');
    jest.spyOn(global, 'fetch').mockResolvedValue(Response.json({
      choices: [{ message: { content: '{"suggestions":[" Ayam bakar ","Ayam bakar","",42]}' } }],
    }));
    await expect(service.suggestByIngredients(['ayam'])).resolves.toEqual({
      suggestions: ['Ayam bakar'],
      matches: ['Sate Ayam Madura'],
    });
  });

  it('keeps AI ideas separate when no stored recipes match', async () => {
    mockConfigService.get.mockReturnValue('test');
    query.mockResolvedValueOnce([]);
    jest.spyOn(global, 'fetch').mockResolvedValue(Response.json({
      choices: [{ message: { content: '{"suggestions":["Sup jamur"]}' } }],
    }));
    await expect(service.suggestByIngredients(['jamur'])).resolves.toEqual({
      suggestions: ['Sup jamur'], matches: [],
    });
  });

  it('rejects invalid AI suggestions', async () => {
    mockConfigService.get.mockReturnValue('test');
    jest.spyOn(global, 'fetch').mockResolvedValue(Response.json({
      choices: [{ message: { content: '{}' } }],
    }));
    await expect(service.suggestByIngredients(['ayam'])).rejects.toThrow(BadGatewayException);
  });

  it('should throw error if GROQ_API_KEY is missing', async () => {
    mockConfigService.get.mockReturnValue(undefined);

    await expect(service.parseRecipe('nasgor telur kecap')).rejects.toThrow(
      InternalServerErrorException,
    );
  });

  it('should parse raw recipe text into structured recipe JSON', async () => {
    mockConfigService.get.mockReturnValue('fake-groq-key');
    mockCategoriesService.findAll.mockResolvedValue([
      { id: 1, slug: 'makanan-utama', name: 'Makanan Utama' },
    ]);

    const mockAiJson = {
      title: 'Nasi Goreng Kampung',
      category: 'Makanan Utama',
      description: 'Nasi goreng kampung gurih dengan telur orak-arik dan kecap manis.',
      ingredients: ['2 piring nasi putih', '2 butir telur', '3 siung bawang putih'],
      steps: ['Tumis bawang putih hingga harum.', 'Masukkan telur lalu nasi dan kecap.'],
    };

    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        choices: [{ message: { content: JSON.stringify(mockAiJson) } }],
      }),
    }) as jest.Mock;

    const result = await service.parseRecipe('nasgor kampung nasi 2 piring telur 2');

    expect(result.title).toBe('Nasi Goreng Kampung');
    expect(result.category).toBe('Makanan Utama');
    expect(result.ingredients).toHaveLength(3);
    expect(result.steps).toHaveLength(2);
  });

  describe('generateWeeklyMealPlan', () => {
    it('plans seven days using only recipes owned by the authenticated user', async () => {
      // Arrange
      mockConfigService.get.mockReturnValue('test-key');
      findManyRecipes.mockResolvedValue([
        { id: 21, title: 'Nasi Goreng', description: 'Nasi gurih.', cookingTime: '20 menit', category: { name: 'Makanan Utama' } },
      ]);
      const names = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
      const days = names.map((day) => ({
        day,
        breakfast: { recipeId: 21, reason: 'Praktis untuk pagi.' },
        lunch: { recipeId: 21, reason: 'Mengenyangkan.' },
        dinner: { recipeId: 21, reason: 'Mudah disiapkan.' },
      }));
      jest.spyOn(global, 'fetch').mockResolvedValue(Response.json({
        choices: [{ message: { content: JSON.stringify({ days }) } }],
      }));

      // Act
      const result = await service.generateWeeklyMealPlan(42, 'praktis');

      // Assert
      expect(findManyRecipes).toHaveBeenCalledWith(expect.objectContaining({
        where: { authorId: 42 },
      }));
      expect(result.days).toHaveLength(7);
      expect(result.days[0]).toEqual({
        day: 'Senin',
        breakfast: { recipeId: 21, title: 'Nasi Goreng', reason: 'Praktis untuk pagi.' },
        lunch: { recipeId: 21, title: 'Nasi Goreng', reason: 'Mengenyangkan.' },
        dinner: { recipeId: 21, title: 'Nasi Goreng', reason: 'Mudah disiapkan.' },
      });
    });

    it('rejects a weekly plan when the user has no saved recipes', async () => {
      // Arrange
      mockConfigService.get.mockReturnValue('test-key');
      findManyRecipes.mockResolvedValue([]);

      // Act + Assert
      await expect(service.generateWeeklyMealPlan(42)).rejects.toThrow(BadRequestException);
      expect(global.fetch).not.toHaveBeenCalled();
    });
  });

  describe('generateDailyMenu', () => {
    it('should return breakfast, lunch, and dinner recommendations and match existing recipes', async () => {
      mockConfigService.get.mockReturnValue('fake-groq-key');
      findManyRecipes.mockResolvedValue([
        { id: 7, title: 'Nasi Goreng Kampung' },
      ]);

      const mockMenu = {
        summary: 'Menu rumahan praktis dan bergizi seimbang untuk hari ini.',
        breakfast: {
          name: 'Nasi Goreng Kampung',
          description: 'Nasi goreng gurih dengan telur mata sapi dan lalapan.',
          cookingTime: '15 menit',
          reason: 'Cepat dibuat dan mengenyangkan di pagi hari.',
        },
        lunch: {
          name: 'Soto Ayam Lamongan',
          description: 'Soto ayam berkuah kuning hangat dengan koya.',
          cookingTime: '40 menit',
          reason: 'Kaya protein dan menyegarkan untuk makan siang.',
        },
        dinner: {
          name: 'Capcay Kuah Sayur',
          description: 'Tumis aneka sayuran segar dengan kuah gurih ringan.',
          cookingTime: '20 menit',
          reason: 'Ringan di lambung dan tinggi serat untuk malam hari.',
        },
      };

      jest.spyOn(global, 'fetch').mockResolvedValue(
        Response.json({
          choices: [{ message: { content: JSON.stringify(mockMenu) } }],
        }),
      );

      const result = await service.generateDailyMenu('praktis dan sehat');

      expect(result.summary).toBe(mockMenu.summary);
      expect(result.breakfast.name).toBe('Nasi Goreng Kampung');
      expect(result.breakfast.matchedRecipeId).toBe(7);
      expect(result.lunch.name).toBe('Soto Ayam Lamongan');
      expect(result.lunch.matchedRecipeId).toBeNull();
      expect(result.dinner.name).toBe('Capcay Kuah Sayur');
    });

    it('should throw BadGatewayException if AI daily menu response is incomplete', async () => {
      mockConfigService.get.mockReturnValue('fake-groq-key');
      findManyRecipes.mockResolvedValue([]);

      jest.spyOn(global, 'fetch').mockResolvedValue(
        Response.json({
          choices: [{ message: { content: '{"summary":"Kosong"}' } }],
        }),
      );

      await expect(service.generateDailyMenu()).rejects.toThrow(
        BadGatewayException,
      );
    });

    it('should throw InternalServerErrorException if GROQ_API_KEY is missing', async () => {
      mockConfigService.get.mockReturnValue(undefined);

      await expect(service.generateDailyMenu()).rejects.toThrow(
        InternalServerErrorException,
      );
    });
  });
});
