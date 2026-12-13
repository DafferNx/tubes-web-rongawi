import { BadGatewayException, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../../prisma/prisma.service';
import { CookingTipsService } from './cooking-tips.service';

describe('CookingTipsService', () => {
  let service: CookingTipsService;

  const mockPrisma = { recipe: { findUnique: jest.fn() } };
  const mockConfig = { get: jest.fn() };

  const recipe = {
    id: 1,
    title: 'Nasi Goreng Kampung',
    ingredients: ['2 piring nasi', '1 sdm saus tiram'],
    steps: ['Tumis bawang', 'Masukkan nasi'],
  };

  function mockGroq(content: string) {
    jest.spyOn(global, 'fetch').mockResolvedValue(
      Response.json({ choices: [{ message: { content } }] }),
    );
  }

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CookingTipsService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: ConfigService, useValue: mockConfig },
      ],
    }).compile();

    service = module.get<CookingTipsService>(CookingTipsService);
    jest.clearAllMocks();
    mockConfig.get.mockImplementation((key: string) =>
      key === 'GROQ_API_KEY' ? 'test-key' : undefined,
    );
  });

  afterEach(() => jest.restoreAllMocks());

  it('mengembalikan tips dan bahan pengganti yang sudah dirapikan', async () => {
    mockPrisma.recipe.findUnique.mockResolvedValue(recipe);
    mockGroq(JSON.stringify({
      tips: [' Pakai nasi dingin ', '', 42, 'Api besar'],
      substitutes: [
        { ingredient: 'Saus tiram', substitute: 'Kecap asin' },
        { ingredient: '', substitute: 'x' },
      ],
      answer: null,
    }));

    const result = await service.getTips({ recipeId: 1 });

    expect(result).toEqual({
      recipeId: 1,
      title: 'Nasi Goreng Kampung',
      tips: ['Pakai nasi dingin', 'Api besar'],
      substitutes: [{ ingredient: 'Saus tiram', substitute: 'Kecap asin' }],
      answer: null,
    });
  });

  it('mengirim data resep dan pertanyaan ke Groq', async () => {
    mockPrisma.recipe.findUnique.mockResolvedValue(recipe);
    mockGroq(JSON.stringify({ tips: ['Tip'], substitutes: [], answer: 'Bisa pakai kecap asin.' }));

    const result = await service.getTips({ recipeId: 1, question: 'Ganti saus tiram?' });

    const body = JSON.parse((global.fetch as jest.Mock).mock.calls[0][1].body);
    expect(body.messages[1].content).toContain('Nasi Goreng Kampung');
    expect(body.messages[1].content).toContain('Ganti saus tiram?');
    expect(result.answer).toBe('Bisa pakai kecap asin.');
  });

  it('melempar NotFoundException jika resep tidak ada', async () => {
    mockPrisma.recipe.findUnique.mockResolvedValue(null);
    const fetchSpy = jest.spyOn(global, 'fetch');

    await expect(service.getTips({ recipeId: 99 })).rejects.toThrow(NotFoundException);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('melempar BadGatewayException jika AI tidak memberi tips', async () => {
    mockPrisma.recipe.findUnique.mockResolvedValue(recipe);
    mockGroq(JSON.stringify({ tips: [], substitutes: [] }));

    await expect(service.getTips({ recipeId: 1 })).rejects.toThrow(BadGatewayException);
  });
});