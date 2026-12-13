import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

const DEFAULT_CATEGORIES = [
  { slug: 'makanan-utama', name: 'Makanan Utama' },
  { slug: 'sarapan', name: 'Sarapan' },
  { slug: 'dessert', name: 'Dessert & Kue' },
  { slug: 'minuman', name: 'Minuman Segar' },
  { slug: 'camilan', name: 'Camilan' },
];

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    const count = await this.prisma.category.count();
    if (count === 0) {
      await this.prisma.category.createMany({
        data: DEFAULT_CATEGORIES,
        skipDuplicates: true,
      });
    }

    return this.prisma.category.findMany({
      orderBy: { id: 'asc' },
    });
  }
}
