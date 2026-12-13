import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class CreateCommentDto {
  @ApiProperty({ example: 'Resepnya gampang diikuti, nasi gorengnya wangi banget!' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty({ message: 'Komentar wajib diisi.' })
  @MinLength(3, { message: 'Komentar minimal 3 karakter.' })
  @MaxLength(500, { message: 'Komentar maksimal 500 karakter.' })
  text: string;

  @ApiPropertyOptional({
    example: 1,
    description: 'Opsional. Jika dikirim lewat URL /comments/recipe/:recipeId, nilai URL yang dipakai.',
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  recipeId?: number;
}