import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AuthenticatedUser } from '../auth/jwt.strategy';
import { UpdateProfileRecipeDto } from './dto/update-profile-recipe.dto';
import { ProfileService } from './profile.service';

type AuthenticatedRequest = Request & { user: AuthenticatedUser };

@ApiTags('Profile')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('profile')
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  @Get()
  @ApiOperation({ summary: 'Ambil profil pengguna dan jumlah resep miliknya' })
  @ApiResponse({ status: 200, description: 'Profil beserta jumlah resep berhasil diambil.' })
  getProfile(@Req() request: AuthenticatedRequest) {
    return this.profileService.getProfile(request.user.id);
  }

  @Get('recipes')
  @ApiOperation({ summary: 'Ambil resep milik pengguna, opsional difilter berdasarkan kategori' })
  @ApiResponse({ status: 200, description: 'Daftar resep milik pengguna.' })
  getRecipes(@Req() request: AuthenticatedRequest, @Query('category') category?: string) {
    return this.profileService.getRecipes(request.user.id, category);
  }

  @Patch('recipes/:id')
  @ApiOperation({ summary: 'Perbarui resep milik pengguna' })
  @ApiResponse({ status: 200, description: 'Resep berhasil diperbarui.' })
  @ApiResponse({ status: 403, description: 'Resep bukan milik pengguna.' })
  @ApiResponse({ status: 404, description: 'Resep tidak ditemukan.' })
  updateRecipe(
    @Req() request: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateProfileRecipeDto,
  ) {
    return this.profileService.updateRecipe(request.user.id, id, dto);
  }

  @Delete('recipes/:id')
  @ApiOperation({ summary: 'Hapus resep milik pengguna' })
  @ApiResponse({ status: 200, description: 'Resep berhasil dihapus.' })
  @ApiResponse({ status: 403, description: 'Resep bukan milik pengguna.' })
  @ApiResponse({ status: 404, description: 'Resep tidak ditemukan.' })
  deleteRecipe(@Req() request: AuthenticatedRequest, @Param('id', ParseIntPipe) id: number) {
    return this.profileService.deleteRecipe(request.user.id, id);
  }
}
