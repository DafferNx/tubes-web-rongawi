import { BadGatewayException, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../../prisma/prisma.service';
import { CategoriesService } from '../categories/categories.service';
import { AiService } from './ai.service';

describe('AiService', () => {
  let service: AiService;
  const query = jest.fn();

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
        { provide: PrismaService, useValue: { $queryRaw: query } },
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
});
