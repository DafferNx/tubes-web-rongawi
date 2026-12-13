import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { UpdateProfileRecipeDto } from './dto/update-profile-recipe.dto';

@Injectable()
export class ProfileService {
  constructor(private readonly prisma: PrismaService) {}

  async getProfile(userId: number) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
        _count: { select: { recipes: true } },
      },
    });
    if (!user) throw new NotFoundException('Profil pengguna tidak ditemukan.');
    return user;
  }

  async getRecipes(userId: number, category?: string) {
    const where: Prisma.RecipeWhereInput = { authorId: userId };
    const normalizedCategory = category?.trim();
    if (normalizedCategory) {
      where.category = {
        is: {
          OR: [
            { slug: { equals: normalizedCategory, mode: 'insensitive' } },
            { name: { equals: normalizedCategory, mode: 'insensitive' } },
          ],
        },
      };
    }
    return this.prisma.recipe.findMany({
      where,
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      include: { category: true },
    });
  }

  async updateRecipe(userId: number, recipeId: number, dto: UpdateProfileRecipeDto) {
    await this.assertOwnership(userId, recipeId);
    const categoryId = dto.category !== undefined || dto.categoryId !== undefined
      ? await this.resolveCategoryId(dto.categoryId, dto.category)
      : undefined;
    return this.prisma.recipe.update({
      where: { id: recipeId },
      data: {
        ...(dto.title !== undefined && { title: dto.title }),
        ...(dto.description !== undefined && { description: dto.description }),
        ...(dto.ingredients !== undefined && { ingredients: dto.ingredients }),
        ...(dto.steps !== undefined && { steps: dto.steps }),
        ...(dto.tools !== undefined && { tools: dto.tools }),
        ...(dto.imageUrl !== undefined && { imageUrl: dto.imageUrl }),
        ...(dto.cookingTime !== undefined && { cookingTime: dto.cookingTime }),
        ...(dto.servings !== undefined && { servings: dto.servings }),
        ...(dto.difficulty !== undefined && { difficulty: dto.difficulty }),
        ...(categoryId !== undefined && { categoryId }),
      },
      include: { category: true },
    });
  }

  async deleteRecipe(userId: number, recipeId: number) {
    await this.assertOwnership(userId, recipeId);
    await this.prisma.recipe.delete({ where: { id: recipeId } });
    return { message: `Resep dengan ID ${recipeId} berhasil dihapus.` };
  }

  private async assertOwnership(userId: number, recipeId: number) {
    const recipe = await this.prisma.recipe.findUnique({
      where: { id: recipeId },
      select: { id: true, authorId: true },
    });
    if (!recipe) throw new NotFoundException(`Resep dengan ID ${recipeId} tidak ditemukan.`);
    if (recipe.authorId !== userId) {
      throw new ForbiddenException('Kamu hanya dapat mengubah atau menghapus resep milikmu.');
    }
  }

  private async resolveCategoryId(categoryId?: number, categoryName?: string) {
    if (categoryId !== undefined) {
      const found = await this.prisma.category.findUnique({ where: { id: categoryId } });
      if (!found) throw new NotFoundException('Kategori resep tidak ditemukan.');
      return found.id;
    }
    if (categoryName !== undefined) {
      const found = await this.prisma.category.findFirst({
        where: { OR: [
          { name: { equals: categoryName, mode: 'insensitive' } },
          { slug: { equals: categoryName, mode: 'insensitive' } },
        ] },
      });
      if (!found) throw new NotFoundException('Kategori resep tidak ditemukan.');
      return found.id;
    }
    return null;
  }
}
