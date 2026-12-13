import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateRecipeDto } from './dto/create-recipe.dto';
import { UpdateRecipeDto } from './dto/update-recipe.dto';

@Injectable()
export class RecipesService {
  constructor(private readonly prisma: PrismaService) {}

  private async resolveAuthorId(authorId?: number): Promise<number> {
    if (authorId) {
      const existing = await this.prisma.user.findUnique({
        where: { id: authorId },
      });
      if (existing) return existing.id;
    }

    // Fallback user demo selama modul auth JWT sedang dikembangkan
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

  private async resolveCategoryId(
    categoryId?: number,
    categoryName?: string,
  ): Promise<number | null> {
    if (categoryId) {
      const existing = await this.prisma.category.findUnique({
        where: { id: categoryId },
      });
      if (existing) return existing.id;
    }

    if (categoryName) {
      const byName = await this.prisma.category.findUnique({
        where: { name: categoryName },
      });
      if (byName) return byName.id;
    }

    return null;
  }

  async create(dto: CreateRecipeDto) {
    const authorId = await this.resolveAuthorId(dto.authorId);
    const categoryId = await this.resolveCategoryId(
      dto.categoryId,
      dto.category,
    );

    return this.prisma.recipe.create({
      data: {
        title: dto.title,
        description: dto.description,
        ingredients: dto.ingredients,
        steps: dto.steps,
        imageUrl: dto.imageUrl ?? null,
        cookingTime: dto.cookingTime ?? null,
        servings: dto.servings ?? null,
        difficulty: dto.difficulty ?? null,
        authorId,
        categoryId,
      },
      include: {
        category: true,
        author: {
          select: { id: true, name: true, email: true },
        },
      },
    });
  }

  async findAll() {
    return this.prisma.recipe.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        category: true,
        author: {
          select: { id: true, name: true, email: true },
        },
      },
    });
  }

  async findOne(id: number) {
    const recipe = await this.prisma.recipe.findUnique({
      where: { id },
      include: {
        category: true,
        author: {
          select: { id: true, name: true, email: true },
        },
        comments: {
          orderBy: { createdAt: 'desc' },
          include: {
            user: { select: { id: true, name: true } },
          },
        },
      },
    });

    if (!recipe) {
      throw new NotFoundException(`Resep dengan ID ${id} tidak ditemukan.`);
    }

    return recipe;
  }

  async update(id: number, dto: UpdateRecipeDto) {
    await this.findOne(id);

    const categoryId =
      dto.categoryId !== undefined || dto.category !== undefined
        ? await this.resolveCategoryId(dto.categoryId, dto.category)
        : undefined;

    return this.prisma.recipe.update({
      where: { id },
      data: {
        ...(dto.title !== undefined && { title: dto.title }),
        ...(dto.description !== undefined && { description: dto.description }),
        ...(dto.ingredients !== undefined && { ingredients: dto.ingredients }),
        ...(dto.steps !== undefined && { steps: dto.steps }),
        ...(dto.imageUrl !== undefined && { imageUrl: dto.imageUrl }),
        ...(dto.cookingTime !== undefined && { cookingTime: dto.cookingTime }),
        ...(dto.servings !== undefined && { servings: dto.servings }),
        ...(dto.difficulty !== undefined && { difficulty: dto.difficulty }),
        ...(categoryId !== undefined && { categoryId }),
      },
      include: {
        category: true,
        author: {
          select: { id: true, name: true, email: true },
        },
      },
    });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.recipe.delete({ where: { id } });
    return {
      message: `Resep dengan ID ${id} berhasil dihapus.`,
    };
  }
}
