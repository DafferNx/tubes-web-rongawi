import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AiService } from './ai.service';
import { ParseRecipeDto } from './dto/parse-recipe.dto';

@ApiTags('AI')
@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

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
}
