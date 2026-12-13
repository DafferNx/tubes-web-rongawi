import { Body, Controller, HttpCode, HttpStatus, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AuthenticatedUser } from '../auth/jwt.strategy';
import { AiService } from './ai.service';
import { DailyMenuDto } from './dto/daily-menu.dto';
import { ParseRecipeDto } from './dto/parse-recipe.dto';
import { SuggestIngredientsDto } from './dto/suggest-ingredients.dto';

type AuthenticatedRequest = Request & { user: AuthenticatedUser };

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
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Rapikan catatan resep berantakan menjadi format form menggunakan Groq AI (wajib login)',
  })
  @ApiResponse({ status: 200, description: 'Resep berhasil dirapikan oleh AI.' })
  @ApiResponse({ status: 400, description: 'Input catatan resep tidak valid.' })
  @ApiResponse({ status: 401, description: 'Harus login terlebih dahulu.' })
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

  @Post('meal-plan')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Buat rencana menu mingguan dari resep milik pengguna yang sedang login' })
  @ApiResponse({ status: 200, description: 'Rencana menu 7 hari berhasil dibuat.' })
  @ApiResponse({ status: 400, description: 'Koleksi resep pengguna masih kosong.' })
  @ApiResponse({ status: 502, description: 'AI gagal menghasilkan rencana menu yang valid.' })
  mealPlan(@Req() request: AuthenticatedRequest, @Body() dto: DailyMenuDto) {
    return this.aiService.generateWeeklyMealPlan(request.user.id, dto?.preference);
  }
}
