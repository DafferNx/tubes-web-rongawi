import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AiService } from './ai.service';
import { DailyMenuDto } from './dto/daily-menu.dto';
import { ParseRecipeDto } from './dto/parse-recipe.dto';
import { SuggestIngredientsDto } from './dto/suggest-ingredients.dto';

@ApiTags('AI')
@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('suggest-by-ingredients')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Sarankan kata kunci resep dari bahan yang tersedia' })
  @ApiResponse({ status: 200, schema: { example: {
    suggestions: ['Ayam goreng', 'Telur dadar'], matches: ['Sate Ayam Madura'],
  } } })
  @ApiResponse({ status: 400, description: 'Daftar bahan tidak valid.' })
  @ApiResponse({ status: 502, description: 'Gagal memproses saran AI.' })
  suggestByIngredients(@Body() dto: SuggestIngredientsDto) {
    return this.aiService.suggestByIngredients(dto.ingredients);
  }

  @Post('parse-recipe')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Rapikan catatan resep berantakan menjadi format form menggunakan Groq AI',
  })
  @ApiResponse({ status: 200, description: 'Resep berhasil dirapikan oleh AI.' })
  @ApiResponse({ status: 400, description: 'Input catatan resep tidak valid.' })
  @ApiResponse({ status: 502, description: 'Gagal memproses respons dari Groq AI.' })
  parseRecipe(@Body() dto: ParseRecipeDto) {
    return this.aiService.parseRecipe(dto.rawText);
  }

  @Post('daily-menu')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Rekomendasi menu sarapan, makan siang, dan makan malam hari ini menggunakan Groq AI',
  })
  @ApiResponse({
    status: 200,
    description: 'Rekomendasi menu harian berhasil dibuat.',
  })
  @ApiResponse({ status: 400, description: 'Input preferensi menu tidak valid.' })
  @ApiResponse({ status: 502, description: 'Gagal memproses rekomendasi menu dari Groq AI.' })
  dailyMenu(@Body() dto: DailyMenuDto) {
    return this.aiService.generateDailyMenu(dto?.preference);
  }
}
