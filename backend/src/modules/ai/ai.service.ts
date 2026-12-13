import {
  BadGatewayException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CategoriesService } from '../categories/categories.service';

export interface ParsedRecipeResult {
  title: string;
  category: string;
  description: string;
  ingredients: string[];
  steps: string[];
}

@Injectable()
export class AiService {
  private readonly groqUrl = 'https://api.groq.com/openai/v1/chat/completions';
  private readonly model = 'openai/gpt-oss-20b';

  constructor(
    private readonly configService: ConfigService,
    private readonly categoriesService: CategoriesService,
  ) { }

  async parseRecipe(rawText: string): Promise<ParsedRecipeResult> {
    const apiKey = this.configService.get<string>('GROQ_API_KEY');
    if (!apiKey) {
      throw new InternalServerErrorException(
        'GROQ_API_KEY belum dikonfigurasi di server.',
      );
    }

    const categories = await this.categoriesService.findAll();
    const categoryNames = categories.map((c) => c.name);
    const defaultCategory = categoryNames[0] || 'Makanan Utama';

    const systemPrompt = [
      'Kamu adalah asisten kuliner Bahasa Indonesia untuk aplikasi Ruang Resep.',
      'Tugasmu adalah merapikan catatan resep yang berantakan dari pengguna menjadi format resep terstruktur.',
      'Jika pengguna hanya menuliskan nama masakan singkat, lengkapi bahan dan langkah memasaknya secara realistis.',
      `Pilih kategori yang paling sesuai HANYA dari daftar berikut: ${categoryNames.join(', ')}.`,
      'Kembalikan HANYA objek JSON valid tanpa teks tambahan dengan struktur persis:',
      '{"title": "string", "category": "string", "description": "string (minimal 15 karakter)", "ingredients": ["string"], "steps": ["string"]}',
    ].join('\n');

    const model =
      this.configService.get<string>('GROQ_MODEL') || this.model;

    let response: Response;
    try {
      response = await fetch(this.groqUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          temperature: 0.3,
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: rawText },
          ],
        }),
      });
    } catch {
      throw new BadGatewayException(
        'Gagal terhubung ke layanan Groq AI. Periksa koneksi internet server.',
      );
    }

    if (!response.ok) {
      const errorText = await response.text().catch(() => '');
      throw new BadGatewayException(
        `Layanan Groq AI mengembalikan error (Status ${response.status}): ${errorText}`,
      );
    }

    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = data.choices?.[0]?.message?.content;

    if (!content) {
      throw new BadGatewayException('Respons dari Groq AI kosong.');
    }

    try {
      const parsed = JSON.parse(content) as Partial<ParsedRecipeResult>;
      const validCategory = categoryNames.includes(parsed.category || '')
        ? (parsed.category as string)
        : defaultCategory;

      return {
        title: (parsed.title || '').trim(),
        category: validCategory,
        description: (parsed.description || '').trim(),
        ingredients: Array.isArray(parsed.ingredients)
          ? parsed.ingredients.map((i) => String(i).trim()).filter(Boolean)
          : [],
        steps: Array.isArray(parsed.steps)
          ? parsed.steps.map((s) => String(s).trim()).filter(Boolean)
          : [],
      };
    } catch {
      throw new BadGatewayException(
        'Format respons AI tidak valid. Silakan coba lagi.',
      );
    }
  }
}
