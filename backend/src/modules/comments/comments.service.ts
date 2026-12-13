import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateCommentDto } from './dto/create-comment.dto';

const commentInclude = {
  user: { select: { id: true, name: true } },
} as const;

@Injectable()
export class CommentsService {
  constructor(private readonly prisma: PrismaService) {}

  private async ensureRecipeExists(recipeId: number) {
    const recipe = await this.prisma.recipe.findUnique({
      where: { id: recipeId },
      select: { id: true },
    });
    if (!recipe) {
      throw new NotFoundException(`Resep dengan ID ${recipeId} tidak ditemukan.`);
    }
  }

  // Sementara: fallback ke user demo sampai JwtAuthGuard dari modul auth siap.
  private async resolveUserId(userId?: number): Promise<number> {
    if (userId) return userId;

    const demoUser = await this.prisma.user.upsert({
      where: { email: 'demo@ruangresep.id' },
      update: {},
      create: {
        name: 'Pengguna Demo',
        email: 'demo@ruangresep.id',
        password: 'demo-password-placeholder',
      },
    });
    return demoUser.id;
  }

  async findByRecipe(recipeId: number) {
    await this.ensureRecipeExists(recipeId);
    return this.prisma.comment.findMany({
      where: { recipeId },
      orderBy: { createdAt: 'desc' },
      include: commentInclude,
    });
  }

  async create(recipeId: number, dto: CreateCommentDto, userId?: number) {
    await this.ensureRecipeExists(recipeId);
    const authorId = await this.resolveUserId(userId);

    return this.prisma.comment.create({
      data: {
        text: dto.text,
        recipeId,
        userId: authorId,
      },
      include: commentInclude,
    });
  }

  async remove(id: number, userId?: number) {
    const comment = await this.prisma.comment.findUnique({ where: { id } });
    if (!comment) {
      throw new NotFoundException(`Komentar dengan ID ${id} tidak ditemukan.`);
    }

    // Saat JwtAuthGuard sudah terpasang, userId selalu terisi dari token.
    if (userId !== undefined && comment.userId !== userId) {
      throw new ForbiddenException('Kamu hanya bisa menghapus komentar milikmu sendiri.');
    }

    await this.prisma.comment.delete({ where: { id } });
    return { message: `Komentar dengan ID ${id} berhasil dihapus.` };
  }
}