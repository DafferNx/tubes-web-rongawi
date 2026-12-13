import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { CreateRecipeDto } from './dto/create-recipe.dto';
import { HomeRecipesQueryDto } from './dto/home-recipes-query.dto';
import { QueryRecipesDto } from './dto/query-recipes.dto';
import { UpdateRecipeDto } from './dto/update-recipe.dto';
import { RecipesService } from './recipes.service';

@ApiTags('Recipes')
@Controller('recipes')
export class RecipesController {
  constructor(private readonly recipesService: RecipesService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Tambah resep baru ke database Neon' })
  @ApiResponse({ status: 201, description: 'Resep berhasil dibuat.' })
  @ApiResponse({ status: 400, description: 'Data input tidak valid.' })
  create(@Body() createRecipeDto: CreateRecipeDto) {
    return this.recipesService.create(createRecipeDto);
  }

  @Get()
  @ApiOperation({ summary: 'Ambil semua daftar resep' })
  @ApiResponse({ status: 200, description: 'Daftar resep berhasil diambil.' })
  findAll() {
    return this.recipesService.findAll();
  }

  @Get('latest')
  @ApiOperation({ summary: 'Ambil daftar resep terbaru untuk beranda' })
  @ApiResponse({ status: 200, description: 'Daftar resep terbaru berhasil diambil.' })
  @ApiResponse({ status: 400, description: 'Parameter take tidak valid.' })
  findLatest(@Query() query: HomeRecipesQueryDto) {
    return this.recipesService.findLatest(query.take);
  }

  @Get('popular')
  @ApiOperation({ summary: 'Ambil daftar resep terpopuler berdasarkan views untuk beranda' })
  @ApiResponse({ status: 200, description: 'Daftar resep terpopuler berhasil diambil.' })
  @ApiResponse({ status: 400, description: 'Parameter take tidak valid.' })
  findPopular(@Query() query: HomeRecipesQueryDto) {
    return this.recipesService.findPopular(query.take);
  }

  @Get('search')
  @ApiOperation({ summary: 'Cari judul resep dan filter kategori per halaman' })
  @ApiResponse({ status: 200, description: 'Daftar recipes, total, skip, dan take.' })
  @ApiResponse({ status: 400, description: 'Parameter pencarian tidak valid.' })
  search(@Query() query: QueryRecipesDto) {
    return this.recipesService.search(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Ambil detail satu resep berdasarkan ID' })
  @ApiResponse({ status: 200, description: 'Detail resep ditemukan.' })
  @ApiResponse({ status: 404, description: 'Resep tidak ditemukan.' })
  findOne(@Param('id', ParseIntPipe) id: number) {
       return this.recipesService.findOneAndCountView(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Perbarui data resep berdasarkan ID' })
  @ApiResponse({ status: 200, description: 'Resep berhasil diperbarui.' })
  @ApiResponse({ status: 404, description: 'Resep tidak ditemukan.' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateRecipeDto: UpdateRecipeDto,
  ) {
    return this.recipesService.update(id, updateRecipeDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Hapus resep berdasarkan ID' })
  @ApiResponse({ status: 200, description: 'Resep berhasil dihapus.' })
  @ApiResponse({ status: 404, description: 'Resep tidak ditemukan.' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.recipesService.remove(id);
  }
}
