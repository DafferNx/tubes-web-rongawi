import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { CategoriesService } from './categories.service';

@ApiTags('Categories')
@Controller('categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Get()
  @ApiOperation({ summary: 'Ambil semua daftar kategori masakan' })
  @ApiResponse({ status: 200, description: 'Daftar kategori berhasil diambil.' })
  findAll() {
    return this.categoriesService.findAll();
  }
}
