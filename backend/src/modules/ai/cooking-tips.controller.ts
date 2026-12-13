import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { CookingTipsService } from './cooking-tips.service';
import { CookingTipsDto } from './dto/cooking-tips.dto';

@ApiTags('AI')
@Controller('ai')
export class CookingTipsController {
  constructor(private readonly cookingTipsService: CookingTipsService) {}

  @Post('cooking-tips')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Tips memasak & bahan pengganti dari Groq AI untuk resep yang dibuka' })
  @ApiResponse({ status: 200, schema: { example: {
    recipeId: 1,
    title: 'Nasi Goreng Kampung',
    tips: ['Pakai nasi dingin agar tidak lembek.'],
    substitutes: [{ ingredient: 'Saus tiram', substitute: 'Kecap asin + sedikit gula' }],
    answer: null,
  } } })
  @ApiResponse({ status: 400, description: 'Input tidak valid.' })
  @ApiResponse({ status: 404, description: 'Resep tidak ditemukan.' })
  @ApiResponse({ status: 502, description: 'Gagal memproses respons AI.' })
  getTips(@Body() dto: CookingTipsDto) {
    return this.cookingTipsService.getTips(dto);
  }
}