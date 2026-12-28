import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Request } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AuthenticatedUser } from '../auth/jwt.strategy';
import { MealPreferenceDto } from './dto/meal-preference.dto';
import { MealPreferenceService } from './meal-preference.service';

type AuthenticatedRequest = Request & { user: AuthenticatedUser };

@ApiTags('AI')
@Controller('ai')
export class MealPreferenceController {
  constructor(private readonly mealPreferenceService: MealPreferenceService) {}

  @Post('meal-preference')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary:
      'Rekomendasi menu personal berbasis preferensi diet, alergi, dan batas waktu masak via Groq AI (wajib login)',
  })
  @ApiResponse({
    status: 200,
    description: 'Rekomendasi menu personal berhasil dibuat.',
  })
  @ApiResponse({ status: 400, description: 'Input preferensi tidak valid.' })
  @ApiResponse({ status: 401, description: 'Harus login terlebih dahulu.' })
  @ApiResponse({ status: 404, description: 'Akun pengguna tidak ditemukan.' })
  @ApiResponse({ status: 502, description: 'Gagal memproses respons AI.' })
  recommendByPreference(
    @Req() req: AuthenticatedRequest,
    @Body() dto: MealPreferenceDto,
  ) {
    return this.mealPreferenceService.recommendByPreference(req.user.id, dto);
  }
}
