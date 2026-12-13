import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
  MinLength,
} from 'class-validator';

export class CreateRecipeDto {
  @ApiProperty({ example: 'Ayam Bakar Madu Pedas' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty({ message: 'Judul resep wajib diisi.' })
  @MinLength(3, { message: 'Judul resep minimal 3 karakter.' })
  title: string;

  @ApiProperty({
    example:
      'Ayam bakar rumahan dengan olesan bumbu madu dan cabai pilihan yang meresap hingga ke tulang.',
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty({ message: 'Deskripsi resep wajib diisi.' })
  @MinLength(10, { message: 'Deskripsi minimal 10 karakter.' })
  description: string;

  @ApiPropertyOptional({ type: [String], example: ['Wajan', 'Pisau'] })
  @Transform(({ value }) => Array.isArray(value)
    ? value.map((item) => typeof item === 'string' ? item.trim() : '').filter(Boolean)
    : value)
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tools?: string[];

  @ApiPropertyOptional({ example: 'Makanan Utama' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsOptional()
  @IsString()
  category?: string;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  categoryId?: number;

  @ApiProperty({
    type: [String],
    example: ['500 gram daging ayam potong', '3 sdm madu murni'],
  })
  @Transform(({ value }) =>
    Array.isArray(value)
      ? value
          .map((item) => (typeof item === 'string' ? item.trim() : ''))
          .filter(Boolean)
      : value,
  )
  @IsArray()
  @ArrayMinSize(1, { message: 'Minimal 1 bahan masakan harus diisi.' })
  @IsString({ each: true })
  ingredients: string[];

  @ApiProperty({
    type: [String],
    example: ['Ungkep ayam hingga bumbu meresap.', 'Bakar ayam sambil diolesi madu.'],
  })
  @Transform(({ value }) =>
    Array.isArray(value)
      ? value
          .map((item) => (typeof item === 'string' ? item.trim() : ''))
          .filter(Boolean)
      : value,
  )
  @IsArray()
  @ArrayMinSize(1, { message: 'Minimal 1 langkah memasak harus diisi.' })
  @IsString({ each: true })
  steps: string[];

  @ApiPropertyOptional({ example: 'ayam-bakar.jpg' })
  @IsOptional()
  @IsString()
  imageUrl?: string;

  @ApiPropertyOptional({ example: '30 menit' })
  @IsOptional()
  @IsString()
  cookingTime?: string;

  @ApiPropertyOptional({ example: 4 })
  @IsOptional()
  @IsInt()
  @Min(1)
  servings?: number;

  @ApiPropertyOptional({ example: 'Mudah' })
  @IsOptional()
  @IsString()
  difficulty?: string;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  authorId?: number;
}
