import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { CommentsService } from './comments.service';
import { CreateCommentDto } from './dto/create-comment.dto';

@ApiTags('Comments')
@Controller('comments')
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Get('recipe/:recipeId')
  @ApiOperation({ summary: 'Ambil semua komentar untuk satu resep' })
  @ApiResponse({ status: 200, description: 'Daftar komentar berhasil diambil.' })
  @ApiResponse({ status: 404, description: 'Resep tidak ditemukan.' })
  findByRecipe(@Param('recipeId', ParseIntPipe) recipeId: number) {
    return this.commentsService.findByRecipe(recipeId);
  }

  // TODO: pasang @UseGuards(JwtAuthGuard) setelah modul auth Fadhil selesai,
  // lalu kirim req.user.id sebagai userId.
  @Post('recipe/:recipeId')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Tambah komentar baru ke resep' })
  @ApiResponse({ status: 201, description: 'Komentar berhasil dibuat.' })
  @ApiResponse({ status: 400, description: 'Isi komentar tidak valid.' })
  @ApiResponse({ status: 404, description: 'Resep tidak ditemukan.' })
  create(
    @Param('recipeId', ParseIntPipe) recipeId: number,
    @Body() dto: CreateCommentDto,
  ) {
    return this.commentsService.create(recipeId, dto);
  }

  // TODO: pasang @UseGuards(JwtAuthGuard) dan kirim req.user.id sebagai userId.
  @Delete(':id')
  @ApiOperation({ summary: 'Hapus komentar milik sendiri' })
  @ApiResponse({ status: 200, description: 'Komentar berhasil dihapus.' })
  @ApiResponse({ status: 403, description: 'Bukan komentar milik pengguna.' })
  @ApiResponse({ status: 404, description: 'Komentar tidak ditemukan.' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.commentsService.remove(id);
  }
}