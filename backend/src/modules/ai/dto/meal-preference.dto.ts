import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class MealPreferenceDto {
  @ApiProperty({
    example: 'Tinggi protein untuk mahasiswa sibuk',
    description: 'Tujuan diet atau gaya makan yang diinginkan pengguna',
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'Tujuan diet harus berupa teks.' })
  @MinLength(3, { message: 'Tujuan diet minimal 3 karakter.' })
  @MaxLength(120, { message: 'Tujuan diet maksimal 120 karakter.' })
  dietGoal: string;

  @ApiPropertyOptional({
    example: ['udang', 'kacang tanah'],
    description: 'Daftar bahan yang dihindari atau alergi (maksimal 10 item)',
    type: [String],
  })
  @IsOptional()
  @Transform(({ value }) => {
    if (!Array.isArray(value)) return value;
    return value
      .map((item) => (typeof item === 'string' ? item.trim() : item))
      .filter((item) => item !== '');
  })
  @IsArray({ message: 'Daftar bahan yang dihindari harus berupa array.' })
  @ArrayMaxSize(10, { message: 'Maksimal 10 bahan yang dapat dihindari.' })
  @IsString({ each: true, message: 'Setiap bahan harus berupa teks.' })
  @MaxLength(50, { each: true, message: 'Nama bahan maksimal 50 karakter.' })
  avoidIngredients?: string[];

  @ApiPropertyOptional({
    example: 30,
    description: 'Batas maksimal waktu memasak dalam menit (5–240)',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Batas waktu memasak harus berupa bilangan bulat.' })
  @Min(5, { message: 'Batas waktu memasak minimal 5 menit.' })
  @Max(240, { message: 'Batas waktu memasak maksimal 240 menit.' })
  maxCookingMinutes?: number;
}
