import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsInt, IsOptional, IsString, MaxLength, Min } from 'class-validator';

export class CookingTipsDto {
  @ApiProperty({ example: 1, description: 'ID resep yang sedang dibuka.' })
  @IsInt()
  @Min(1)
  recipeId: number;

  @ApiPropertyOptional({
    example: 'Kalau tidak ada saus tiram, bisa diganti apa?',
    description: 'Pertanyaan tambahan (opsional) tentang resep ini.',
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsOptional()
  @IsString()
  @MaxLength(300, { message: 'Pertanyaan maksimal 300 karakter.' })
  question?: string;
}