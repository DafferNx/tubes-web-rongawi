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
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AuthenticatedUser } from '../auth/jwt.strategy';
import { CommentsService } from './comments.service';
import { CreateCommentDto } from './dto/create-comment.dto';

type AuthenticatedRequest = Request & { user: AuthenticatedUser };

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

  @Post('recipe/:recipeId')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Tambah komentar baru ke resep (wajib login)' })
  @ApiResponse({ status: 201, description: 'Komentar berhasil dibuat.' })
  @ApiResponse({ status: 400, description: 'Isi komentar tidak valid.' })
  @ApiResponse({ status: 401, description: 'Harus login terlebih dahulu.' })
  @ApiResponse({ status: 404, description: 'Resep tidak ditemukan.' })
  create(
    @Req() request: AuthenticatedRequest,
    @Param('recipeId', ParseIntPipe) recipeId: number,
    @Body() dto: CreateCommentDto,
  ) {
    return this.commentsService.create(recipeId, dto, request.user.id);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Hapus komentar milik sendiri (wajib login)' })
  @ApiResponse({ status: 200, description: 'Komentar berhasil dihapus.' })
  @ApiResponse({ status: 401, description: 'Harus login terlebih dahulu.' })
  @ApiResponse({ status: 403, description: 'Bukan komentar milik pengguna.' })
  @ApiResponse({ status: 404, description: 'Komentar tidak ditemukan.' })
  remove(
    @Req() request: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.commentsService.remove(id, request.user.id);
  }
}
